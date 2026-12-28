# The overlap limit of non-maximum suppression, on two touching balls.
from _scene import count, detect, patches, scene, suppress, train

p = train(*patches(170, 230))
image, truth = scene("touching")
found = detect(p, image, keep=0.3)

print("score above  overlap limit  boxes  hits  extras  misses")
for keep in (0.5, 0.999):
    for limit in (0.0, 0.3, 0.8):
        kept = suppress([d for d in found if d[0] > keep], limit)
        hits, extras, misses = count(kept, truth)
        print(f"{keep:11}  {limit:13}  {len(kept):5d}  {hits:4d}  {extras:6d}  {misses:6d}")
