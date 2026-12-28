# Drive at 0.25 m/s "for 4 seconds" while the simulator runs slower than real time.
SPEED = 0.25

for factor in [1.0, 0.5, 0.2]:
    by_wall = SPEED * 4 * factor     # 4 real seconds hold only 4 * factor simulated seconds
    by_sim = SPEED * 4               # 4 simulated seconds, however long they take
    print(f'real-time factor {factor:.1f}: wall clock {by_wall:.2f} m in 4.0 s of your time, '
          f'simulation time {by_sim:.2f} m in {4 / factor:4.1f} s of your time')
