"""The same robot data, with two ways of representing words."""
from _vla import BLOCKS, ROBOT, TEXT, WORDS, shares, train

print("blocks: red at -15, green at -5, blue at 17.5 (cm)\n")
for name, table in [("own slot for each word", ROBOT), ("vectors borrowed from text", TEXT)]:
    match = train(table)
    print(name)
    for word in WORDS:
        p = shares(match, word, table)
        print(f"   {word:8s} shares {p[0]:.2f} {p[1]:.2f} {p[2]:.2f}   hand goes to {p @ BLOCKS:6.1f}")
