# The same leg in MuJoCo: joint targets from the reference, followed by position servos.
import importlib, math, sys
import mujoco
sys.dont_write_bytecode = True                    # leave no cache files behind
ref = importlib.import_module("01_reference")      # the program above, saved beside this one

XML = """
<mujoco>
  <option timestep="0.002"/>
  <worldbody>
    <body>
      <joint name="hip" axis="0 -1 0" damping="0.2"/>
      <geom type="capsule" fromto="0 0 0 0 0 -0.2" size="0.015" mass="0.3"/>
      <body pos="0 0 -0.2">
        <joint name="knee" axis="0 -1 0" damping="0.1"/>
        <geom type="capsule" fromto="0 0 0 0 0 -0.2" size="0.012" mass="0.15"/>
      </body>
    </body>
  </worldbody>
  <actuator>
    <position joint="hip" kp="{kp}"/>
    <position joint="knee" kp="{kp}"/>
  </actuator>
</mujoco>
"""

def run(kp, period=1.0, cycles=3):
    """Returns the average angle term and the largest foot miss in the last cycle."""
    model = mujoco.MjModel.from_xml_string(XML.format(kp=kp))
    data = mujoco.MjData(model)
    data.qpos[:] = ref.solve(*ref.reference_foot(0.0))        # start on the motion
    total, count, worst = 0.0, 0, 0.0
    while data.time < cycles * period:
        phase = data.time / period
        data.ctrl[:] = ref.solve(*ref.reference_foot(phase))  # where the joints should be
        mujoco.mj_step(model, data)
        if data.time >= (cycles - 1) * period:
            want_x, want_y = ref.reference_foot(data.time / period)
            want = ref.solve(want_x, want_y)
            err = sum((a - b) ** 2 for a, b in zip(data.qpos, want))
            total += math.exp(-2 * err)
            count += 1
            x, y = ref.foot(*data.qpos)
            worst = max(worst, math.hypot(x - want_x, y - want_y))
    return total / count, worst * 100

print("servo gain   period (s)   angle term   worst foot miss")
for kp, period in [(2, 1.0), (10, 1.0), (50, 1.0), (10, 0.5)]:
    term, worst = run(kp, period)
    print(f"{kp:10}   {period:10.1f}   {term:10.2f}   {worst:12.1f} cm")
