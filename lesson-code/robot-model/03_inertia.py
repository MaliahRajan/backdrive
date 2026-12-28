# The inertia of a solid box of even density, and two checks on the numbers.
def box(mass, a, b, c):
    """a, b and c are the sides along x, y and z, in metres."""
    ixx = mass * (b * b + c * c) / 12
    iyy = mass * (a * a + c * c) / 12
    izz = mass * (a * a + b * b) / 12
    return ixx, iyy, izz


def possible(i):
    ixx, iyy, izz = i
    return min(i) > 0 and ixx + iyy >= izz and iyy + izz >= ixx and ixx + izz >= iyy


for name, size in [('upper_arm', (0.18, 0.20, 0.03, 0.03)), ('forearm', (0.10, 0.15, 0.025, 0.025))]:
    i = box(*size)
    print(f'{name:10s} ixx={i[0]:.6f} iyy={i[1]:.6f} izz={i[2]:.6f}  possible: {possible(i)}')

for name, i in [('identity, 1 1 1', (1, 1, 1)), ('a typing slip', (0.000027, 0.000614, 0.006140))]:
    print(f'{name:16s} possible: {possible(i)}')

print(f'1 1 1 is {1 / box(0.18, 0.20, 0.03, 0.03)[2]:.0f} times the upper arm\'s izz')
