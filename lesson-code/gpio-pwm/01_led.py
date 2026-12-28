# Current through an LED on a 3.3 V pin, for several series resistors.
PIN_V = 3.3
LED_V = 2.0          # voltage across the example LED when lit
LIMIT_MA = 16        # Raspberry Pi's limit for one pin

for ohms in (47, 100, 220, 330, 1000):
    milliamps = (PIN_V - LED_V) / ohms * 1000
    word = "too much" if milliamps > LIMIT_MA else "ok"
    print(f"{ohms:5} ohm: {milliamps:5.1f} mA  {word}")
