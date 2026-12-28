# Two motors start together and pull the battery voltage down.
RESET_BELOW = 4.63           # volts at the computer
OHMS = 0.2                   # inside the battery and the shared wire (example)
HEADROOM = 2.0               # the regulator needs this much spare (example)

def supply(emf, amps_each):
    battery = emf - 2 * amps_each * OHMS
    rail = max(0.0, min(5.0, battery - HEADROOM))
    return battery, rail

for emf in (12.6, 9.0, 8.4, 7.4):
    battery, rail = supply(emf, 3.0)
    word = "RESET" if rail < RESET_BELOW else "ok"
    print(f"{emf:4.1f} V pack: sags to {battery:5.2f} V, computer gets {rail:.2f} V  {word}")
