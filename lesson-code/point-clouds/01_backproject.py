"""A depth picture becomes points. The picture is made up: a floor and a box on it."""
import numpy as np

F, CX, CY = 120.0, 80.0, 60.0          # focal length and principal point, pixels
W, H = 160, 120
HEIGHT, TILT = 0.50, np.radians(40)    # camera 50 cm up, looking 40 degrees down

# Camera in the robot frame: columns are the camera's right, down and forward.
R = np.array([[0, -np.sin(TILT), np.cos(TILT)],
              [-1, 0, 0],
              [0, -np.cos(TILT), -np.sin(TILT)]])
t = np.array([0.0, 0.0, HEIGHT])

u, v = np.meshgrid(np.arange(W), np.arange(H))
rays = np.stack([(u - CX) / F, (v - CY) / F, np.ones(u.shape)], axis=-1)   # Z = 1
world = rays @ R.T                     # the same rays in the robot frame

# Depth Z at which each ray meets the floor, or the top of a 10 cm high box.
down = np.where(world[..., 2] < -0.05, world[..., 2], np.nan)
depth = -HEIGHT / down
on_top = -(HEIGHT - 0.10) / down
x, y = on_top * world[..., 0], on_top * world[..., 1]
box = (x > 0.45) & (x < 0.60) & (y > -0.10) & (y < 0.10)
depth[box] = on_top[box]
depth[depth > 1.2] = np.nan            # too far: treat as no reading

# Back-projection: X = (u - cx) Z / f, Y = (v - cy) Z / f.
have = ~np.isnan(depth)
Z = depth[have]
camera = np.stack([(u[have] - CX) * Z / F, (v[have] - CY) * Z / F, Z], axis=1)
robot = camera @ R.T + t               # turn, then shift

print(f"pixels in the picture  {W * H}")
print(f"pixels with a depth    {len(camera)}")
p = 100 * W + 80                       # row 100, column 80
print(f"pixel (80, 100): depth {depth[100, 80]:.3f} m")
k = np.flatnonzero(have.ravel()).tolist().index(p)
print(f"  in the camera frame  {camera[k].round(3)}")
print(f"  in the robot frame   {robot[k].round(3)}")

# Thinning: keep one point for every 2 cm cube that holds any.
cells = np.floor(robot / 0.02).astype(int)
keys, which = np.unique(cells, axis=0, return_inverse=True)
which = which.ravel()
thin = np.zeros((len(keys), 3))
for axis in range(3):
    thin[:, axis] = np.bincount(which, robot[:, axis]) / np.bincount(which)
print(f"after 2 cm cubes       {len(thin)} points")
