import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "The SDK's audio callbacks use 24 kHz, 16-bit mono. How many bytes is one second?", right: "48,000", wrong: ["24,000", "96,000", "384,000"], why: "24,000 samples a second, 2 bytes each, 1 channel." },
    { q: "What actually moves the robot when you say “look left”?", right: "Your board's code, running a tool the model asked for", wrong: ["The model drives the servo pins itself", "The audio signal is wired to the motor", "The Wi-Fi router"], why: "The model only asks. Your execute_tool callback decides whether and how to move." },
    { q: "A call asks for yaw 70° but the limit is 40°. What should the board do?", right: "Refuse it and report why", wrong: ["Move to 70° anyway", "Silently move to 40° and report success", "Restart the board"], why: "Silently changing a request makes the model believe something happened that did not." },
  ],
  check: [
    { q: "Why must a long movement keep checking whether it was cancelled?", right: "A newer request or Stop must be able to halt it", wrong: ["It saves flash memory", "It improves the microphone", "The servo needs it for power"], why: "The SDK asks callbacks to poll before acting and at least every 50 ms while moving." },
    { q: "Where does the API key end up in the SDK's example apps?", right: "Inside the firmware, so never share the built image", wrong: ["Only on OpenAI's servers", "Nowhere, no key is needed", "On the SD card in encrypted form"], why: "Anyone with the firmware or a flash backup could read it." },
    { q: "Which file format declares the tools a board offers?", right: "A JSON array of function descriptions", wrong: ["A KiCad netlist", "An ONNX graph", "A Gerber file"], why: "Each entry names the tool and gives a schema for its arguments." },
  ],
} satisfies LessonQuiz;
