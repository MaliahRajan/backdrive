# Robot maths module brief

For someone who remembers school algebra and little else. Lessons in order (slug: scope).

1. `trigonometry`: angles in degrees and radians; sine, cosine, tangent from a right triangle and the unit circle; going back with atan2 and why not atan; arc length.
2. `vectors`: components, adding, scaling, length, unit vectors, direction from one point to another. Dot and cross are the next lesson.
3. `dot-cross`: dot product and angle between; projection; cross product, right-hand rule, torque as r × F.
4. `matrices`: matrix times vector, matrix times matrix, order matters, identity, inverse as undoing.
5. `rotation-2d`: the rotation matrix built from where the two axes go; composing; inverse is transpose; body frame to world frame.
6. `rotation-3d`, `quaternions`, `transforms`, `frame-trees`: 3D orientation, its storage, homogeneous 4×4, chains of frames.
7. `rates-sums`, `derivatives-jacobians`, `least-squares`: calculus as differences and sums, partial derivatives, fitting.

## Running example and notation
A two-link arm on a table, seen from above or the side: upper link L1 = 0.20 m, lower link L2 = 0.15 m, angles t1 (from the x axis) and t2 (relative to link 1), anticlockwise positive, written θ₁, θ₂ on the page. x to the right, y up. Radians in code, degrees shown to the reader.

## Sources
openstax.org (Algebra and Trigonometry 2e, University Physics vol 1), hades.mech.northwestern.edu Modern Robotics wiki, docs.python.org math, numpy.org.
