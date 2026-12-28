# A plain-Python model of a ROS 2 graph. It is not ROS and needs no ROS.

class Node:
    def __init__(self, name, publishes=(), subscribes=()):
        self.name = name
        self.publishes = list(publishes)
        self.subscribes = list(subscribes)


graph = [
    Node("distance", publishes=["distance"]),
    Node("driver", subscribes=["distance"], publishes=["cmd_vel"]),
    Node("motors", subscribes=["cmd_vel"]),
]

print("node list:")
for node in sorted(graph, key=lambda n: n.name):
    print("  /" + node.name)

print("who is joined to whom:")
for sender in graph:
    for topic in sender.publishes:
        for receiver in graph:
            if topic in receiver.subscribes:
                print(f"  /{sender.name} --{topic}--> /{receiver.name}")
