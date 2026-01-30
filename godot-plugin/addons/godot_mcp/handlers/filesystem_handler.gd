@tool
extends Node

func _get_editor_interface() -> EditorInterface:
	var plugin = Engine.get_meta("GodotMCPPlugin") if Engine.has_meta("GodotMCPPlugin") else null
	if not plugin:
		return null
	return plugin.get_editor_interface()

func _get_editor_filesystem() -> EditorFileSystem:
	var editor_interface = _get_editor_interface()
	if not editor_interface:
		return null
	return editor_interface.get_resource_filesystem()

func handle_scan(_params: Dictionary) -> Dictionary:
	var filesystem = _get_editor_filesystem()
	if not filesystem:
		return {"error": "Could not access EditorFileSystem"}

	filesystem.scan()

	return {"result": {
		"initiated": true,
		"message": "Filesystem scan initiated",
		"note": "Scan runs asynchronously. Check editor for completion status."
	}}

func handle_reimport(params: Dictionary) -> Dictionary:
	var paths = params.get("paths", [])

	if paths.is_empty():
		return {"error": "At least one path is required"}

	var filesystem = _get_editor_filesystem()
	if not filesystem:
		return {"error": "Could not access EditorFileSystem"}

	# Validate paths exist
	var valid_paths = []
	var invalid_paths = []
	for path in paths:
		if not path.begins_with("res://"):
			path = "res://" + path
		if FileAccess.file_exists(path):
			valid_paths.append(path)
		else:
			invalid_paths.append(path)

	if valid_paths.is_empty():
		return {"error": "None of the specified files exist: %s" % str(invalid_paths)}

	filesystem.reimport_files(valid_paths)

	var result = {
		"success": true,
		"reimported": valid_paths,
		"count": valid_paths.size()
	}

	if not invalid_paths.is_empty():
		result["not_found"] = invalid_paths

	return {"result": result}

func handle_get_file_type(params: Dictionary) -> Dictionary:
	var path = params.get("path", "")

	if path.is_empty():
		return {"error": "File path is required"}

	if not path.begins_with("res://"):
		path = "res://" + path

	var filesystem = _get_editor_filesystem()
	if not filesystem:
		return {"error": "Could not access EditorFileSystem"}

	if not FileAccess.file_exists(path):
		return {"error": "File not found: %s" % path}

	var file_type = filesystem.get_file_type(path)

	return {"result": {
		"path": path,
		"type": file_type
	}}

func handle_update_file(params: Dictionary) -> Dictionary:
	var path = params.get("path", "")

	if path.is_empty():
		return {"error": "File path is required"}

	if not path.begins_with("res://"):
		path = "res://" + path

	var filesystem = _get_editor_filesystem()
	if not filesystem:
		return {"error": "Could not access EditorFileSystem"}

	if not FileAccess.file_exists(path):
		return {"error": "File not found: %s" % path}

	filesystem.update_file(path)

	return {"result": {
		"success": true,
		"path": path,
		"message": "File update notification sent"
	}}
