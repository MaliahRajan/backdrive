"""A rough print time: the nozzle can only lay plastic so fast."""
VOLUME = 14.8          # cm³ of plastic in the part
LINE = 0.4             # mm wide
SPEED = 60.0           # mm each second
PART_HEIGHT = 10.0     # mm

print("layer height   layers   flow          time")
for layer in [0.1, 0.2, 0.3]:
    flow = LINE * layer * SPEED                    # mm³ each second
    minutes = VOLUME * 1000 / flow / 60
    print(f"{layer:9.1f} mm   {round(PART_HEIGHT / layer):6}   {flow:4.1f} mm³/s   {minutes:5.0f} min")
