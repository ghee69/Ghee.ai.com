import React from "react";
import { AlertTriangle, CheckCircle2, HelpCircle, Printer } from "lucide-react";
import type { AnalysisResult, AppMode } from "../types";

interface ResultPanelProps {
  mode: AppMode;
  result: AnalysisResult | null;
  isLoading: boolean;
  loadingMessage: string;
  errorMessage: string | null;
  onTryLocalInstead: () => void;
  onPrint: () => void;
}

export const ResultPanel: React.FC<ResultPanelProps> = ({
  mode,
  result,
  isLoading,
  loadingMessage,
  errorMessage,
  onTryLocalInstead,
  onPrint,
}) => {
  const certaintyStyle = (level: "High" | "Medium" | "Low") => {
    if (level === "High") {
      return {
        bg: "bg-[#D9F99D] text-[#141517]",
        icon: <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />,
      };
    }
    if (level === "Medium") {
      return {
        bg: "bg-[#FDE68A] text-[#141517]",
        icon: <HelpCircle className="h-5 w-5 shrink-0" aria-hidden="true" />,
      };
    }
    return {
      bg: "bg-[#FECACA] text-[#141517]",
      icon: <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />,
    };
  };

  return (
    <section
      aria-live="polite"
      className="dashboard-card flex h-full flex-col justify-between p-6 sm:p-7"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#525866]">
              {result
                ? result.kind === "local"
                  ? "Local Mode answer"
                  : "Smart Mode answer"
                : mode === "local"
                ? "Ready for Local Mode"
                : "Ready for Smart Mode"}
            </p>
            <h2 className="mt-0.5 text-2xl font-extrabold text-[#141517]">
              Result
            </h2>
          </div>

          {result && (
            <button
              type="button"
              onClick={onPrint}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#F3F4F2] px-5 py-2 text-sm font-bold text-[#141517] hover:bg-[#E5E7EB] whitespace-nowrap transition-colors"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print Answer
            </button>
          )}
        </div>

        {isLoading && (
          <div className="py-14 text-center">
            <div
              className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-[#E5E7EB] border-t-[#141517]"
              aria-hidden="true"
            />
            <p className="text-xl font-bold text-[#141517]">{loadingMessage}</p>
            <p className="mt-2 text-base text-[#525866]">
              {mode === "smart"
                ? "Waiting for a reply (up to 25 seconds)..."
                : "Running directly on this device..."}
            </p>
          </div>
        )}

        {!isLoading && errorMessage && (
          <div className="mt-6 rounded-[22px] bg-[#FEE2E2] p-5 text-[#141517]">
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-6 w-6 shrink-0 text-[#B91C1C]"
                aria-hidden="true"
              />
              <div className="space-y-4">
                <div>
                  <p className="text-lg font-extrabold text-[#7F1D1D]">
                    Could not finish
                  </p>
                  <p className="mt-1 text-base leading-relaxed text-[#141517]">
                    {errorMessage}
                  </p>
                </div>
                {mode === "smart" && (
                  <button
                    type="button"
                    onClick={onTryLocalInstead}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#141517] px-6 py-2.5 text-base font-bold text-white hover:bg-[#2A2D32] whitespace-nowrap transition-colors"
                  >
                    Try Local Mode Instead
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {!isLoading && !errorMessage && !result && (
          <div className="mt-6 rounded-[22px] bg-[#F3F4F2] p-6 sm:p-8">
            <p className="text-2xl font-extrabold text-[#141517]">
              No answer yet
            </p>
            <p className="mt-2 max-w-md text-base leading-relaxed text-[#525866]">
              Pick one of the 4 sample photos, upload a picture, or open the camera. Then tap the main button to see what the AI recognises.
            </p>
          </div>
        )}

        {!isLoading && !errorMessage && result && (
          <div className="mt-5 space-y-5">
            {result.isDemo && (
              <div className="rounded-full bg-[#FDE68A] px-5 py-2.5 text-center">
                <p className="text-base font-extrabold text-[#141517]">
                  EXAMPLE, no AI ran
                </p>
              </div>
            )}

            {result.kind === "local" ? (
              <div className="space-y-5">
                {result.isUncertain && (
                  <div className="rounded-[20px] bg-[#FEF3C7] p-4 text-[#141517]">
                    <p className="flex items-center gap-2 text-lg font-extrabold text-[#92400E]">
                      <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
                      Not sure / Mixed scene
                    </p>
                    <p className="mt-1 text-base text-[#141517]">
                      {result.uncertaintyReason} Try a clearer photo or switch to Smart Mode.
                    </p>
                  </div>
                )}

                {result.predictions[0] && (
                  <div className="flex flex-wrap items-baseline justify-between gap-3 rounded-[22px] bg-[#F3F4F2] p-5">
                    <div>
                      <p className="text-sm font-medium text-[#525866]">Top guess</p>
                      <p className="mt-1 text-3xl font-extrabold capitalize leading-tight text-[#141517] sm:text-4xl">
                        {result.predictions[0].label}
                      </p>
                    </div>
                    <p className="font-mono text-4xl font-bold tabular-nums text-[#141517] sm:text-5xl">
                      {result.predictions[0].percent}%
                    </p>
                  </div>
                )}

                <div className="space-y-4 pt-1">
                  <p className="text-sm font-medium text-[#525866]">
                    Top 3 guesses with confidence
                  </p>
                  {result.predictions.map((pred, index) => (
                    <div key={`${pred.label}-${index}`} className="space-y-2">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-lg font-bold capitalize text-[#141517]">
                          {index + 1}. {pred.label}
                        </span>
                        <span className="font-mono text-lg font-bold tabular-nums text-[#141517]">
                          {pred.percent}%
                        </span>
                      </div>
                      <div className="h-4 w-full overflow-hidden rounded-full bg-[#ECEEEB]">
                        <div
                          className={`h-full rounded-full ${
                            index === 0
                              ? "bg-[#BEF264]"
                              : index === 1
                              ? "bg-[#C4B5FD]"
                              : "bg-[#141517]"
                          }`}
                          style={{ width: `${Math.max(3, pred.percent)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="rounded-[22px] bg-[#F3F4F2] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-medium text-[#525866]">What it sees</p>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-extrabold ${
                        certaintyStyle(result.certainty).bg
                      }`}
                    >
                      {certaintyStyle(result.certainty).icon}
                      {result.certainty} certainty
                    </span>
                  </div>
                  <p className="mt-2.5 text-2xl font-extrabold leading-snug text-[#141517]">
                    {result.whatItSees}
                  </p>
                </div>

                {result.questionAsked && result.questionAnswer && (
                  <div className="rounded-[22px] bg-[#DDD6FE]/55 p-5">
                    <p className="text-sm font-medium text-[#3B2E6E]">
                      Question: &ldquo;{result.questionAsked}&rdquo;
                    </p>
                    <p className="mt-1.5 text-lg font-bold leading-relaxed text-[#141517]">
                      {result.questionAnswer}
                    </p>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="border-t border-[#E5E7EB] pt-3">
                    <p className="text-sm font-medium text-[#525866]">Object count</p>
                    <p className="mt-1 text-lg font-bold text-[#141517]">
                      {result.objectCount}
                    </p>
                  </div>
                  <div className="border-t border-[#E5E7EB] pt-3">
                    <p className="text-sm font-medium text-[#525866]">Visible text</p>
                    <p className="mt-1 text-lg font-bold text-[#141517]">
                      {result.visibleText}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#E5E7EB] pt-3">
                  <p className="text-sm font-medium text-[#525866]">Clues</p>
                  <p className="mt-1 text-base leading-relaxed text-[#141517]">
                    {result.clues}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
