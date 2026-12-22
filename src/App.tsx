import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  Camera,
  CheckCircle2,
  Cpu,
  HelpCircle,
  Layers,
  Mic,
  MicOff,
  Printer,
  QrCode,
  RotateCcw,
  ScanSearch,
  Sparkles,
  Timer,
  Upload,
  XCircle,
} from "lucide-react";
import {
  DEMO_LOCAL_RESULT,
  DEMO_SMART_RESULT,
  SAMPLE_PHOTOS,
} from "./data/exhibition";
import { shrinkImageToJpeg, type PreparedImage } from "./lib/imageUtils";
import { classifyWithLocalModel, testLocalModelStatus } from "./lib/localClassifier";
import { CameraPanel } from "./components/CameraPanel";
import { QrModal } from "./components/QrModal";
import { HowItWorksCard } from "./components/HowItWorksCard";
import { ResultPanel } from "./components/ResultPanel";
import { JudgeQuestions } from "./components/JudgeQuestions";
import { NeuralNetworkGuide } from "./components/NeuralNetworkGuide";
import { AdvancedMathSection } from "./components/AdvancedMathSection";
import { TraditionalCostSection } from "./components/TraditionalCostSection";
import { PrintSheet } from "./components/PrintSheet";
import type {
  AnalysisResult,
  AppMode,
  ModeStatusItem,
  SmartAnalysisResult,
} from "./types";

const MAX_QUESTION_CHARS = 200;
const SMART_COOLDOWN_SECONDS = 10;
const SMART_TIMEOUT_MS = 25_000;
const STATUS_TIMEOUT_MS = 25_000;

type NavSection = "recognise" | "how" | "questions" | "status";

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function makeDeviceId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/[^a-zA-Z0-9_-]/g, "");
  }
  return `dev_${Math.random().toString(36).slice(2, 14)}${Date.now().toString(36)}`;
}

export default function App() {
  const deviceIdRef = useRef<string>(makeDeviceId());
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const analyzeAbortRef = useRef<AbortController | null>(null);

  const [activeNav, setActiveNav] = useState<NavSection>("recognise");
  const [mode, setMode] = useState<AppMode>("local");
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);
  const [preparedImage, setPreparedImage] = useState<PreparedImage | null>(null);
  const [imageLabel, setImageLabel] = useState<string>("");
  const [imageError, setImageError] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);

  const [question, setQuestion] = useState<string>("");
  const [isListening, setIsListening] = useState<boolean>(false);
  const [micMessage, setMicMessage] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  const [isQrOpen, setIsQrOpen] = useState<boolean>(false);

  const [isTestingStatus, setIsTestingStatus] = useState<boolean>(false);
  const [localStatus, setLocalStatus] = useState<ModeStatusItem | null>(null);
  const [smartStatus, setSmartStatus] = useState<ModeStatusItem | null>(null);

  // Cooldown countdown timer for Smart Mode (1 request every 10 seconds)
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  // Stop speech recognition and in-flight requests cleanly on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      if (analyzeAbortRef.current) {
        analyzeAbortRef.current.abort();
        analyzeAbortRef.current = null;
      }
    };
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const scrollToSection = (section: NavSection, triggerStatusTest = false) => {
    setActiveNav(section);
    const idMap: Record<NavSection, string> = {
      recognise: "recognise-top",
      how: "how-it-works",
      questions: "judge-questions",
      status: "mode-status",
    };
    const el = document.getElementById(idMap[section]);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (triggerStatusTest && !isTestingStatus && !localStatus && !smartStatus) {
      void handleTestStatus();
    }
  };

  const loadPreparedFromSrc = useCallback(
    async (src: string, label: string, sampleId: string | null) => {
      setImageError(null);
      setErrorMessage(null);
      setResult(null);
      setIsCameraOpen(false);

      try {
        const shrunk = await shrinkImageToJpeg(src);
        setPreparedImage(shrunk);
        setImageLabel(label);
        setSelectedSampleId(sampleId);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Could not open that picture. Please try a different photo.";
        setImageError(msg);
      }
    },
    []
  );

  const handleSampleClick = async (sampleId: string) => {
    const sample = SAMPLE_PHOTOS.find((s) => s.id === sampleId);
    if (!sample) return;
    await loadPreparedFromSrc(sample.src, sample.label, sample.id);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Please pick a photo file (JPG, PNG, or WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        void loadPreparedFromSrc(reader.result, "Uploaded photo", null);
      }
    };
    reader.onerror = () => {
      setImageError("Could not read that photo file. Please try another picture.");
    };
    reader.readAsDataURL(file);
  };

  const handleCameraCapture = (dataUrl: string) => {
    void loadPreparedFromSrc(dataUrl, "Camera photo", null);
  };

  const runLocalAnalysis = useCallback(async (imgDataUrl: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    setResult(null);
    setLoadingMessage("Starting Local Mode on this device...");

    try {
      const localResult = await classifyWithLocalModel(imgDataUrl, (msg) => {
        setLoadingMessage(msg);
      });
      setResult(localResult);
    } catch (err) {
      const detail =
        err instanceof Error && err.message ? ` (${err.message})` : "";
      setErrorMessage(
        `Local Mode could not run on this device right now${detail}. You can try Smart Mode or press Demo Mode to see an example.`
      );
    } finally {
      setIsLoading(false);
      setLoadingMessage("");
    }
  }, []);

  const runSmartAnalysis = useCallback(
    async (img: PreparedImage, visitorQuestion: string) => {
      if (cooldownSeconds > 0) {
        setErrorMessage(
          `Please wait ${cooldownSeconds} second${
            cooldownSeconds === 1 ? "" : "s"
          } before sending another Smart Mode request.`
        );
        return;
      }

      stopListening();
      setIsLoading(true);
      setErrorMessage(null);
      setResult(null);
      setLoadingMessage("Sending smaller photo to the server...");

      if (analyzeAbortRef.current) {
        analyzeAbortRef.current.abort();
      }
      const controller = new AbortController();
      analyzeAbortRef.current = controller;

      const timeoutId = window.setTimeout(() => {
        controller.abort("timeout");
      }, SMART_TIMEOUT_MS);

      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-device-id": deviceIdRef.current,
          },
          body: JSON.stringify({
            imageBase64: img.base64,
            mimeType: img.mimeType,
            question: visitorQuestion.trim().slice(0, MAX_QUESTION_CHARS),
          }),
          signal: controller.signal,
        });

        let data: Record<string, unknown> = {};
        try {
          data = (await response.json()) as Record<string, unknown>;
        } catch {
          // leave empty
        }

        if (!response.ok) {
          if (response.status === 429 && typeof data.retryAfterSeconds === "number") {
            setCooldownSeconds(Math.max(1, Math.ceil(data.retryAfterSeconds)));
          }
          const serverMsg =
            typeof data.error === "string"
              ? data.error
              : "Smart Mode could not answer right now. Please try Local Mode instead.";
          setErrorMessage(serverMsg);
          return;
        }

        setCooldownSeconds(SMART_COOLDOWN_SECONDS);
        const certaintyRaw = String(data.certainty ?? "Medium");
        const certainty: "High" | "Medium" | "Low" =
          certaintyRaw === "High" || certaintyRaw === "Low" ? certaintyRaw : "Medium";

        const smartResult: SmartAnalysisResult = {
          kind: "smart",
          isDemo: false,
          whatItSees: String(data.whatItSees ?? "Could not describe the picture."),
          objectCount: String(data.objectCount ?? "Not specified"),
          visibleText: String(data.visibleText ?? "None visible"),
          clues: String(data.clues ?? "Looked at visual shapes and colors."),
          certainty,
          questionAsked: String(data.questionAsked ?? ""),
          questionAnswer: String(data.questionAnswer ?? ""),
          durationSeconds:
            typeof data.durationSeconds === "number" ? data.durationSeconds : 0,
        };
        setResult(smartResult);
      } catch (err) {
        if (controller.signal.aborted) {
          const reason = controller.signal.reason;
          if (reason === "timeout") {
            setErrorMessage(
              "Smart Mode took longer than 25 seconds to reply. The internet may be slow—please try Local Mode instead."
            );
          } else {
            return; // Reset by user
          }
        } else {
          setErrorMessage(
            err instanceof Error
              ? "Could not reach the server. Please check the internet or try Local Mode instead."
              : "Smart Mode failed. Please try Local Mode instead."
          );
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (analyzeAbortRef.current === controller) {
          analyzeAbortRef.current = null;
        }
        setIsLoading(false);
        setLoadingMessage("");
      }
    },
    [cooldownSeconds, stopListening]
  );

  const handleAnalyze = () => {
    if (!preparedImage) {
      setErrorMessage("Please pick a sample photo, upload a picture, or take a photo first.");
      return;
    }
    if (mode === "local") {
      void runLocalAnalysis(preparedImage.dataUrl);
    } else {
      void runSmartAnalysis(preparedImage, question);
    }
  };

  const handleTryLocalInstead = () => {
    setMode("local");
    setErrorMessage(null);
    if (preparedImage) {
      void runLocalAnalysis(preparedImage.dataUrl);
    }
  };

  const handleDemoMode = async () => {
    setErrorMessage(null);
    setImageError(null);
    stopListening();

    if (!preparedImage) {
      const mug = SAMPLE_PHOTOS[0];
      try {
        const shrunk = await shrinkImageToJpeg(mug.src);
        setPreparedImage(shrunk);
        setImageLabel(mug.label);
        setSelectedSampleId(mug.id);
      } catch {
        // Still show the example result even if image preview fails
      }
    }

    if (mode === "local") {
      setResult(DEMO_LOCAL_RESULT);
    } else {
      setQuestion(DEMO_SMART_RESULT.questionAsked);
      setResult(DEMO_SMART_RESULT);
    }
  };

  const handleSpeakQuestion = () => {
    setMicMessage(null);

    if (isListening) {
      stopListening();
      return;
    }

    if (mode !== "smart") {
      setMode("smart");
    }

    const SpeechCtor = getSpeechRecognitionCtor();
    if (!SpeechCtor) {
      setMicMessage(
        "Voice typing is not available in this browser. You can simply type your question in the box."
      );
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? "";
        if (transcript) {
          setQuestion(transcript.slice(0, MAX_QUESTION_CHARS));
          setMicMessage("Check the words above, then press Ask Smart Mode.");
        } else {
          setMicMessage("We did not catch any words. Please try again or type your question.");
        }
      };

      recognition.onerror = (event) => {
        const code = event?.error || "";
        if (code === "not-allowed" || code === "service-not-allowed") {
          setMicMessage(
            "Microphone permission was blocked. You can still type your question."
          );
        } else if (code === "no-speech") {
          setMicMessage("No speech was heard. Please try again or type your question.");
        } else {
          setMicMessage(
            "Voice typing could not start right now. Please type your question."
          );
        }
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      setMicMessage("Listening... speak your question clearly.");
      recognition.start();
    } catch {
      setIsListening(false);
      setMicMessage(
        "Voice typing could not start in this browser. Please type your question instead."
      );
    }
  };

  const handleTestStatus = async () => {
    setIsTestingStatus(true);
    setLocalStatus(null);
    setSmartStatus(null);

    const smartPromise = (async (): Promise<ModeStatusItem> => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort("timeout"), STATUS_TIMEOUT_MS);
      const started = performance.now();
      try {
        const res = await fetch("/api/status", {
          method: "GET",
          signal: controller.signal,
        });
        const data = (await res.json()) as Partial<ModeStatusItem> & { reason?: string; error?: string };
        const fallbackMsg =
          typeof data.error === "string"
            ? data.error
            : typeof data.reason === "string"
            ? `Smart Mode error: ${data.reason}`
            : res.ok
            ? "Smart Mode responded."
            : "Smart Mode is not ready right now.";
        return {
          ok: Boolean(res.ok && data.ok),
          message: typeof data.message === "string" ? data.message : fallbackMsg,
          responseTimeSeconds:
            typeof data.responseTimeSeconds === "number"
              ? data.responseTimeSeconds
              : Number(((performance.now() - started) / 1000).toFixed(1)),
        };
      } catch (err) {
        const elapsed = Number(((performance.now() - started) / 1000).toFixed(1));
        if (controller.signal.aborted) {
          return {
            ok: false,
            message: "Smart Mode status check timed out after 25 seconds. Check your connection or API key.",
            responseTimeSeconds: elapsed,
          };
        }
        const detail = err instanceof Error && err.message ? ` (${err.message})` : "";
        return {
          ok: false,
          message: `Could not reach the Smart Mode server${detail}. Check internet connection.`,
          responseTimeSeconds: elapsed,
        };
      } finally {
        window.clearTimeout(timeoutId);
      }
    })();

    const [localRes, smartRes] = await Promise.all([
      testLocalModelStatus(),
      smartPromise,
    ]);

    setLocalStatus(localRes);
    setSmartStatus(smartRes);
    setIsTestingStatus(false);
  };

  const handleReset = () => {
    if (analyzeAbortRef.current) {
      analyzeAbortRef.current.abort("reset");
      analyzeAbortRef.current = null;
    }
    stopListening();
    setIsCameraOpen(false);
    setPreparedImage(null);
    setSelectedSampleId(null);
    setImageLabel("");
    setImageError(null);
    setQuestion("");
    setMicMessage(null);
    setResult(null);
    setErrorMessage(null);
    setIsLoading(false);
    setLoadingMessage("");
  };

  const handlePrint = () => {
    if (!result) return;
    window.print();
  };

  const navItems: Array<{
    id: NavSection;
    label: string;
    mobileLabel: string;
    icon: React.ReactNode;
    triggerStatus?: boolean;
  }> = [
    {
      id: "recognise",
      label: "Recognise",
      mobileLabel: "Recognise",
      icon: <ScanSearch className="h-5 w-5 shrink-0" aria-hidden="true" />,
    },
    {
      id: "how",
      label: "How It Works",
      mobileLabel: "How",
      icon: <Layers className="h-5 w-5 shrink-0" aria-hidden="true" />,
    },
    {
      id: "questions",
      label: "Judge Questions",
      mobileLabel: "Questions",
      icon: <HelpCircle className="h-5 w-5 shrink-0" aria-hidden="true" />,
    },
    {
      id: "status",
      label: "Test Status",
      mobileLabel: "Status",
      icon: <Activity className="h-5 w-5 shrink-0" aria-hidden="true" />,
      triggerStatus: true,
    },
  ];

  const activePowerMode: AppMode = result ? result.kind : mode;
  const actionButtonLabel = isLoading
    ? "Checking..."
    : mode === "local"
    ? "Recognise Photo"
    : cooldownSeconds > 0
    ? `Wait ${cooldownSeconds}s`
    : "Ask Smart Mode";

  return (
    <>
      <div className="no-print min-h-screen bg-[#F3F4F2] text-[#141517] lg:flex">
        {/* PC near-black narrow sidebar */}
        <aside
          aria-label="Exhibition navigation"
          className="hidden lg:flex lg:w-[236px] lg:shrink-0 lg:flex-col lg:justify-between lg:sticky lg:top-0 lg:h-screen bg-[#141517] px-4 py-6 text-white"
        >
          <div className="space-y-8">
            <div className="px-2">
              <p className="text-xl font-extrabold leading-tight tracking-tight text-white">
                Can AI Recognise This?
              </p>
            </div>

            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id, item.triggerStatus)}
                    className={`flex min-h-[48px] w-full items-center gap-3 rounded-full px-4 py-2.5 text-left text-base font-semibold transition-colors whitespace-nowrap ${
                      isActive
                        ? "bg-[#D9F99D] text-[#141517]"
                        : "text-neutral-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2.5 px-1">
            <button
              type="button"
              onClick={() => setIsQrOpen(true)}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20 whitespace-nowrap transition-colors"
            >
              <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
              Open on Phone
            </button>
            <p className="px-2 text-xs leading-relaxed text-neutral-400">
              No photos or voice recordings are saved.
            </p>
          </div>
        </aside>

        {/* Main light grey canvas */}
        <div
          id="recognise-top"
          className="flex-1 min-w-0 px-4 pt-5 pb-28 sm:px-6 lg:px-8 lg:py-7"
        >
          <div className="mx-auto max-w-[1220px] space-y-6">
            {/* Top header: title + pill switch for Local / Smart + quick phone QR */}
            <header className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[#525866] lg:hidden">
                  School Science Exhibition
                </p>
                <h1 className="text-2xl font-extrabold tracking-tight text-[#141517] sm:text-3xl">
                  Can AI Recognise This?
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Big pill switch for Local / Smart */}
                <div
                  role="group"
                  aria-label="Choose AI Mode"
                  className="inline-flex items-center rounded-full bg-white p-1.5 shadow-[0_4px_16px_rgba(20,21,23,0.06)]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      stopListening();
                      setMode("local");
                      setErrorMessage(null);
                    }}
                    aria-pressed={mode === "local"}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-base font-bold whitespace-nowrap transition-colors ${
                      mode === "local"
                        ? "bg-[#D9F99D] text-[#141517]"
                        : "text-[#525866] hover:text-[#141517]"
                    }`}
                  >
                    <Cpu className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Local
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("smart");
                      setErrorMessage(null);
                    }}
                    aria-pressed={mode === "smart"}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-base font-bold whitespace-nowrap transition-colors ${
                      mode === "smart"
                        ? "bg-[#DDD6FE] text-[#141517]"
                        : "text-[#525866] hover:text-[#141517]"
                    }`}
                  >
                    <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Smart
                  </button>
                </div>

                {/* Mobile QR button */}
                <button
                  type="button"
                  onClick={() => setIsQrOpen(true)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#141517] shadow-[0_4px_16px_rgba(20,21,23,0.06)] hover:bg-[#EAECEF] lg:hidden whitespace-nowrap transition-colors"
                >
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  Phone
                </button>
              </div>
            </header>

            {/* Primary row: Large Image Card + Result Card */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
              {/* Large Image Card */}
              <section
                aria-label="Choose a picture"
                className="dashboard-card flex flex-col justify-between p-6 sm:p-7 lg:col-span-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-[#525866]">Step 1</p>
                      <h2 className="mt-0.5 text-2xl font-extrabold text-[#141517]">
                        Photo
                      </h2>
                    </div>
                    {preparedImage && (
                      <p className="font-mono text-xs font-medium tabular-nums text-[#525866]">
                        {preparedImage.width}×{preparedImage.height}px · {preparedImage.approxKB} KB
                      </p>
                    )}
                  </div>

                  {/* Preview or Camera */}
                  <div className="mt-4">
                    {isCameraOpen ? (
                      <CameraPanel
                        onCapture={handleCameraCapture}
                        onClose={() => setIsCameraOpen(false)}
                      />
                    ) : (
                      <div className="overflow-hidden rounded-[22px] bg-[#F3F4F2]">
                        {preparedImage ? (
                          <div className="relative aspect-[4/3] w-full bg-[#ECEEEB]">
                            <img
                              src={preparedImage.dataUrl}
                              alt={imageLabel || "Selected photo preview"}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center p-6 text-center">
                            <p className="text-xl font-extrabold text-[#141517]">
                              Pick a photo to start
                            </p>
                            <p className="mt-1.5 max-w-xs text-base text-[#525866]">
                              Upload your own picture, use the camera, or tap a sample below.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {imageError && (
                    <p className="mt-3 rounded-2xl bg-[#FEE2E2] px-4 py-3 text-sm font-bold text-[#7F1D1D]">
                      {imageError}
                    </p>
                  )}

                  {/* Upload & Camera pill buttons */}
                  <div className="mt-4 flex flex-wrap gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="sr-only"
                      aria-label="Upload photo file"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-full bg-[#141517] px-5 py-2.5 text-base font-bold text-white hover:bg-[#2A2D32] whitespace-nowrap transition-colors"
                    >
                      <Upload className="h-5 w-5" aria-hidden="true" />
                      Upload Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setImageError(null);
                        setIsCameraOpen((prev) => !prev);
                      }}
                      className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-full bg-[#F3F4F2] px-5 py-2.5 text-base font-bold text-[#141517] hover:bg-[#E5E7EB] whitespace-nowrap transition-colors"
                    >
                      <Camera className="h-5 w-5" aria-hidden="true" />
                      {isCameraOpen ? "Close Camera" : "Use Camera"}
                    </button>
                  </div>
                </div>

                {/* 4 Clickable Sample Photos */}
                <div className="mt-5">
                  <p className="text-sm font-medium text-[#525866]">
                    Sample photos
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {SAMPLE_PHOTOS.map((sample) => {
                      const isSelected = selectedSampleId === sample.id;
                      return (
                        <button
                          key={sample.id}
                          type="button"
                          onClick={() => void handleSampleClick(sample.id)}
                          aria-pressed={isSelected}
                          className={`overflow-hidden rounded-[18px] p-1.5 text-left transition-colors ${
                            isSelected
                              ? "bg-[#D9F99D] text-[#141517] ring-2 ring-[#141517]"
                              : "bg-[#F3F4F2] text-[#141517] hover:bg-[#E5E7EB]"
                          }`}
                        >
                          <div className="aspect-[4/3] w-full overflow-hidden rounded-[13px] bg-white">
                            <img
                              src={sample.src}
                              alt={sample.alt}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <p className="mt-1.5 truncate px-1 text-sm font-bold text-[#141517]">
                            {sample.label}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Result Card */}
              <div className="lg:col-span-6">
                <ResultPanel
                  mode={mode}
                  result={result}
                  isLoading={isLoading}
                  loadingMessage={loadingMessage}
                  errorMessage={errorMessage}
                  onTryLocalInstead={handleTryLocalInstead}
                  onPrint={handlePrint}
                />
              </div>
            </div>

            {/* Easy-to-find controls bar: Question box + Primary Run + Demo + Print + Reset */}
            <section
              aria-label="Ask and exhibition actions"
              className="dashboard-card p-6 sm:p-7"
            >
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end">
                {/* Question box */}
                <div className="space-y-2 lg:col-span-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="judge-question"
                      className="text-base font-bold text-[#141517]"
                    >
                      Question about the photo{" "}
                      <span className="font-normal text-[#525866]">
                        (Smart Mode)
                      </span>
                    </label>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#525866]">
                      {question.length}/{MAX_QUESTION_CHARS}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <input
                      id="judge-question"
                      type="text"
                      maxLength={MAX_QUESTION_CHARS}
                      value={question}
                      onChange={(e) =>
                        setQuestion(e.target.value.slice(0, MAX_QUESTION_CHARS))
                      }
                      onFocus={() => {
                        if (mode !== "smart") setMode("smart");
                      }}
                      placeholder="Example: What colour is the fruit on the left?"
                      className="min-h-[52px] flex-1 rounded-full bg-[#F3F4F2] px-5 py-2.5 text-base font-medium text-[#141517] placeholder:text-[#6B7280]"
                    />
                    <button
                      type="button"
                      onClick={handleSpeakQuestion}
                      className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-base font-bold whitespace-nowrap transition-colors ${
                        isListening
                          ? "bg-[#FEE2E2] text-[#7F1D1D]"
                          : "bg-[#DDD6FE] text-[#141517] hover:bg-[#C4B5FD]"
                      }`}
                    >
                      {isListening ? (
                        <>
                          <MicOff className="h-5 w-5" aria-hidden="true" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Mic className="h-5 w-5" aria-hidden="true" />
                          Speak Question
                        </>
                      )}
                    </button>
                  </div>

                  {micMessage ? (
                    <p className="text-sm font-semibold text-[#141517]">
                      {micMessage}
                    </p>
                  ) : (
                    <p className="text-xs text-[#525866]">
                      Check spoken words before pressing Ask. Smart Mode never guesses identities or personal details of people.
                    </p>
                  )}
                </div>

                {/* Main actions: Run / Demo / Print / Reset */}
                <div className="flex flex-wrap gap-2.5 lg:col-span-6 lg:justify-end">
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={
                      isLoading || (mode === "smart" && cooldownSeconds > 0)
                    }
                    className={`inline-flex min-h-[54px] flex-1 items-center justify-center rounded-full px-7 py-3 text-lg font-extrabold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none ${
                      mode === "local"
                        ? "bg-[#141517] text-white hover:bg-[#2A2D32]"
                        : "bg-[#141517] text-white hover:bg-[#2A2D32]"
                    }`}
                  >
                    {actionButtonLabel}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDemoMode()}
                    disabled={isLoading}
                    className="inline-flex min-h-[54px] items-center justify-center rounded-full bg-[#FDE68A] px-5 py-3 text-base font-bold text-[#141517] hover:bg-[#FCD34D] disabled:opacity-50 whitespace-nowrap transition-colors"
                  >
                    Demo Mode
                  </button>

                  <button
                    type="button"
                    onClick={handlePrint}
                    disabled={!result}
                    className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-[#F3F4F2] px-5 py-3 text-base font-bold text-[#141517] hover:bg-[#E5E7EB] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap transition-colors"
                  >
                    <Printer className="h-5 w-5" aria-hidden="true" />
                    Print Answer
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-[#F3F4F2] px-5 py-3 text-base font-bold text-[#141517] hover:bg-[#E5E7EB] whitespace-nowrap transition-colors"
                  >
                    <RotateCcw className="h-5 w-5" aria-hidden="true" />
                    Reset for Next Visitor
                  </button>
                </div>
              </div>

              {mode === "smart" && cooldownSeconds > 0 && (
                <p className="mt-3 text-sm font-semibold text-[#525866]">
                  Server limit: one Smart Mode request every 10 seconds. Ready again in{" "}
                  <span className="font-mono font-bold tabular-nums text-[#141517]">
                    {cooldownSeconds}s
                  </span>
                  .
                </p>
              )}
            </section>

            {/* Row of 3 smaller cards: Computing power, Time taken, Mode status */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {/* Computing Power */}
              <section
                aria-label="Computing power"
                className="dashboard-card flex flex-col justify-between p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-[#525866]">
                    Computing power
                  </p>
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${
                      activePowerMode === "local"
                        ? "bg-[#D9F99D] text-[#141517]"
                        : "bg-[#DDD6FE] text-[#141517]"
                    }`}
                  >
                    {activePowerMode === "local" ? (
                      <Cpu className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Sparkles className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                </div>
                <div className="mt-5">
                  <p className="text-2xl font-extrabold text-[#141517]">
                    {activePowerMode === "local" ? "This device" : "Cloud server"}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#525866]">
                    {activePowerMode === "local"
                      ? "Runs on this device's computing power"
                      : "Uses Google's computing power"}
                  </p>
                </div>
              </section>

              {/* Time Taken */}
              <section
                aria-label="Time taken"
                className="dashboard-card flex flex-col justify-between p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-[#525866]">
                    Time taken
                  </p>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3F4F2] text-[#141517]">
                    <Timer className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-5">
                  <p className="font-mono text-4xl font-bold tabular-nums text-[#141517]">
                    {result ? `${result.durationSeconds.toFixed(1)}s` : "—"}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#525866]">
                    {result
                      ? result.kind === "smart"
                        ? "Includes internet delay"
                        : "Measured on this device"
                      : "Run a photo to measure"}
                  </p>
                </div>
              </section>

              {/* Mode Status (real live check) */}
              <section
                id="mode-status"
                aria-live="polite"
                aria-label="Mode status"
                className="dashboard-card flex flex-col justify-between p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-[#525866]">
                    Mode status
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleTestStatus()}
                    disabled={isTestingStatus}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#141517] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#2A2D32] disabled:opacity-50 whitespace-nowrap transition-colors"
                  >
                    <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                    {isTestingStatus ? "Testing..." : "Test Model Status"}
                  </button>
                </div>

                <div className="mt-4 space-y-2.5">
                  {isTestingStatus ? (
                    <p className="text-base font-bold text-[#141517]">
                      Testing both modes now...
                    </p>
                  ) : !localStatus && !smartStatus ? (
                    <p className="text-base font-medium text-[#525866]">
                      Tap &ldquo;Test Model Status&rdquo; to run a real check of Local and Smart Mode.
                    </p>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p
                            className={`flex items-center gap-1.5 text-base font-extrabold ${
                              localStatus?.ok ? "text-[#15803D]" : "text-[#B91C1C]"
                            }`}
                          >
                            {localStatus?.ok ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                            ) : (
                              <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            )}
                            Local: {localStatus?.ok ? "Ready" : "Not Ready"}
                          </p>
                          <p className="mt-0.5 text-xs text-[#525866]">
                            {localStatus?.message}
                          </p>
                        </div>
                        {localStatus?.responseTimeSeconds !== null &&
                          localStatus?.responseTimeSeconds !== undefined && (
                            <span className="font-mono text-xs font-bold tabular-nums text-[#141517]">
                              {localStatus.responseTimeSeconds.toFixed(1)}s
                            </span>
                          )}
                      </div>

                      <div className="border-t border-[#E5E7EB] pt-2.5 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p
                            className={`flex items-center gap-1.5 text-base font-extrabold ${
                              smartStatus?.ok ? "text-[#15803D]" : "text-[#B91C1C]"
                            }`}
                          >
                            {smartStatus?.ok ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                            ) : (
                              <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            )}
                            Smart: {smartStatus?.ok ? "Ready" : "Not Ready"}
                          </p>
                          <p className="mt-0.5 text-xs text-[#525866]">
                            {smartStatus?.message}
                          </p>
                        </div>
                        {smartStatus?.responseTimeSeconds !== null &&
                          smartStatus?.responseTimeSeconds !== undefined && (
                            <span className="font-mono text-xs font-bold tabular-nums text-[#141517]">
                              {smartStatus.responseTimeSeconds.toFixed(1)}s
                            </span>
                          )}
                      </div>
                    </>
                  )}
                </div>
              </section>
            </div>

            {/* Dark Card: "How did it do that?" as 3 connected steps */}
            <HowItWorksCard mode={mode} result={result} />

            {/* Bottom row: Judge Questions (left) + Neural Network Guide (bottom right) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-5">
                <JudgeQuestions />
              </div>
              <div className="lg:col-span-7">
                <NeuralNetworkGuide />
              </div>
            </div>

            {/* Collapsible Advanced Math & Neural Architecture */}
            <AdvancedMathSection />

            {/* Traditional Development Cost Breakdown */}
            <TraditionalCostSection />

            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E0E2DE] pt-4 text-sm text-[#525866]">
              <span>No photos, voice recordings, or visitor answers are saved.</span>
              <a
                href="https://ghee-ai-com.ai.studio"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#141517] underline decoration-[#141517]/40 underline-offset-4 hover:decoration-[#141517]"
              >
                ghee-ai-com.ai.studio
              </a>
            </footer>
          </div>
        </div>

        {/* Phone bottom menu (replaces sidebar below lg:) */}
        <nav
          aria-label="Mobile navigation"
          className="fixed bottom-3 left-3 right-3 z-40 flex items-center justify-around rounded-full bg-[#141517] px-2 py-2 shadow-[0_8px_24px_rgba(20,21,23,0.28)] lg:hidden"
        >
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id, item.triggerStatus)}
                className={`flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1 text-[11px] font-bold transition-colors ${
                  isActive
                    ? "bg-[#D9F99D] text-[#141517]"
                    : "text-neutral-300 hover:text-white"
                }`}
              >
                {item.icon}
                <span className="truncate">{item.mobileLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Single-page print output (visible only when printing) */}
      <PrintSheet imageDataUrl={preparedImage?.dataUrl ?? null} result={result} />

      {/* QR code modal for opening independently on a phone */}
      <QrModal isOpen={isQrOpen} onClose={() => setIsQrOpen(false)} />
    </>
  );
}
