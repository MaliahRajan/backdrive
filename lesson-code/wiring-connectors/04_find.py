# Six voltage readings across the pieces of a lead carrying 2 A.
AMPS = 2.0
expected_ohms = {
    "plus contact, supply": 0.01,
    "red wire": 0.026,
    "plus contact, motor": 0.01,
    "minus contact, motor": 0.01,
    "black wire": 0.026,
    "minus contact, supply": 0.01,
}
readings = [0.02, 0.05, 0.02, 0.40, 0.05, 0.02]  # volts, made up for this page

names = list(expected_ohms)
for i in range(len(names)):
    piece, volts = names[i], readings[i]
    ohms = expected_ohms[piece]
    worked_out = volts / AMPS
    verdict = "SUSPECT" if worked_out > 3 * ohms else "ok"
    print(f"{piece:22} {volts:.2f} V  {worked_out:.3f} ohm  {verdict}")
