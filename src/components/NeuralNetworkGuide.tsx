import React, { useState } from "react";

type GuideTab = "network" | "pipeline" | "limits";

export const NeuralNetworkGuide: React.FC = () => {
  const [tab, setTab] = useState<GuideTab>("network");

  const tabs: Array<{ id: GuideTab; label: string }> = [
    { id: "network", label: "Neural Network" },
    { id: "pipeline", label: "How a Model Runs" },
    { id: "limits", label: "Training & Limits" },
  ];

  return (
    <section
      id="neural-network-guide"
      aria-label="Neural networks and how image recognition runs"
      className="dashboard-card flex h-full flex-col justify-between p-6 sm:p-7"
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#525866]">Inside the AI</p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-[#141517]">
              Neural Networks &amp; Image Recognition
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Neural network guide sections"
            className="flex flex-wrap gap-2"
          >
            {tabs.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`min-h-[40px] rounded-full px-4 py-1.5 text-sm font-bold transition-colors whitespace-nowrap ${
                    active
                      ? "bg-[#141517] text-white"
                      : "bg-[#F3F4F2] text-[#141517] hover:bg-[#D9F99D]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {tab === "network" && (
          <div className="mt-5 space-y-5">
            {/* Simple lightweight inline SVG neural network diagram */}
            <div className="rounded-[22px] bg-[#F3F4F2] p-4 sm:p-5">
              <svg
                viewBox="0 0 560 175"
                className="h-auto w-full"
                role="img"
                aria-label="Diagram showing Input Layer connecting to two Hidden Layers and an Output Layer"
              >
                {/* Connections: Input -> Hidden 1 */}
                {[38, 86, 134].map((y1) =>
                  [28, 66, 106, 144].map((y2) => (
                    <line
                      key={`ih1-${y1}-${y2}`}
                      x1="82"
                      y1={y1}
                      x2="218"
                      y2={y2}
                      stroke="#CBD5E1"
                      strokeWidth="1.5"
                    />
                  ))
                )}
                {/* Connections: Hidden 1 -> Hidden 2 */}
                {[28, 66, 106, 144].map((y1) =>
                  [42, 86, 130].map((y2) => (
                    <line
                      key={`h1h2-${y1}-${y2}`}
                      x1="218"
                      y1={y1}
                      x2="348"
                      y2={y2}
                      stroke="#CBD5E1"
                      strokeWidth="1.5"
                    />
                  ))
                )}
                {/* Connections: Hidden 2 -> Output */}
                {[42, 86, 130].map((y1) =>
                  [56, 114].map((y2) => (
                    <line
                      key={`h2o-${y1}-${y2}`}
                      x1="348"
                      y1={y1}
                      x2="478"
                      y2={y2}
                      stroke="#94A3B8"
                      strokeWidth="1.7"
                    />
                  ))
                )}

                {/* Nodes: Input Layer */}
                {[38, 86, 134].map((y, i) => (
                  <circle
                    key={`in-${i}`}
                    cx="82"
                    cy={y}
                    r="13"
                    fill="#D9F99D"
                    stroke="#141517"
                    strokeWidth="2.5"
                  />
                ))}
                {/* Nodes: Hidden Layer 1 */}
                {[28, 66, 106, 144].map((y, i) => (
                  <circle
                    key={`h1-${i}`}
                    cx="218"
                    cy={y}
                    r="12"
                    fill="#FFFFFF"
                    stroke="#141517"
                    strokeWidth="2.2"
                  />
                ))}
                {/* Nodes: Hidden Layer 2 */}
                {[42, 86, 130].map((y, i) => (
                  <circle
                    key={`h2-${i}`}
                    cx="348"
                    cy={y}
                    r="12"
                    fill="#DDD6FE"
                    stroke="#141517"
                    strokeWidth="2.2"
                  />
                ))}
                {/* Nodes: Output Layer */}
                {[56, 114].map((y, i) => (
                  <circle
                    key={`out-${i}`}
                    cx="478"
                    cy={y}
                    r="14"
                    fill="#141517"
                    stroke="#141517"
                    strokeWidth="2.5"
                  />
                ))}

                {/* Labels */}
                <text x="82" y="168" textAnchor="middle" fill="#141517" fontSize="11" fontWeight="700">
                  Input (pixels)
                </text>
                <text x="218" y="168" textAnchor="middle" fill="#525866" fontSize="11" fontWeight="600">
                  Edges &amp; lines
                </text>
                <text x="348" y="168" textAnchor="middle" fill="#525866" fontSize="11" fontWeight="600">
                  Shapes &amp; parts
                </text>
                <text x="478" y="168" textAnchor="middle" fill="#141517" fontSize="11" fontWeight="700">
                  Scores (%)
                </text>
              </svg>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="rounded-[18px] bg-[#F3F4F2] p-4">
                <p className="text-base font-extrabold text-[#141517]">
                  Neurons &amp; Layers
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#272B33]">
                  A neural network is a stack of simple math units called neurons. Signals move forward from raw pixels to edges, then shapes, then object names.
                </p>
              </div>
              <div className="rounded-[18px] bg-[#F3F4F2] p-4">
                <p className="text-base font-extrabold text-[#141517]">
                  Weights &amp; Biases
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#272B33]">
                  Every line between neurons has a weight (how much that clue matters) and a bias (shifts how strongly it fires). Together they act like tuned dials.
                </p>
              </div>
              <div className="rounded-[18px] bg-[#F3F4F2] p-4">
                <p className="text-base font-extrabold text-[#141517]">
                  Activation Rule
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#272B33]">
                  After adding weighted clues, a simple switch rule keeps strong useful signals and quiets weak ones so the model can learn curved, real-world shapes.
                </p>
              </div>
              <div className="rounded-[18px] bg-[#F3F4F2] p-4">
                <p className="text-base font-extrabold text-[#141517]">
                  Math Formula
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#141517]">
                  output = rule(sum(x × w) + b)
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#525866]">
                  Input numbers (x) times weights (w), plus bias (b), passed through an activation rule.
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === "pipeline" && (
          <ol className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              {
                num: "01",
                title: "Resize the photo",
                body: "Your image is shrunk to a small, even grid so the model always sees the same size and runs quickly on slow devices.",
                tone: "bg-[#D9F99D]",
              },
              {
                num: "02",
                title: "Turn pixels into RGB numbers",
                body: "Every dot becomes 3 numbers for Red, Green, and Blue brightness—scaled to decimals so the math stays balanced.",
                tone: "bg-[#D9F99D]",
              },
              {
                num: "03",
                title: "Scan with pattern filters",
                body: "Small grids slide across the image to spot horizontal lines, dark corners, curves, and repeating textures.",
                tone: "bg-[#DDD6FE]",
              },
              {
                num: "04",
                title: "Combine clues across layers",
                body: "Deeper layers shrink and group earlier clues—turning edges into handles, eyes, leaves, or painted letters.",
                tone: "bg-[#DDD6FE]",
              },
              {
                num: "05",
                title: "Convert scores to %",
                body: "The final layer turns raw totals into percentages adding up to 100%, giving the Top 3 guesses and confidence bars.",
                tone: "bg-[#F3F4F2]",
              },
              {
                num: "06",
                title: "Flag low confidence",
                body: "In Local Mode, any top score under 70%—or close top two scores—triggers the “Not sure / Mixed scene” warning.",
                tone: "bg-[#FDE68A]",
              },
            ].map((step) => (
              <li
                key={step.num}
                className="flex gap-3 rounded-[18px] bg-[#F3F4F2] p-4"
              >
                <span
                  className={`inline-flex h-8 min-w-[38px] shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold tabular-nums text-[#141517] ${step.tone}`}
                >
                  {step.num}
                </span>
                <div>
                  <p className="text-base font-extrabold text-[#141517]">
                    {step.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#272B33]">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}

        {tab === "limits" && (
          <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
            <div className="rounded-[18px] bg-[#D9F99D]/45 p-4">
              <p className="text-base font-extrabold text-[#141517]">
                Training (Before Today)
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#272B33]">
                The model studied millions of labelled photos. Each wrong guess measured an error score (loss) and slightly adjusted the weights to improve next time.
              </p>
            </div>
            <div className="rounded-[18px] bg-[#DDD6FE]/55 p-4">
              <p className="text-base font-extrabold text-[#141517]">
                Inference (Right Now)
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#272B33]">
                At this exhibition, the weights stay frozen. Your photo flows forward once to make a prediction—the model does not learn from or save your picture.
              </p>
            </div>
            <div className="rounded-[18px] bg-[#F3F4F2] p-4">
              <p className="text-base font-extrabold text-[#141517]">
                Why Mistakes Happen
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#272B33]">
                Blur, shadows, odd camera angles, or multiple objects in one frame confuse pattern matchers because the AI compares shapes without human common sense.
              </p>
            </div>
            <div className="rounded-[18px] bg-[#F3F4F2] p-4">
              <p className="text-base font-extrabold text-[#141517]">
                Local vs. Smart Mode
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#272B33]">
                Local Mode uses a small, fast model right on this device for single-object guesses. Smart Mode uses larger remote computing power to count items, read text, and answer questions.
              </p>
            </div>
          </div>
        )}
      </div>

      <p className="mt-5 border-t border-[#E5E7EB] pt-3 text-xs font-medium text-[#525866]">
        Pretrained models are used as demonstrations—no visitor photos are stored or used for training.
      </p>
    </section>
  );
};
