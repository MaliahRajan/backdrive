# Read arm.urdf and print its tree. Uses only Python's own library.
import xml.etree.ElementTree as ET

robot = ET.parse('arm.urdf').getroot()
links = [link.get('name') for link in robot.findall('link')]
joints = robot.findall('joint')
children = [joint.find('child').get('link') for joint in joints]

roots = [name for name in links if name not in children]
print('robot:', robot.get('name'))
print('links:', len(links), ' joints:', len(joints))
print('root link:', roots)


def show(link, depth):
    for joint in joints:
        if joint.find('parent').get('link') == link:
            child = joint.find('child').get('link')
            at = joint.find('origin').get('xyz')
            print('  ' * depth + f"{joint.get('name')} ({joint.get('type')}) at {at} -> {child}")
            show(child, depth + 1)


print(roots[0])
show(roots[0], 1)
