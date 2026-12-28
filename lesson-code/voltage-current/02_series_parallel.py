# Two resistors on a 12 V source, one after the other and then side by side.
V, R1, R2 = 12.0, 20.0, 30.0

series = R1 + R2
i = V / series
print(f"series:   {series:5.1f} ohm, {i:.2f} A, shared {i * R1:.1f} V and {i * R2:.1f} V")

parallel = 1 / (1 / R1 + 1 / R2)
print(f"parallel: {parallel:5.1f} ohm, {V / parallel:.2f} A, split {V / R1:.2f} A and {V / R2:.2f} A")
