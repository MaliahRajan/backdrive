# Four ways of choosing the training worlds, judged on the same tests.
from _joint import error, train

ROBOT = (0.62, 35)                                # a stand-in for the real joint
# Test worlds use values between those in the training lists, so none is a training world.
TESTS = [(m, d) for m in (0.45, 0.55, 0.65) for d in (5, 15, 25, 35)]

recipes = {
    "one world": ([0.5], [0]),
    "mass only": ([0.4, 0.5, 0.6, 0.7], [0]),
    "mass and delay": ([0.4, 0.5, 0.6, 0.7], [0, 10, 20, 30, 40]),
    "far too wide": ([0.2, 0.5, 1.0], [0, 20, 40, 60, 80]),
}
print(f"{'trained on':15s} {'kp':>3s} {'kd':>4s} {'own':>5s} {'robot':>6s} {'worst':>6s}")
for name, (masses, delays) in recipes.items():
    kp, kd = train([(m, d) for m in masses for d in delays])
    nominal = error(kp, kd, 0.5, 0)
    worst = max(error(kp, kd, m, d) for m, d in TESTS)
    print(f"{name:15s} {kp:3} {kd:4} {nominal:5.1f} {error(kp, kd, *ROBOT):6.1f} {worst:6.1f}")
