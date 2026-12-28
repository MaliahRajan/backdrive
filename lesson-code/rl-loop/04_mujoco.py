# The same loop with MuJoCo as the physics inside the environment.
import mujoco

XML = """
<mujoco>
  <option timestep="0.002"/>
  <worldbody>
    <body pos="0 0 1">
      <joint name="pin" type="hinge" axis="0 1 0"/>
      <inertial pos="0 0 0.2" mass="0.5" diaginertia="1e-9 1e-9 1e-9"/>
    </body>
  </worldbody>
  <actuator><motor joint="pin" ctrlrange="-0.4 0.4"/></actuator>
</mujoco>
"""
model = mujoco.MjModel.from_xml_string(XML)

def episode(ka, kv, lean):
    data = mujoco.MjData(model)                   # reset: a fresh world
    data.qpos[0] = lean
    for t in range(200):
        s = ka * data.qpos[0] + kv * data.qvel[0]     # observation to action
        data.ctrl[0] = -0.4 if s > 0 else 0.4 if s < 0 else 0.0
        for _ in range(10):                           # 10 physics steps per action
            mujoco.mj_step(model, data)
        if abs(data.qpos[0]) > 0.5:
            return t
    return 200

for ka, kv in [(0, 0), (5, 1), (1, 2)]:
    print(f"ka {ka} kv {kv}: steps survived from 0.05, 0.15 and -0.25 rad:",
          episode(ka, kv, 0.05), episode(ka, kv, 0.15), episode(ka, kv, -0.25))
