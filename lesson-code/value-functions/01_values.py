# Seven places in a row. +1 for reaching place 0, +10 for reaching place 6.
GAMMA = 0.9
END = {0: 1.0, 6: 10.0}

def backup(value, place, move):             # reward now + discounted value of where you land
    there = place + move
    return END[there] if there in END else GAMMA * value[there]

def always_left(left, right):
    return left

def always_right(left, right):
    return right

def coin_toss(left, right):
    return (left + right) / 2

def sweep_until_settled(choose):
    value = [0.0] * 7
    for _ in range(200):
        for place in range(1, 6):
            value[place] = choose(backup(value, place, -1), backup(value, place, +1))
    return value

def show(name, value):
    print(name, end="")
    for place in range(1, 6):
        print(f" {value[place]:5.2f}", end="")
    print()

show("always left  ", sweep_until_settled(always_left))
show("always right ", sweep_until_settled(always_right))
show("coin toss    ", sweep_until_settled(coin_toss))
show("best choice  ", sweep_until_settled(max))
