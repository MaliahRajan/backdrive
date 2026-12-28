# A box on a 20 degree slope with friction 0.5. It should not move: tan 20 is 0.36.
import math
import mujoco

def slide(option="", friction=0.5, degrees=20):
    a = math.radians(degrees)
    gx, gz = 9.81 * math.sin(a), -9.81 * math.cos(a)   # tilt gravity, not the floor
    xml = f"""
    <mujoco>
      <option gravity="{gx} 0 {gz}" {option}/>
      <default><geom friction="{friction} 0.005 0.0001"/></default>
      <worldbody>
        <geom type="plane" size="5 5 0.1"/>
        <body pos="0 0 0.05">
          <freejoint/>
          <geom type="box" size="0.05 0.05 0.05" mass="0.2"/>
        </body>
      </worldbody>
    </mujoco>"""
    model = mujoco.MjModel.from_xml_string(xml)
    data = mujoco.MjData(model)
    for _ in range(round(1.0 / model.opt.timestep)):    # settle for 1 s
        mujoco.mj_step(model, data)
    start = data.qpos[0]
    for _ in range(round(10.0 / model.opt.timestep)):   # then watch for 10 s
        mujoco.mj_step(model, data)
    return (data.qpos[0] - start) * 1000

ELLIPTIC = 'cone="elliptic"'
IMPRATIO = ELLIPTIC + ' impratio="10"'
print(f"defaults                  crept {slide():7.2f} mm")
print(f"elliptic cone             crept {slide(ELLIPTIC):7.2f} mm")
print(f"elliptic, impratio 10     crept {slide(IMPRATIO):7.2f} mm")
print(f"friction 0.2 (tan 20 is 0.36, so it slides)  {slide(friction=0.2) / 1000:6.1f} m")
