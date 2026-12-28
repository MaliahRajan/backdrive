# How often is a late part of a motion practised? A motion of 10 pieces, each survived half the time.
SURVIVE, PIECES = 0.5, 10

def reaches(piece, starts):
    """Share of episodes that get to practise `piece`, when they start at one of `starts`."""
    return sum(SURVIVE ** (piece - s) for s in starts if s <= piece) / len(starts)

print("piece   start at the beginning   start anywhere")
for piece in [1, 3, 5, 8, 10]:
    print(f"{piece:5}   {reaches(piece, [1]):22.4f}   {reaches(piece, range(1, PIECES + 1)):14.4f}")
