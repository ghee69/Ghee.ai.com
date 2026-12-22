import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export const AdvancedMathSection: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section
      id="advanced-math"
      aria-label="Advanced Math and Neural Architecture"
      className="dashboard-card overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="advanced-math-content"
        className="flex w-full items-center justify-between gap-4 p-6 text-left hover:bg-[#FAFBF9] transition-colors sm:p-7"
      >
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#525866]">
            Technical summary for judges &amp; curious visitors
          </p>
          <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight text-[#141517] sm:text-3xl">
            Advanced Math &amp; Neural Architecture
          </h2>
        </div>

        <span
          className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-5 py-2 text-sm font-bold whitespace-nowrap transition-colors ${
            isOpen
              ? "bg-[#141517] text-white"
              : "bg-[#D9F99D] text-[#141517]"
          }`}
        >
          <span>{isOpen ? "Hide Details" : "Expand"}</span>
          {isOpen ? (
            <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
        </span>
      </button>

      {isOpen && (
        <div
          id="advanced-math-content"
          className="border-t border-[#E5E7EB] px-6 pb-7 pt-6 sm:px-7"
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* 01. Pixel Tensors */}
            <article className="flex flex-col justify-between rounded-[22px] bg-[#F3F4F2] p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 min-w-[40px] items-center justify-center rounded-full bg-[#D9F99D] px-3 font-mono text-xs font-bold tabular-nums text-[#141517]">
                    01
                  </span>
                  <span className="text-xs font-semibold text-[#525866]">
                    Input representation
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-extrabold text-[#141517]">
                  Pixel Tensors
                </h3>
                <p className="mt-2 text-base leading-relaxed text-[#272B33]">
                  A color photo of height <strong className="font-mono text-[#141517]">H</strong> and width{" "}
                  <strong className="font-mono text-[#141517]">W</strong> is stored as a 3D matrix (tensor) with{" "}
                  <strong className="text-[#141517]">3 stacked color channels</strong>: Red, Green, and Blue.
                  Each pixel&apos;s raw brightness integer (0 to 255) is divided into a small decimal so math stays numerically stable across layers.
                </p>
              </div>
              <div className="mt-4 rounded-2xl bg-[#141517] px-4 py-3 font-mono text-sm leading-relaxed text-white tabular-nums">
                <p>X ∈ ℝ^(H × W × 3)</p>
                <p className="mt-1 text-[#D9F99D]">x_norm = x_raw / 255 ∈ [0, 1]</p>
              </div>
            </article>

            {/* 02. Forward Pass Math */}
            <article className="flex flex-col justify-between rounded-[22px] bg-[#F3F4F2] p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 min-w-[40px] items-center justify-center rounded-full bg-[#DDD6FE] px-3 font-mono text-xs font-bold tabular-nums text-[#141517]">
                    02
                  </span>
                  <span className="text-xs font-semibold text-[#525866]">
                    Feature extraction
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-extrabold text-[#141517]">
                  Forward Pass Math
                </h3>
                <ul className="mt-2 space-y-2 text-base leading-relaxed text-[#272B33]">
                  <li>
                    <strong className="text-[#141517]">Filtering via kernels:</strong> Small weight matrices slide over the tensor, computing element-wise dot products plus a bias to highlight edges, curves, and textures.
                  </li>
                  <li>
                    <strong className="text-[#141517]">Non-linearity (ReLU):</strong> Replaces negative values with zero so stacked layers can learn complex shapes instead of behaving like one linear step.
                  </li>
                  <li>
                    <strong className="text-[#141517]">Down-sampling (pooling):</strong> Groups nearby numbers (for example, keeping the max value in each 2×2 window) to shrink dimensions and tolerate slight shifts.
                  </li>
                </ul>
              </div>
              <div className="mt-4 space-y-1 rounded-2xl bg-[#141517] px-4 py-3 font-mono text-sm leading-relaxed text-white">
                <p>y = Σ(K · X_patch) + b</p>
                <p className="text-[#DDD6FE]">ReLU(z) = max(0, z)</p>
                <p className="text-neutral-300">Pool_2×2(A) = max(a₁, a₂, a₃, a₄)</p>
              </div>
            </article>

            {/* 03. Probability Output */}
            <article className="flex flex-col justify-between rounded-[22px] bg-[#F3F4F2] p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 min-w-[40px] items-center justify-center rounded-full bg-[#D9F99D] px-3 font-mono text-xs font-bold tabular-nums text-[#141517]">
                    03
                  </span>
                  <span className="text-xs font-semibold text-[#525866]">
                    Classification head
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-extrabold text-[#141517]">
                  Probability Output (Softmax)
                </h3>
                <p className="mt-2 text-base leading-relaxed text-[#272B33]">
                  The final layer emits unbounded raw scores called <strong className="text-[#141517]">logits</strong> (one per known category).
                  The <strong className="text-[#141517]">softmax</strong> function raises Euler&apos;s number <em>e</em> to each logit and divides by the sum across all categories, turning arbitrary scores into positive percentages that total exactly 100%.
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#525866]">
                  Because percentages are forced to sum to 100%, a confident score reflects relative preference—not guaranteed truth. That is why Local Mode flags scores below 70% or close top-two results.
                </p>
              </div>
              <div className="mt-4 rounded-2xl bg-[#141517] px-4 py-3 font-mono text-sm leading-relaxed text-white">
                <p className="text-[#D9F99D]">P(class i) = e^(z_i) / Σ_j e^(z_j)</p>
                <p className="mt-1 text-neutral-300">Σ_i P(class i) = 1.0 (100%)</p>
              </div>
            </article>

            {/* 04. Training vs. Inference */}
            <article className="flex flex-col justify-between rounded-[22px] bg-[#F3F4F2] p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-8 min-w-[40px] items-center justify-center rounded-full bg-[#DDD6FE] px-3 font-mono text-xs font-bold tabular-nums text-[#141517]">
                    04
                  </span>
                  <span className="text-xs font-semibold text-[#525866]">
                    Execution guarantee
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-extrabold text-[#141517]">
                  Training vs. Inference
                </h3>
                <div className="mt-2 space-y-2.5 text-base leading-relaxed text-[#272B33]">
                  <p>
                    <strong className="text-[#141517]">Training (offline, before today):</strong> Millions of labelled images were evaluated, a loss score measured prediction error, and backpropagation adjusted every weight to lower future error.
                  </p>
                  <p>
                    <strong className="text-[#141517]">Inference (live at this stall):</strong> All learned weights and biases are <strong className="text-[#141517]">completely frozen</strong>. Numbers only flow forward once—no gradients are computed, no new training occurs, and no visitor photos are saved.
                  </p>
                </div>
              </div>
              <div className="mt-4 space-y-1 rounded-2xl bg-[#141517] px-4 py-3 font-mono text-sm leading-relaxed text-white">
                <p className="text-neutral-300">Training:  W ← W − η · (∂L / ∂W)</p>
                <p className="text-[#DDD6FE]">Inference: ΔW = 0  (weights frozen)</p>
              </div>
            </article>
          </div>
        </div>
      )}
    </section>
  );
};
