"""Pull on a square rod 4 mm x 4 mm x 100 mm with 100 N."""
FORCE = 100.0                 # N
AREA = 0.004 * 0.004          # m²
LENGTH = 0.100                # m

# Young's modulus in Pa. PLA: printed, pulled along its printed lines, from one study.
MATERIALS = {"steel": 200e9, "aluminium": 70e9, "hardwood": 15e9, "PLA print": 3.4e9}

stress = FORCE / AREA
print(f"stress: {stress / 1e6:.2f} MPa in every material")
print("material      strain      stretch")
for name, young in MATERIALS.items():
    strain = stress / young
    print(f"{name:10} {strain * 100:8.4f} %  {strain * LENGTH * 1000:7.4f} mm")
