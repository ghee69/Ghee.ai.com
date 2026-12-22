# Can AI Recognise This?

**Live App:** [https://ghee-ai-com.ai.studio](https://ghee-ai-com.ai.studio)

## About This App

**Can AI Recognise This?** is an interactive school science exhibition app that lets visitors compare two ways AI recognises photos:

- **Local Mode** — runs directly inside the visitor's browser using the device's own computing power. Shows the top 3 guesses with confidence bars and flags **"Not sure / Mixed scene"** when the top score is below 70% or the top two guesses are close.
- **Smart Mode** — sends a resized photo (and an optional question up to 200 characters) to the app's server to describe what it sees, count objects, read visible text, give one-sentence visual clues, and rate certainty as High, Medium, or Low. Includes a 10-second cooldown between requests, a 15-second timeout, and a fallback button to Local Mode.
- **Sample Photos, Upload & Camera** — try 4 built-in sample photos, upload any image from a computer or phone, or take a live photo using the optional camera.
- **Optional Voice Question** — in Smart Mode, speak a question into the text box and review it before sending (no spoken replies).
- **Explain & Present** — every answer includes a 3-step **"How did it do that?"** breakdown with timing, a **Judge Questions** panel with short answers, a **Neural Networks & How Image Recognition Runs** guide in the bottom right, **Demo Mode** (clearly labelled *EXAMPLE, no AI ran*), **Test Model Status** (real green/red checks of both modes), **Open on Phone** (QR code for `https://ghee-ai-com.ai.studio`), **Print Answer** (one clean page), and **Reset for Next Visitor**.

Privacy: No photos, voice recordings, or visitor answers are saved. Smart Mode never guesses identities or personal details of people.

---

## Neural Networks & How an Image Recognition Model Runs

### 1. What is a Neural Network?
A neural network is a math system loosely inspired by how brain cells pass signals to one another. It is organised into **layers of nodes (neurons)**:

- **Input Layer** — receives raw data (for photos, the brightness and color numbers of every pixel).
- **Hidden Layers** — do the pattern matching. Early layers spot simple lines and color changes; deeper layers combine them into curves, textures, ears, wheels, letters, or handles.
- **Output Layer** — produces one score for each possible answer (for example: *coffee mug*, *cup*, *cat*, *stop sign*).

### 2. Weights, Biases, and Activation Functions
Each connection between two neurons has a **weight** (how important that signal is) and each neuron has a **bias** (a small number that shifts when it activates).

1. Multiply each incoming number by its weight and add them together.
2. Add the bias.
3. Pass the total through an **activation function** (a simple rule such as keeping positive numbers and turning negatives to zero) so the network can learn complex, non-straight-line patterns.

### 3. Training vs. Running (Inference)
- **Training** happens before the exhibition: the model sees millions of labelled example photos. After each guess, a math score called the **loss** measures how far off it was, and **backpropagation** slightly nudges the weights so it guesses closer next time.
- **Inference (Running)** is what happens when you click **Recognise Photo**: the learned weights stay frozen, and your photo's numbers flow forward once through the layers to produce an answer.

### 4. How an Image Becomes an Answer
1. **Resize & Simplify** — the photo is shrunk to a small, uniform square/grid so every run is fast, even on older computers.
2. **Pixels to Numbers** — every dot (pixel) becomes three numbers for **Red, Green, and Blue (RGB)** brightness, usually scaled between 0 and 1.
3. **Pattern Filters (Convolutions)** — small math grids slide across the image to highlight edges, corners, gradients, and textures.
4. **Combine Features (Pooling & Deeper Layers)** — the network shrinks and summarises those highlights so it recognises an object even if it is slightly shifted, tilted, or zoomed.
5. **Probability Scores** — the final layer turns raw scores into percentages that add up to 100%, showing the **Top 3 guesses** and confidence bars.
6. **Uncertainty Check** — in Local Mode, if the highest percentage is under 70% or the top two guesses are close, the app warns **"Not sure / Mixed scene"**.

### 5. Why Image Models Can Make Mistakes
- AI does not understand objects the way humans do—it compares visual patterns to examples it learned from.
- Dim lighting, blur, unusual angles, cropped objects, or crowded backgrounds can fool the pattern matchers and cause confident mistakes.
- Always treat AI answers as helpful guesses, not guaranteed facts.

---

## Local Setup (Optional)

1. Install dependencies: `npm install`
2. Add your server-side API key in `.env` (see `.env.example`): `GEMINI_API_KEY=your_key_here`
3. Start the app: `npm run dev`
4. Build for production: `npm run build && npm start`

Note: Keep `GEMINI_API_KEY` on the server only—never place it in browser code.
