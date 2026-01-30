@tool
extends Node

func handle_get_info(_params: Dictionary) -> Dictionary:
	var project_name = ProjectSettings.get_setting("application/config/name", "Untitled Project")
	var project_version = ProjectSettings.get_setting("application/config/version", "1.0.0")
	var project_path = ProjectSettings.globalize_path("res://")

	var version_info = Engine.get_version_info()
	var godot_version = "%s.%s.%s" % [
		version_info.get("major", 0),
		version_info.get("minor", 0),
		version_info.get("patch", 0)
	]

	var plugin = Engine.get_meta("GodotMCPPlugin") if Engine.has_meta("GodotMCPPlugin") else null
	var current_scene = ""
	if plugin:
		var editor_interface = plugin.get_editor_interface()
		var edited_scene_root = editor_interface.get_edited_scene_root()
		if edited_scene_root:
			current_scene = edited_scene_root.scene_file_path

	return {"result": {
		"project_name": project_name,
		"project_version": project_version,
		"project_path": project_path,
		"godot_version": godot_version,
		"current_scene": current_scene
	}}

func handle_list_resources(params: Dictionary) -> Dictionary:
	var filter_type = params.get("type", "")
	var filter_path = params.get("path", "res://")

	if not filter_path.begins_with("res://"):
		filter_path = "res://" + filter_path

	var resources = {
		"scenes": [],
		"scripts": [],
		"textures": [],
		"audio": [],
		"resources": [],
		"other": []
	}

	var dir = DirAccess.open(filter_path)
	if not dir:
		return {"error": "Failed to open directory: %s" % filter_path}

	_scan_resources(dir, filter_path.trim_prefix("res://"), resources, filter_type)

	return {"result": resources}

func _scan_resources(dir: DirAccess, path: String, resources: Dictionary, filter_type: String) -> void:
	dir.list_dir_begin()
	var file_name = dir.get_next()

	while file_name != "":
		if file_name.begins_with("."):
			file_name = dir.get_next()
			continue

		if dir.current_is_dir():
			var subdir_path = "res://" + path + file_name
			var subdir = DirAccess.open(subdir_path)
			if subdir:
				_scan_resources(subdir, path + file_name + "/", resources, filter_type)
			else:
				push_warning("[Godot MCP] Could not open directory: %s" % subdir_path)
		else:
			var file_path = "res://" + path + file_name
			var ext = file_name.get_extension().to_lower()

			if not filter_type.is_empty() and ext != filter_type:
				file_name = dir.get_next()
				continue

			# Categorize by extension
			if ext == "tscn" or ext == "scn":
				resources["scenes"].append(file_path)
			elif ext == "gd" or ext == "cs":
				resources["scripts"].append(file_path)
			elif ext in ["png", "jpg", "jpeg", "webp", "svg"]:
				resources["textures"].append(file_path)
			elif ext in ["wav", "ogg", "mp3"]:
				resources["audio"].append(file_path)
			elif ext in ["tres", "res"]:
				resources["resources"].append(file_path)
			else:
				resources["other"].append(file_path)

		file_name = dir.get_next()

	dir.list_dir_end()

func handle_get_settings(params: Dictionary) -> Dictionary:
	var category = params.get("category", "")

	var settings = {}

	if category.is_empty() or category == "application":
		settings["application"] = {
			"name": ProjectSettings.get_setting("application/config/name", ""),
			"version": ProjectSettings.get_setting("application/config/version", ""),
			"main_scene": ProjectSettings.get_setting("application/run/main_scene", "")
		}

	if category.is_empty() or category == "display":
		settings["display"] = {
			"width": ProjectSettings.get_setting("display/window/size/viewport_width", 1024),
			"height": ProjectSettings.get_setting("display/window/size/viewport_height", 600),
			"mode": ProjectSettings.get_setting("display/window/size/mode", 0),
			"resizable": ProjectSettings.get_setting("display/window/size/resizable", true)
		}

	if category.is_empty() or category == "physics":
		settings["physics"] = {
			"2d_gravity": ProjectSettings.get_setting("physics/2d/default_gravity", 980),
			"3d_gravity": ProjectSettings.get_setting("physics/3d/default_gravity", 9.8)
		}

	if category.is_empty() or category == "rendering":
		settings["rendering"] = {
			"renderer": ProjectSettings.get_setting("rendering/renderer/rendering_method", ""),
			"msaa_2d": ProjectSettings.get_setting("rendering/anti_aliasing/quality/msaa_2d", 0),
			"msaa_3d": ProjectSettings.get_setting("rendering/anti_aliasing/quality/msaa_3d", 0)
		}

	return {"result": settings}

func _get_editor_interface() -> EditorInterface:
	var plugin = Engine.get_meta("GodotMCPPlugin") if Engine.has_meta("GodotMCPPlugin") else null
	if not plugin:
		return null
	return plugin.get_editor_interface()

func _get_edited_scene_root() -> Node:
	var editor_interface = _get_editor_interface()
	if not editor_interface:
		return null
	return editor_interface.get_edited_scene_root()

func _find_node_by_path(root: Node, path: String) -> Node:
	if path == "." or path == root.name:
		return root
	if path.begins_with("./"):
		path = path.substr(2)
	return root.get_node_or_null(path)

func handle_save_all_scenes(_params: Dictionary) -> Dictionary:
	var editor_interface = _get_editor_interface()
	if not editor_interface:
		return {"error": "Editor interface not available"}

	editor_interface.save_all_scenes()

	return {"result": {
		"success": true,
		"message": "All scenes saved"
	}}

func handle_select_node_in_editor(params: Dictionary) -> Dictionary:
	var node_path = params.get("node_path", "")

	if node_path.is_empty():
		return {"error": "Node path is required"}

	var editor_interface = _get_editor_interface()
	if not editor_interface:
		return {"error": "Editor interface not available"}

	var root = _get_edited_scene_root()
	if not root:
		return {"error": "No scene is currently being edited"}

	var node = _find_node_by_path(root, node_path)
	if not node:
		return {"error": "Node not found: %s" % node_path}

	# Edit the node (opens in inspector)
	editor_interface.edit_node(node)

	# Also select it in the scene tree
	var selection = editor_interface.get_selection()
	if selection:
		selection.clear()
		selection.add_node(node)

	return {"result": {
		"selected": str(node.get_path()),
		"node_name": node.name,
		"node_type": node.get_class()
	}}

func handle_reload_scene_from_disk(params: Dictionary) -> Dictionary:
	var path = params.get("path", "")

	if path.is_empty():
		return {"error": "Scene path is required"}

	if not path.begins_with("res://"):
		path = "res://" + path

	if not FileAccess.file_exists(path):
		return {"error": "Scene file not found: %s" % path}

	var editor_interface = _get_editor_interface()
	if not editor_interface:
		return {"error": "Editor interface not available"}

	editor_interface.reload_scene_from_path(path)

	return {"result": {
		"path": path,
		"reloaded": true
	}}

func handle_get_editor_setting(params: Dictionary) -> Dictionary:
	var setting = params.get("setting", "")

	if setting.is_empty():
		return {"error": "Setting path is required"}

	var editor_interface = _get_editor_interface()
	if not editor_interface:
		return {"error": "Editor interface not available"}

	var settings = editor_interface.get_editor_settings()
	if not settings:
		return {"error": "Could not access editor settings"}

	var value = settings.get_setting(setting)

	return {"result": {
		"setting": setting,
		"value": value,
		"has_setting": settings.has_setting(setting)
	}}

func handle_set_editor_setting(params: Dictionary) -> Dictionary:
	var setting = params.get("setting", "")
	var value = params.get("value", null)

	if setting.is_empty():
		return {"error": "Setting path is required"}

	var editor_interface = _get_editor_interface()
	if not editor_interface:
		return {"error": "Editor interface not available"}

	var settings = editor_interface.get_editor_settings()
	if not settings:
		return {"error": "Could not access editor settings"}

	settings.set_setting(setting, value)

	return {"result": {
		"setting": setting,
		"value": value,
		"success": true
	}}

func handle_get_input_actions(_params: Dictionary) -> Dictionary:
	var actions = InputMap.get_actions()
	var result = []

	for action in actions:
		# Skip built-in UI actions unless they've been modified
		if str(action).begins_with("ui_"):
			continue

		var events = InputMap.action_get_events(action)
		var event_list = []
		for event in events:
			if event is InputEventKey:
				event_list.append({
					"type": "key",
					"keycode": OS.get_keycode_string(event.keycode)
				})
			elif event is InputEventMouseButton:
				event_list.append({
					"type": "mouse_button",
					"button_index": event.button_index
				})
			elif event is InputEventJoypadButton:
				event_list.append({
					"type": "joypad_button",
					"button_index": event.button_index
				})
			elif event is InputEventJoypadMotion:
				event_list.append({
					"type": "joypad_motion",
					"axis": event.axis,
					"axis_value": event.axis_value
				})

		result.append({
			"name": str(action),
			"deadzone": InputMap.action_get_deadzone(action),
			"events": event_list
		})

	return {"result": {
		"actions": result,
		"count": result.size()
	}}

func handle_add_input_action(params: Dictionary) -> Dictionary:
	var action_name = params.get("action_name", "")
	var deadzone = params.get("deadzone", 0.5)

	if action_name.is_empty():
		return {"error": "Action name is required"}

	if InputMap.has_action(action_name):
		return {"error": "Action already exists: %s" % action_name}

	InputMap.add_action(action_name, deadzone)

	# Also add to project settings so it persists
	var action_setting = "input/%s" % action_name
	ProjectSettings.set_setting(action_setting, {
		"deadzone": deadzone,
		"events": []
	})

	return {"result": {
		"action_name": action_name,
		"deadzone": deadzone,
		"created": true
	}}
