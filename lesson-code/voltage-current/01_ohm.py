# Ohm's law, I = V / R, for an ideal source: one that holds its voltage whatever you connect.
for volts in (5.0, 11.1):
    for ohms in (100.0, 10.0, 1.0):
        print(f"{volts:5.1f} V across {ohms:5.1f} ohm: {volts / ohms:6.3f} A")
