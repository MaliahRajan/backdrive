# What comes out of a 5 V regulator as the input falls. Both parts are examples.
VOUT = 5.0

def output(vin, headroom):
    """The regulator holds 5 V only while the input is high enough."""
    return max(0.0, min(VOUT, vin - headroom))

print("input    needs 2 V spare    needs 0.5 V spare")
for vin in (11.1, 9.0, 7.0, 6.0, 5.5, 5.0):
    print(f"{vin:4.1f} V       {output(vin, 2.0):.2f} V             {output(vin, 0.5):.2f} V")
