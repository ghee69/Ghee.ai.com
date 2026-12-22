import React from "react";
import { Clock, Code2, Cpu, Users } from "lucide-react";

const COST_ITEMS = [
  {
    role: "AI & Math Specialist",
    detail:
      "Designing the recognition pipeline, tuning model thresholds, testing edge cases, and preventing unreliable guesses.",
    timeEstimate: "3–6 weeks",
    costEstimate: "$6,000 – $18,000",
    accent: "bg-[#D9F99D]",
  },
  {
    role: "Backend & Server Engineer",
    detail:
      "Building secure API endpoints, image size checks, rate limits, error handling, timeouts, and live status checks.",
    timeEstimate: "2–4 weeks",
    costEstimate: "$4,000 – $14,000",
    accent: "bg-[#DDD6FE]",
  },
  {
    role: "Frontend & UI Designer",
    detail:
      "Creating the responsive PC and phone layout, camera and mic controls, QR phone sharing, print view, and accessibility.",
    timeEstimate: "3–5 weeks",
    costEstimate: "$4,500 – $15,000",
    accent: "bg-[#F3F4F2]",
  },
  {
    role: "Testing, Hosting & GPU Compute",
    detail:
      "Training or evaluating models on specialized graphics hardware, security checks, cross-device QA, and cloud hosting.",
    timeEstimate: "Ongoing",
    costEstimate: "$1,500 – $12,000+",
    accent: "bg-[#FDE68A]",
  },
];

const SKILLS_REQUIRED = [
  "Years of university-level math (linear algebra, calculus, and probability)",
  "Computer science fundamentals (data structures, networking, and algorithms)",
  "Full-stack engineering across browser code, server APIs, and device permissions",
  "Security & reliability discipline (input validation, rate limits, and timeouts)",
];

export const TraditionalCostSection: React.FC = () => {
  return (
    <section
      id="traditional-cost"
      aria-label="Estimated cost to build the traditional way"
      className="dashboard-card p-6 sm:p-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#525866]">
            Typical industry estimates · Traditional development
          </p>
          <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight text-[#141517] sm:text-3xl">
            What Would This Cost the Traditional Way?
          </h2>
          <p className="mt-2 text-base leading-relaxed text-[#272B33]">
            Building a full-stack image recognition web app from scratch through a traditional software team takes{" "}
            <strong className="text-[#141517]">years of math and computer science experience</strong>,{" "}
            <strong className="text-[#141517]">a team of specialists</strong>, and{" "}
            <strong className="text-[#141517]">thousands of dollars</strong> in salaries, testing, and computing power.
          </p>
        </div>

        {/* Near-black summary highlight */}
        <div className="rounded-[22px] bg-[#141517] px-6 py-4 text-white">
          <p className="text-xs font-medium text-neutral-300">
            Estimated total (custom build)
          </p>
          <p className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-[#D9F99D] sm:text-3xl">
            $16,000 – $59,000+
          </p>
          <p className="mt-0.5 text-xs text-neutral-300">
            Approx. 2 to 4 months with a small team
          </p>
        </div>
      </div>

      {/* Key highlights strip */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-start gap-3.5 rounded-[20px] bg-[#F3F4F2] p-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D9F99D] text-[#141517]">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-base font-extrabold text-[#141517]">
              Years of Study
            </p>
            <p className="mt-0.5 text-sm leading-snug text-[#525866]">
              Deep math, machine learning, and software architecture take years to master.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5 rounded-[20px] bg-[#F3F4F2] p-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DDD6FE] text-[#141517]">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-base font-extrabold text-[#141517]">
              Team of Experts
            </p>
            <p className="mt-0.5 text-sm leading-snug text-[#525866]">
              Usually 3 to 5 specialists collaborating across models, servers, design, and QA.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3.5 rounded-[20px] bg-[#F3F4F2] p-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDE68A] text-[#141517]">
            <Cpu className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-base font-extrabold text-[#141517]">
              Compute &amp; Servers
            </p>
            <p className="mt-0.5 text-sm leading-snug text-[#525866]">
              Training a vision model from zero can add tens of thousands more in GPU rentals.
            </p>
          </div>
        </div>
      </div>

      {/* Role-by-role cost breakdown */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {COST_ITEMS.map((item) => (
          <div
            key={item.role}
            className="flex flex-col justify-between rounded-[22px] border border-[#E5E7EB] bg-white p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={`inline-block h-3.5 w-3.5 rounded-full ${item.accent} ring-1 ring-[#141517]/20`}
                />
                <h3 className="text-lg font-extrabold text-[#141517]">
                  {item.role}
                </h3>
              </div>
              <span className="font-mono text-sm font-bold tabular-nums text-[#141517]">
                {item.costEstimate}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#272B33]">
              {item.detail}
            </p>
            <p className="mt-3 text-xs font-semibold text-[#525866]">
              Typical effort: {item.timeEstimate}
            </p>
          </div>
        ))}
      </div>

      {/* Core skills required */}
      <div className="mt-6 rounded-[22px] bg-[#F3F4F2] p-5">
        <div className="flex items-center gap-2">
          <Code2 className="h-5 w-5 text-[#141517]" aria-hidden="true" />
          <h3 className="text-base font-extrabold text-[#141517]">
            Background Knowledge Needed Behind the Scenes
          </h3>
        </div>
        <ul className="mt-3 grid grid-cols-1 gap-2.5 text-sm leading-relaxed text-[#272B33] sm:grid-cols-2">
          {SKILLS_REQUIRED.map((skill) => (
            <li key={skill} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#141517]"
              />
              <span>{skill}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-4 text-xs text-[#525866]">
        Note: Figures above are rough market estimates for building and hosting a custom full-stack vision app with a hired team; training a large vision model completely from scratch costs significantly more.
      </p>
    </section>
  );
};
