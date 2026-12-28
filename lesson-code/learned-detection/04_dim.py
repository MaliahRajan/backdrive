# A dim ball, and what changes when the training data includes dim balls.
from _scene import count, detect, patches, scene, suppress, train

image, truth = scene("dim")
for low, high in ((170, 230), (100, 230)):
    p = train(*patches(low, high))
    found = detect(p, image, keep=0.3)
    for keep in (0.9, 0.99):
        kept = suppress([d for d in found if d[0] > keep], limit=0.3)
        hits, extras, misses = count(kept, truth)
        print(f"trained on grey {low} to {high}, score above {keep}: "
              f"hits {hits}  extras {extras}  misses {misses}")
