import numpy as np

f, cx, cy = 500.0, 320.0, 240.0
height, tilt = 0.30, np.radians(20)    # camera 30 cm up, looking 20 degrees down
c, s = np.cos(tilt), np.sin(tilt)

# World frame: x forward, y left, z up. The columns are the camera's
# right, down and forward directions, written in world numbers.
R_world_camera = np.array([[0, -s, c],
                           [-1, 0, 0],
                           [0, -c, -s]])
T_world_camera = np.eye(4)
T_world_camera[:3, :3] = R_world_camera
T_world_camera[:3, 3] = (0, 0, height)

ball = np.array([1.0, 0.2, 0.0, 1.0])  # on the floor, 1 m ahead, 20 cm left
X, Y, Z, _ = np.linalg.inv(T_world_camera) @ ball
u, v = f * X / Z + cx, f * Y / Z + cy
print(f"in the camera frame: X = {X:.3f}, Y = {Y:.3f}, Z = {Z:.3f}")
print(f"pixel: u = {u:.1f}, v = {v:.1f}")

# And back: a pixel is a line of sight. Follow it until it reaches the floor.
def floor_point(u, v):
    """Where the line of sight of pixel (u, v) meets the floor, or None."""
    ray = R_world_camera @ ((u - cx) / f, (v - cy) / f, 1)   # world numbers
    if ray[2] > -0.05:                       # level or upwards: no floor to hit
        return None
    steps = -height / ray[2]                 # how far until z = 0
    return (0, 0, height) + steps * ray


found = floor_point(u, v)
print(f"floor point: x = {found[0]:.3f}, y = {found[1]:.3f}, z = {found[2]:.3f}")

# If the ball's centre is really 3.5 cm above the floor, the floor answer is off.
centre = np.array([1.0, 0.2, 0.035, 1.0])
X, Y, Z, _ = np.linalg.inv(T_world_camera) @ centre
wrong = floor_point(f * X / Z + cx, f * Y / Z + cy)
print(f"ball centre, taken as floor: x = {wrong[0]:.3f} instead of 1.000")
print("a pixel near the top of the picture:", floor_point(320, 0))
