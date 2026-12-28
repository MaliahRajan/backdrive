# SPI is two shift registers joined in a ring: a bit goes out as a bit comes in.
def transfer(controller, chip):
    for clock in range(1, 9):
        out_bit = controller >> 7          # top bit leaves first
        in_bit = chip >> 7
        controller = ((controller << 1) & 0xFF) | in_bit
        chip = ((chip << 1) & 0xFF) | out_bit
        print(f"clock {clock}: controller {controller:08b}   chip {chip:08b}")
    return controller, chip


print(f"start:   controller {0xB4:08b}   chip {0x2D:08b}")
c, p = transfer(0xB4, 0x2D)
print(f"after 8 clocks the two bytes have changed places: {c:#04x} and {p:#04x}")
