# What a PWM setting means in time and in average voltage.
PIN_V = 3.3
HZ = 500                             # periods each second

period_ms = 1000 / HZ
print(f"one period is {period_ms:.2f} ms")
for percent in (0, 25, 50, 75, 100):
    on_ms = period_ms * percent / 100
    average = PIN_V * percent / 100
    value = round(255 * percent / 100)      # the number analogWrite would take
    print(f"{percent:3}%: on {on_ms:.2f} ms, average {average:.2f} V, value {value}")
