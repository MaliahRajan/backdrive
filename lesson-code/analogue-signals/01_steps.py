# How finely converters of different sizes can tell voltages apart on a 3.3 V range.
VREF = 3.3

for bits in (8, 10, 12):
    steps = 2 ** bits
    print(f"{bits:2} bits: {steps:5} steps of {VREF / steps * 1000:6.2f} mV, readings 0 to {steps - 1}")
