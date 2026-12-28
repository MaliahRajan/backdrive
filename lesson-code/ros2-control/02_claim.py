# Read the ros2_control block, then hand out its command interfaces. A model of the rule, not ros2_control.
import xml.etree.ElementTree as ET

block = ET.parse('arm_control.xml').getroot()
commands = [f"{j.get('name')}/{c.get('name')}" for j in block.findall('joint') for c in j.findall('command_interface')]
states = [f"{j.get('name')}/{s.get('name')}" for j in block.findall('joint') for s in j.findall('state_interface')]
print('hardware:', block.find('hardware/plugin').text)
print('command interfaces:', commands)
print('state interfaces:  ', states)

owner = {}


def activate(controller, needs):
    missing = [i for i in needs if i not in commands]
    taken = [i for i in needs if i in owner]
    if missing:
        print(f'{controller}: refused, the hardware has no {missing[0]}')
    elif taken:
        print(f'{controller}: refused, {taken[0]} belongs to {owner[taken[0]]}')
    else:
        for i in needs:
            owner[i] = controller
        print(f'{controller}: active, claims {len(needs)} command interfaces')


activate('joint_state_broadcaster', [])
activate('arm_position_controller', ['shoulder/position', 'elbow/position'])
activate('arm_trajectory_controller', ['shoulder/position', 'elbow/position'])
activate('arm_velocity_controller', ['shoulder/velocity', 'elbow/velocity'])
