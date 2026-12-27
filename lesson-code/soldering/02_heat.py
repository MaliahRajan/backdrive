"""A rough model of heating one joint. The numbers are chosen to be plausible, not measured."""
import math

ROOM = 20
# joint: (heat needed per degree in J/C, heat leaking away in W per degree)
JOINTS = {"pad": (0.1, 0.015), "plane": (0.6, 0.06), "splice": (0.8, 0.035)}
TIPS = {"fine": 0.05, "chisel": 0.1, "broad": 0.2}                # W per degree through a good contact
CONTACT = {"bridged": 1.0, "dry": 0.35, "oxidised": 0.12}         # share of that which gets through
FLOW = {"leaded": 203, "free": 240}                               # fully molten plus 20 C, to flow and wet
LIMIT = 5.0                                                       # seconds; longer counts as too slow


def settles_at(joint, tip, contact, tip_c):
    """The temperature the joint creeps towards if the iron stays on it."""
    _, leak = JOINTS[joint]
    into = TIPS[tip] * CONTACT[contact]
    return (into * tip_c + leak * ROOM) / (into + leak)


def time_constant(joint, tip, contact):
    store, leak = JOINTS[joint]
    return store / (TIPS[tip] * CONTACT[contact] + leak)


def temperature(joint, tip, contact, tip_c, t):
    end = settles_at(joint, tip, contact, tip_c)
    return end + (ROOM - end) * math.exp(-t / time_constant(joint, tip, contact))


def flow_time(joint, tip, contact, alloy, tip_c):
    end, need = settles_at(joint, tip, contact, tip_c), FLOW[alloy]
    if end <= need:
        return None
    return time_constant(joint, tip, contact) * math.log((end - ROOM) / (end - need))


def report(joint, tip, contact, alloy, tip_c):
    t = flow_time(joint, tip, contact, alloy, tip_c)
    name = f"{joint:6} {tip:6} {contact:8} {alloy:6} {tip_c} C"
    if t is None:
        return f"{name}: never flows, levels off at {settles_at(joint, tip, contact, tip_c):.0f} C"
    return f"{name}: flows after {t:.1f} s" + ("" if t <= LIMIT else " (too slow)")


if __name__ == "__main__":
    for case in [("pad", "chisel", "bridged", "leaded", 340), ("pad", "chisel", "dry", "leaded", 340),
                 ("pad", "chisel", "oxidised", "leaded", 340), ("pad", "chisel", "bridged", "leaded", 220),
                 ("plane", "chisel", "bridged", "leaded", 340), ("plane", "chisel", "bridged", "leaded", 400),
                 ("plane", "broad", "bridged", "leaded", 340), ("plane", "chisel", "bridged", "free", 390),
                 ("plane", "broad", "bridged", "free", 390), ("splice", "chisel", "bridged", "leaded", 340),
                 ("splice", "broad", "bridged", "leaded", 340)]:
        print(report(*case))
