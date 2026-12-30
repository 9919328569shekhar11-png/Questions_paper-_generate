import { jsPDF } from "jspdf";
import {
  PaperSettings,
  Question,
  SECTION_TITLES,
  buildOrderedSections,
  getOptionLabel,
} from "../types";

function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return "";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function buildSafeFilename(settings: PaperSettings): string {
  const parts = [settings.className, settings.subject, settings.examName]
    .map((part) =>
      part
        .trim()
        .replace(/[^a-zA-Z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    )
    .filter(Boolean);
  return `${parts.length ? parts.join("_") : "Question-Paper"}.pdf`;
}

export function downloadQuestionPaperPdf(
  settings: PaperSettings,
  questions: Question[]
): boolean {
  const selectedQuestions = questions.filter((q) => q.selected);
  if (selectedQuestions.length === 0) {
    return false;
  }

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 18;
  const isRed = settings.accentStyle === "red";
  const accentRGB: [number, number, number] = isRed ? [185, 28, 28] : [24, 24, 27];
  const inkRGB: [number, number, number] = [17, 24, 39];
  const mutedRGB: [number, number, number] = [75, 85, 99];
  const ruleRGB: [number, number, number] = [209, 213, 219];

  let y = 16;

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      doc.addPage();
      y = 18;
    }
  };

  // Top accent bar
  doc.setFillColor(...accentRGB);
  doc.rect(marginX, y - 4, contentWidth, isRed ? 1.8 : 1.0, "F");
  y += 5;

  // School Name
  doc.setFont("times", "bold");
  doc.setFontSize(17);
  doc.setTextColor(...accentRGB);
  const schoolLines = doc.splitTextToSize(
    (settings.schoolName.trim() || "School Name").toUpperCase(),
    contentWidth
  );
  doc.text(schoolLines, pageWidth / 2, y, { align: "center" });
  y += schoolLines.length * 6.5;

  // Exam Name
  doc.setFont("times", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...inkRGB);
  doc.text(settings.examName.trim() || "Examination Paper", pageWidth / 2, y, {
    align: "center",
  });
  y += 6;

  // Metadata strip
  const displayDate = formatDisplayDate(settings.date);
  doc.setDrawColor(...ruleRGB);
  doc.setLineWidth(0.35);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 5;

  doc.setFont("times", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...inkRGB);
  const leftMetaLine1 = `Class: ${settings.className.trim() || "—"}`;
  const rightMetaLine1 = `Total Marks: ${settings.totalMarks.trim() || "—"}`;
  doc.text(leftMetaLine1, marginX, y);
  doc.text(rightMetaLine1, pageWidth - marginX, y, { align: "right" });
  y += 5.5;

  const leftMetaLine2 = `Subject: ${settings.subject.trim() || "—"}`;
  const rightMetaLine2 = `Time: ${settings.examDuration.trim() || "—"}`;
  doc.text(leftMetaLine2, marginX, y);
  doc.text(rightMetaLine2, pageWidth - marginX, y, { align: "right" });
  y += 5.5;

  if (displayDate) {
    doc.setFont("times", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...mutedRGB);
    doc.text(`Date: ${displayDate}`, marginX, y);
    y += 5;
  }

  // Optional student line
  if (settings.showStudentLine) {
    y += 1.5;
    doc.setFont("times", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...mutedRGB);
    doc.text("Student Name: ___________________________", marginX, y);
    doc.text("Roll No.: ____________", pageWidth - marginX, y, { align: "right" });
    y += 5.5;
  }

  doc.setDrawColor(...accentRGB);
  doc.setLineWidth(0.6);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 6;

  // General Instructions
  if (settings.instructions.trim()) {
    doc.setFont("times", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(...inkRGB);
    doc.text("General Instructions:", marginX, y);
    y += 4.5;

    doc.setFont("times", "italic");
    doc.setFontSize(9.5);
    doc.setTextColor(...mutedRGB);
    const instLines = doc.splitTextToSize(settings.instructions.trim(), contentWidth);
    doc.text(instLines, marginX, y);
    y += instLines.length * 4.4 + 3;

    doc.setDrawColor(...ruleRGB);
    doc.setLineWidth(0.25);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 7;
  } else {
    y += 2;
  }

  const groups = buildOrderedSections(questions, settings.groupBySection);
  let questionNumber = 1;

  for (const group of groups) {
    if (group.section) {
      const sectionMarks = group.items.reduce((sum, q) => sum + q.marks, 0);
      ensureSpace(16);
      doc.setFont("times", "bold");
      doc.setFontSize(11.5);
      doc.setTextColor(...accentRGB);
      doc.text(
        `${group.section}: ${SECTION_TITLES[group.section]}`,
        marginX,
        y
      );
      if (settings.showMarksPerQuestion) {
        doc.setFontSize(10);
        doc.setTextColor(...mutedRGB);
        doc.text(
          `(${sectionMarks} ${sectionMarks === 1 ? "Mark" : "Marks"})`,
          pageWidth - marginX,
          y,
          { align: "right" }
        );
      }
      y += 2;
      doc.setDrawColor(...ruleRGB);
      doc.setLineWidth(0.25);
      doc.line(marginX, y, pageWidth - marginX, y);
      y += 6;
    }

    for (const q of group.items) {
      const marksReserve = settings.showMarksPerQuestion ? 16 : 0;
      const numberPrefix = `${questionNumber}.`;
      const textStartX = marginX + 8;
      const textWidth = contentWidth - 8 - marksReserve;

      doc.setFont("times", "normal");
      doc.setFontSize(10.8);
      const qLines = doc.splitTextToSize(q.text.trim(), textWidth);
      const optionsNeeded =
        q.type === "MCQ" && q.options.length > 0
          ? Math.ceil(q.options.length / 2) * 5.8 + 2
          : q.type === "True / False"
          ? 6
          : 0;
      const totalBlockHeight = Math.max(qLines.length * 5.2, 5.2) + optionsNeeded + 4.5;

      ensureSpace(totalBlockHeight);

      doc.setFont("times", "bold");
      doc.setTextColor(...inkRGB);
      doc.text(numberPrefix, marginX, y);

      doc.setFont("times", "normal");
      doc.setTextColor(...inkRGB);
      doc.text(qLines, textStartX, y);

      if (settings.showMarksPerQuestion) {
        doc.setFont("times", "bold");
        doc.setFontSize(9.8);
        doc.setTextColor(...mutedRGB);
        doc.text(`[${q.marks}]`, pageWidth - marginX, y, { align: "right" });
      }

      y += qLines.length * 5.2;

      if (q.type === "MCQ" && q.options.length > 0) {
        y += 1.5;
        doc.setFont("times", "normal");
        doc.setFontSize(10.2);
        doc.setTextColor(...inkRGB);
        const colWidth = (textWidth - 4) / 2;

        for (let i = 0; i < q.options.length; i += 2) {
          const leftOpt = `(${getOptionLabel(i)}) ${q.options[i]}`;
          const rightOpt =
            i + 1 < q.options.length
              ? `(${getOptionLabel(i + 1)}) ${q.options[i + 1]}`
              : "";
          const leftLines = doc.splitTextToSize(leftOpt, colWidth);
          const rightLines = rightOpt
            ? doc.splitTextToSize(rightOpt, colWidth)
            : [];
          const rowHeight = Math.max(leftLines.length, rightLines.length) * 4.7;
          ensureSpace(rowHeight + 2);
          doc.text(leftLines, textStartX + 1, y);
          if (rightLines.length > 0) {
            doc.text(rightLines, textStartX + colWidth + 5, y);
          }
          y += rowHeight + 1.2;
        }
      } else if (q.type === "True / False") {
        y += 1;
        doc.setFont("times", "italic");
        doc.setFontSize(9.8);
        doc.setTextColor(...mutedRGB);
        doc.text("(True / False)", textStartX + 1, y);
        y += 4.5;
      }

      y += 4.2;
      questionNumber += 1;
    }

    y += 2;
  }

  // Footer end marker + page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...ruleRGB);
    doc.setLineWidth(0.2);
    doc.line(marginX, pageHeight - 12, pageWidth - marginX, pageHeight - 12);

    doc.setFont("times", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...mutedRGB);
    doc.text(
      `${settings.subject.trim() || "Question Paper"} — ${settings.examName.trim() || "Exam"}`,
      marginX,
      pageHeight - 8
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - marginX, pageHeight - 8, {
      align: "right",
    });
  }

  doc.save(buildSafeFilename(settings));
  return true;
}
