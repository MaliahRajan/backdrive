# Motors and actuators module brief

Lessons in order (slug: scope). Do not teach another lesson's topic; point to it in a sentence.

1. `dc-motor`: windings and magnets, torque constant, back-EMF, the steady-state torque-speed line, stall current and heat, H-bridge and PWM at a first level.
2. `brushless-motor`: three phases, electronic commutation, Kv, trapezoidal against field-oriented control (idea, not derivation).
3. `steppers-servos`: step angle, microstepping, lost steps; the hobby servo and its pulse signal.
4. `gearing-torque`: ratios, torque against speed, efficiency, reflected inertia, gear types and backlash.
5. `backdrivability`: what resists being pushed from the output, why ratio and friction matter, quasi-direct drive, sensing contact from current.
6. `encoders`: incremental against absolute, quadrature decoding, resolution, speed from counts, magnetic sensors.
7. `dynamixel` (exists as a short draft: rewrite it in place, keep its lab id and its project guide working): a smart servo on a shared serial bus, IDs, control table, operating modes, packets and checksums, safe first movement.
8. `choosing-motor`: from a joint's needs (torque with margin, speed, mass, power) to a choice; reading a datasheet; comparing types.
9. `other-actuators`: pneumatic, hydraulic and series elastic actuators.

## Shared notation and example
The course joint: 0.5 kg on a light rod 0.2 m long, holding torque when level 0.981 N·m, J = 0.02 kg·m². Symbols: V volts, I amps, R ohms, Kt N·m/A, Ke V·s/rad, omega rad/s, tau N·m, gear ratio N, efficiency eta. Invented example motors must be called example motors. Real product figures only from a datasheet or manual you fetched.
