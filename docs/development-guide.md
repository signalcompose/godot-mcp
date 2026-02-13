# Development Guide

## Development Principles

This project follows three core principles:

### 1. DDD (Documentation Driven Development)

- **Documentation First**: Update docs before or with implementation
- **Single Source of Truth**: Documentation defines expected behavior
- **Sync Required**: Code and docs must always match

### 2. TDD (Test Driven Development)

- **Red**: Write failing test first
- **Green**: Implement minimum code to pass
- **Refactor**: Clean up while keeping tests green

### 3. DRY (Don't Repeat Yourself)

- Extract common logic into shared utilities
- Use consistent patterns across handlers
- Avoid copy-paste code

## Development Setup

### Prerequisites

- Node.js 20+
- npm 10+
- Godot 4.4+

### MCP Server Setup

```bash
cd plugins/godot-mcp/mcp-server
npm install
npm run build
```

### Godot Plugin Setup

1. Symlink or copy `godot-plugin/addons/godot_mcp/` to your Godot project
2. Enable plugin in Project Settings > Plugins

### Testing Environment

Use `test-project/` for development testing:

```bash
# 1. Open Godot Editor with test-project
# 2. Enable the plugin
# 3. Run MCP server
npm start
```

## Code Style

### TypeScript (MCP Server)

```typescript
// File naming: kebab-case
// src/tools/project-tools.ts

// Variables and functions: camelCase
const projectPath = getProjectPath();
async function listScenes(params: ListScenesParams): Promise<SceneList> {
  // ...
}

// Classes and interfaces: PascalCase
interface SceneNode {
  name: string;
  type: string;
  children?: SceneNode[];
}

// Constants: UPPER_SNAKE_CASE
const DEFAULT_PORT = 6505;

// Imports: .js extension required
import { getGodotClient } from './godot-client.js';

// Use Zod for parameter validation
const paramsSchema = z.object({
  path: z.string().optional(),
});
```

### GDScript (Godot Plugin)

```gdscript
# File naming: snake_case
# handlers/scene_handler.gd

# Variables and functions: snake_case
var scene_path: String = ""

func handle_list(params: Dictionary) -> Dictionary:
    # ...
    pass

# Classes: PascalCase
class_name SceneHandler

# Use @tool for editor plugins
@tool
extends Node

# Handler return format
func handle_action(params: Dictionary) -> Dictionary:
    # Success
    return {"result": {"data": "value"}}

    # Error
    return {"error": "Error message"}
```

## Adding New Tools

### Step 1: Define in MCP Server

Create or update file in `mcp-server/src/tools/`:

```typescript
// src/tools/new-category.ts
import { z } from 'zod';
import { getGodotClient } from '../godot-client.js';

export const newCategoryTools = {
  new_tool: {
    description: 'Description of what this tool does',
    parameters: z.object({
      required_param: z.string().describe('Parameter description'),
      optional_param: z.number().optional().describe('Optional parameter'),
    }),
    execute: async (params: { required_param: string; optional_param?: number }) => {
      const client = getGodotClient();
      return await client.sendRequest('new_category.action', params);
    },
  },
};
```

### Step 2: Register in index.ts

```typescript
import { newCategoryTools } from './tools/new-category.js';

const allTools = {
  // ...existing tools
  ...newCategoryTools,
};
```

### Step 3: Create Godot Handler

Create `godot-plugin/addons/godot_mcp/handlers/new_category_handler.gd`:

```gdscript
@tool
extends Node

func handle_action(params: Dictionary) -> Dictionary:
    var required_param = params.get("required_param", "")
    var optional_param = params.get("optional_param", 0)

    # Implementation

    return {"result": {"status": "success"}}
```

### Step 4: Register Handler in plugin.gd

Add handler loading in `_register_handlers()`:

```gdscript
if ResourceLoader.exists(handlers_path + "new_category_handler.gd"):
    var handler = load(handlers_path + "new_category_handler.gd").new()
    handler.name = "NewCategoryHandler"
    add_child(handler)
    command_handlers["new_category"] = handler
```

### Step 5: Update Documentation

1. Add to `docs/specifications.md`
2. Update `README.md` if user-facing

## Build and Test

### Build Commands

```bash
# Build TypeScript
npm run build

# Watch mode (auto-rebuild)
npm run dev

# Run server
npm start
```

### Test Suite

The project includes **234 unit tests** using Vitest:

```
mcp-server/tests/
├── errors.test.ts          # Error handling tests
├── godot-client.test.ts    # WebSocket client tests
├── validation.test.ts      # Validation tests
└── tools/
    ├── connection.test.ts  # Connection tool tests
    ├── node.test.ts        # Node operation tests (41 tests)
    ├── project.test.ts     # Project operation tests
    ├── runtime.test.ts     # Runtime operation tests
    ├── scene.test.ts       # Scene operation tests
    └── script.test.ts      # Script operation tests (49 tests)
```

**Test Commands**:
```bash
npm run test        # Watch mode
npm run test:run    # Run once
npm run test:coverage  # With coverage report
```

### Code Quality Tools

- **ESLint**: TypeScript linter (flat config)
- **Prettier**: Code formatter
- **TypeScript**: Strict mode enabled

### Automation

- **Husky**: Pre-commit hooks
  - lint-staged (ESLint + Prettier)
  - Type checking
  - Test execution
  - Build verification

- **GitHub Actions**: CI/CD pipeline
  - lint, format check, typecheck
  - Test execution
  - Build verification

### Branch Protection

- Direct push to main branch is prohibited
- CI must pass
- PR review required (admin can bypass)

### Manual Testing

1. Start Godot Editor with test-project
2. Enable plugin
3. Run `npm start`
4. Test with Claude Code or MCP client

## Troubleshooting

### Connection Issues

```bash
# Check if port is in use
lsof -i :6505

# Test WebSocket connection
wscat -c ws://localhost:6505
```

### Build Errors

```bash
# Clean and rebuild
rm -rf dist/
npm run build
```

### Godot Plugin Errors

Check Godot Output panel for GDScript errors.

## Commit Guidelines

### Commit Message Format

```
type(scope): subject in English

Body in Japanese (optional)
- 変更内容1
- 変更内容2

Footer (optional)
Closes #123
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `refactor`: Code refactoring
- `test`: Tests
- `chore`: Build, CI, etc.

### Example

```
feat(scene): add scene structure reading

シーン構造の読み取り機能を追加
- ノードツリーの再帰的な取得
- プロパティのシリアライズ対応

Closes #42
```
