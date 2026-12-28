# A pendulum with a stiff spring at its hinge (50 N·m per radian). Ten simulated seconds.
import mujoco

def run(timestep, integrator):
    xml = f"""
    <mujoco>
      <option timestep="{timestep}" integrator="{integrator}">
        <flag energy="enable"/>
      </option>
      <worldbody>
        <body pos="0 0 1">
          <joint type="hinge" axis="0 1 0" stiffness="50"/>
          <inertial pos="0 0 -0.2" mass="0.5" diaginertia="1e-9 1e-9 1e-9"/>
        </body>
      </worldbody>
    </mujoco>"""
    model = mujoco.MjModel.from_xml_string(xml)
    data = mujoco.MjData(model)
    mujoco.mj_forward(model, data)
    rest = data.energy.sum()            # hanging still: count energy above this
    data.qpos[0] = 0.5
    mujoco.mj_forward(model, data)
    start = data.energy.sum() - rest
    low = high = 1.0
    for _ in range(round(10 / timestep)):
        mujoco.mj_step(model, data)
        ratio = (data.energy.sum() - rest) / start
        low, high = min(low, ratio), max(high, ratio)
        if ratio > 100:
            return f"over 100 x at {data.time:.2f} s"
    return f"{low:.3f} to {high:.3f}"

print("energy as a multiple of the energy at release, lowest to highest")
for dt in (0.002, 0.02, 0.038, 0.045):
    print(f"dt {dt:5.3f} s  Euler: {run(dt, 'Euler'):22s} RK4: {run(dt, 'RK4')}")
