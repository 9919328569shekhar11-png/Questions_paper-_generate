import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Printer,
} from "lucide-react";
import { PaperSettings, Question } from "../types";
import { downloadQuestionPaperPdf } from "../utils/pdfGenerator";
import { QuestionPaperSheet } from "./QuestionPaperSheet";

interface PaperBuilderViewProps {
  settings: PaperSettings;
  questions: Question[];
  onChangeSettings: (updated: PaperSettings) => void;
  onGoToQuestions: () => void;
}

export function PaperBuilderView({
  settings,
  questions,
  onChangeSettings,
  onGoToQuestions,
}: PaperBuilderViewProps) {
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);

  const selectedQuestions = useMemo(
    () => questions.filter((q) => q.selected),
    [questions]
  );
  const selectedMarks = useMemo(
    () => selectedQuestions.reduce((sum, q) => sum + q.marks, 0),
    [selectedQuestions]
  );

  const targetMarks = Number(settings.totalMarks);
  const hasMarksDiff =
    Number.isFinite(targetMarks) &&
    targetMarks > 0 &&
    selectedQuestions.length > 0 &&
    selectedMarks !== targetMarks;

  const updateField = <K extends keyof PaperSettings>(
    field: K,
    value: PaperSettings[K]
  ) => {
    onChangeSettings({ ...settings, [field]: value });
  };

  const handleDownloadPdf = () => {
    const ok = downloadQuestionPaperPdf(settings, questions);
    if (ok) {
      setDownloadStatus("PDF downloaded successfully.");
      window.setTimeout(() => setDownloadStatus(null), 4000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Top Action Header */}
      <div className="no-print flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-200 pb-6">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onGoToQuestions}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-crimson-700 mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Questions
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
            Paper Settings & Preview
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 tabular-nums">
            Showing {selectedQuestions.length} selected{" "}
            {selectedQuestions.length === 1 ? "question" : "questions"} ·{" "}
            {selectedMarks} total marks calculated
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            disabled={selectedQuestions.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-neutral-800 bg-white border border-neutral-300 hover:bg-neutral-50 disabled:opacity-50 rounded-md whitespace-nowrap cursor-pointer transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print Paper
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={selectedQuestions.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-crimson-700 hover:bg-crimson-800 disabled:bg-neutral-300 rounded-md whitespace-nowrap cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      {downloadStatus && (
        <div
          role="status"
          className="no-print flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{downloadStatus}</span>
        </div>
      )}

      {hasMarksDiff && (
        <div
          role="status"
          className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-lg"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="tabular-nums">
              Selected questions add up to <strong>{selectedMarks} marks</strong>, while Total Marks is set to{" "}
              <strong>{settings.totalMarks}</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => updateField("totalMarks", String(selectedMarks))}
            className="self-start sm:self-auto px-3 py-1.5 text-xs font-semibold text-amber-900 bg-white border border-amber-300 hover:bg-amber-100 rounded-md whitespace-nowrap cursor-pointer"
          >
            Match to {selectedMarks} Marks
          </button>
        </div>
      )}

      {/* Split Layout: Settings Sidebar + Live Paper Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Settings Form */}
        <aside className="no-print lg:col-span-4 bg-white border border-neutral-200 rounded-lg p-5 space-y-5 lg:sticky lg:top-24">
          <div className="border-b border-neutral-100 pb-3">
            <h2 className="font-display text-base font-bold text-neutral-900">
              Paper Settings
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Changes update the paper preview instantly.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="school-name"
                className="block text-sm font-medium text-neutral-700"
              >
                School Name
              </label>
              <input
                id="school-name"
                type="text"
                value={settings.schoolName}
                onChange={(e) => updateField("schoolName", e.target.value)}
                placeholder="Enter school name"
                className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label
                  htmlFor="class-name"
                  className="block text-sm font-medium text-neutral-700"
                >
                  Class
                </label>
                <input
                  id="class-name"
                  type="text"
                  value={settings.className}
                  onChange={(e) => updateField("className", e.target.value)}
                  placeholder="e.g. Class 10"
                  className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="subject-name"
                  className="block text-sm font-medium text-neutral-700"
                >
                  Subject
                </label>
                <input
                  id="subject-name"
                  type="text"
                  value={settings.subject}
                  onChange={(e) => updateField("subject", e.target.value)}
                  placeholder="e.g. Science"
                  className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="exam-name"
                className="block text-sm font-medium text-neutral-700"
              >
                Exam Name
              </label>
              <input
                id="exam-name"
                type="text"
                value={settings.examName}
                onChange={(e) => updateField("examName", e.target.value)}
                placeholder="e.g. Mid-Term Examination"
                className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label
                  htmlFor="total-marks"
                  className="block text-sm font-medium text-neutral-700"
                >
                  Total Marks
                </label>
                <input
                  id="total-marks"
                  type="number"
                  min={1}
                  value={settings.totalMarks}
                  onChange={(e) => updateField("totalMarks", e.target.value)}
                  placeholder="e.g. 50"
                  className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="exam-duration"
                  className="block text-sm font-medium text-neutral-700"
                >
                  Exam Duration
                </label>
                <input
                  id="exam-duration"
                  type="text"
                  value={settings.examDuration}
                  onChange={(e) => updateField("examDuration", e.target.value)}
                  placeholder="e.g. 2 Hours"
                  className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="exam-date"
                className="block text-sm font-medium text-neutral-700"
              >
                Date
              </label>
              <input
                id="exam-date"
                type="date"
                value={settings.date}
                onChange={(e) => updateField("date", e.target.value)}
                className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="exam-instructions"
                className="block text-sm font-medium text-neutral-700"
              >
                General Instructions
              </label>
              <textarea
                id="exam-instructions"
                rows={3}
                value={settings.instructions}
                onChange={(e) => updateField("instructions", e.target.value)}
                placeholder="Instructions printed below the header..."
                className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
              />
            </div>
          </div>

          {/* Layout Toggles */}
          <div className="pt-4 border-t border-neutral-200 space-y-3">
            <p className="text-sm font-semibold text-neutral-900">
              Layout Options
            </p>

            <label className="flex items-center gap-2.5 text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.groupBySection}
                onChange={(e) =>
                  updateField("groupBySection", e.target.checked)
                }
                className="w-4 h-4 accent-crimson-700 rounded"
              />
              Group questions by section (A, B, C)
            </label>

            <label className="flex items-center gap-2.5 text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.showMarksPerQuestion}
                onChange={(e) =>
                  updateField("showMarksPerQuestion", e.target.checked)
                }
                className="w-4 h-4 accent-crimson-700 rounded"
              />
              Show marks next to each question
            </label>

            <label className="flex items-center gap-2.5 text-sm text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.showStudentLine}
                onChange={(e) =>
                  updateField("showStudentLine", e.target.checked)
                }
                className="w-4 h-4 accent-crimson-700 rounded"
              />
              Include Student Name & Roll No. line
            </label>

            <div className="pt-1 space-y-1.5">
              <span className="block text-xs font-medium text-neutral-600">
                Paper Header Accent
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-100 rounded-md">
                <button
                  type="button"
                  onClick={() => updateField("accentStyle", "red")}
                  className={`py-1.5 text-xs font-semibold rounded cursor-pointer transition-colors ${
                    settings.accentStyle === "red"
                      ? "bg-white text-crimson-700 shadow-xs"
                      : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  Classic Red
                </button>
                <button
                  type="button"
                  onClick={() => updateField("accentStyle", "monochrome")}
                  className={`py-1.5 text-xs font-semibold rounded cursor-pointer transition-colors ${
                    settings.accentStyle === "monochrome"
                      ? "bg-white text-neutral-900 shadow-xs"
                      : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  Black & White
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Live Printable Question Paper Preview */}
        <div className="lg:col-span-8">
          <div className="no-print mb-3 flex items-center justify-between text-xs text-neutral-500">
            <span>A4 Live Preview · Printable Format</span>
            <span>{settings.accentStyle === "red" ? "Red accent" : "Photocopy black & white"}</span>
          </div>
          <QuestionPaperSheet settings={settings} questions={questions} />
        </div>
      </div>
    </div>
  );
}
