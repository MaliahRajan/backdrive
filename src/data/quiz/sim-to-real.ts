import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Why compare a simulator with a robot using open-loop commands as well as closed-loop ones?", right: "Feedback corrects errors in both and can hide that the model is wrong", wrong: ["Feedback cannot be simulated", "Open-loop commands are always safer on hardware", "Sensors report nothing when feedback is on"], why: "With feedback the angles can agree while the torques needed differ." },
    { q: "A fit gives a delay of 40 ms, but the electronics are known to delay commands by 20 ms. What is a sensible reading?", right: "The delay setting may be standing in for something the model lacks", wrong: ["The robot's clock must run at half speed", "The fit proves that the electronics figure is wrong", "A fitted value can never differ from a true one, so both are 40 ms"], why: "A slow build-up of torque, for example, looks much like extra delay." },
    { q: "Which motion is the fairest test of a fitted simulator?", right: "One that was not used for the fit and changes quickly", wrong: ["The one used for the fit", "Holding still", "A very slow version of the fitting motion"], why: "New and lively motion shows errors that the fit could not adjust to." },
  ],
  check: [
    { q: "What does an actuator model describe?", right: "How a command becomes the torque that really reaches the joint", wrong: ["The colour and shape of the motor in the picture", "The reward given to a policy", "How the log file is compressed"], why: "It covers delay, strength, lag and losses." },
    { q: "The miss stays at about 1° however the three settings are chosen. What should you suspect?", right: "A behaviour that the simulator has no setting for", wrong: ["That the miss is calculated in the wrong language", "That three settings are too many", "That the robot is a simulation"], why: "Fitting cannot create a term that the model lacks." },
    { q: "What comes first when moving a policy to hardware?", right: "Checking its outputs with the motors off, then with the robot supported", wrong: ["Running at full power to see the worst case", "Removing limits so that the policy is not distorted", "Walking freely while watching the reward"], why: "Each stage exposes faults while they can do the least harm." },
  ],
} satisfies LessonQuiz;
