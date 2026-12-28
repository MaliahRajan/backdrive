# Drop a box on a floor, then slide it with different friction.
import mujoco

def scene(friction):
    return f"""
    <mujoco>
      <default><geom friction="{friction} 0.005 0.0001"/></default>
      <worldbody>
        <geom name="floor" type="plane" size="5 5 0.1"/>
        <body name="box" pos="0 0 0.15">
          <freejoint/>
          <geom type="box" size="0.05 0.05 0.05" mass="0.2"/>
        </body>
      </worldbody>
    </mujoco>"""

model = mujoco.MjModel.from_xml_string(scene(1.0))
data = mujoco.MjData(model)
print(f"nq = {model.nq}, nv = {model.nv}")
lowest = 1.0
for _ in range(500):
    mujoco.mj_step(model, data)
    lowest = min(lowest, data.qpos[2])
print(f"centre height: lowest {lowest * 1000:.2f} mm, at 1 s {data.qpos[2] * 1000:.2f} mm, a hard floor gives 50 mm")
print(f"contacts at rest: {data.ncon}")

for mu in (0.2, 0.5, 1.0):
    model = mujoco.MjModel.from_xml_string(scene(mu))
    data = mujoco.MjData(model)
    data.qpos[2] = 0.05                 # already resting on the floor
    for _ in range(250):
        mujoco.mj_step(model, data)
    x0 = data.qpos[0]
    data.qvel[0] = 1.0                  # push: 1 m/s sideways
    for _ in range(1000):
        mujoco.mj_step(model, data)
    print(f"friction {mu}: slid {data.qpos[0] - x0:.3f} m, textbook rule {1.0 / (2 * mu * 9.81):.3f} m")
