# Power taken by bare computer boards, from Raspberry Pi's "typical bare-board" table.
boards = [("Zero 2 W", 0.35), ("4 Model B", 0.60), ("5", 0.80)]
USABLE_WH = 11.1 * 2.2 * 0.8       # our example pack
EFFICIENCY = 0.85                  # our example regulator

print("board        from battery   hours for the board alone")
for name, amps in boards:
    watts = 5.0 * amps / EFFICIENCY
    print(f"Pi {name:9} {watts:5.2f} W        {USABLE_WH / watts:4.1f}")
