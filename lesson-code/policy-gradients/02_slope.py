# How does the log of the chosen action's chance change when a score is nudged?
import math

def softmax(scores):
    e = [math.exp(s) for s in scores]
    return [x / sum(e) for x in e]

h, chosen, d = [0.0, 1.0, 2.0], 1, 1e-6
p = softmax(h)
print("score  by nudging  by formula")
for i in range(3):
    up, down = list(h), list(h)
    up[i] += d
    down[i] -= d
    measured = (math.log(softmax(up)[chosen]) - math.log(softmax(down)[chosen])) / (2 * d)
    formula = (1 if i == chosen else 0) - p[i]
    print(f"    {i}  {measured:10.4f}  {formula:10.4f}")
