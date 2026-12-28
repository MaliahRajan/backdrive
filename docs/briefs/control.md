# Control module brief

Lessons in order (slug: scope). Do not teach another lesson's topic; point to it in a sentence.

1. `feedback`: open loop against closed loop; disturbances; sensors, actuators, block diagrams; why measuring beats predicting; negative against positive feedback. No gain formulas beyond a simple correction.
2. `proportional` (written, the reference): P law, overshoot, damping ratio, gravity sag, saturation and loop period at a first level.
3. `integral`: removing steady-state error; accumulating error in discrete time; windup and anti-windup; why I costs stability.
4. `derivative`: damping from a rate term; derivative on error against on measurement (kick); noise amplification and filtering.
5. `pid-tuning`: the three together; step-response measures (rise time, overshoot, settling time); manual method; Ziegler-Nichols with its limits; tuning safely.
6. `feedforward`: computing the known torque (gravity, inertia along a planned motion); feedback only corrects the rest; model error.
7. `saturation-safety`: torque, speed and position limits; rate limiting; watchdogs and timeouts; fail-safe states; emergency stop. No certification claims you cannot source.
8. `state-space`: state vector, x' = Ax + Bu, discretisation, eigenvalues and stability, state feedback u = -Kx, controllability.
9. `lqr`: quadratic cost, Q and R, discrete Riccati iteration written out, gains compared with hand-tuned PD.
10. `mpc`: receding horizon, constraints, solving a small problem (scipy is available), cost of computation, when to prefer it to LQR.
11. `stability`: equilibrium, Lyapunov function, energy argument for a damped joint.

## Shared notation and running example
A joint turning a 0.5 kg weight on a light rod 0.2 m long: J = 0.02 kg·m², friction b = 0.05 N·m·s/rad, g = 9.81, holding torque when level 0.981 N·m. Torque u in N·m, angles in radians in formulas (show degrees to the reader). Gains Kp, Ki, Kd. Same code style as lesson-code/proportional.
