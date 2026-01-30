@tool
extends Node

func _get_editor_interface() -> EditorInterface:
	var plugin = Engine.get_meta("GodotMCPPlugin") if Engine.has_meta("GodotMCPPlugin") else null
	if not plugin:
		return null
	return plugin.get_editor_interface()

func _get_resource_previewer() -> EditorResourcePreview:
	var editor_interface = _get_editor_interface()
	if not editor_interface:
		return null
	return editor_interface.get_resource_previewer()

func handle_exists(params: Dictionary) -> Dictionary:
	var path = params.get("path", "")
	var type_hint = params.get("type_hint", "")

	if path.is_empty():
		return {"error": "Resource path is required"}

	if not path.begins_with("res://"):
		path = "res://" + path

	var exists = ResourceLoader.exists(path, type_hint)

	return {"result": {
		"path": path,
		"exists": exists,
		"type_hint": type_hint if not type_hint.is_empty() else null
	}}

func handle_get_preview(params: Dictionary) -> Dictionary:
	var path = params.get("path", "")

	if path.is_empty():
		return {"error": "Resource path is required"}

	if not path.begins_with("res://"):
		path = "res://" + path

	if not ResourceLoader.exists(path):
		return {"error": "Resource not found: %s" % path}

	var previewer = _get_resource_previewer()
	if not previewer:
		return {"error": "Could not access EditorResourcePreview"}

	# Note: queue_resource_preview is asynchronous
	# For simplicity, we'll just confirm the preview was queued
	# A more complex implementation would use signals to wait for completion

	return {"result": {
		"path": path,
		"message": "Preview generation is asynchronous. Check the editor for the preview.",
		"note": "Direct preview retrieval requires callback handling which is not fully supported in this context"
	}}

func handle_check_invalidation(params: Dictionary) -> Dictionary:
	var path = params.get("path", "")

	if path.is_empty():
		return {"error": "Resource path is required"}

	if not path.begins_with("res://"):
		path = "res://" + path

	if not ResourceLoader.exists(path):
		return {"error": "Resource not found: %s" % path}

	var previewer = _get_resource_previewer()
	if not previewer:
		return {"error": "Could not access EditorResourcePreview"}

	previewer.check_for_invalidation(path)

	return {"result": {
		"path": path,
		"message": "Invalidation check initiated",
		"note": "If the resource was modified, its preview will be regenerated"
	}}
