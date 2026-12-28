# Train a small network on 11 by 11 patches, then slide it over a picture.
from _scene import count, detect, forward, patches, scene, suppress, train

X, y = patches(170, 230)                    # balls of grey level 170 to 230
p = train(X, y)
right = (forward(p, X)[2].argmax(axis=1) == y).mean()
print(f"training patches right: {right:.1%}")

image, truth = scene("apart")
found = detect(p, image, keep=0.5)
kept = suppress(found, limit=0.3)
print("windows scoring above 0.5:", len(found))
for score, box in kept:
    print(f"kept box {box}  score {score:.3f}")
print("hits, extras, misses:", count(kept, truth))
