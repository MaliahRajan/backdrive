# Sensing and estimation module brief
Lessons and order: `src/data/curriculum.ts`. One scope each: the row's title and idea.
- Noise: mean, spread, outliers. IMU: accelerometer and gyro errors. Distance: ultrasonic, time of flight, lidar. Force and touch. Odometry comes before the filters that use it.
- Filters build on each other: complementary, Bayes on a grid, Kalman 1D, Kalman, EKF, particle. `bayes` recaps probability from zero. `sensor-fusion` needs ROS 2 topics.
## Running example
The wall robot measuring its distance, then driving on a floor (x, y, heading). Simulated noise with a fixed seed.
## Sources
openstax.org, probability text on an allowed host, numpy.org, Modern Robotics wiki (odometry), ROS 2 documentation clone for fusion.
