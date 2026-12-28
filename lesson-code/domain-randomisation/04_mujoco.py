# The same idea in MuJoCo: change the model, then reset and run.
import mujoco
import numpy as np

XML = """
<mujoco>
  <option timestep="0.005"/>
  <worldbody>
    <body name="arm">
      <joint name="pin" type="hinge" axis="0 1 0" damping="0.05"/>
      <inertial pos="0 0 -0.2" mass="0.5" diaginertia="1e-6 1e-6 1e-6"/>
    </body>
  </worldbody>
  <actuator><motor joint="pin"/></actuator>
</mujoco>
"""
model = mujoco.MjModel.from_xml_string(XML)
data = mujoco.MjData(model)
arm = model.body("arm").id
draw = np.random.default_rng(7)

for episode in range(4):
    model.body_mass[arm] = draw.uniform(0.4, 0.7)    # a new world
    mujoco.mj_setConst(model, data)                  # refresh what depends on mass
    mujoco.mj_resetData(model, data)
    for _ in range(300):                             # the same controller each time
        q, v = data.qpos[0], data.qvel[0]
        data.ctrl[0] = np.clip(5 * (1.0 - q) - 0.4 * v + 0.981 * np.sin(q), -2, 2)
        mujoco.mj_step(model, data)
    print(f"episode {episode}: mass {model.body_mass[arm]:.3f} kg, "
          f"angle after 1.5 s {data.qpos[0]:.3f} rad")
