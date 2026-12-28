# Work out where the hand is, using only what the file says.
import math
import xml.etree.ElementTree as ET

joints = ET.parse('arm.urdf').getroot().findall('joint')


def numbers(element, key):
    return [float(v) for v in element.get(key).split()]


def hand(angles):
    x, y, z, heading = 0.0, 0.0, 0.0, 0.0
    for joint in joints:                      # the file lists them from base to hand
        dx, dy, dz = numbers(joint.find('origin'), 'xyz')
        x += dx * math.cos(heading) - dy * math.sin(heading)
        y += dx * math.sin(heading) + dy * math.cos(heading)
        z += dz
        if joint.get('type') == 'revolute':   # every axis here is +z or -z
            turn = numbers(joint.find('axis'), 'xyz')[2]
            heading += turn * angles[joint.get('name')]
    return x, y, z


for q1, q2 in [(0, 0), (30, 60), (90, -90)]:
    x, y, z = hand({'shoulder': math.radians(q1), 'elbow': math.radians(q2)})
    fx = 0.20 * math.cos(math.radians(q1)) + 0.15 * math.cos(math.radians(q1 + q2))
    fy = 0.20 * math.sin(math.radians(q1)) + 0.15 * math.sin(math.radians(q1 + q2))
    print(f'shoulder {q1:3d}, elbow {q2:3d}: file x={x:.4f} y={y:.4f} z={z:.2f}   formula x={fx:.4f} y={fy:.4f}')
