import React from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import type { AnalysisResult, AppMode } from "../types";

interface HowItWorksCardProps {
  mode: AppMode;
  result: AnalysisResult | null;
  compactForPrint?: boolean;
}

export const HowItWorksCard: React.FC<HowItWorksCardProps> = ({
  mode,
  result,
  compactForPrint = false,
}) => {
  const activeMode: AppMode = result ? result.kind : mode;
  const isLocal = activeMode === "local";

  const powerLabel = isLocal
    ? "Runs on this device's computing power"
    : "Uses Google's computing power";

  const steps = isLocal
    ? [
        { num: "01", title: "Picture becomes numbers" },
        { num: "02", title: "Model matches learned patterns" },
        { num: "03", title: "Highest score is shown" },
      ]
    : [
        { num: "01", title: "Picture and question are sent" },
        { num: "02", title: "AI matches learned patterns" },
        { num: "03", title: "It writes an answer, which can be wrong" },
      ];

  const timeNote = result
    ? isLocal
      ? `${result.durationSeconds.toFixed(1)} seconds`
      : `${result.durationSeconds.toFixed(1)} seconds (includes internet delay)`
    : "Not run yet";

  if (compactForPrint) {
    return (
      <div className="mt-4 rounded-xl border-2 border-[#141517] p-4 text-[#141517]">
        <h3 className="text-lg font-extrabold">How did it do that?</h3>
        <p className="mt-1 text-base leading-snug">
          {steps.map((s) => s.title).join(" → ")}
        </p>
        <p className="mt-2 text-sm font-bold">{powerLabel}</p>
        <p className="mt-1 font-mono text-sm tabular-nums">Time taken: {timeNote}</p>
        {result?.isDemo && (
          <p className="mt-2 text-sm font-extrabold">
            Note: EXAMPLE, no AI ran for this printout.
          </p>
        )}
      </div>
    );
  }

  const badgeBg = isLocal
    ? "bg-[#D9F99D] text-[#141517]"
    : "bg-[#DDD6FE] text-[#141517]";

  return (
    <section
      id="how-it-works"
      aria-label="How did it do that?"
      className="dashboard-card-dark p-6 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-neutral-300">
            {result?.isDemo
              ? "EXAMPLE, no AI ran · step preview"
              : isLocal
              ? "Local Mode steps"
              : "Smart Mode steps"}
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            How did it do that?
          </h2>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-sm font-medium text-neutral-300">{powerLabel}</p>
          <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-white">
            {timeNote}
          </p>
        </div>
      </div>

      {/* 3 connected steps */}
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-stretch md:gap-2">
        {steps.map((step, index) => (
          <React.Fragment key={step.num}>
            <div className="flex flex-1 flex-col justify-between rounded-[20px] bg-white/10 p-5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex h-10 min-w-[44px] items-center justify-center rounded-full px-3 font-mono text-sm font-bold tabular-nums ${badgeBg}`}
                >
                  {step.num}
                </span>
                <span className="text-xs font-medium text-neutral-400">
                  Step {index + 1} of 3
                </span>
              </div>
              <p className="mt-4 text-lg font-bold leading-snug text-white sm:text-xl">
                {step.title}
              </p>
            </div>

            {index < steps.length - 1 && (
              <div
                aria-hidden="true"
                className="flex items-center justify-center py-0.5 text-neutral-400 md:px-1 md:py-0"
              >
                <ArrowDown className="h-5 w-5 md:hidden" />
                <ArrowRight className="hidden h-6 w-6 md:block" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </section>
  );
};
