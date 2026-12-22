import React, { useState } from "react";
import { JUDGE_QUESTIONS } from "../data/exhibition";

export const JudgeQuestions: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(JUDGE_QUESTIONS[0].id);
  const selected =
    JUDGE_QUESTIONS.find((item) => item.id === selectedId) ?? JUDGE_QUESTIONS[0];

  return (
    <section
      id="judge-questions"
      aria-label="Questions judges often ask"
      className="dashboard-card flex h-full flex-col justify-between p-6 sm:p-7"
    >
      <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#525866]">Quick explanations</p>
          <h2 className="mt-0.5 text-2xl font-extrabold text-[#141517] sm:text-3xl">
            Judge Questions
          </h2>
        </div>
        <p className="text-sm font-medium text-[#525866]">
          Tap any question to read the answer.
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2.5">
        {JUDGE_QUESTIONS.map((item) => {
          const isActive = item.id === selected.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              aria-pressed={isActive}
              className={`min-h-[48px] rounded-full px-5 py-2.5 text-base font-bold transition-colors ${
                isActive
                  ? "bg-[#141517] text-white"
                  : "bg-[#F3F4F2] text-[#141517] hover:bg-[#DDD6FE]"
              }`}
            >
              {item.question}
            </button>
          );
        })}
      </div>

      <div className="mt-5 rounded-[22px] bg-[#F3F4F2] p-5 sm:p-6">
        <h3 className="text-xl font-extrabold text-[#141517]">
          {selected.question}
        </h3>
        <p className="mt-2 max-w-4xl text-lg leading-relaxed text-[#272B33]">
          {selected.answer}
        </p>
      </div>
      </div>
    </section>
  );
};
