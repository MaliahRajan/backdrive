# A pretend computer, with invented times, to show the shape of the trade.
import math

def batch_time(worlds, device, copy):
    """Invented microseconds to step every world once."""
    if device == "cpu":
        return math.ceil(worlds / 8) * 20          # 8 cores, 20 each
    time = 500 + 0.05 * worlds                     # start-up cost, then little per world
    if copy:
        time += 200 + 0.5 * worlds                 # send the results to the CPU
    return time

def rate(worlds, device, copy):
    return worlds / batch_time(worlds, device, copy) * 1_000_000

print("worlds      cpu      gpu   gpu+copy   (pretend world-steps per second)")
for worlds in (1, 8, 64, 512, 4096):
    print(f"{worlds:6d} {rate(worlds, 'cpu', False):8.0f} {rate(worlds, 'gpu', False):8.0f} {rate(worlds, 'gpu', True):10.0f}")
