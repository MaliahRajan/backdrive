# How small is the signal from a strain gauge? One gauge in a Wheatstone bridge.
SUPPLY = 3.3          # V across the bridge
GAUGE_FACTOR = 2.0    # assumed: (change in resistance / resistance) / strain

print("strain     resistance of a 350 ohm gauge   bridge output")
for strain in [0.0001, 0.0005, 0.001]:
    change = GAUGE_FACTOR * strain                  # as a fraction
    r = 350 * (1 + change)
    out = SUPPLY * (r / (r + 350) - 0.5)            # two voltage dividers, subtracted
    print(f"{strain:.4f}    {r:.3f} ohm                    {out * 1000:.3f} mV")
