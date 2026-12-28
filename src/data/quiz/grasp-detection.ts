import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "A candidate has both fingers clear, but closing the jaws would meet nothing. What should the program do?", right: "Reject it", wrong: ["Give it a low score and keep it in the list", "Close further until something is met", "Rank it by distance from the object"], why: "It cannot hold anything, so it is filtered out before scoring." },
    { q: "Why are near copies of the best grasp dropped from the short list?", right: "So that the reserve grasps fail for different reasons", wrong: ["Because copies always score lower", "Because they cannot be computed", "So that the best score rises"], why: "If one grasp fails, one almost the same is likely to fail too." },
    { q: "What can a top-down depth camera not see?", right: "The sides underneath the widest part of an object", wrong: ["The top face of an object", "The bare table far from everything", "The distance to a matt surface"], why: "Surfaces hidden from the camera give no points." },
  ],
  check: [
    { q: "What does a grasp detector output?", right: "Gripper placements with scores", wrong: ["The names of the objects", "The mass of each object", "The joint angles of the whole path"], why: "It says where fingers could go; naming objects and planning motion are other steps." },
    { q: "A grasp scores 0.9 but only 5 of 27 slightly moved copies hold. What does that tell you?", right: "It is fragile to small errors", wrong: ["It is nine times more likely to work than to fail", "The camera is perfectly calibrated", "It is robust because the score is high"], why: "Robustness is about neighbours, and these mostly fail." },
    { q: "A paper reports a high success rate. What does it mean for your robot?", right: "It shows the method can work, and you must measure your own rate", wrong: ["Your robot will reach the same rate", "Your rate will be exactly half of it", "It guarantees success on any rigid object"], why: "The figure depends on the hardware, objects and test used." },
  ],
} satisfies LessonQuiz;
