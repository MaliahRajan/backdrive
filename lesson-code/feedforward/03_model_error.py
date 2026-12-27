import math
from importlib import import_module

track = import_module("02_track")

print("true mass 0.5 kg; the controller believes something else")
print("believed   with feedback: worst, end    without: end")
for believed in [0.5, 0.45, 0.4, 0.3, 0.0]:
    worst, final = track.errors(track.simulate("full", model_mass=believed, seconds=10))
    _, alone = track.errors(track.simulate("open", model_mass=believed))
    print(f"{believed:5.2f} kg {worst:19.2f} {final:6.2f} deg {alone:8.0f} deg")

extra = 0.1                             # kg picked up, unknown to the controller
_, final = track.errors(track.simulate("full", true_mass=0.5 + extra))
guess = math.degrees(extra * 9.81 * 0.2 / track.KP)
print(f"0.1 kg payload: ends {final:.2f} deg low; missing torque / Kp = {guess:.2f} deg")
