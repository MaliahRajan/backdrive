"""Twenty checkpoints that are all equally good. Test each ten times and report the best."""
from _eval import chance

print("every checkpoint truly succeeds 60% of the time; 10 trials each")
print("checkpoints tried   chance that the best scores 8 or more   9 or more")
for many in [1, 5, 20]:
    shown = []
    for k in [8, 9]:
        one = sum(chance(j, 10, 0.6) for j in range(k, 11))      # one checkpoint reaches k
        shown.append(1 - (1 - one) ** many)                      # at least one of them does
    print(f"{many:10d}          {100 * shown[0]:20.0f}%                     {100 * shown[1]:3.0f}%")
