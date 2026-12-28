import numpy as np

# Three numbers per pixel, in OpenCV's order: blue, green, red.
image = np.zeros((2, 3, 3), dtype=np.uint8)
image[0, 0] = (30, 130, 230)     # orange
image[0, 1] = (255, 0, 0)        # blue
image[0, 2] = (0, 0, 255)        # red
image[1, :] = (90, 90, 90)       # grey floor: all three equal

print("shape:", image.shape)
print("orange pixel, blue green red:", image[0, 0])
print("red channel alone:")
print(image[:, :, 2])

weights = np.array([0.114, 0.587, 0.299])          # blue, green, red
grey = np.floor(image @ weights + 0.5).astype(np.uint8)
print("as grey:")
print(grey)
