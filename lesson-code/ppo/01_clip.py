# The clipped score of one action, for different probability ratios.
def clipped(ratio, advantage, eps=0.2):
    kept = max(1 - eps, min(1 + eps, ratio))
    return min(ratio * advantage, kept * advantage)

print("ratio   good action (+1)   bad action (-1)")
for ratio in [0.5, 0.8, 1.0, 1.2, 1.5, 2.0, 4.0]:
    print(f"{ratio:5}   {clipped(ratio, 1):16.2f}   {clipped(ratio, -1):15.2f}")
