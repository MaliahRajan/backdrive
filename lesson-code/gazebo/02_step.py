# A robot front moving at a steady speed towards a 5 cm board. Not Gazebo: only the idea of a step.
BOARD = 1.5      # metres
THICK = 0.05


def drive(speed, step):
    x = 0.0
    for i in range(int(8 / step + 0.5)):        # eight simulated seconds
        nxt = x + speed * step
        if nxt > BOARD + 1e-9:                   # contact is looked for only after the step
            if nxt < BOARD + THICK - 1e-9:
                return f'stopped by the board after {(i + 1) * step:.3f} s, {(nxt - BOARD) * 1000:.2f} mm too deep'
            return f'went straight through, now at {nxt:.3f} m'
        x = nxt
    return 'never reached it'


for step in [0.001, 0.1, 0.5]:
    print(f'step {step * 1000:5g} ms, moves {0.25 * step * 100:6.3f} cm per step: {drive(0.25, step)}')
