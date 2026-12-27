"""Build Protocol 2.0 instruction packets. No servo and no SDK needed."""
PING, READ, WRITE = 0x01, 0x02, 0x03


def crc16(data):
    crc = 0
    for byte in data:
        crc ^= byte << 8
        for _ in range(8):
            crc = ((crc << 1) ^ 0x8005 if crc & 0x8000 else crc << 1) & 0xFFFF
    return crc


def stuff(body):
    out = bytearray()
    for byte in body:
        out.append(byte)
        if out[-3:] == b"\xff\xff\xfd":
            out.append(0xFD)
    return bytes(out)


def le(value, size):
    """A whole number as `size` bytes, low byte first. Negatives use two's complement."""
    return (value % (1 << 8 * size)).to_bytes(size, "little")


def packet(servo_id, instruction, params=b""):
    body = stuff(bytes([instruction]) + params)
    head = b"\xff\xff\xfd\x00" + bytes([servo_id]) + le(len(body) + 2, 2) + body
    return head + le(crc16(head), 2)


def show(data):
    return data.hex(" ").upper()


if __name__ == "__main__":
    jobs = [
        ("ping", packet(1, PING)),
        ("torque on", packet(1, WRITE, le(64, 2) + le(1, 1))),
        ("goal 512", packet(1, WRITE, le(116, 2) + le(512, 4))),
        ("goal 1024", packet(1, WRITE, le(116, 2) + le(1024, 4))),
        ("read pos", packet(1, READ, le(132, 2) + le(4, 2))),
    ]
    for name, data in jobs:
        print(f"{name:<10}{show(data)}")
