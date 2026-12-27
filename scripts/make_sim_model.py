"""Build public/sim/microduck.xml from Pollen's robot_walk.xml (Apache 2.0).

The repo's 3D meshes are non-commercial hardware files, so none are copied: every
mesh geom is removed, and each foot sole is replaced by a box of the same extent.
Run: python3 -I scripts/make_sim_model.py <robot_walk.xml> <dir with sole_*.stl>
"""
import struct, sys
import xml.etree.ElementTree as ET

src, stl_dir = sys.argv[1], sys.argv[2]

def bounds(path):
    data = open(path, 'rb').read()
    n = struct.unpack_from('<I', data, 80)[0]
    pts = [struct.unpack_from('<3f', data, 84 + 50 * i + 12 + 12 * k) for i in range(n) for k in range(3)]
    return [min(c) for c in zip(*pts)], [max(c) for c in zip(*pts)]

def rotate(q, v):
    w, x, y, z = q
    n = (w*w + x*x + y*y + z*z) ** 0.5
    w, x, y, z = w/n, x/n, y/n, z/n
    t = [2*(y*v[2]-z*v[1]), 2*(z*v[0]-x*v[2]), 2*(x*v[1]-y*v[0])]
    return [v[0]+w*t[0]+y*t[2]-z*t[1], v[1]+w*t[1]+z*t[0]-x*t[2], v[2]+w*t[2]+x*t[1]-y*t[0]]

tree = ET.parse(src)
root = tree.getroot()
for parent in list(root.iter()):
    for el in list(parent):
        if el.tag == 'geom' and el.get('mesh'):
            if el.get('class') == 'collision':
                lo, hi = bounds(f"{stl_dir}/{el.get('mesh')}.stl")
                q = [float(v) for v in el.get('quat').split()]
                c = rotate(q, [(a+b)/2 for a, b in zip(lo, hi)])
                pos = [float(p)+o for p, o in zip(el.get('pos').split(), c)]
                el.set('type', 'box')
                el.set('pos', ' '.join(f'{v:.6f}' for v in pos))
                el.set('size', ' '.join(f'{(b-a)/2:.6f}' for a, b in zip(lo, hi)))
                del el.attrib['mesh'], el.attrib['material']
            else:
                parent.remove(el)
        elif el.tag in ('asset', 'include'):
            parent.remove(el)
for d in root.iter('default'):
    for g in list(d.findall('geom')):
        if g.get('type') == 'mesh':
            g.set('type', 'sphere')
            g.set('size', '0.001')
compiler = root.find('compiler')
compiler.attrib.pop('meshdir', None)
# robot_walk.xml already inlines the joint properties; add sensors only if absent.
if root.find('sensor') is None:
    root.append(ET.parse(f"{src.rsplit('/', 1)[0]}/sensors.xml").getroot())
world = root.find('worldbody')
ET.SubElement(world, 'geom', name='floor', type='plane', size='0 0 0.05')
ET.SubElement(world, 'light', pos='0 0 3', dir='0 0 -1')
ET.ElementTree(root).write(sys.stdout.buffer)
