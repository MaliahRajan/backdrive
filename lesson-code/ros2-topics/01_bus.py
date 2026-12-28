# A tiny publish and subscribe bus: a plain-Python model of the idea, not ROS.

class Bus:
    def __init__(self):
        self.subscribers = {}

    def subscribe(self, topic, callback):
        self.subscribers.setdefault(topic, []).append(callback)

    def publish(self, topic, message):
        for callback in self.subscribers.get(topic, []):
            callback(message)


bus = Bus()


def driver(metres):
    speed = 0.2 if metres > 0.30 else 0.0
    print(f"  driver: {metres:.2f} m, so speed {speed:.2f} m/s")


def logger(metres):
    print(f"  logger: saw {metres:.2f}")


print("publish before anyone listens:")
bus.publish("distance", 0.90)
bus.subscribe("distance", driver)
print("driver has subscribed:")
bus.publish("distance", 0.50)
bus.subscribe("distance", logger)
print("logger too:")
bus.publish("distance", 0.25)
print("a misspelt topic name:")
bus.publish("distence", 0.10)
print("  (nobody heard, and nothing complained)")
