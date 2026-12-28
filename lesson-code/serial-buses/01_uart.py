# One byte on a UART wire, and what a receiver makes of it.
def frame(byte):
    data = [(byte >> i) & 1 for i in range(8)]   # low bit first
    return [0] + data + [1]                      # start bit, data, stop bit


def receive(byte, tx_baud, rx_baud):
    bits = frame(byte)
    seen = []
    for k in range(10):
        t = (k + 0.5) / rx_baud                  # middle of the receiver's bit k
        i = int(t * tx_baud)                     # which bit the sender is on then
        seen.append(bits[i] if i < 10 else 1)    # the wire rests high
    value = sum(bit * 2 ** i for i, bit in enumerate(seen[1:9]))
    framing = seen[0] != 0 or seen[9] != 1
    return value, framing


byte = ord("A")
print("'A' is", byte, "=", format(byte, "08b"), "in binary")   # 08b: eight binary digits
print("on the wire:", frame(byte))
for baud in (9600, 115200):
    print(f"{baud} baud: {1e6 / baud:.1f} us per bit, {baud // 10} bytes per second at most")

print()
for tx, rx in [(9600, 9600), (115200, 115200), (9600, 19200), (19200, 9600), (57600, 38400)]:
    value, framing = receive(byte, tx, rx)
    note = "framing error" if framing else "no error reported"
    print(f"sent at {tx}, read at {rx}: got {value:3d}, {note}")
