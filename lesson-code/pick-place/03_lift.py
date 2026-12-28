"""Two jaws and a 0.2 kg box in MuJoCo, a physics simulator. Needs: pip install mujoco"""
import mujoco

XML = """
<mujoco>
  <option timestep="0.002" cone="elliptic" impratio="10"/>
  <default><geom friction="0.6 0.005 0.0001" condim="4"/></default>
  <worldbody>
    <geom name="table" type="plane" size="1 1 0.1"/>
    <body name="box" pos="0 0 0.02">
      <freejoint/>
      <geom type="box" size="0.02 0.02 0.02" mass="0.2"/>
    </body>
    <body name="hand" pos="0 0 0.02" gravcomp="1">
      <joint name="up" type="slide" axis="0 0 1" damping="20"/>
      <geom type="box" pos="0 0 0.08" size="0.04 0.01 0.005" mass="0.1"/>
      <body name="left" pos="-0.028 0 0" gravcomp="1">
        <joint name="left" type="slide" axis="1 0 0" damping="3"/>
        <geom type="box" size="0.004 0.01 0.02" mass="0.02"/>
      </body>
      <body name="right" pos="0.028 0 0" gravcomp="1">
        <joint name="right" type="slide" axis="-1 0 0" damping="3"/>
        <geom type="box" size="0.004 0.01 0.02" mass="0.02"/>
      </body>
    </body>
  </worldbody>
  <actuator>
    <position joint="up" kp="800" kv="30"/>
    <motor joint="left"/>
    <motor joint="right"/>
  </actuator>
</mujoco>
"""


def lift(squeeze):
    """Close with `squeeze` newtons per jaw, raise 10 cm in 1 s, wait 1 s. Returns box height in cm."""
    model = mujoco.MjModel.from_xml_string(XML)
    data = mujoco.MjData(model)
    data.ctrl[1] = data.ctrl[2] = squeeze
    while data.time < 2.5:
        s = min(max(data.time - 0.5, 0.0), 1.0)          # share of the lift done
        data.ctrl[0] = 0.10 * s * s * (3 - 2 * s)        # a smooth start and stop
        mujoco.mj_step(model, data)
    return data.body("box").xpos[2] * 100


for squeeze in [1.0, 1.5, 2.0, 4.0]:
    height = lift(squeeze)
    print(f"squeeze {squeeze:.1f} N per jaw: box centre ends at {height:4.1f} cm",
          "(carried)" if height > 10 else "(left behind or slipping)")
