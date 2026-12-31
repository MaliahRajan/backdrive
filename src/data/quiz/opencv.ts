import type { LessonQuiz } from './index';
export default {
  turns: [
    { q: "Single bright specks appear in your mask. What should you try before thresholding?", right: "Blur the image", wrong: ["Raise the saturation of every pixel to 255", "Convert the mask to colour", "Set the lower threshold to zero"], why: "Averaging shares an isolated bright value with its dim neighbours, so it no longer passes." },
    { q: "In OpenCV's 8-bit HSV, what is the range of hue?", right: "0 to 179", wrong: ["0 to 359", "0 to 100", "0 to 1"], why: "Degrees are halved so that hue fits in one byte." },
    { q: "Image width 320, target at x = 80. The steering value is…", right: "−0.5", wrong: ["0.5", "0.25", "−80"], why: "(80 − 160) / 160." },
  ],
  check: [
    { q: "What does a threshold produce?", right: "A black and white mask", wrong: ["A sharper photo", "A list of contours", "A steering value"], why: "Each pixel is selected or not. Contours come from a later step." },
    { q: "Why use HSV to find a coloured object?", right: "Dimming the light changes value far more than hue", wrong: ["It makes hue immune to the colour of the lamp", "Cameras cannot produce BGR", "It removes all noise"], why: "Brightness is separated from colour. A coloured lamp can still shift hue." },
    { q: "What does a much larger blur window cost?", right: "Fine detail: small things fade away", wrong: ["Nothing", "One of the colour channels", "The width of the image"], why: "Each pixel is mixed with more neighbours, so small objects turn dim." },
  ],
} satisfies LessonQuiz;
