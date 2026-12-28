# How a node gets its parameter values. A model of the rules in rclpy, not ROS.

def declare(declared, overrides):
    """declared: name -> default. overrides: what the command line or a file gave."""
    values = {}
    for name, default in declared.items():
        value = overrides.get(name, default)
        if type(value) is not type(default):
            raise TypeError(f"{name} should be {type(default).__name__}, got {type(value).__name__}")
        values[name] = value
    return values


DRIVER = {"stop_distance": 0.30, "speed": 0.20}

for title, overrides in [
    ("nothing given", {}),
    ("file sets stop_distance", {"stop_distance": 0.50}),
    ("name misspelt", {"stop_distence": 0.50}),
    ("number written as text", {"stop_distance": "0.5"}),
    ("whole number", {"stop_distance": 1}),
]:
    try:
        print(f"{title:24s}{declare(DRIVER, overrides)}")
    except TypeError as error:
        print(f"{title:24s}node fails to start: {error}")
