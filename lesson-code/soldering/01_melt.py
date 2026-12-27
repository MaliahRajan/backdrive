# Melting points from Kester's alloy chart; tip ranges from Kester's 245 cored-wire data sheet.
ALLOYS = [
    ("tin-lead 63/37", 183, 183, 315, 343),
    ("lead-free SAC305", 217, 220, 371, 400),
]

for name, start, end, low, high in ALLOYS:
    melt = f"{start}" if start == end else f"{start} to {end}"
    print(f"{name}: melts at {melt} C")
    print(f"  tip usually {low} to {high} C, which is {low - end} to {high - end} C above fully molten")
