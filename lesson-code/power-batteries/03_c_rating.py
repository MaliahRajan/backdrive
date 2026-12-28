# The C rating turns a capacity into a current: amps = C x amp hours. Ratings here are invented.
PACK_AH = 2.2
NEEDED = 4.06                          # amps with both motors stalled

for c in (1, 2, 5, 20):
    limit = c * PACK_AH
    print(f"{c:2d}C allows {limit:5.1f} A: {'enough' if limit >= NEEDED else 'NOT enough'}")
