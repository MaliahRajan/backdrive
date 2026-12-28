# A service as a plain function call with a name. A model of the idea, not ROS.

services = {}
enabled = False


def on_enable(data):
    global enabled
    enabled = data
    return True, "driving" if enabled else "stopped"


def call(name, data):
    if name not in services:
        return f"no server called {name}: a real client would wait"
    success, message = services[name](data)
    return f"success={success}, message='{message}'"


print("before the server starts:", call("enable", True))
services["enable"] = on_enable
print("enable True: ", call("enable", True))
print("enable False:", call("enable", False))
print("a misspelt name:", call("enabel", True))
