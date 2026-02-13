@tool
extends Node

## Animation handler for Godot MCP plugin
##
## Provides tools for controlling AnimationPlayer nodes in the editor.
## Compatible with Godot 4.6+ API.

func _get_edited_scene_root() -> Node:
	var plugin = Engine.get_meta("GodotMCPPlugin") if Engine.has_meta("GodotMCPPlugin") else null
	if not plugin:
		return null
	var editor_interface = plugin.get_editor_interface()
	return editor_interface.get_edited_scene_root()

func _find_node_by_path(root: Node, path: String) -> Node:
	if path == "." or path == root.name:
		return root
	if path.begins_with("./"):
		path = path.substr(2)
	return root.get_node_or_null(path)

func _get_animation_player(node_path: String) -> AnimationPlayer:
	var root = _get_edited_scene_root()
	if not root:
		return null

	var node = _find_node_by_path(root, node_path)
	if not node:
		return null

	if node is AnimationPlayer:
		return node

	return null

## Plays an animation on an AnimationPlayer node.
##
## Supports both forward and backward playback with custom speed.
## In Godot 4.6+, play_backwards() only accepts 2 parameters (name, blend).
## For backwards playback with custom speed, this handler uses play() with
## negative speed and from_end=true parameter.
##
## @param params.node_path: Path to the AnimationPlayer node
## @param params.animation_name: Name of the animation to play
## @param params.backwards: Whether to play backwards (default: false)
## @param params.custom_speed: Speed multiplier (default: 1.0)
## @return Dictionary with result or error
func handle_play(params: Dictionary) -> Dictionary:
	var node_path = params.get("node_path", "")
	var animation_name = params.get("animation_name", "")
	var backwards = params.get("backwards", false)
	var custom_speed = params.get("custom_speed", 1.0)

	if node_path.is_empty():
		return {"error": "Node path is required"}

	if animation_name.is_empty():
		return {"error": "Animation name is required"}

	var player = _get_animation_player(node_path)
	if not player:
		return {"error": "AnimationPlayer not found at: %s" % node_path}

	if not player.has_animation(animation_name):
		return {"error": "Animation not found: %s" % animation_name}

	if backwards:
		# Godot 4.6: play_backwards() only accepts 2 parameters (name, blend)
		# Use play() with negative speed and from_end=true for custom speed
		player.play(animation_name, -1, custom_speed * -1.0, true)
	else:
		player.play(animation_name, -1, custom_speed)

	return {"result": {
		"node_path": str(player.get_path()),
		"animation": animation_name,
		"backwards": backwards,
		"speed": custom_speed,
		"playing": true
	}}

func handle_stop(params: Dictionary) -> Dictionary:
	var node_path = params.get("node_path", "")
	var keep_state = params.get("keep_state", false)

	if node_path.is_empty():
		return {"error": "Node path is required"}

	var player = _get_animation_player(node_path)
	if not player:
		return {"error": "AnimationPlayer not found at: %s" % node_path}

	var was_playing = player.is_playing()
	var current_animation = player.current_animation

	player.stop(keep_state)

	return {"result": {
		"node_path": str(player.get_path()),
		"was_playing": was_playing,
		"stopped_animation": current_animation,
		"keep_state": keep_state
	}}

func handle_pause(params: Dictionary) -> Dictionary:
	var node_path = params.get("node_path", "")
	var paused = params.get("paused", true)
	var restore_speed = params.get("restore_speed", -1.0)  # -1 means use default (1.0)

	if node_path.is_empty():
		return {"error": "Node path is required"}

	var player = _get_animation_player(node_path)
	if not player:
		return {"error": "AnimationPlayer not found at: %s" % node_path}

	# AnimationPlayer doesn't have a direct pause method
	# We use the speed_scale or process mode
	var original_speed_scale = player.speed_scale
	if paused:
		# Only warn if using a custom speed (not 0.0 or 1.0)
		if player.speed_scale != 0.0 and player.speed_scale != 1.0:
			push_warning("[Godot MCP] Pausing animation resets speed_scale to 0 (was: %f)" % player.speed_scale)
		player.speed_scale = 0.0
	else:
		# Use restore_speed if provided, otherwise default to 1.0
		if restore_speed > 0:
			player.speed_scale = restore_speed
		else:
			player.speed_scale = 1.0

	var result = {
		"node_path": str(player.get_path()),
		"paused": paused,
		"current_animation": player.current_animation,
		"speed_scale": player.speed_scale
	}
	# Include original speed_scale when pausing so caller can restore it
	if paused and original_speed_scale != 0.0 and original_speed_scale != 1.0:
		result["original_speed_scale"] = original_speed_scale
		result["note"] = "Original speed_scale was %f. Pass restore_speed=%f when unpausing to restore." % [original_speed_scale, original_speed_scale]

	return {"result": result}

func handle_get_animations(params: Dictionary) -> Dictionary:
	var node_path = params.get("node_path", "")

	if node_path.is_empty():
		return {"error": "Node path is required"}

	var player = _get_animation_player(node_path)
	if not player:
		return {"error": "AnimationPlayer not found at: %s" % node_path}

	var animations = player.get_animation_list()
	var result = []
	var warnings = []

	for anim_name in animations:
		var anim = player.get_animation(anim_name)
		if not anim:
			push_warning("[Godot MCP] Could not retrieve animation: %s" % anim_name)
			warnings.append("Could not retrieve animation: %s" % anim_name)
			continue
		result.append({
			"name": anim_name,
			"length": anim.length,
			"loop_mode": anim.loop_mode,
			"step": anim.step
		})

	var response = {
		"node_path": str(player.get_path()),
		"animations": result,
		"count": result.size(),
		"current_animation": player.current_animation,
		"is_playing": player.is_playing()
	}

	if not warnings.is_empty():
		response["warnings"] = warnings

	return {"result": response}

func handle_seek(params: Dictionary) -> Dictionary:
	var node_path = params.get("node_path", "")
	var position = params.get("position", 0.0)
	var update = params.get("update", true)

	if node_path.is_empty():
		return {"error": "Node path is required"}

	var player = _get_animation_player(node_path)
	if not player:
		return {"error": "AnimationPlayer not found at: %s" % node_path}

	player.seek(position, update)

	return {"result": {
		"node_path": str(player.get_path()),
		"position": position,
		"current_animation": player.current_animation,
		"updated": update
	}}
