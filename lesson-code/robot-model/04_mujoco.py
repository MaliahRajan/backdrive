# Load the same file in MuJoCo and ask it where the far end of the forearm is.
# Needs: pip install mujoco
import math
import mujoco

model = mujoco.MjModel.from_xml_path('arm.urdf')
data = mujoco.MjData(model)

print('bodies:', [model.body(i).name for i in range(model.nbody)])
for i in range(model.njnt):
    low, high = model.jnt_range[i]
    print(f'joint {model.joint(i).name:9s} range {low:+.2f} to {high:+.2f} rad')
print(f'total mass: {sum(model.body_mass):.2f} kg')

data.qpos[:] = [math.radians(30), math.radians(60)]
mujoco.mj_forward(model, data)          # work out positions, without stepping time
forearm = data.body('forearm')
tip = forearm.xpos + forearm.xmat.reshape(3, 3) @ [0.15, 0, 0]
print(f'tip at 30, 60: x={tip[0]:.4f} y={tip[1]:.4f} z={tip[2]:.2f}')
