# A pretend robot whose program freezes at step 3. Stop pressed at step 5, released at step 7.
# Not run on hardware.
def drive(design):
    relay_on = True                    # the latching relay, after an earlier reset
    motors_on = True                   # the last command the program gave
    for step in range(1, 9):
        frozen = step >= 3
        pressed = 5 <= step < 7
        powered = True
        if design == "program" and pressed and not frozen:
            motors_on = False          # a stop handled by the program
        if design == "button" and pressed:
            powered = False            # the button itself breaks the motor supply
        if design == "latch":
            if pressed:
                relay_on = False       # drops out, and only reset turns it on again
            powered = relay_on
        moving = motors_on and powered
    return "moving" if moving else "stopped"

print("after release, button read by the program:", drive("program"))
print("after release, button cuts power only:    ", drive("button"))
print("after release, button and latching relay: ", drive("latch"))
