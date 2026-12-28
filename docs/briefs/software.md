# Robot software module brief

Lessons in order (slug: scope).

1. `realtime-loops`, `firmware`, `interrupts-timers`: timing on a microcontroller.
2. `ros2-nodes`: what ROS 2 is for; node, package, workspace, colcon build, sourcing; listing and inspecting nodes. Must include workspaces, packages, colcon.
3. `ros2-topics`: publisher, subscriber, message type, rate, the command line tools, quality of service (reliability, durability, history depth) and the mismatch that silently drops data. Must include QoS.
4. `ros2-services-actions`, `ros2-transforms`, `ros2-launch`, `ros2-bags`, `testing-deployment`.

## Rules
- ROS 2 cannot run in this course's build environment. ROS code is shown and labelled "not run here". The `Run` program is a small plain-Python model of the idea (a tiny publish and subscribe bus) whose output is real, and the page says it is a model, not ROS.
- Target ROS 2 Lyrical and note where Jazzy differs, only where checked.
- docs.ros.org refuses automated reading. Read the same pages from the source repository, cloned at /home/user/ros2/ros2_documentation (read only; never edit it), and cite the file by its https://github.com/ros2/ros2_documentation/blob/rolling/... URL. Design notes on design.ros2.org only if they load.

## Running example
The wall robot: a `distance` publisher, a `driver` node that subscribes and publishes a speed command.
