import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "In OpenCV, a pure red pixel is stored as…", right: "(0, 0, 255)", wrong: ["(255, 0, 0)", "(0, 255, 0)", "(255, 255, 255)"], why: "The order is blue, green, red." },
    { q: "Specks of noise appear in your mask. What should you try first?", right: "Blur the image before thresholding", wrong: ["Use a larger screen", "Lower the threshold to zero", "Convert the mask to colour"], why: "Averaging fades isolated bright pixels, so fewer of them pass the threshold." },
    { q: "Image width 320, target at x = 80. The steering value is…", right: "−0.5", wrong: ["0.5", "80", "−80"], why: "(80 − 160) ÷ 160." },
  ],
  check: [
    { q: "What does a threshold produce?", right: "A black and white image", wrong: ["A sharper photo", "A 3D model", "A sound"], why: "Each pixel is above the cut-off or not." },
    { q: "Why use HSV to find a coloured object?", right: "Hue changes less with brightness", wrong: ["It uses no memory", "Cameras cannot produce BGR", "It removes all noise"], why: "Separating colour from brightness makes ranges steadier." },
    { q: "What does a larger blur radius cost?", right: "Fine detail and computation", wrong: ["Nothing at all", "Battery voltage rating", "Image width"], why: "Small objects can be blurred away." },
  ],
} satisfies LessonQuiz;
