# Kinematics module brief

Lessons in order (slug: scope).

1. `joints-dof`: joint types, counting degrees of freedom, workspace.
2. `forward-kinematics`: two-link planar arm, adding the angles, chaining links, the reachable ring; three links briefly.
3. `dh-parameters`.
4. `inverse-geometry`: law of cosines, atan2, elbow up and elbow down, unreachable targets, clamping and why to refuse instead of clamp silently.
5. `jacobians`, `numerical-ik`, `singularities`, `parallel-robots`, `wheeled-robots`, `trajectories`, `robot-model`, `gazebo`, `ros2-control`.

## Running example and notation
The same arm as the maths brief: L1 = 0.20 m, L2 = 0.15 m, θ₁ from the x axis, θ₂ relative to link 1, anticlockwise positive. `rotation-2d` and `trigonometry` are assumed for inverse geometry; `trigonometry` only for forward.

## Sources
hades.mech.northwestern.edu Modern Robotics wiki and book page, underactuated.csail.mit.edu, openstax.org for the law of cosines.
