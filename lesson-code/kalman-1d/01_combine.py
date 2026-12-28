def combine(x1, var1, x2, var2):
    """Blend two estimates of one quantity. A small variance means a large say."""
    k = var1 / (var1 + var2)
    x = x1 + k * (x2 - x1)
    var = (1 - k) * var1
    return x, var, k


print("first      second     share K   result   variance")
for a, va, b, vb in [(50.0, 4.0, 54.0, 4.0), (50.0, 1.0, 54.0, 9.0), (50.0, 16.0, 54.0, 1.0)]:
    x, var, k = combine(a, va, b, vb)
    print(f"{a:.0f} ({va:2.0f})   {b:.0f} ({vb:2.0f})   {k:7.3f}   {x:6.2f}   {var:8.3f}")
