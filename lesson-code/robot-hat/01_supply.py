# One supply, several parts: does each accept it?
LIMITS = {                                    # volts: lowest, highest
    "Robot HAT power input": (5.0, 28.0),     # board README
    "XL330-M288 servo": (3.7, 6.0),           # ROBOTIS specification
}
SUPPLIES = {"one lithium cell": 3.7, "5 V supply": 5.0,
            "2 cells, full": 8.4, "3 cells, full": 12.6, "36 V supply": 36.0}

for name, volts in SUPPLIES.items():
    bad = []
    for part, (low, high) in LIMITS.items():
        if volts < low:
            bad.append(f"too low for {part}")
        if volts > high:
            bad.append(f"too high for {part}")
    print(f"{name:17s}{volts:5.1f} V: {'; '.join(bad) or 'fits both'}")
