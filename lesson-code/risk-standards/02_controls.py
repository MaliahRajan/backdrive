# What one measure does to one score. Each measure lowers severity, likelihood or both.
def residual(severity, likelihood, less_severe=0, less_likely=0):
    return max(1, severity - less_severe) * max(1, likelihood - less_likely)


print("damaged wire after the fuse, before:", residual(4, 3))
print("  warning label:                    ", residual(4, 3, less_likely=1))
print("  fuse near the battery:            ", residual(4, 3, less_severe=2))
print("  fuse and a sleeve over the wire:  ", residual(4, 3, less_severe=2, less_likely=1))
print("tool bridges the terminals, before: ", residual(4, 3))
print("  fuse near the battery:            ", residual(4, 3), "(the current misses the fuse)")
print("  battery out, terminals capped:    ", residual(4, 3, less_likely=2))
