"""Count degrees of freedom with Grübler's formula, for flat and spatial machines."""


def grubler(m, links, joint_freedoms):
    """m is 3 for a flat machine and 6 for a spatial one. The ground counts as a link."""
    joints = len(joint_freedoms)
    return m * (links - 1 - joints) + sum(joint_freedoms)


machines = [
    ("flat arm, 3 hinges", 3, 4, [1, 1, 1]),
    ("flat four-bar linkage", 3, 4, [1, 1, 1, 1]),
    ("SCARA, 3 hinges 1 slide", 6, 5, [1, 1, 1, 1]),
    ("arm with 6 hinges", 6, 7, [1, 1, 1, 1, 1, 1]),
    ("four-bar, counted in 3D", 6, 4, [1, 1, 1, 1]),
]
for name, m, links, freedoms in machines:
    print(f"{name:24s} m={m} links={links} joints={len(freedoms)}  ->  {grubler(m, links, freedoms):2d}")
