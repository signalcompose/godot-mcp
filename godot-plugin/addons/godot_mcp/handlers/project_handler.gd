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
			var subdir = DirAccess.open("res://" + path + file_name)
			if subdir:
				_scan_resources(subdir, path + file_name + "/", resources, filter_type)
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
