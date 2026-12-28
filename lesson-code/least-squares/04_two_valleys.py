"""A cost with two valleys: where you start decides where you finish."""


def cost(x):
    return x ** 4 - 2 * x ** 2 + 0.3 * x


def slope(x):
    return 4 * x ** 3 - 4 * x + 0.3


for start in [-0.5, 0.5]:
    x = start
    for step in range(100):
        x = x - 0.05 * slope(x)
    print(f"start {start:+.1f}: ends at x = {x:+.3f}, cost {cost(x):.3f}")
