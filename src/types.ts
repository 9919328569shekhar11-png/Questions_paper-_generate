export type AppTab = "home" | "upload" | "questions" | "paper";

export type QuestionType =
  | "MCQ"
  | "Short Answer"
  | "Long Answer"
  | "Fill in the Blank"
  | "True / False";

export type PaperSection = "Section A" | "Section B" | "Section C";

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  options: string[];
  marks: number;
  section: PaperSection;
  sourceName: string;
  selected: boolean;
}

export interface UploadedPhoto {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  previewUrl: string;
  base64Data: string;
  uploadedAt: string;
  extractedCount?: number;
}

export interface PaperSettings {
  schoolName: string;
  className: string;
  subject: string;
  examName: string;
  totalMarks: string;
  examDuration: string;
  date: string;
  instructions: string;
  groupBySection: boolean;
  showMarksPerQuestion: boolean;
  showStudentLine: boolean;
  accentStyle: "red" | "monochrome";
}

export const QUESTION_TYPES: QuestionType[] = [
  "MCQ",
  "Short Answer",
  "Long Answer",
  "Fill in the Blank",
  "True / False",
];

export const PAPER_SECTIONS: PaperSection[] = [
  "Section A",
  "Section B",
  "Section C",
];

export const SECTION_TITLES: Record<PaperSection, string> = {
  "Section A": "Objective Type Questions",
  "Section B": "Short Answer Questions",
  "Section C": "Long Answer Questions",
};

export function createId(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getOptionLabel(index: number): string {
  return String.fromCharCode(65 + index);
}

export function buildOrderedSections(
  questions: Question[],
  groupBySection: boolean
): Array<{ section: PaperSection | null; items: Question[] }> {
  const selected = questions.filter((q) => q.selected);
  if (!groupBySection) {
    return [{ section: null, items: selected }];
  }
  return PAPER_SECTIONS.map((section) => ({
    section,
    items: selected.filter((q) => q.section === section),
  })).filter((group) => group.items.length > 0);
}
