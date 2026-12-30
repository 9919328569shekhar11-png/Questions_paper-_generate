import React, { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileImage,
  Loader2,
  Trash2,
  Upload,
  X,
  ZoomIn,
} from "lucide-react";
import {
  PaperSection,
  Question,
  QuestionType,
  UploadedPhoto,
  createId,
  formatFileSize,
} from "../types";
import { SAMPLE_SETS } from "../data/sampleQuestions";

interface UploadPhotosViewProps {
  photos: UploadedPhoto[];
  onAddPhotos: (newPhotos: UploadedPhoto[]) => void;
  onRemovePhoto: (id: string) => void;
  onClearPhotos: () => void;
  onExtractedQuestions: (questions: Question[], photoIds: string[]) => void;
  onLoadSampleSet: (setId: string) => void;
  onGoToQuestions: () => void;
}

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

function readFileAsBase64(file: File): Promise<{ previewUrl: string; base64Data: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const commaIndex = result.indexOf(",");
      const base64Data = commaIndex >= 0 ? result.slice(commaIndex + 1) : result;
      resolve({ previewUrl: result, base64Data });
    };
    reader.onerror = () => reject(new Error(`Could not read "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

export function UploadPhotosView({
  photos,
  onAddPhotos,
  onRemovePhoto,
  onClearPhotos,
  onExtractedQuestions,
  onLoadSampleSet,
  onGoToQuestions,
}: UploadPhotosViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [zoomPhoto, setZoomPhoto] = useState<UploadedPhoto | null>(null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    const added: UploadedPhoto[] = [];
    const skipped: string[] = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      if (!ACCEPTED_TYPES.includes(file.type.toLowerCase())) {
        skipped.push(file.name);
        continue;
      }
      if (file.size > 7 * 1024 * 1024) {
        skipped.push(`${file.name} (over 7 MB)`);
        continue;
      }
      try {
        const { previewUrl, base64Data } = await readFileAsBase64(file);
        added.push({
          id: createId("photo"),
          name: file.name,
          mimeType: file.type || "image/jpeg",
          size: file.size,
          previewUrl,
          base64Data,
          uploadedAt: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        });
      } catch {
        skipped.push(file.name);
      }
    }

    if (added.length > 0) {
      onAddPhotos(added);
    }

    if (skipped.length > 0) {
      setErrorMessage(
        `Some files could not be added (only JPG, PNG, or WebP up to 7 MB are supported): ${skipped.join(", ")}`
      );
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    void handleFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleFiles(e.dataTransfer.files);
  };

  const handleExtract = async () => {
    if (photos.length === 0) return;
    setIsExtracting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await fetch("/api/extract-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: photos.map((p) => ({
            name: p.name,
            mimeType: p.mimeType,
            data: p.base64Data,
          })),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        questions?: Array<{
          text: string;
          type: QuestionType;
          options: string[];
          marks: number;
          section: PaperSection;
          sourceName: string;
        }>;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          payload.error || "Could not read questions from the uploaded photos."
        );
      }

      const rawList = Array.isArray(payload.questions) ? payload.questions : [];
      if (rawList.length === 0) {
        setErrorMessage(
          "No readable questions were found in these photos. Try sharper, well-lit textbook pages or load a sample question set."
        );
        return;
      }

      const formatted: Question[] = rawList.map((item) => ({
        id: createId("q"),
        text: item.text,
        type: item.type,
        options: item.options || [],
        marks: item.marks || 1,
        section: item.section || "Section A",
        sourceName: item.sourceName || "Uploaded photo",
        selected: true,
      }));

      onExtractedQuestions(
        formatted,
        photos.map((p) => p.id)
      );
      setSuccessMessage(
        `Extracted ${formatted.length} ${formatted.length === 1 ? "question" : "questions"} from ${photos.length} ${photos.length === 1 ? "photo" : "photos"}.`
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while extracting questions.";
      setErrorMessage(message);
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-200 pb-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
            Upload Questions Photos
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 max-w-2xl">
            Take or upload clear photos of textbook pages, worksheets, or handwritten notes.
            You can upload multiple pages at once and extract questions into your list.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleInputChange}
            className="sr-only"
            aria-label="Upload textbook question photos"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-crimson-700 hover:bg-crimson-800 rounded-md whitespace-nowrap cursor-pointer transition-colors"
          >
            <Upload className="w-4 h-4" />
            Choose Photos
          </button>
        </div>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`border-2 border-dashed rounded-lg px-6 py-10 text-center cursor-pointer transition-colors ${
          isDragging
            ? "border-crimson-700 bg-crimson-50"
            : "border-neutral-300 bg-white hover:border-crimson-400 hover:bg-neutral-50"
        }`}
      >
        <div className="mx-auto w-12 h-12 rounded-md bg-crimson-50 text-crimson-700 flex items-center justify-center mb-4">
          <FileImage className="w-6 h-6" />
        </div>
        <p className="text-base font-semibold text-neutral-900">
          Click to select textbook photos, or drag and drop them here
        </p>
        <p className="mt-1.5 text-xs sm:text-sm text-neutral-500">
          Supports JPG, PNG, and WebP · Up to 7 MB per photo · Multiple pages allowed
        </p>
      </div>

      {/* Feedback messages */}
      {errorMessage && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-crimson-200 bg-crimson-50 text-crimson-900"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-crimson-700 shrink-0 mt-0.5" />
            <p className="text-sm">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => onLoadSampleSet(SAMPLE_SETS[0].id)}
            className="px-3.5 py-2 text-xs font-semibold text-crimson-800 bg-white border border-crimson-300 hover:bg-crimson-50 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            Use Sample Questions
          </button>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-900"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <p className="text-sm font-medium">{successMessage}</p>
          </div>
          <button
            type="button"
            onClick={onGoToQuestions}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-crimson-700 hover:bg-crimson-800 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            Review Extracted Questions
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Uploaded Photos Grid */}
      {photos.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-baseline gap-3">
              <h2 className="font-display text-lg font-bold text-neutral-900">
                Uploaded Pages
              </h2>
              <span className="text-sm text-neutral-500 tabular-nums">
                {photos.length} {photos.length === 1 ? "photo" : "photos"} ready
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onClearPhotos}
                disabled={isExtracting}
                className="px-3 py-2 text-sm font-medium text-neutral-600 hover:text-crimson-700 cursor-pointer disabled:opacity-50"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={handleExtract}
                disabled={isExtracting}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-crimson-700 hover:bg-crimson-800 disabled:bg-crimson-400 rounded-md whitespace-nowrap cursor-pointer transition-colors"
              >
                {isExtracting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Reading Photos...
                  </>
                ) : (
                  <>
                    Extract Questions
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className="bg-white border border-neutral-200 rounded-lg overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-neutral-100 border-b border-neutral-200 overflow-hidden group">
                  <img
                    src={photo.previewUrl}
                    alt={`Textbook page ${index + 1}: ${photo.name}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setZoomPhoto(photo)}
                    aria-label={`Zoom preview of ${photo.name}`}
                    className="absolute bottom-2.5 right-2.5 p-2 rounded-md bg-neutral-900/75 text-white hover:bg-neutral-900 cursor-pointer transition-colors"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-neutral-900 truncate">
                      {photo.name}
                    </p>
                    <p className="text-xs text-neutral-500 mt-0.5 tabular-nums">
                      Page {index + 1} · {formatFileSize(photo.size)}
                      {typeof photo.extractedCount === "number"
                        ? ` · Extracted`
                        : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemovePhoto(photo.id)}
                    aria-label={`Remove ${photo.name}`}
                    className="p-2 text-neutral-400 hover:text-crimson-700 rounded-md hover:bg-crimson-50 shrink-0 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sample Questions Option */}
      <section className="pt-6 border-t border-neutral-200 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-neutral-900">
            Do not have photos handy?
          </h2>
          <p className="text-sm text-neutral-600">
            Load a ready-made textbook sample set to try selecting, editing, and downloading a PDF question paper right away.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_SETS.map((set) => (
            <div
              key={set.id}
              className="bg-white border border-neutral-200 rounded-lg p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <p className="text-xs text-neutral-500 tabular-nums">
                  {set.className} · {set.totalMarks} marks · {set.examDuration}
                </p>
                <h3 className="font-display text-base font-bold text-neutral-900">
                  {set.subject} Sample Set
                </h3>
                <p className="text-sm text-neutral-600">{set.description}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onLoadSampleSet(set.id);
                  setSuccessMessage(`Loaded ${set.label} sample questions.`);
                  setErrorMessage(null);
                }}
                className="self-start px-3.5 py-2 text-sm font-semibold text-crimson-700 border border-crimson-200 bg-crimson-50 hover:bg-crimson-100 rounded-md cursor-pointer transition-colors"
              >
                Load Sample
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Lightbox Modal for full-size photo inspection */}
      {zoomPhoto && (
        <div
          className="fixed inset-0 z-50 bg-neutral-950/75 flex items-center justify-center p-4"
          onClick={() => setZoomPhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Preview of ${zoomPhoto.name}`}
        >
          <div
            className="relative max-w-4xl w-full max-h-[90vh] bg-white rounded-lg overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200">
              <p className="text-sm font-semibold text-neutral-900 truncate pr-4">
                {zoomPhoto.name}
              </p>
              <button
                type="button"
                onClick={() => setZoomPhoto(null)}
                aria-label="Close preview"
                className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-auto p-4 bg-neutral-100 flex items-center justify-center">
              <img
                src={zoomPhoto.previewUrl}
                alt={zoomPhoto.name}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
