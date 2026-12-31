import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: 'A simulated ball moving at 6 m/s passes through a thin wall without touching it. Which change addresses the cause?', right: 'Use a shorter simulation step', wrong: ['Make the wall static', 'Run the simulation at a lower real-time factor without changing the step', 'Give the wall a brighter colour in its visual entry'], why: 'The ball moves further in one step than the wall is thick. A shorter step gives the engine more moments at which to find the contact.' },
    { q: 'The simulated lidar is publishing in Gazebo, but ros2 topic list has no scan. What is the most likely cause?', right: 'No bridge carries that topic from Gazebo to ROS', wrong: ['The lidar needs use_sim_time', 'ROS reads Gazebo topics only after a colcon build', 'The URDF file has no inertial entry'], why: 'Gazebo and ROS 2 have separate topics. A bridge must carry each one across.' },
    { q: 'A node has use_sim_time true, but /clock is not bridged. What happens to a timer in it?', right: 'It does not fire, because the node’s time is not advancing', wrong: ['It runs from the computer clock instead', 'It runs twice as fast', 'The node refuses to start'], why: 'The node waits for time from /clock and none arrives.' },
  ],
  check: [
    { q: 'What does a real-time factor of 0.25 mean?', right: 'One simulated second takes four real seconds', wrong: ['The step size is 0.25 s', 'One real second holds four simulated seconds', 'A quarter of the messages are lost'], why: 'The factor is simulated seconds for each real second.' },
    { q: 'What does static true do to a model in a world?', right: 'It keeps the model from being moved by the physics', wrong: ['It removes the model’s collision shapes', 'It stops the model being drawn', 'It makes the model lighter'], why: 'Floors and walls stay put however hard they are hit.' },
    { q: 'A driver passes every test in simulation. What can you claim?', right: 'It behaved correctly in the situations and with the numbers that were simulated', wrong: ['It is safe to run on the floor without watching', 'The real motors turn the right way', 'The real sensor has no noise'], why: 'A simulation only contains what you put into it.' },
  ],
} satisfies LessonQuiz;
