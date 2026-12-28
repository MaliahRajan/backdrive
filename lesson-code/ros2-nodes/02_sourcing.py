# A plain-Python model of what sourcing does: it adds places to look for packages.
# It is not ROS. Real setup files change several environment variables.

underlay = {"rclpy": "/opt/ros", "std_msgs": "/opt/ros", "turtlesim": "/opt/ros"}
overlay = {"wall_bot": "~/ros2_ws/install", "turtlesim": "~/ros2_ws/install"}


def find(package, sourced):
    for space in reversed(sourced):      # the last one sourced is searched first
        if package in space:
            return space[package]
    return "not found"


for label, sourced in [("nothing sourced", []),
                       ("ROS sourced", [underlay]),
                       ("ROS, then workspace", [underlay, overlay])]:
    print(label)
    for package in ["std_msgs", "wall_bot", "turtlesim"]:
        print(f"  {package:<9} -> {find(package, sourced)}")
