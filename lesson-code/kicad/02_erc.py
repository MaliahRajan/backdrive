# A toy electrical rules check. A netlist is a list of nets, each a list of pins.
PINS = {                                   # pin name: what kind of pin it is
    "J1.1": "power out", "J1.2": "power out", "J1.3": "bidirectional",
    "J1.4": "bidirectional", "U1.VIN": "power in", "U1.GND": "power in",
    "U1.OUT": "power out", "U2.VDD": "power in", "U2.GND": "power in",
    "U2.SDA": "bidirectional", "U2.SCL": "input", "U2.INT": "output",
}
NETS = {
    "+5V": ["J1.1", "U1.VIN"],
    "GND": ["J1.2", "U1.GND", "U2.GND"],
    "+3V3": ["U1.OUT", "U2.VDD"],
    "SDA": ["J1.3", "U2.SDA"],
    "SCL": ["U2.SCL"],                     # someone forgot a wire
}


def check(nets):
    problems = []
    used = [pin for pins in nets.values() for pin in pins]
    for pin in PINS:
        if pin not in used:
            problems.append(f"{pin} is not connected")
    for name, pins in nets.items():
        kinds = [PINS[p] for p in pins]
        if len(pins) == 1:
            problems.append(f"net {name} has only one pin")
        if "power in" in kinds and "power out" not in kinds:
            problems.append(f"net {name} has a power input that nothing drives")
        if kinds.count("power out") + kinds.count("output") > 1:
            problems.append(f"net {name} has two outputs fighting")
    return problems


for line in check(NETS):
    print(line)
NETS["SCL"].append("J1.4")
print("after wiring SCL:", check(NETS))
