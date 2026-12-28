import mujoco

XML = """
<mujoco>
  <option timestep="0.002">
    <flag energy="enable"/>
  </option>
  <worldbody>
    <body pos="0 0 1">
      <joint name="pin" type="hinge" axis="0 1 0"/>
      <geom type="capsule" fromto="0 0 0 0 0 -0.2" size="0.005" mass="0"/>
      <inertial pos="0 0 -0.2" mass="0.5" diaginertia="1e-9 1e-9 1e-9"/>
    </body>
  </worldbody>
</mujoco>
"""
model = mujoco.MjModel.from_xml_string(XML)
data = mujoco.MjData(model)
data.qpos[0] = 1.5                      # start 1.5 radians from hanging
mujoco.mj_forward(model, data)          # work out energy and the rest, without moving
start = data.energy.sum()

for _ in range(round(1 / model.opt.timestep)):   # 1 simulated second
    mujoco.mj_step(model, data)

print(f"nq = {model.nq}, nv = {model.nv}")
print(f"time {data.time:.3f} s")
print(f"angle {data.qpos[0]:.4f} rad, speed {data.qvel[0]:.4f} rad/s")
print(f"energy {start:.4f} J at release, {data.energy.sum():.4f} J now")
