# CAN arbitration: a 0 beats a 1, one identifier bit at a time.
def arbitrate(nodes):
    racing = dict(nodes)
    for i in range(10, -1, -1):                      # bit 10 is sent first
        bits = {name: (ident >> i) & 1 for name, ident in racing.items()}
        level = min(bits.values())                   # any 0 makes the bus 0
        for name, bit in bits.items():
            if bit > level:
                print(f"  bit {10 - i + 1:2d}: {name} sent 1, saw 0, stops")
                del racing[name]
    return list(racing)


nodes = {"left wheel": 0x101, "right wheel": 0x100, "battery": 0x400}
for name, ident in nodes.items():
    print(f"{name:12s} {ident:#05x} = {ident:011b}")
while nodes:
    winner = arbitrate(nodes)[0]
    print(f"{winner} sends its frame")
    del nodes[winner]
