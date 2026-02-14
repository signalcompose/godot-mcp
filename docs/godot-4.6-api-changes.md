# Godot 4.6 API Changes

This document tracks API changes between Godot 4.3 and Godot 4.6 that affect the godot-mcp plugin.

## AnimationPlayer API

### play_backwards()

**Breaking Change**: Parameter count reduced from 3 to 2.

- **Godot 4.3**: `play_backwards(name: StringName, custom_blend: float, custom_speed: float)` - 3 parameters
- **Godot 4.6**: `play_backwards(name: StringName, custom_blend: float)` - 2 parameters only

**Migration Strategy**:
For backwards playback with custom speed, use `play()` instead:

```gdscript
# Old (Godot 4.3)
player.play_backwards(animation_name, -1, custom_speed)

# New (Godot 4.6+)
player.play(animation_name, -1, custom_speed * -1.0, true)
#                                 ^^^^^^^^^^^^^^^^  ^^^^ from_end parameter
#                                 Negative speed for backwards playback
```

**Rationale**:
- The `from_end` parameter in `play()` allows starting from the end
- Negative `custom_speed` achieves backwards playback
- This approach provides more flexibility while maintaining backward compatibility

### play()

**Enhancement**: New optional parameter added.

- **Godot 4.3**: `play(name: StringName, custom_blend: float, custom_speed: float)` - 3 parameters
- **Godot 4.6**: `play(name: StringName, custom_blend: float, custom_speed: float, from_end: bool)` - 4 parameters

**Backward Compatibility**: ✅ Yes - the new parameter is optional (defaults to `false`)

**Migration**: No changes needed for existing code.

### seek()

**Status**: No breaking changes

- **Godot 4.3**: `seek(time: float, update: bool)` - 2 parameters
- **Godot 4.6**: `seek(time: float, update: bool, update_only: bool)` - 3 parameters

**Backward Compatibility**: ✅ Yes - the new parameter is optional

## GDScript Keywords

### class_name Keyword Conflict

**Breaking Change**: Stricter keyword enforcement in Godot 4.6.

**Issue**:
`class_name` is a reserved keyword in GDScript used for class declarations:
```gdscript
class_name MyClass extends Node
```

**Godot 4.3 Behavior**:
- Lenient parsing allowed `class_name` as a variable name
- Warning may have been shown, but code would parse

**Godot 4.6 Behavior**:
- Strict parsing enforced - `class_name` cannot be used as variable name
- Parse error: `Expected loop variable name after "for"`

**Example Error**:
```
SCRIPT ERROR: Parse Error: Expected loop variable name after "for".
          at: GDScript::reload (res://addons/godot_mcp/handlers/classdb_handler.gd:9)
```

**Migration Strategy**:
Rename all variable usages from `class_name` to `cls_name` (or similar):

```gdscript
# Old (Godot 4.3) - Parse error in 4.6
for class_name in all_classes:
    if filter.is_empty() or class_name.containsn(filter):
        result.append(class_name)

# New (Godot 4.6+)
for cls_name in all_classes:
    if filter.is_empty() or cls_name.containsn(filter):
        result.append(cls_name)
```

**Important Notes**:
- Only rename **variables** named `class_name`
- Do NOT rename **string literals** like `"class_name"` in dictionary keys
- Pattern: `params.get("class_name", "")` - keep the string `"class_name"` as-is

## Godot 4.6 General Changes (Affecting Plugin)

### Quaternion Initialization

**Behavior Change**: Quaternions now default to identity (no rotation) instead of zero.

- **Impact on plugin**: None. Plugin does not manually create Quaternions.
- **Note**: Property serialization/deserialization in `node_handler.gd` is unaffected.

### Hidden Underscored Signals (#112770)

**Behavior Change**: Signals starting with `_` are now hidden from the editor.

- **Impact on plugin**: `node_handler.gd::handle_get_signal_connections()` may return fewer signals if internal signals are filtered. This is expected behavior.
- **Action needed**: None (signals are still accessible programmatically).

### Node Internal IDs (#106837)

**New Feature**: Nodes now have persistent internal IDs for safer refactoring.

- **Impact on plugin**: None. Plugin uses path-based node lookup.
- **Note**: Projects should run "Project > Tools > Upgrade Project Files" to benefit.

## New APIs (Future Implementation Candidates)

| API | Description | Relevance | Priority |
|-----|-------------|-----------|----------|
| `EditorDock` class | Specialized container for plugin docks with layout constraints | Low - plugin uses WebSocket, not editor docks | Low |
| `EditorSettings.add_shortcut()` | Register custom keyboard shortcuts | Could expose as MCP tool | Medium |
| ObjectDB snapshots (#97210) | Live object tracking and diff comparison | Useful for debugging tools | Medium |
| Debugger Step Out (#97758) | New debugging capability | Enhancement for runtime tools | Low |
| IK Framework (TwoBoneIK3D, etc.) | New IK modifier nodes | Auto-supported via ClassDB tools | N/A |

## Implementation Notes

### Applied Fixes (Status: Complete)

1. **godot-plugin/addons/godot_mcp/handlers/animation_handler.gd** ✅
   - `play_backwards()` replaced with `play()` + negative speed + `from_end=true`

2. **godot-plugin/addons/godot_mcp/handlers/classdb_handler.gd** ✅
   - All `class_name` variables renamed to `cls_name`
   - Dictionary key strings `"class_name"` preserved

3. **godot-plugin/addons/godot_mcp/handlers/script_handler.gd** ✅
   - `_get_type_name()` expanded from 17 to 39 type mappings
   - Added: Vector2i, Rect2i, Vector3i, Vector4, Vector4i, Projection, StringName, Callable, Signal, all PackedArray types
   - Consistent with `classdb_handler.gd` type coverage

### Verification Results

- **TS→GDScript method mapping**: All 95 methods verified (15 categories)
- **TypeScript build**: Clean compilation
- **TypeScript tests**: 531 passed, 5 todo
- **Godot 4.6 breaking changes review**: No additional fixes required

### Testing Strategy

1. **Load Test**: Plugin should load without parse errors in Godot 4.6
2. **Functional Test**: Animation backwards playback with custom speed
3. **Automated Tests**: All existing tests must pass
4. **Manual Verification**: Test in actual Godot 4.6 project

## References

- [Godot 4.6 Release Notes](https://godotengine.org/releases/4.6/)
- [Godot 4.6 Migration Guide](https://docs.godotengine.org/en/4.6/tutorials/migrating/upgrading_to_godot_4.6.html)
- [Godot 4.6 AnimationPlayer Source](https://github.com/godotengine/godot/blob/4.6-stable/scene/animation/animation_player.h)
- [Issue #16: Godot 4.6 Compatibility Issues](https://github.com/signalcompose/godot-mcp/issues/16)
- [Godot 4.6 Documentation](https://docs.godotengine.org/en/4.6/)
- [GDQuest: What changes for you in 4.6](https://www.gdquest.com/library/godot_4_6_workflow_changes/)

## Version Requirements

After these changes:
- **Minimum Godot Version**: 4.6
- **Backward Compatibility**: Not maintained for Godot 4.3-4.5
- **Reason**: API breaking changes require different code paths

If backward compatibility is needed in the future, version detection could be implemented:
```gdscript
var godot_version = Engine.get_version_info()
if godot_version.major == 4 and godot_version.minor >= 6:
    # Godot 4.6+ API
    player.play(animation_name, -1, custom_speed * -1.0, true)
else:
    # Godot 4.3-4.5 API
    player.play_backwards(animation_name, -1, custom_speed)
```

However, this is not implemented in the current version for simplicity.
