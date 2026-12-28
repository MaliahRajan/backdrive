# Before you add something to the header, ask who already has the pin.
USED = {0: "HAT ID", 1: "HAT ID", 2: "I2C data", 3: "I2C clock",
        4: "Qwiic data", 5: "Qwiic clock", 6: "switch-off detect",
        8: "Qwiic data", 9: "Qwiic clock", 10: "Qwiic data", 11: "Qwiic clock",
        14: "servo UART send", 15: "servo UART receive",
        18: "audio bit clock", 19: "audio frame clock",
        20: "audio data", 21: "audio data", 22: "IMU interrupt"}

free = [n for n in range(28) if n not in USED]
print("free GPIO numbers:", free)

wanted = {"status LED": 17, "bumper switch": 4, "second serial device": 14,
          "fan control": 12}
for job, pin in wanted.items():
    if pin in USED:
        print(f"{job}: GPIO{pin} is taken by {USED[pin]}")
    else:
        print(f"{job}: GPIO{pin} is free on this board")
