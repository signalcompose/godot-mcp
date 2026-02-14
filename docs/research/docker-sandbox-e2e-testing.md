# Research: Docker Sandbox から Godot MCP への E2E テスト接続

## Date
2026-02-13

## Purpose
Claude Code の Docker sandbox (`docker sandbox run claude`) 環境から、ホスト上で稼働する Godot Editor の MCP プラグイン (WebSocket port 6505) に接続し、E2E テストを実行可能にする方法の調査。

## Method
- Docker sandbox 内からの接続テスト (直接TCP、HTTPプロキシ経由、CONNECT トンネル)
- sandbox のネットワークポリシー調査
- Claude Code ドキュメント・Docker sandbox ドキュメントの Web 検索
- 複数の接続方式の比較検証

## Findings

### 1. Docker Sandbox のネットワークアーキテクチャ

```
Docker Container (sandbox)
  ├── HTTP Proxy: host.docker.internal:3128
  │     └── ネットワークポリシーを強制適用
  ├── no_proxy: localhost,127.0.0.1,::1
  └── host.docker.internal → 192.168.65.254 (Docker Desktop VM gateway)
```

- sandbox 内の全 HTTP/HTTPS トラフィックは `host.docker.internal:3128` のプロキシを経由
- プロキシがドメイン/ポート単位でネットワークポリシーを適用
- プライベートネットワーク (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) はデフォルトでブロック

### 2. WebSocket (`ws`) ライブラリの挙動

`ws` ライブラリは `HTTP_PROXY` 環境変数を**無視**し、直接 TCP 接続を試みる。

```
ws → 直接 TCP → host.docker.internal:6505 → ECONNREFUSED
```

これは Docker VM のネットワーク分離により、直接 TCP 接続がブロックされるため。

### 3. ネットワークポリシーの制御

デフォルトでは port 6505 はブロックされている:

```
$ curl http://host.docker.internal:6505  (プロキシ経由)
→ 500: "connection to localhost:6505 blocked by network policy"
```

#### ポリシーの変更方法

**macOS ホスト側で実行:**

```bash
# sandbox 名の確認
docker sandbox ls

# ネットワークポリシーにポート 6505 を追加
docker sandbox network proxy <sandbox-name> --allow-host localhost:6505
```

ポリシー変更後:

```
$ curl http://host.docker.internal:6505  (プロキシ経由)
→ EOF (Godot WebSocket サーバーに到達 = 接続成功)
```

### 4. 接続方式の比較

| 方式 | 結果 | 理由 |
|------|------|------|
| `ws` 直接 TCP | ECONNREFUSED | Docker VM ネットワーク分離 |
| `curl` (プロキシ経由 HTTP) | EOF (成功) | プロキシがホストに中継 |
| HTTP CONNECT トンネル | socket hang up | プロキシが CONNECT→localhost を正しくトンネルしない |
| HTTP Upgrade (プロキシ経由) | 101 Switching Protocols (成功) | プロキシが HTTP Upgrade を正しく中継 |

### 5. 解決策: ローカル TCP トンネル (コード変更ゼロ)

sandbox 内に Node.js でローカルポートフォワーダを起動し、`ws` の直接接続をプロキシ経由の HTTP Upgrade に変換する。

```
ws → localhost:6505 (トンネル) → proxy:3128 (HTTP Upgrade) → host Godot:6505
```

#### トンネルスクリプト

```bash
nohup node -e '
const net = require("net");
const server = net.createServer((c) => {
  c.once("data", (d) => {
    const s = net.connect(3128, "host.docker.internal", () => {
      s.write(d.toString().replace("GET /", "GET http://host.docker.internal:6505/"));
      c.pipe(s); s.pipe(c);
    });
    s.on("error", () => c.destroy());
    c.on("error", () => s.destroy());
  });
});
server.listen(6505, "127.0.0.1", () => console.log("Tunnel ready on 127.0.0.1:6505"));
' > /tmp/ws-tunnel.log 2>&1 &
```

**動作原理:**
1. `localhost:6505` で TCP 接続を待ち受け
2. `ws` クライアントからの最初の HTTP Upgrade リクエストを受信
3. リクエストの `GET /` を `GET http://host.docker.internal:6505/` に書き換え
4. プロキシ (`host.docker.internal:3128`) に転送
5. プロキシが Godot の WebSocket サーバーに中継
6. 以降のデータは双方向にパイプ

### 6. IPv6 デュアルスタックの影響

Godot の TCPServer はデフォルトで `*` にバインドし、macOS では IPv6 デュアルスタックソケットとして動作する:

```
$ lsof -i :6505
godot   PID user   IPv6 TCP *:6505 (LISTEN)
```

Docker VM は IPv4 (`192.168.65.254`) で接続するため、IPv6 デュアルスタックソケットへの IPv4 接続が拒否される場合がある。これは直接 TCP 接続が ECONNREFUSED になる原因の一つ。

## 検証結果

トンネル経由の MCP ツール実行結果:

```
godot_ping    → { success: true, latency_ms: 20, message: "Pong! Latency: 20ms" }
godot_connect → { connected: true, godot_version: "4.6-stable (official)", project_name: "MyGame" }
godot_status  → { connected: true, connected_clients: 1, status: "connected" }
```

## Conclusion

### E2E テスト環境の構築手順

1. **前提条件**: Godot Editor が起動し、MCP プラグインが有効 (port 6505 リッスン)

2. **macOS ホスト側** (初回のみ):
   ```bash
   docker sandbox network proxy <sandbox-name> --allow-host localhost:6505
   ```

3. **sandbox 内** (セッション開始時):
   ```bash
   # トンネル起動
   nohup node -e '...(上記スクリプト)...' > /tmp/ws-tunnel.log 2>&1 &
   ```

4. **テスト実行**: MCP ツールが `localhost:6505` に通常通り接続

### 制約事項

- sandbox セッションごとにトンネルの再起動が必要
- ネットワークポリシーの変更は sandbox 再作成時にリセットされる可能性あり
- レイテンシはプロキシ中継のため直接接続より若干大きい (初回 ~220ms、安定後 ~20ms)

### 推奨事項

- プロジェクトコードへの変更は不要 (トンネルで透過的に解決)
- 将来的に `godot-client.ts` にプロキシサポートを追加する場合は、`http-proxy-agent` パッケージの利用を検討
- `GODOT_MCP_HOST` 環境変数は既にサポートされているため、トンネル以外の環境でも柔軟に対応可能
