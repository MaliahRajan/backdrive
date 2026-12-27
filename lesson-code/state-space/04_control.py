import numpy as np


def controllability(A, B):
    """Columns B, AB, A²B, ... one for each state."""
    columns = [B]
    for _ in range(len(A) - 1):
        columns.append(A @ columns[-1])
    return np.column_stack(columns)


def report(name, A, B):
    C = controllability(np.array(A, float), np.array(B, float))
    weakest = np.linalg.svd(C, compute_uv=False)[-1]
    print(name)
    print(f"  [B AB] = {np.round(C, 2).tolist()}")
    print(f"  rank {np.linalg.matrix_rank(C)} of {len(A)}, smallest singular value {weakest:.2f}")


if __name__ == "__main__":
    report("one joint, one motor", [[0, 1], [0, -2.5]], [0, 50])
    # Two wheel speeds fed by the SAME motor command (illustrative numbers).
    report("two identical wheels, one command", [[-2, 0], [0, -2]], [10, 10])
    report("slightly different wheels, one command", [[-2, 0], [0, -2.2]], [10, 10])
