import React from "react";
import type { AnalysisResult } from "../types";
import { HowItWorksCard } from "./HowItWorksCard";

interface PrintSheetProps {
  imageDataUrl: string | null;
  result: AnalysisResult | null;
}

export const PrintSheet: React.FC<PrintSheetProps> = ({ imageDataUrl, result }) => {
  if (!result) return null;

  const modeLabel = result.isDemo
    ? "Demo Mode (EXAMPLE, no AI ran)"
    : result.kind === "local"
    ? "Local Mode (on this device)"
    : "Smart Mode (server answer)";

  return (
    <article className="print-only mx-auto max-w-[700px] bg-white p-2 text-[#141517]">
      <div className="border-b-4 border-[#141517] pb-3">
        <h1 className="text-3xl font-extrabold text-[#141517]">
          Can AI Recognise This?
        </h1>
        <p className="mt-1 text-base font-bold text-[#525866]">
          Mode: {modeLabel}
          {" · "}
          Time: {result.durationSeconds.toFixed(1)}s
        </p>
      </div>

      {result.isDemo && (
        <div className="mt-4 rounded-xl border-2 border-[#141517] p-2 text-center text-lg font-extrabold">
          EXAMPLE, no AI ran
        </div>
      )}

      {imageDataUrl && (
        <div className="mt-4 flex justify-center rounded-xl border-2 border-[#141517] p-2">
          <img
            src={imageDataUrl}
            alt="Analyzed picture"
            className="max-h-[260px] w-auto object-contain"
          />
        </div>
      )}

      <div className="mt-4">
        <h2 className="text-xl font-extrabold text-[#141517]">Answer</h2>
        {result.kind === "local" ? (
          <div className="mt-2 space-y-2">
            {result.isUncertain && (
              <p className="text-base font-extrabold">
                Warning: Not sure / Mixed scene ({result.uncertaintyReason})
              </p>
            )}
            <ol className="space-y-1.5 text-lg font-bold">
              {result.predictions.map((pred, i) => (
                <li
                  key={`${pred.label}-${i}`}
                  className="flex justify-between border-b border-slate-300 py-1"
                >
                  <span className="capitalize">
                    {i + 1}. {pred.label}
                  </span>
                  <span className="font-mono tabular-nums">{pred.percent}%</span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <div className="mt-2 space-y-2 text-base">
            <p>
              <strong>What it sees:</strong> {result.whatItSees}
            </p>
            <p>
              <strong>Object count:</strong> {result.objectCount}
            </p>
            <p>
              <strong>Visible text:</strong> {result.visibleText}
            </p>
            <p>
              <strong>Clues:</strong> {result.clues}
            </p>
            <p>
              <strong>Certainty:</strong> {result.certainty}
            </p>
            {result.questionAsked && result.questionAnswer && (
              <p>
                <strong>Question (&ldquo;{result.questionAsked}&rdquo;):</strong>{" "}
                {result.questionAnswer}
              </p>
            )}
          </div>
        )}
      </div>

      <HowItWorksCard mode={result.kind} result={result} compactForPrint />
    </article>
  );
};
