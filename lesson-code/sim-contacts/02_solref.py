# The same drop in MuJoCo. solref is (time constant in seconds, damping ratio).
import mujoco

def drop(timeconst, ratio, timestep=0.002):
    xml = f"""
    <mujoco>
      <option timestep="{timestep}"/>
      <default><geom solref="{timeconst} {ratio}"/></default>
      <worldbody>
        <geom type="plane" size="1 1 0.1"/>
        <body pos="0 0 0.15">
          <freejoint/>
          <geom type="box" size="0.05 0.05 0.05" mass="0.2"/>
        </body>
      </worldbody>
    </mujoco>"""
    model = mujoco.MjModel.from_xml_string(xml)
    data = mujoco.MjData(model)
    deepest, rebound, hit = 0.0, 0.0, False
    for _ in range(round(3.0 / timestep)):   # three seconds
        mujoco.mj_step(model, data)
        height = data.qpos[2] - 0.05     # gap between the box and the floor
        if data.ncon:
            hit = True
        deepest = max(deepest, -height)
        if hit:
            rebound = max(rebound, height)
    return deepest * 1000, rebound * 1000, -height * 1000

print("timeconst  ratio   deepest   rebound   sunk at 3 s")
for timeconst, ratio in [(0.005, 1.0), (0.02, 1.0), (0.08, 1.0), (0.02, 0.1)]:
    deepest, rebound, rest = drop(timeconst, ratio)
    print(f"{timeconst:7.3f} s   {ratio:3.1f}  {deepest:6.2f} mm  {rebound:6.2f} mm  {rest:6.2f} mm")
