"""Check and unpack the status packets a servo sends back."""
from importlib import import_module

dxl = import_module("01_packet")

ERRORS = {1: "result fail", 2: "instruction", 3: "CRC", 4: "data range",
          5: "data length", 6: "data limit", 7: "access"}


def parse(reply):
    """Return (id, error byte, parameters), or raise ValueError."""
    if reply[:4] != b"\xff\xff\xfd\x00":
        raise ValueError("no header")
    length = int.from_bytes(reply[5:7], "little")
    if len(reply) != 7 + length:
        raise ValueError("wrong length")
    if dxl.crc16(reply[:-2]) != int.from_bytes(reply[-2:], "little"):
        raise ValueError("CRC does not match")
    if reply[7] != 0x55:
        raise ValueError("not a status packet")
    params = reply[9:-2].replace(b"\xff\xff\xfd\xfd", b"\xff\xff\xfd")
    return reply[4], reply[8], params


def status(servo_id, error=0, params=b""):
    """What a servo would send. Used here to make test replies."""
    return dxl.packet(servo_id, 0x55, bytes([error]) + params)


if __name__ == "__main__":
    ping = bytes.fromhex("FFFFFD000107005500060426655D")
    servo_id, error, p = parse(ping)
    print(f"ping reply, XM430 example: ID {servo_id}, model {int.from_bytes(p[:2], 'little')}, firmware {p[2]}")

    read = bytes.fromhex("FFFFFD000108005500A60000008CC0")
    servo_id, error, p = parse(read)
    ticks = int.from_bytes(p, "little", signed=True)
    print(f"read reply: ID {servo_id}, position {ticks} ticks = {ticks * 360 / 4096:.1f} degrees")

    damaged = bytearray(read)
    damaged[9] ^= 0x04          # one bit flips on the wire
    try:
        parse(bytes(damaged))
    except ValueError as why:
        print("damaged reply:", why)

    servo_id, error, p = parse(status(1, error=7))
    print(f"refused write: error {error} = {ERRORS[error & 0x7F]}")
