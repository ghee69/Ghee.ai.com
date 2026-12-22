import coffeeMugImg from "../assets/images/sample_coffee_mug_1797953075903.jpg";
import tabbyCatImg from "../assets/images/sample_tabby_cat_1797953075067.jpg";
import fruitBowlImg from "../assets/images/sample_fruit_bowl_1797953075082.jpg";
import stopSignImg from "../assets/images/sample_stop_sign_1797953074857.jpg";
import type {
  JudgeQuestion,
  LocalAnalysisResult,
  SamplePhoto,
  SmartAnalysisResult,
} from "../types";

export const SAMPLE_PHOTOS: SamplePhoto[] = [
  {
    id: "mug",
    label: "Coffee Mug",
    alt: "A white ceramic coffee mug filled with coffee on a wooden table",
    src: coffeeMugImg,
    caption: "Everyday object",
  },
  {
    id: "cat",
    label: "Tabby Cat",
    alt: "A brown tabby cat sitting upright on a living room sofa",
    src: tabbyCatImg,
    caption: "Animal",
  },
  {
    id: "fruit",
    label: "Apple & Banana",
    alt: "A red apple and a yellow banana resting side by side on a white counter",
    src: fruitBowlImg,
    caption: "Two objects",
  },
  {
    id: "stop",
    label: "Stop Sign",
    alt: "A red octagonal street sign showing the white word STOP against a blue sky",
    src: stopSignImg,
    caption: "Visible text",
  },
];

export const JUDGE_QUESTIONS: JudgeQuestion[] = [
  {
    id: "how",
    question: "How does it work?",
    answer:
      "The computer breaks the picture into a grid of tiny colored squares and turns every color into numbers. It passes those numbers through layers of math checks to look for familiar shapes, edges, and patterns. Finally, it picks the best matching answer based on what it sees.",
  },
  {
    id: "learned",
    question: "What did it learn from?",
    answer:
      "Before today, the AI models were trained by studying millions of example pictures that already had labels. Each time they guessed wrong during training, their math numbers were adjusted slightly to improve next time. This exhibition uses those pretrained models without training them on your photos.",
  },
  {
    id: "wrong",
    question: "Why can it be wrong?",
    answer:
      "AI does not truly understand objects the way humans do—it only compares visual patterns to examples it has seen before. Dim lighting, blurry photos, unusual angles, or crowded scenes can confuse it and cause confident mistakes. That is why people should always double-check AI answers.",
  },
  {
    id: "where",
    question: "Where is this used?",
    answer:
      "Image recognition helps sort recyclables in factories, flag plant diseases on farms, and read road signs in driver-assistance tools. Doctors also use similar systems as a second pair of eyes when checking medical scans. In phones, it helps organize photo albums and read printed text aloud for accessibility.",
  },
];

export const DEMO_LOCAL_RESULT: LocalAnalysisResult = {
  kind: "local",
  isDemo: true,
  predictions: [
    { label: "coffee mug", probability: 0.84, percent: 84 },
    { label: "cup", probability: 0.11, percent: 11 },
    { label: "espresso", probability: 0.03, percent: 3 },
  ],
  isUncertain: false,
  uncertaintyReason: "",
  durationSeconds: 0.3,
};

export const DEMO_SMART_RESULT: SmartAnalysisResult = {
  kind: "smart",
  isDemo: true,
  whatItSees: "A white ceramic mug filled with dark coffee resting on a wooden table near a small potted plant.",
  objectCount: "1 mug in the foreground (1 blurred plant in the background)",
  visibleText: "None visible",
  clues: "The smooth curved handle, round open rim, and dark liquid inside strongly point to a coffee mug.",
  certainty: "High",
  questionAsked: "Is there anything written on the mug?",
  questionAnswer: "No words, numbers, or logos are visible on the front side of the mug.",
  durationSeconds: 1.4,
};
