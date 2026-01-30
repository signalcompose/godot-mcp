@tool
extends Node

func handle_list(params: Dictionary) -> Dictionary:
	var filter_path = params.get("path", "res://")

	if not filter_path.begins_with("res://"):
		filter_path = "res://" + filter_path

	var scripts = []
	var dir = DirAccess.open(filter_path)
	if not dir:
		return {"error": "Failed to open directory: %s" % filter_path}

	_scan_scripts(dir, filter_path.trim_prefix("res://"), scripts)

	return {"result": {"scripts": scripts}}

func _scan_scripts(dir: DirAccess, path: String, scripts: Array) -> void:
	dir.list_dir_begin()
	var file_name = dir.get_next()

	while file_name != "":
		if file_name.begins_with("."):
			file_name = dir.get_next()
			continue

		if dir.current_is_dir():
			var subdir = DirAccess.open("res://" + path + file_name)
			if subdir:
				_scan_scripts(subdir, path + file_name + "/", scripts)
		else:
			if file_name.ends_with(".gd"):
				scripts.append("res://" + path + file_name)

		file_name = dir.get_next()

	dir.list_dir_end()

func handle_read(params: Dictionary) -> Dictionary:
	var path = params.get("path", "")

	if path.is_empty():
		return {"error": "Script path is required"}

	if not path.begins_with("res://"):
		path = "res://" + path

	if not FileAccess.file_exists(path):
		return {"error": "Script file not found: %s" % path}

	var file = FileAccess.open(path, FileAccess.READ)
	if not file:
		return {"error": "Failed to open script: %s" % path}

	var content = file.get_as_text()
	file.close()

	var metadata = _parse_script_metadata(content)

	return {"result": {
		"path": path,
		"content": content,
		"class_name": metadata.class_name,
		"extends_class": metadata.extends_class,
		"functions": metadata.functions,
		"signals": metadata.signals,
		"properties": metadata.properties
	}}

func _parse_script_metadata(content: String) -> Dictionary:
	var result = {
		"class_name": "",
		"extends_class": "",
		"functions": [],
		"signals": [],
		"properties": []
	}

	var lines = content.split("\n")
	for line in lines:
		line = line.strip_edges()

		if line.begins_with("class_name "):
			result.class_name = line.substr(11).strip_edges()
		elif line.begins_with("extends "):
			result.extends_class = line.substr(8).strip_edges()
		elif line.begins_with("func "):
			var func_match = line.substr(5)
			var paren_pos = func_match.find("(")
			if paren_pos > 0:
				result.functions.append(func_match.substr(0, paren_pos))
		elif line.begins_with("signal "):
			var signal_match = line.substr(7)
			var paren_pos = signal_match.find("(")
			if paren_pos > 0:
				result.signals.append(signal_match.substr(0, paren_pos))
			else:
				result.signals.append(signal_match.strip_edges())
		elif line.begins_with("var ") or line.begins_with("@export var "):
			var var_line = line
			if line.begins_with("@export"):
				var_line = line.substr(line.find("var ") + 4)
			else:
				var_line = line.substr(4)

			var equals_pos = var_line.find("=")
			var colon_pos = var_line.find(":")
			var end_pos = var_line.length()

			if equals_pos > 0:
				end_pos = equals_pos
			if colon_pos > 0 and colon_pos < end_pos:
				end_pos = colon_pos

			var prop_name = var_line.substr(0, end_pos).strip_edges()
			if not prop_name.is_empty():
				result.properties.append(prop_name)

	return result

func handle_create(params: Dictionary) -> Dictionary:
	var path = params.get("path", "")
	var extends_class = params.get("extends_class", "Node")
	var class_name_param = params.get("class_name", "")
	var content = params.get("content", "")

	if path.is_empty():
		return {"error": "Script path is required"}

	if not path.begins_with("res://"):
		path = "res://" + path

	if not path.ends_with(".gd"):
		path += ".gd"

	if FileAccess.file_exists(path):
		return {"error": "Script file already exists: %s" % path}

	# Create directory if needed
	var dir_path = path.get_base_dir()
	if not DirAccess.dir_exists_absolute(dir_path):
		var dir = DirAccess.open("res://")
		if dir:
			dir.make_dir_recursive(dir_path.trim_prefix("res://"))

	# Generate content if not provided
	if content.is_empty():
		content = "extends %s\n" % extends_class
		if not class_name_param.is_empty():
			content += "class_name %s\n" % class_name_param
		content += "\n\n"
		content += "func _ready() -> void:\n"
		content += "\tpass\n"

	var file = FileAccess.open(path, FileAccess.WRITE)
	if not file:
		return {"error": "Failed to create script: %s" % path}

	file.store_string(content)
	file.close()

	return {"result": {
		"path": path,
		"extends_class": extends_class,
		"class_name": class_name_param
	}}

func handle_modify(params: Dictionary) -> Dictionary:
	var path = params.get("path", "")
	var content = params.get("content", "")

	if path.is_empty():
		return {"error": "Script path is required"}

	if not path.begins_with("res://"):
		path = "res://" + path

	if not FileAccess.file_exists(path):
		return {"error": "Script file not found: %s" % path}

	var file = FileAccess.open(path, FileAccess.WRITE)
	if not file:
		return {"error": "Failed to open script for writing: %s" % path}

	file.store_string(content)
	file.close()

	return {"result": {"path": path, "success": true}}

func handle_get_metadata(params: Dictionary) -> Dictionary:
	var path = params.get("path", "")

	if path.is_empty():
		return {"error": "Script path is required"}

	if not path.begins_with("res://"):
		path = "res://" + path

	if not FileAccess.file_exists(path):
		return {"error": "Script file not found: %s" % path}

	var file = FileAccess.open(path, FileAccess.READ)
	if not file:
		return {"error": "Failed to open script: %s" % path}

	var content = file.get_as_text()
	file.close()

	var metadata = _parse_script_metadata(content)
	metadata["path"] = path
	metadata["line_count"] = content.split("\n").size()

	return {"result": metadata}

func handle_add_function(params: Dictionary) -> Dictionary:
	var path = params.get("path", "")
	var function_name = params.get("function_name", "")
	var parameters = params.get("parameters", "")
	var return_type = params.get("return_type", "void")
	var body = params.get("body", "pass")

	if path.is_empty():
		return {"error": "Script path is required"}

	if function_name.is_empty():
		return {"error": "Function name is required"}

	if not path.begins_with("res://"):
		path = "res://" + path

	if not FileAccess.file_exists(path):
		return {"error": "Script file not found: %s" % path}

	var file = FileAccess.open(path, FileAccess.READ)
	if not file:
		return {"error": "Failed to open script: %s" % path}

	var content = file.get_as_text()
	file.close()

	# Build function definition
	var func_def = "\n\nfunc %s(%s)" % [function_name, parameters]
	if not return_type.is_empty() and return_type != "void":
		func_def += " -> %s" % return_type
	else:
		func_def += " -> void"
	func_def += ":\n"

	# Add body with indentation
	for line in body.split("\n"):
		func_def += "\t%s\n" % line

	content += func_def

	file = FileAccess.open(path, FileAccess.WRITE)
	if not file:
		return {"error": "Failed to write to script: %s" % path}

	file.store_string(content)
	file.close()

	return {"result": {
		"path": path,
		"function_name": function_name,
		"success": true
	}}
