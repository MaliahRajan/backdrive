# Simulation and RL module brief

Lessons in order (slug: scope).

1. `mujoco` (short draft, rewrite in place; keep lab id `mujoco` and the project guide working): model and data, MJCF, stepping, timestep and integrator, contact and friction, the reality gap. `first-simulation` already showed what a time step is: build on it, do not repeat it.
2. `gymnasium`, `reward-design` and later lessons: environments, rewards, learning.

## Running example
A pendulum (one hinge, a point mass 0.5 kg at 0.2 m), then a box dropped on a floor. The MuJoCo Python package is installed in .venv, so programs are run for real.

## Sources
mujoco.readthedocs.io; github.com/google-deepmind/mujoco.
