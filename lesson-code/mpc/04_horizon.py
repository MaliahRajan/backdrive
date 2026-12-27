from importlib import import_module

import numpy as np

p = import_module("02_plan")
loop = import_module("03_loop")

# With no limit in the way, the first planned torque is exactly LQR's.
near = np.array([-0.02, 0.0])
plan, _ = p.Planner(N=5).solve(near, tol=1e-9)
print(f"small error: MPC asks {plan[0]:.5f}, LQR asks {-loop.K @ near:.5f} N·m")

print(" N   seen     with terminal cost    without      work per iteration")
for N in [3, 5, 8, 12, 25, 40]:
    cells = []
    for terminal in [True, False]:
        over, _, settle = loop.measures(loop.run(p.Planner(N=N, terminal=terminal)))
        cells.append(f"{over:4.1f}% {settle:.2f} s")
    planner = p.Planner(N=N)
    work = planner.M.size + 2 * planner.C.size
    print(f"{N:2d}  {N * 0.02:.2f} s    {cells[0]}      {cells[1]}   {work:6d} multiplications")
