# Read a world file and report what is in it. Uses only Python's own library; it does not simulate.
import xml.etree.ElementTree as ET

world = ET.parse('wall_world.sdf').getroot().find('world')
step = float(world.find('physics/max_step_size').text)
print('world:', world.get('name'))
print(f'step: {step * 1000:g} ms, so {round(1 / step)} steps for each simulated second')

for plugin in world.findall('plugin'):
    print('system:', plugin.get('name').split('::')[-1])

for model in world.findall('model'):
    kind = 'static' if model.findtext('static') == 'true' else 'free'
    shapes = len(model.findall('link/collision'))
    print(f"model: {model.get('name'):6s} {kind}, collision shapes: {shapes}, pose: {model.findtext('pose', '0 0 0 0 0 0')}")
