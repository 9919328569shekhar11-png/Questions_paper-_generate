import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  PAPER_SECTIONS,
  PaperSection,
  QUESTION_TYPES,
  Question,
  QuestionType,
  createId,
  getOptionLabel,
} from "../types";
import { SAMPLE_SETS } from "../data/sampleQuestions";

interface QuestionBankViewProps {
  questions: Question[];
  targetTotalMarks: string;
  onToggleSelect: (id: string) => void;
  onSelectAll: (selected: boolean) => void;
  onUpdateQuestion: (updated: Question) => void;
  onAddQuestion: (question: Question) => void;
  onDeleteQuestion: (id: string) => void;
  onMoveQuestion: (id: string, direction: "up" | "down") => void;
  onLoadSampleSet: (setId: string) => void;
  onGoToPaper: () => void;
  onGoToUpload: () => void;
}

export function QuestionBankView({
  questions,
  targetTotalMarks,
  onToggleSelect,
  onSelectAll,
  onUpdateQuestion,
  onAddQuestion,
  onDeleteQuestion,
  onMoveQuestion,
  onLoadSampleSet,
  onGoToPaper,
  onGoToUpload,
}: QuestionBankViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Question | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newText, setNewText] = useState("");
  const [newType, setNewType] = useState<QuestionType>("Short Answer");
  const [newSection, setNewSection] = useState<PaperSection>("Section B");
  const [newMarks, setNewMarks] = useState<number>(3);
  const [newOptions, setNewOptions] = useState<string[]>(["", "", "", ""]);

  const selectedQuestions = useMemo(
    () => questions.filter((q) => q.selected),
    [questions]
  );
  const selectedMarks = useMemo(
    () => selectedQuestions.reduce((sum, q) => sum + q.marks, 0),
    [selectedQuestions]
  );
  const parsedTargetMarks = Number(targetTotalMarks);
  const marksMismatch =
    Number.isFinite(parsedTargetMarks) &&
    parsedTargetMarks > 0 &&
    selectedQuestions.length > 0 &&
    selectedMarks !== parsedTargetMarks;

  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      const matchesType = typeFilter === "All" || q.type === typeFilter;
      const matchesQuery =
        !query ||
        q.text.toLowerCase().includes(query) ||
        q.options.some((opt) => opt.toLowerCase().includes(query)) ||
        q.sourceName.toLowerCase().includes(query);
      return matchesType && matchesQuery;
    });
  }, [questions, searchQuery, typeFilter]);

  const startEdit = (question: Question) => {
    setEditingId(question.id);
    setDraft({
      ...question,
      options: question.options.length > 0 ? [...question.options] : [],
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraft(null);
  };

  const saveEdit = () => {
    if (!draft || !draft.text.trim()) return;
    const cleanedOptions =
      draft.type === "MCQ"
        ? draft.options.map((o) => o.trim()).filter(Boolean)
        : [];
    onUpdateQuestion({
      ...draft,
      text: draft.text.trim(),
      marks: Math.max(1, Math.min(50, Math.round(draft.marks) || 1)),
      options: cleanedOptions,
    });
    cancelEdit();
  };

  const handleDraftTypeChange = (type: QuestionType) => {
    if (!draft) return;
    const options =
      type === "MCQ"
        ? draft.options.length > 0
          ? draft.options
          : ["", "", "", ""]
        : [];
    setDraft({ ...draft, type, options });
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    const cleanedOptions =
      newType === "MCQ" ? newOptions.map((o) => o.trim()).filter(Boolean) : [];
    onAddQuestion({
      id: createId("manual"),
      text: newText.trim(),
      type: newType,
      section: newSection,
      marks: Math.max(1, Math.min(50, Math.round(newMarks) || 1)),
      options: cleanedOptions,
      sourceName: "Added manually",
      selected: true,
    });
    setNewText("");
    setNewOptions(["", "", "", ""]);
    setShowAddForm(false);
  };

  const allSelected =
    questions.length > 0 && selectedQuestions.length === questions.length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-200 pb-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
            Question Preview & Selection
          </h1>
          <p className="text-sm sm:text-base text-neutral-600">
            Check the questions you want to include, edit wording or marks inline, and arrange your exam paper.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold text-neutral-800 bg-white border border-neutral-300 hover:bg-neutral-50 rounded-md whitespace-nowrap cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Question
          </button>
          <button
            type="button"
            onClick={onGoToPaper}
            disabled={selectedQuestions.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-crimson-700 hover:bg-crimson-800 disabled:bg-neutral-300 rounded-md whitespace-nowrap cursor-pointer transition-colors"
          >
            Generate Paper
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary & Marks Check Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-neutral-200 rounded-lg px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-700 tabular-nums">
          <span>
            <strong className="text-neutral-900">{selectedQuestions.length}</strong> of{" "}
            {questions.length} selected
          </span>
          <span aria-hidden="true" className="text-neutral-300">
            ·
          </span>
          <span>
            Selected marks:{" "}
            <strong className="text-crimson-700">{selectedMarks}</strong>
            {Number.isFinite(parsedTargetMarks) && parsedTargetMarks > 0
              ? ` / ${parsedTargetMarks}`
              : ""}
          </span>
          {marksMismatch && (
            <span className="inline-flex items-center gap-1.5 text-amber-800 font-medium">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              {selectedMarks > parsedTargetMarks
                ? `${selectedMarks - parsedTargetMarks} marks over target`
                : `${parsedTargetMarks - selectedMarks} marks below target`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-sm">
          <button
            type="button"
            onClick={() => onSelectAll(!allSelected)}
            disabled={questions.length === 0}
            className="font-medium text-crimson-700 hover:text-crimson-800 disabled:text-neutral-400 cursor-pointer whitespace-nowrap"
          >
            {allSelected ? "Deselect All" : "Select All"}
          </button>
          <span aria-hidden="true" className="text-neutral-300">
            |
          </span>
          <select
            aria-label="Load sample question set"
            value=""
            onChange={(e) => {
              if (e.target.value) {
                onLoadSampleSet(e.target.value);
              }
            }}
            className="text-sm font-medium text-neutral-700 bg-transparent cursor-pointer hover:text-neutral-900"
          >
            <option value="">Load Sample Set...</option>
            {SAMPLE_SETS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Add Question Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-white border border-crimson-200 rounded-lg p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-neutral-900">
              Add a New Question
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              aria-label="Close add question form"
              className="p-1 text-neutral-500 hover:text-neutral-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="new-question-text"
              className="block text-sm font-medium text-neutral-700"
            >
              Question Text
            </label>
            <textarea
              id="new-question-text"
              rows={3}
              required
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="Type your question here..."
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-crimson-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="new-question-type"
                className="block text-sm font-medium text-neutral-700"
              >
                Question Type
              </label>
              <select
                id="new-question-type"
                value={newType}
                onChange={(e) => {
                  const t = e.target.value as QuestionType;
                  setNewType(t);
                  if (t === "MCQ") {
                    setNewMarks(1);
                    setNewSection("Section A");
                  } else if (t === "Short Answer") {
                    setNewMarks(3);
                    setNewSection("Section B");
                  } else if (t === "Long Answer") {
                    setNewMarks(5);
                    setNewSection("Section C");
                  } else {
                    setNewMarks(1);
                    setNewSection("Section A");
                  }
                }}
                className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
              >
                {QUESTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="new-question-section"
                className="block text-sm font-medium text-neutral-700"
              >
                Section
              </label>
              <select
                id="new-question-section"
                value={newSection}
                onChange={(e) => setNewSection(e.target.value as PaperSection)}
                className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
              >
                {PAPER_SECTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="new-question-marks"
                className="block text-sm font-medium text-neutral-700"
              >
                Marks
              </label>
              <input
                id="new-question-marks"
                type="number"
                min={1}
                max={50}
                value={newMarks}
                onChange={(e) => setNewMarks(Number(e.target.value))}
                className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 tabular-nums"
              />
            </div>
          </div>

          {newType === "MCQ" && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-neutral-700">Options</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {newOptions.map((opt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...newOptions];
                      next[idx] = e.target.value;
                      setNewOptions(next);
                    }}
                    placeholder={`Option ${getOptionLabel(idx)}`}
                    className="rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
                  />
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 rounded-md cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-crimson-700 hover:bg-crimson-800 rounded-md cursor-pointer"
            >
              Save Question
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Controls */}
      {questions.length > 0 && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-lg overflow-x-auto max-w-full">
            {["All", ...QUESTION_TYPES].map((filter) => {
              const active = typeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setTypeFilter(filter)}
                  className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? "bg-white text-crimson-700 shadow-xs font-semibold"
                      : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions..."
              aria-label="Search questions"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-neutral-300 rounded-md text-neutral-900"
            />
          </div>
        </div>
      )}

      {/* Empty State */}
      {questions.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-lg px-6 py-14 text-center space-y-4">
          <h2 className="font-display text-lg font-bold text-neutral-900">
            No questions yet
          </h2>
          <p className="text-sm text-neutral-600 max-w-md mx-auto">
            Upload textbook page photos to extract questions, add questions manually, or load a ready-made sample set to get started.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onGoToUpload}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-crimson-700 hover:bg-crimson-800 rounded-md cursor-pointer"
            >
              Upload Photos
            </button>
            <button
              type="button"
              onClick={() => onLoadSampleSet(SAMPLE_SETS[0].id)}
              className="px-4 py-2.5 text-sm font-semibold text-crimson-700 bg-crimson-50 border border-crimson-200 hover:bg-crimson-100 rounded-md cursor-pointer"
            >
              Load Sample Questions
            </button>
          </div>
        </div>
      ) : filteredQuestions.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-lg px-6 py-10 text-center space-y-2">
          <p className="text-sm font-medium text-neutral-900">
            No questions match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setTypeFilter("All");
            }}
            className="text-sm font-semibold text-crimson-700 hover:text-crimson-800 cursor-pointer"
          >
            Clear search and filter
          </button>
        </div>
      ) : (
        <ul className="space-y-3" aria-label="Extracted questions list">
          {filteredQuestions.map((q) => {
            const globalIndex = questions.findIndex((item) => item.id === q.id);
            const isEditing = editingId === q.id && draft !== null;

            return (
              <li
                key={q.id}
                className={`bg-white border rounded-lg transition-colors ${
                  q.selected
                    ? "border-crimson-300"
                    : "border-neutral-200"
                }`}
              >
                {isEditing && draft ? (
                  <div className="p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-crimson-700">
                        Editing Question {globalIndex + 1}
                      </p>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        aria-label="Cancel editing"
                        className="p-1 text-neutral-500 hover:text-neutral-900 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <textarea
                      rows={3}
                      value={draft.text}
                      onChange={(e) =>
                        setDraft({ ...draft, text: e.target.value })
                      }
                      aria-label="Edit question text"
                      className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-neutral-600">
                          Type
                        </label>
                        <select
                          value={draft.type}
                          onChange={(e) =>
                            handleDraftTypeChange(e.target.value as QuestionType)
                          }
                          className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
                        >
                          {QUESTION_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-medium text-neutral-600">
                          Section
                        </label>
                        <select
                          value={draft.section}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              section: e.target.value as PaperSection,
                            })
                          }
                          className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
                        >
                          {PAPER_SECTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-medium text-neutral-600">
                          Marks
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={50}
                          value={draft.marks}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              marks: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 tabular-nums"
                        />
                      </div>
                    </div>

                    {draft.type === "MCQ" && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-medium text-neutral-600">
                            Answer Options
                          </label>
                          {draft.options.length < 6 && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  options: [...draft.options, ""],
                                })
                              }
                              className="text-xs font-semibold text-crimson-700 hover:text-crimson-800 cursor-pointer"
                            >
                              + Add Option
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {draft.options.map((opt, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-neutral-500 w-5 shrink-0">
                                {getOptionLabel(idx)}.
                              </span>
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) => {
                                  const next = [...draft.options];
                                  next[idx] = e.target.value;
                                  setDraft({ ...draft, options: next });
                                }}
                                className="flex-1 rounded-md border border-neutral-300 px-2.5 py-1.5 text-sm text-neutral-900"
                              />
                              {draft.options.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraft({
                                      ...draft,
                                      options: draft.options.filter(
                                        (_, i) => i !== idx
                                      ),
                                    })
                                  }
                                  aria-label={`Remove option ${getOptionLabel(idx)}`}
                                  className="p-1 text-neutral-400 hover:text-crimson-700 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 rounded-md cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={saveEdit}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-crimson-700 hover:bg-crimson-800 rounded-md cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 sm:p-5 flex items-start gap-3 sm:gap-4">
                    {/* Accessible Checkbox (44px tap area) */}
                    <label className="relative flex items-start justify-center pt-0.5 shrink-0 cursor-pointer min-w-[28px] min-h-[28px]">
                      <input
                        type="checkbox"
                        checked={q.selected}
                        onChange={() => onToggleSelect(q.id)}
                        aria-label={`Select question ${globalIndex + 1}`}
                        className="w-5 h-5 accent-crimson-700 cursor-pointer rounded"
                      />
                    </label>

                    <div className="flex-1 min-w-0 space-y-2">
                      {/* Quiet unboxed metadata row */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-500 tabular-nums">
                        <span className="font-semibold text-neutral-800">
                          Q{globalIndex + 1}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{q.section}</span>
                        <span aria-hidden="true">·</span>
                        <span>{q.type}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-crimson-700">
                          {q.marks} {q.marks === 1 ? "mark" : "marks"}
                        </span>
                        <span aria-hidden="true" className="hidden sm:inline">
                          ·
                        </span>
                        <span className="hidden sm:inline truncate max-w-[220px]">
                          {q.sourceName}
                        </span>
                      </div>

                      <p
                        className={`text-sm sm:text-base leading-relaxed ${
                          q.selected ? "text-neutral-900" : "text-neutral-500"
                        }`}
                      >
                        {q.text}
                      </p>

                      {q.type === "MCQ" && q.options.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 pt-1 text-sm text-neutral-700">
                          {q.options.map((opt, idx) => (
                            <p key={idx}>
                              <span className="font-medium text-neutral-500 mr-1.5">
                                ({getOptionLabel(idx)})
                              </span>
                              {opt}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Row Actions */}
                    <div className="flex flex-col sm:flex-row items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onMoveQuestion(q.id, "up")}
                        disabled={globalIndex === 0}
                        aria-label={`Move question ${globalIndex + 1} up`}
                        className="p-2 text-neutral-400 hover:text-neutral-800 disabled:opacity-30 rounded-md hover:bg-neutral-100 cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveQuestion(q.id, "down")}
                        disabled={globalIndex === questions.length - 1}
                        aria-label={`Move question ${globalIndex + 1} down`}
                        className="p-2 text-neutral-400 hover:text-neutral-800 disabled:opacity-30 rounded-md hover:bg-neutral-100 cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(q)}
                        aria-label={`Edit question ${globalIndex + 1}`}
                        className="p-2 text-neutral-500 hover:text-crimson-700 rounded-md hover:bg-crimson-50 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteQuestion(q.id)}
                        aria-label={`Delete question ${globalIndex + 1}`}
                        className="p-2 text-neutral-400 hover:text-crimson-700 rounded-md hover:bg-crimson-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
