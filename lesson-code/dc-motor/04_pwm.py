import math

V, R, L = 6.0, 3.0, 0.001    # volts, ohms, henries (motor held still)


def pwm(freq, duty, cycles=200):
    """Current over one settled PWM cycle: the supply for `duty` of it, braking for the rest."""
    period, n = 1 / freq, 1000
    keep = math.exp(-period / n * R / L)     # share of the gap that survives one step
    amps, trace = 0.0, []
    for cycle in range(cycles):
        for k in range(n):
            goal = V / R if k < duty * n else 0.0
            amps = goal + (amps - goal) * keep
            if cycle == cycles - 1:
                trace.append(amps)
    return trace


if __name__ == "__main__":
    for freq in [200, 2_000, 20_000]:
        trace = pwm(freq, 0.5)
        mean = sum(trace) / len(trace)
        heat = sum(a * a for a in trace) / len(trace) * R
        print(f"{freq:6d} Hz: current {min(trace):.2f} to {max(trace):.2f} A, "
              f"mean {mean:.2f} A, heat {heat:.2f} W")
