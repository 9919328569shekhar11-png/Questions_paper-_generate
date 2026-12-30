import {
  ArrowRight,
  CheckSquare,
  FileDown,
  RotateCcw,
  Upload,
} from "lucide-react";
import { AppTab, PaperSettings, Question, UploadedPhoto } from "../types";
import { SAMPLE_SETS } from "../data/sampleQuestions";
import { InstallAppCard } from "./InstallAppCard";

interface HomeDashboardProps {
  photos: UploadedPhoto[];
  questions: Question[];
  settings: PaperSettings;
  onNavigate: (tab: AppTab) => void;
  onLoadSampleSet: (setId: string) => void;
  onResetDraft: () => void;
}

export function HomeDashboard({
  photos,
  questions,
  settings,
  onNavigate,
  onLoadSampleSet,
  onResetDraft,
}: HomeDashboardProps) {
  const selectedQuestions = questions.filter((q) => q.selected);
  const selectedMarks = selectedQuestions.reduce((sum, q) => sum + q.marks, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      {/* Main Hero Introduction */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-5">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-neutral-900 tracking-tight leading-[1.15] [text-wrap:balance]">
            Turn textbook question photos into clean exam papers.
          </h1>
          <p className="text-base sm:text-lg text-neutral-600 leading-relaxed max-w-2xl">
            Smart Paper Maker helps school teachers upload photos of textbook pages, review and edit extracted questions, pick the ones they want, and download a print-ready PDF in minutes.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate("upload")}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-crimson-700 hover:bg-crimson-800 rounded-md whitespace-nowrap cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4" />
              Upload Question Photos
            </button>
            <button
              type="button"
              onClick={() => onNavigate("questions")}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-neutral-800 bg-white border border-neutral-300 hover:bg-neutral-50 rounded-md whitespace-nowrap cursor-pointer transition-colors"
            >
              Review Questions
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Active Paper Summary */}
        <aside className="lg:col-span-4 bg-white border border-neutral-200 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h2 className="font-display text-sm font-bold text-neutral-900">
              Current Paper Draft
            </h2>
            <button
              type="button"
              onClick={onResetDraft}
              className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-crimson-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <dl className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-neutral-500">Subject</dt>
              <dd className="font-semibold text-neutral-900 truncate">
                {settings.subject || "Not set"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-neutral-500">Class</dt>
              <dd className="font-semibold text-neutral-900 truncate">
                {settings.className || "Not set"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-neutral-500">Exam</dt>
              <dd className="font-semibold text-neutral-900 truncate">
                {settings.examName || "Not set"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-neutral-100 tabular-nums">
              <dt className="text-neutral-500">Uploaded Photos</dt>
              <dd className="font-semibold text-neutral-900">{photos.length}</dd>
            </div>
            <div className="flex items-center justify-between gap-2 tabular-nums">
              <dt className="text-neutral-500">Selected Questions</dt>
              <dd className="font-semibold text-neutral-900">
                {selectedQuestions.length} / {questions.length}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 tabular-nums">
              <dt className="text-neutral-500">Marks Tally</dt>
              <dd className="font-bold text-crimson-700">
                {selectedMarks} / {settings.totalMarks || "—"}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => onNavigate("paper")}
            className="w-full py-2.5 text-sm font-semibold text-crimson-700 bg-crimson-50 border border-crimson-200 hover:bg-crimson-100 rounded-md cursor-pointer transition-colors"
          >
            Open Paper Preview
          </button>
        </aside>
      </section>

      {/* Simple 3-Step Workflow */}
      <section className="pt-8 border-t border-neutral-200 space-y-5">
        <h2 className="font-display text-xl font-bold text-neutral-900">
          How It Works
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-neutral-200 rounded-lg p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="w-9 h-9 rounded-md bg-crimson-50 text-crimson-700 flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-neutral-900">
                01. Upload Textbook Photos
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Upload one or multiple photos of textbook pages containing questions from your phone or computer.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("upload")}
              className="self-start text-sm font-semibold text-crimson-700 hover:text-crimson-800 inline-flex items-center gap-1 cursor-pointer"
            >
              Go to Upload
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white border border-neutral-200 rounded-lg p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="w-9 h-9 rounded-md bg-crimson-50 text-crimson-700 flex items-center justify-center">
                <CheckSquare className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-neutral-900">
                02. Select & Edit Questions
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Review the organized list, tick checkboxes to keep the questions you want, and edit any wording or marks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("questions")}
              className="self-start text-sm font-semibold text-crimson-700 hover:text-crimson-800 inline-flex items-center gap-1 cursor-pointer"
            >
              Open Questions
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white border border-neutral-200 rounded-lg p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="w-9 h-9 rounded-md bg-crimson-50 text-crimson-700 flex items-center justify-center">
                <FileDown className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-neutral-900">
                03. Set Details & Download PDF
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Fill in school name, class, subject, duration, total marks, and date, then download your printable PDF.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("paper")}
              className="self-start text-sm font-semibold text-crimson-700 hover:text-crimson-800 inline-flex items-center gap-1 cursor-pointer"
            >
              Paper Settings
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Quick Start Sample Sets */}
      <section className="pt-8 border-t border-neutral-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-neutral-900">
              Ready-to-Use Sample Question Sets
            </h2>
            <p className="text-sm text-neutral-600 mt-1">
              Load a sample subject to explore the full editing and PDF export workflow right away.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_SETS.map((set) => (
            <div
              key={set.id}
              className="bg-white border border-neutral-200 rounded-lg p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <p className="text-xs text-neutral-500 tabular-nums">
                  {set.className} · {set.questions.length} questions · {set.totalMarks} marks
                </p>
                <h3 className="font-display text-base font-bold text-neutral-900">
                  {set.subject}
                </h3>
                <p className="text-sm text-neutral-600">{set.examName}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onLoadSampleSet(set.id);
                  onNavigate("questions");
                }}
                className="self-start text-sm font-semibold text-crimson-700 hover:text-crimson-800 inline-flex items-center gap-1 cursor-pointer"
              >
                Use This Set
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <InstallAppCard />
    </div>
  );
}
