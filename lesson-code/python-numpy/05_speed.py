import timeit

import numpy as np

readings = list(range(1_000_000))
array = np.array(readings)


def with_loop():
    result = []
    for r in readings:          # one item at a time
        result.append(r / 100)
    return result


def with_array():
    return array / 100


# timeit runs a function and measures it; the best of 5 runs is kept.
loop_s = min(timeit.repeat(with_loop, number=1, repeat=5))
array_s = min(timeit.repeat(with_array, number=1, repeat=5))

print("same answers:", np.array_equal(with_loop(), with_array()))
print("array at least 3 times faster:", loop_s > 3 * array_s)
