@tool
extends Node

var _is_running := false
var _debug_output: Array[String] = []
var _running_scene_path := ""

func _get_editor_interface() -> EditorInterface:
	var plugin = Engine.get_meta("GodotMCPPlugin") if Engine.has_meta("GodotMCPPlugin") else null
	if plugin:
		return plugin.get_editor_interface()
	return null

func handle_run_project(params: Dictionary) -> Dictionary:
	var debug = params.get("debug", true)

	var editor_interface = _get_editor_interface()
	if not editor_interface:
		return {"error": "EditorInterface not available"}

	# Play the project
	editor_interface.play_main_scene()

	_is_running = true
	_running_scene_path = ProjectSettings.get_setting("application/run/main_scene", "")
	_debug_output.clear()

	return {"result": {
		"running": true,
		"scene": _running_scene_path,
		"debug": debug
	}}

func handle_run_scene(params: Dictionary) -> Dictionary:
	var path = params.get("path", "")
	var debug = params.get("debug", true)

	if path.is_empty():
		return {"error": "Scene path is required"}

	if not path.begins_with("res://"):
		path = "res://" + path

	if not FileAccess.file_exists(path):
		return {"error": "Scene file not found: %s" % path}

	var editor_interface = _get_editor_interface()
	if not editor_interface:
		return {"error": "EditorInterface not available"}

	# Play the specific scene
	editor_interface.play_custom_scene(path)

	_is_running = true
	_running_scene_path = path
	_debug_output.clear()

	return {"result": {
		"running": true,
		"scene": path,
		"debug": debug
	}}

func handle_stop(_params: Dictionary) -> Dictionary:
	var editor_interface = _get_editor_interface()
	if not editor_interface:
		return {"error": "EditorInterface not available"}

	if not editor_interface.is_playing_scene():
		return {"result": {
			"was_running": false,
			"message": "No project was running"
		}}

	editor_interface.stop_playing_scene()
	_is_running = false
	_running_scene_path = ""

	return {"result": {
		"was_running": true,
		"stopped": true
	}}

func handle_status(_params: Dictionary) -> Dictionary:
	var editor_interface = _get_editor_interface()
	if not editor_interface:
		return {"error": "EditorInterface not available"}

	var is_playing = editor_interface.is_playing_scene()

	return {"result": {
		"running": is_playing,
		"scene": _running_scene_path if is_playing else "",
		"debug_lines": _debug_output.size()
	}}

func handle_get_debug_output(params: Dictionary) -> Dictionary:
	var lines = params.get("lines", 100)

	var output = _debug_output
	if output.size() > lines:
		output = output.slice(-lines)

	return {"result": {
		"output": output,
		"total_lines": _debug_output.size(),
		"returned_lines": output.size()
	}}

func handle_reload_scene(_params: Dictionary) -> Dictionary:
	var editor_interface = _get_editor_interface()
	if not editor_interface:
		return {"error": "EditorInterface not available"}

	if not editor_interface.is_playing_scene():
		return {"error": "No project is currently running"}

	# Get current scene and restart
	var current_scene = _running_scene_path
	editor_interface.stop_playing_scene()

	# Small delay before restarting
	await get_tree().create_timer(0.1).timeout

	if current_scene.is_empty():
		editor_interface.play_main_scene()
	else:
		editor_interface.play_custom_scene(current_scene)

	return {"result": {
		"reloaded": true,
		"scene": current_scene
	}}

# Called to add debug output (can be connected to Engine.print signals if needed)
func _add_debug_output(message: String) -> void:
	_debug_output.append(message)
	# Keep only last 1000 lines
	if _debug_output.size() > 1000:
		_debug_output = _debug_output.slice(-1000)
