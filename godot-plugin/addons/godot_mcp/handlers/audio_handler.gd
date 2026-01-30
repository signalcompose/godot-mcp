@tool
extends Node

func _get_bus_index(bus_name: String) -> int:
	for i in range(AudioServer.bus_count):
		if AudioServer.get_bus_name(i) == bus_name:
			return i
	return -1

func handle_get_buses(_params: Dictionary) -> Dictionary:
	var buses = []

	for i in range(AudioServer.bus_count):
		var bus_name = AudioServer.get_bus_name(i)
		var effects = []

		for j in range(AudioServer.get_bus_effect_count(i)):
			var effect = AudioServer.get_bus_effect(i, j)
			if not effect:
				push_warning("[Godot MCP] Could not retrieve audio effect at bus %d, index %d" % [i, j])
				continue
			effects.append({
				"index": j,
				"type": effect.get_class(),
				"enabled": AudioServer.is_bus_effect_enabled(i, j)
			})

		buses.append({
			"index": i,
			"name": bus_name,
			"volume_db": AudioServer.get_bus_volume_db(i),
			"muted": AudioServer.is_bus_mute(i),
			"solo": AudioServer.is_bus_solo(i),
			"send": AudioServer.get_bus_send(i),
			"effects": effects
		})

	return {"result": {
		"buses": buses,
		"count": buses.size()
	}}

func handle_set_volume(params: Dictionary) -> Dictionary:
	var bus_name = params.get("bus_name", "")
	var volume_db = params.get("volume_db", 0.0)

	if bus_name.is_empty():
		return {"error": "Bus name is required"}

	var bus_index = _get_bus_index(bus_name)
	if bus_index < 0:
		return {"error": "Audio bus not found: %s" % bus_name}

	var old_volume = AudioServer.get_bus_volume_db(bus_index)
	AudioServer.set_bus_volume_db(bus_index, volume_db)

	return {"result": {
		"bus_name": bus_name,
		"bus_index": bus_index,
		"old_volume_db": old_volume,
		"new_volume_db": volume_db
	}}

func handle_set_mute(params: Dictionary) -> Dictionary:
	var bus_name = params.get("bus_name", "")
	var muted = params.get("muted", true)

	if bus_name.is_empty():
		return {"error": "Bus name is required"}

	var bus_index = _get_bus_index(bus_name)
	if bus_index < 0:
		return {"error": "Audio bus not found: %s" % bus_name}

	var was_muted = AudioServer.is_bus_mute(bus_index)
	AudioServer.set_bus_mute(bus_index, muted)

	return {"result": {
		"bus_name": bus_name,
		"bus_index": bus_index,
		"was_muted": was_muted,
		"muted": muted
	}}

func handle_add_effect(params: Dictionary) -> Dictionary:
	var bus_name = params.get("bus_name", "")
	var effect_type = params.get("effect_type", "")
	var at_position = params.get("at_position", -1)

	if bus_name.is_empty():
		return {"error": "Bus name is required"}

	if effect_type.is_empty():
		return {"error": "Effect type is required"}

	var bus_index = _get_bus_index(bus_name)
	if bus_index < 0:
		return {"error": "Audio bus not found: %s" % bus_name}

	# Validate effect type exists
	if not ClassDB.class_exists(effect_type):
		return {"error": "Invalid effect type: %s" % effect_type}

	if not ClassDB.is_parent_class(effect_type, "AudioEffect"):
		return {"error": "Type is not an AudioEffect: %s" % effect_type}

	# Create the effect
	var effect = ClassDB.instantiate(effect_type)
	if not effect:
		return {"error": "Failed to create effect: %s" % effect_type}

	# Determine position
	var position = at_position
	if position < 0:
		position = AudioServer.get_bus_effect_count(bus_index)

	AudioServer.add_bus_effect(bus_index, effect, position)

	return {"result": {
		"bus_name": bus_name,
		"bus_index": bus_index,
		"effect_type": effect_type,
		"effect_index": position,
		"total_effects": AudioServer.get_bus_effect_count(bus_index)
	}}
