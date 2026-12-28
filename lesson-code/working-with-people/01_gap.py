# How far away must a hand be when the robot first notices it?
# A teaching model with numbers we made up. It is not taken from any standard.
BRAKING = 1.0       # m/s², how quickly this robot can slow down


def needed(robot, hand, reaction, braking=BRAKING):
    """Distance in metres so that the robot has stopped before the hand arrives."""
    stop_time = robot / braking
    hand_travel = hand * (reaction + stop_time)
    robot_travel = robot * reaction + robot ** 2 / (2 * braking)
    return hand_travel + robot_travel


if __name__ == "__main__":
    print("robot    hand     reaction   needed")
    for robot, hand, reaction in [(0.3, 1.0, 0.1), (0.3, 1.6, 0.1), (0.6, 1.6, 0.1),
                                  (0.3, 1.6, 0.5), (0.05, 1.6, 0.1)]:
        print(f"{robot:.2f}     {hand:.1f}      {reaction:.1f} s      {needed(robot, hand, reaction):.3f} m")
