"""A camera looking down at a table, in 3D, and the quick way to undo a transform."""
import numpy as np

# Columns: where the camera's x, y and z axes point, then where the camera is.
T_table_camera = np.array([[1.0, 0.0, 0.0, 0.10],
                           [0.0, -1.0, 0.0, 0.20],
                           [0.0, 0.0, -1.0, 0.50],
                           [0.0, 0.0, 0.0, 1.0]])

cup_camera = np.array([0.05, -0.02, 0.45, 1.0])   # 45 cm in front of the lens
cup_table = T_table_camera @ cup_camera
np.set_printoptions(precision=3, suppress=True)
print("cup on the table:", cup_table[:3])


def inverse(T):
    R, t = T[:3, :3], T[:3, 3]        # top-left 3 x 3, and the last column
    out = np.eye(4)
    out[:3, :3] = R.T
    out[:3, 3] = -R.T @ t
    return out


T_camera_table = inverse(T_table_camera)
print("back in the camera:", (T_camera_table @ cup_table)[:3])
print("same as np.linalg.inv:", np.allclose(T_camera_table, np.linalg.inv(T_table_camera)))
minus_t = T_table_camera.copy()
minus_t[:3, :3] = T_table_camera[:3, :3].T
minus_t[:3, 3] = -T_table_camera[:3, 3]        # the tempting mistake
print("with just -t:", (minus_t @ cup_table)[:3])
