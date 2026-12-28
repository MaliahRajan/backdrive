# The read, update, write cycle, with mock hardware that copies each command to its state.
# A model in plain Python, not ros2_control.
LOW, HIGH = -2.1, 2.1                        # elbow limits, radians

command = 0.0                                # the elbow/position command interface
motor = 0.0                                  # what the pretend hardware holds
wanted = {0: 0.5, 3: 3.0, 5: -1.0}           # cycle number: a message that arrives then
target = 0.0

for cycle in range(8):
    state = motor                            # read: hardware to state interface
    if cycle in wanted:
        target = wanted[cycle]
    command = max(LOW, min(HIGH, target))    # update: controller, then the limit
    motor = command                          # write: command interface to hardware
    note = '  <- held at the limit' if command != target else ''
    print(f'cycle {cycle}: read {state:5.2f}  target {target:5.2f}  write {command:5.2f}{note}')
