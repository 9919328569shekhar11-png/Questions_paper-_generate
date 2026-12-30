import { useEffect, useState } from "react";
import { Header } from "./components/Header";
import { HomeDashboard } from "./components/HomeDashboard";
import { PaperBuilderView } from "./components/PaperBuilderView";
import { QuestionBankView } from "./components/QuestionBankView";
import { UploadPhotosView } from "./components/UploadPhotosView";
import {
  DEFAULT_PAPER_SETTINGS,
  SAMPLE_SETS,
  instantiateSampleQuestions,
} from "./data/sampleQuestions";
import { AppTab, PaperSettings, Question, UploadedPhoto } from "./types";

const STORAGE_KEY_SETTINGS = "smart_paper_maker_settings_v1";
const STORAGE_KEY_QUESTIONS = "smart_paper_maker_questions_v1";

function loadInitialSettings(): PaperSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return DEFAULT_PAPER_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PaperSettings>;
    return { ...DEFAULT_PAPER_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_PAPER_SETTINGS;
  }
}

function loadInitialQuestions(): Question[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_QUESTIONS);
    if (!raw) return instantiateSampleQuestions(SAMPLE_SETS[0].id);
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return instantiateSampleQuestions(SAMPLE_SETS[0].id);
    }
    return parsed as Question[];
  } catch {
    return instantiateSampleQuestions(SAMPLE_SETS[0].id);
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [settings, setSettings] = useState<PaperSettings>(loadInitialSettings);
  const [questions, setQuestions] = useState<Question[]>(loadInitialQuestions);
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_QUESTIONS, JSON.stringify(questions));
    } catch {
      // Ignore storage quota errors
    }
  }, [questions]);

  const navigate = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const handleAddPhotos = (newPhotos: UploadedPhoto[]) => {
    setPhotos((prev) => [...prev, ...newPhotos]);
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleClearPhotos = () => {
    setPhotos([]);
  };

  const handleExtractedQuestions = (
    extracted: Question[],
    photoIds: string[]
  ) => {
    setQuestions((prev) => {
      const onlySample = prev.every((q) => q.id.startsWith("sample_"));
      return onlySample ? extracted : [...prev, ...extracted];
    });
    setPhotos((prev) =>
      prev.map((photo) =>
        photoIds.includes(photo.id)
          ? { ...photo, extractedCount: extracted.length }
          : photo
      )
    );
  };

  const handleLoadSampleSet = (setId: string) => {
    const sample = SAMPLE_SETS.find((s) => s.id === setId) ?? SAMPLE_SETS[0];
    setQuestions(instantiateSampleQuestions(sample.id));
    setSettings((prev) => ({
      ...prev,
      subject: sample.subject,
      className: sample.className,
      examName: sample.examName,
      totalMarks: sample.totalMarks,
      examDuration: sample.examDuration,
    }));
  };

  const handleToggleSelect = (id: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, selected: !q.selected } : q))
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setQuestions((prev) => prev.map((q) => ({ ...q, selected })));
  };

  const handleUpdateQuestion = (updated: Question) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === updated.id ? updated : q))
    );
  };

  const handleAddQuestion = (question: Question) => {
    setQuestions((prev) => [...prev, question]);
  };

  const handleDeleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const handleMoveQuestion = (id: string, direction: "up" | "down") => {
    setQuestions((prev) => {
      const index = prev.findIndex((q) => q.id === id);
      if (index === -1) return prev;
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const next = [...prev];
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      return next;
    });
  };

  const handleConfirmReset = () => {
    setSettings(DEFAULT_PAPER_SETTINGS);
    setQuestions([]);
    setPhotos([]);
    setShowResetConfirm(false);
  };

  const selectedCount = questions.filter((q) => q.selected).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9fa] text-neutral-900">
      <Header
        activeTab={activeTab}
        onSelectTab={navigate}
        onGeneratePaper={() => navigate("paper")}
        selectedCount={selectedCount}
      />

      {showResetConfirm && (
        <div
          role="alertdialog"
          aria-modal="false"
          aria-label="Confirm draft reset"
          className="no-print bg-crimson-50 border-b border-crimson-200 px-4 py-3"
        >
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-crimson-900">
              Clear all uploaded photos, questions, and reset paper settings?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-3 py-1.5 text-xs font-semibold text-neutral-700 bg-white border border-neutral-300 hover:bg-neutral-50 rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-crimson-700 hover:bg-crimson-800 rounded-md cursor-pointer"
              >
                Yes, Reset Draft
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        {activeTab === "home" && (
          <HomeDashboard
            photos={photos}
            questions={questions}
            settings={settings}
            onNavigate={navigate}
            onLoadSampleSet={handleLoadSampleSet}
            onResetDraft={() => setShowResetConfirm(true)}
          />
        )}

        {activeTab === "upload" && (
          <UploadPhotosView
            photos={photos}
            onAddPhotos={handleAddPhotos}
            onRemovePhoto={handleRemovePhoto}
            onClearPhotos={handleClearPhotos}
            onExtractedQuestions={handleExtractedQuestions}
            onLoadSampleSet={handleLoadSampleSet}
            onGoToQuestions={() => navigate("questions")}
          />
        )}

        {activeTab === "questions" && (
          <QuestionBankView
            questions={questions}
            targetTotalMarks={settings.totalMarks}
            onToggleSelect={handleToggleSelect}
            onSelectAll={handleSelectAll}
            onUpdateQuestion={handleUpdateQuestion}
            onAddQuestion={handleAddQuestion}
            onDeleteQuestion={handleDeleteQuestion}
            onMoveQuestion={handleMoveQuestion}
            onLoadSampleSet={handleLoadSampleSet}
            onGoToPaper={() => navigate("paper")}
            onGoToUpload={() => navigate("upload")}
          />
        )}

        {activeTab === "paper" && (
          <PaperBuilderView
            settings={settings}
            questions={questions}
            onChangeSettings={setSettings}
            onGoToQuestions={() => navigate("questions")}
          />
        )}
      </main>

      <footer className="no-print border-t border-neutral-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-neutral-500">
          <p>Smart Paper Maker · School Question Paper Generator</p>
          <p>Drafts are saved automatically on this device.</p>
        </div>
      </footer>
    </div>
  );
}
