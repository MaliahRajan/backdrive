import random

DOOR_SHARE = 0.3       # 3 of the 10 places are doors
SAYS_DOOR_AT_DOOR = 0.9
SAYS_DOOR_AT_WALL = 0.2

# By arithmetic: imagine 1000 looks from places chosen at random.
at_door = 1000 * DOOR_SHARE
at_wall = 1000 - at_door
true_alarms = at_door * SAYS_DOOR_AT_DOOR
false_alarms = at_wall * SAYS_DOOR_AT_WALL
print(f"at a door {at_door:.0f}, at a wall {at_wall:.0f}")
print(f"says door: {true_alarms:.0f} from doors, {false_alarms:.0f} from walls")
print(f"P(door | says door) = {true_alarms / (true_alarms + false_alarms):.3f}")

# By trial: make 100 000 looks with random numbers and count.
random.seed(5)
said = right = 0
for i in range(100000):
    door = random.random() < DOOR_SHARE
    says = random.random() < (SAYS_DOOR_AT_DOOR if door else SAYS_DOOR_AT_WALL)
    if says:
        said += 1
        if door:
            right += 1
print(f"counted over random looks: {right / said:.3f}")
