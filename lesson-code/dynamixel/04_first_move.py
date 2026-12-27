"""A careful first movement, rehearsed against a pretend servo.

PretendServo is a teaching stand-in, not a model of the real motor. It keeps a
control table, answers real packets and turns at the profile velocity, with no
load, mass or acceleration."""
from importlib import import_module

dxl = import_module("01_packet")
st = import_module("02_status")
units = import_module("03_units")

MODE, TORQUE, GOAL_PWM, PROFILE_VEL, GOAL, PRESENT = 11, 64, 100, 112, 116, 132
NO_LOAD_RPM = 103                # XL330-M288 at 5 V


class PretendServo:
    def __init__(self, position=1000):
        self.table = bytearray(256)
        self.table[MODE] = 3     # position control, the factory setting
        self.position = float(position)
        self.put(PRESENT, position, 4)

    def get(self, addr, size=4):
        return int.from_bytes(self.table[addr:addr + size], "little", signed=size == 4)

    def put(self, addr, value, size):
        self.table[addr:addr + size] = dxl.le(value, size)

    def handle(self, request):
        instruction, params = request[7], request[8:-2]
        addr = int.from_bytes(params[:2], "little")
        if instruction == dxl.READ:
            size = int.from_bytes(params[2:4], "little")
            return st.status(1, params=bytes(self.table[addr:addr + size]))
        data = params[2:]
        if addr < 64 and self.table[TORQUE]:
            return st.status(1, error=7)          # EEPROM is locked
        if addr == GOAL and not 0 <= int.from_bytes(data, "little", signed=True) <= 4095:
            return st.status(1, error=6)          # outside the position limits
        self.table[addr:addr + len(data)] = data
        return st.status(1)

    def step(self, dt):
        if not self.table[TORQUE]:
            return
        speed = self.get(PROFILE_VEL)
        rpm = speed * units.RPM_PER_UNIT if speed else NO_LOAD_RPM
        reach = rpm * 4096 / 60 * dt
        gap = self.get(GOAL) - self.position
        self.position += max(-reach, min(reach, gap))
        self.put(PRESENT, round(self.position), 4)


def write(servo, addr, value, size):
    reply = servo.handle(dxl.packet(1, dxl.WRITE, dxl.le(addr, 2) + dxl.le(value, size)))
    error = st.parse(reply)[1]
    if error:
        raise RuntimeError(f"address {addr} refused: {st.ERRORS[error & 0x7F]} error")


def read(servo, addr, size):
    reply = servo.handle(dxl.packet(1, dxl.READ, dxl.le(addr, 2) + dxl.le(size, 2)))
    return int.from_bytes(st.parse(reply)[2], "little", signed=size == 4)


def move(servo, goal, dt=0.1, timeout=5.0):
    """Write a goal, then watch until it arrives or time runs out."""
    write(servo, GOAL, goal, 4)
    trace = [(0.0, read(servo, PRESENT, 4))]
    while abs(trace[-1][1] - goal) > 10:
        if trace[-1][0] >= timeout:
            raise RuntimeError("did not arrive")
        servo.step(dt)
        trace.append((trace[-1][0] + dt, read(servo, PRESENT, 4)))
    return trace


def first_move(servo, degrees=30, deg_per_s=45):
    assert read(servo, MODE, 1) == 3, "expected position control mode"
    write(servo, PROFILE_VEL, units.velocity_units(deg_per_s), 4)   # slow
    write(servo, GOAL_PWM, 300, 2)                                  # weak
    try:
        write(servo, TORQUE, 1, 1)
        start = read(servo, PRESENT, 4)
        write(servo, GOAL, start, 4)                                # hold still
        step = units.ticks(degrees)
        goal = start + step if start + step <= 4095 else start - step
        return start, goal, move(servo, goal)
    finally:
        write(servo, TORQUE, 0, 1)


if __name__ == "__main__":
    servo = PretendServo(position=1000)
    start, goal, trace = first_move(servo)
    print(f"start {start}, goal {goal}")
    for t, pos in trace:
        print(f"t = {t:.1f} s   position {pos}")
    print("torque now", read(servo, TORQUE, 1))
    try:
        write(servo, GOAL, 5000, 4)
    except RuntimeError as why:
        print(why)
