# Power drawn from the battery of the example robot. Every figure is an example.
PACK_V = 11.1
REGULATOR = 0.85                      # fraction of the battery's power that reaches the computer

def battery_power(computer_amps, motor_amps):
    computer = 5.0 * computer_amps / REGULATOR
    motors = 2 * PACK_V * motor_amps
    return computer + motors

for name, c, m in (("waiting", 1.0, 0.0), ("driving", 2.0, 0.5), ("motors stalled", 2.0, 1.5)):
    p = battery_power(c, m)
    print(f"{name:15s}{p:6.2f} W  {p / PACK_V:5.2f} A from the battery")
