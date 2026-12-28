"""The balancing biped as one point mass on a weightless leg. Lengths in metres, time in seconds.

x is how far the centre of mass is in front of the ankle, v its speed,
p the centre of pressure: the point where the floor's push acts.
"""
from math import cosh, sinh, sqrt

G = 9.81
H = 0.278                 # height of the centre of mass
MASS = 5.5                # kg
HALF_FOOT = 0.07          # the feet reach this far ahead of and behind the ankle
W = sqrt(G / H)           # omega, the pendulum's natural rate, per second


def move(x, v, p, t):
    """Where the mass is after t seconds with the centre of pressure held at p."""
    c, s = cosh(W * t), sinh(W * t)
    return p + (x - p) * c + v / W * s, (x - p) * W * s + v * c


def capture(x, v):
    """The point where the centre of pressure must go to bring the mass to rest."""
    return x + v / W


def clip(p, centre=0.0):
    """The floor can only push from inside the foot."""
    return min(max(p, centre - HALF_FOOT), centre + HALF_FOOT)
