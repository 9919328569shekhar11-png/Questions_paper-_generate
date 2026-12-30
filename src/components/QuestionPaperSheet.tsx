import {
  PaperSettings,
  Question,
  SECTION_TITLES,
  buildOrderedSections,
  getOptionLabel,
} from "../types";

interface QuestionPaperSheetProps {
  settings: PaperSettings;
  questions: Question[];
}

function formatReadableDate(isoDate: string): string {
  if (!isoDate) return "";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function QuestionPaperSheet({
  settings,
  questions,
}: QuestionPaperSheetProps) {
  const groups = buildOrderedSections(questions, settings.groupBySection);
  const selectedQuestions = questions.filter((q) => q.selected);
  const isRed = settings.accentStyle === "red";
  const accentText = isRed ? "text-crimson-800" : "text-neutral-900";
  const accentRule = isRed ? "border-crimson-700" : "border-neutral-900";
  const accentBar = isRed ? "bg-crimson-700" : "bg-neutral-900";
  const displayDate = formatReadableDate(settings.date);

  let questionNumber = 1;

  return (
    <article
      className="print-sheet font-paper bg-white border border-neutral-300 shadow-sm mx-auto w-full max-w-[794px] min-h-[720px] px-6 sm:px-12 py-8 sm:py-11 text-neutral-900"
      aria-label="Generated question paper preview"
    >
      {/* Top Rule */}
      <div className={`h-1.5 w-full mb-5 ${accentBar}`} aria-hidden="true" />

      {/* School & Exam Title */}
      <header className="text-center space-y-1.5 pb-4 border-b border-neutral-300">
        <h2
          className={`text-xl sm:text-2xl font-bold uppercase tracking-wide ${accentText}`}
        >
          {settings.schoolName.trim() || "School Name"}
        </h2>
        <p className="text-base sm:text-lg font-semibold text-neutral-900">
          {settings.examName.trim() || "Examination Paper"}
        </p>
      </header>

      {/* Exam Metadata Grid */}
      <div className="py-3.5 text-sm sm:text-[15px] space-y-1.5 border-b border-neutral-300">
        <div className="flex items-center justify-between gap-4">
          <p>
            <span className="font-semibold">Class:</span>{" "}
            {settings.className.trim() || "—"}
          </p>
          <p className="text-right tabular-nums">
            <span className="font-semibold">Total Marks:</span>{" "}
            {settings.totalMarks.trim() || "—"}
          </p>
        </div>
        <div className="flex items-center justify-between gap-4">
          <p>
            <span className="font-semibold">Subject:</span>{" "}
            {settings.subject.trim() || "—"}
          </p>
          <p className="text-right">
            <span className="font-semibold">Time:</span>{" "}
            {settings.examDuration.trim() || "—"}
          </p>
        </div>
        {displayDate && (
          <p className="text-neutral-700">
            <span className="font-semibold text-neutral-900">Date:</span>{" "}
            {displayDate}
          </p>
        )}
      </div>

      {/* Optional Student Name & Roll No */}
      {settings.showStudentLine && (
        <div
          className={`py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-neutral-700 border-b-2 ${accentRule}`}
        >
          <p>Student Name: __________________________________</p>
          <p className="sm:text-right">Roll No.: ______________</p>
        </div>
      )}

      {/* General Instructions */}
      {settings.instructions.trim() && (
        <div className="py-3.5 border-b border-neutral-300 text-sm leading-relaxed">
          <p className="font-semibold text-neutral-900 mb-0.5">
            General Instructions:
          </p>
          <p className="italic text-neutral-700">{settings.instructions.trim()}</p>
        </div>
      )}

      {/* Questions Body */}
      {selectedQuestions.length === 0 ? (
        <div className="py-16 text-center font-sans text-neutral-500">
          <p className="text-base font-medium text-neutral-700">
            No questions selected yet.
          </p>
          <p className="text-sm mt-1">
            Check at least one question in the Questions tab to generate your paper.
          </p>
        </div>
      ) : (
        <div className="pt-6 space-y-7">
          {groups.map((group) => {
            const sectionMarks = group.items.reduce(
              (sum, item) => sum + item.marks,
              0
            );
            return (
              <section key={group.section ?? "all"} className="space-y-4">
                {group.section && (
                  <div className="flex items-baseline justify-between gap-4 border-b border-neutral-300 pb-1.5">
                    <h3 className={`text-base sm:text-lg font-bold ${accentText}`}>
                      {group.section}: {SECTION_TITLES[group.section]}
                    </h3>
                    {settings.showMarksPerQuestion && (
                      <span className="text-sm font-semibold text-neutral-700 whitespace-nowrap tabular-nums">
                        ({sectionMarks} {sectionMarks === 1 ? "Mark" : "Marks"})
                      </span>
                    )}
                  </div>
                )}

                <ol className="space-y-4">
                  {group.items.map((q) => {
                    const currentNum = questionNumber;
                    questionNumber += 1;
                    return (
                      <li
                        key={q.id}
                        className="flex items-start gap-3 text-[15px] leading-relaxed"
                      >
                        <span className="font-bold text-neutral-900 min-w-[24px] tabular-nums">
                          {currentNum}.
                        </span>
                        <div className="flex-1 min-w-0 space-y-2">
                          <p className="text-neutral-900">{q.text}</p>
                          {q.type === "MCQ" && q.options.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-[14px] text-neutral-800 pl-1">
                              {q.options.map((opt, idx) => (
                                <p key={idx}>
                                  <span className="mr-1.5">
                                    ({getOptionLabel(idx)})
                                  </span>
                                  {opt}
                                </p>
                              ))}
                            </div>
                          )}
                          {q.type === "True / False" && (
                            <p className="text-[14px] italic text-neutral-600 pl-1">
                              (True / False)
                            </p>
                          )}
                        </div>
                        {settings.showMarksPerQuestion && (
                          <span className="text-sm font-semibold text-neutral-700 whitespace-nowrap shrink-0 tabular-nums">
                            [{q.marks}]
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}

          <footer className="pt-8 mt-6 border-t border-neutral-200 text-center text-xs text-neutral-500">
            End of Question Paper
          </footer>
        </div>
      )}
    </article>
  );
}
