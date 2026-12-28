# A timer counts ticks of the clock, divided down by a prescaler.
CLOCK_HZ = 16_000_000           # 16 MHz, as on a classic Arduino Uno

print("prescaler   one tick    an 8-bit counter overflows every")
for prescaler in [1, 8, 64, 256, 1024]:
    tick_us = prescaler / CLOCK_HZ * 1_000_000
    print(f"{prescaler:9}  {tick_us:8.4f} us  {256 * tick_us:23.3f} us")

# How high must a 16-bit timer count, with prescaler 64, to fire every 10 ms?
ticks = int(CLOCK_HZ / 64 * 0.010)
print(f"10 ms is {ticks} ticks, so the top value is {ticks - 1}")
