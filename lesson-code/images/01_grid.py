import numpy as np

# A 6 by 8 grey image: 6 rows, 8 columns. 0 is black, 255 is white.
image = np.zeros((6, 8), dtype=np.uint8)
image[:] = 60                 # a dark floor everywhere
image[1:4, 4:7] = 200         # a bright square: rows 1-3, columns 4-6

print(image)
print("shape (rows, columns):", image.shape)
print("image[1, 4] =", image[1, 4])      # row first, then column
print("image[4, 1] =", image[4, 1])      # swapped: a different pixel
print("bytes:", image.size)
