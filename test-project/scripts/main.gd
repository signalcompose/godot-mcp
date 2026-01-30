extends Node2D

func _ready() -> void:
	print("Godot MCP Test Project started!")
	print("This project is used to test the Godot MCP integration.")

func _process(_delta: float) -> void:
	pass

func test_function() -> String:
	return "Test function called!"
