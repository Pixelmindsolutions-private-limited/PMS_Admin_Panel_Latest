
import React, { useEffect, useState } from "react";
import {
  FaUsers,
  FaFileAlt,
  FaFilePdf,
  FaFileWord,
  FaFileExcel,
  FaFilePowerpoint,
  FaFileArchive,
  FaTimes,
  FaDownload,
  FaExternalLinkAlt,
} from "react-icons/fa";
import { formatSize } from "./ChatApi";

export const EMOJIS = [
  "😀", "😂", "😍", "👍", "🙏", "🔥",
  "🎉", "✅", "💡", "👏", "😅", "❤️",
];

// Kept for compatibility with existing imports.
// Replace legacy GROUP_STYLES selectors in consuming components
// with Tailwind classes rather than injecting this as a <style> tag.
export const GROUP_STYLES = "";

const AVATAR_SIZES = {
  24: "size-6 min-w-6 text-[10px]",
  28: "size-7 min-w-7 text-xs",
  32: "size-8 min-w-8 text-sm",
  36: "size-9 min-w-9 text-sm",
  40: "size-10 min-w-10 text-base",
  44: "size-11 min-w-11 text-lg",
  48: "size-12 min-w-12 text-xl",
  56: "size-14 min-w-14 text-2xl",
  64: "size-16 min-w-16 text-2xl",
};

export const Avatar = ({
  name = "",
  size = 40,
  group = false,
  className = "",
}) => {
  const sizeClass = AVATAR_SIZES[size] || AVATAR_SIZES[40];

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center
        rounded-xl border-2 border-teal-50 bg-gradient-to-br
        ${group
          ? "from-teal-800 to-teal-600 shadow-sm shadow-teal-500/20"
          : "from-teal-400 to-teal-600"}
        ${className}`}
    >
      {group ? (
        <FaUsers className="text-white" />
      ) : (
        <span className="font-bold text-white">
          {name?.charAt(0)?.toUpperCase() || "?"}
        </span>
      )}
    </div>
  );
};

const extensionOf = (name = "") =>
  String(name).split(/[?#]/)[0].split(".").pop().toLowerCase();

const getType = (file) => {
  const kind = String(file.kind || "").toLowerCase();
  const mime = String(file.mimeType || file.type || "").toLowerCase();
  const ext = extensionOf(file.fileName || file.url || "");

  if (
    kind === "image" ||
    mime.startsWith("image/") ||
    ["jpg", "jpeg", "jpe", "png", "gif", "webp", "bmp", "svg", "avif", "jfif", "heic", "heif", "tif", "tiff", "ico"].includes(ext)
  ) return "image";

  if (
    kind === "video" ||
    mime.startsWith("video/") ||
    ["mp4", "webm", "mov", "m4v", "ogv", "avi", "mkv", "3gp"].includes(ext)
  ) return "video";

  if (
    kind === "audio" ||
    mime.startsWith("audio/") ||
    ["mp3", "wav", "ogg", "m4a", "aac", "flac", "wma", "opus", "mid", "midi"].includes(ext)
  ) return "audio";

  if (kind === "pdf" || mime === "application/pdf" || ext === "pdf")
    return "pdf";

  if ([
    "txt", "md", "markdown", "json", "csv", "xml", "log", "yaml", "yml",
    "toml", "ini", "conf", "env", "html", "htm", "css", "scss", "sass",
    "less", "js", "jsx", "mjs", "cjs", "ts", "tsx", "py", "java", "c",
    "h", "cpp", "hpp", "cs", "go", "rs", "php", "rb", "sh", "sql",
  ].includes(ext))
    return "text";

  if (["doc", "docx", "rtf", "odt", "pages"].includes(ext)) return "word";
  if (["xls", "xlsx", "xlsm", "xlsb", "ods", "numbers"].includes(ext)) return "excel";
  if (["ppt", "pptx", "pptm", "odp", "key"].includes(ext)) return "powerpoint";
  if (["zip", "rar", "7z", "tar", "gz", "bz2", "xz", "tgz", "tbz", "tbz2", "zst"].includes(ext)) return "archive";

  return "file";
};

const ICONS = {
  pdf: FaFilePdf,
  word: FaFileWord,
  excel: FaFileExcel,
  powerpoint: FaFilePowerpoint,
  archive: FaFileArchive,
  file: FaFileAlt,
  text: FaFileAlt,
};

const FILE_COLORS = {
  pdf: "bg-red-50 text-red-600",
  word: "bg-blue-50 text-blue-600",
  excel: "bg-emerald-50 text-emerald-600",
  powerpoint: "bg-orange-50 text-orange-600",
  archive: "bg-amber-50 text-amber-600",
  text: "bg-slate-100 text-slate-600",
  file: "bg-teal-50 text-teal-700",
};

const canPreview = (type) =>
  ["image", "video", "audio", "text"].includes(type);

const FilePreview = ({ file, onClose }) => {
  const type = getType(file);
  const name = file.fileName || "Attachment";
  const url = file.url;
  const Icon = ICONS[type] || FaFileAlt;

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center
        bg-slate-950/75 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Preview ${name}`}
        className="flex h-[min(90dvh,850px)] w-full max-w-5xl flex-col
          overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div
          className="flex shrink-0 items-center justify-between gap-3
            bg-gradient-to-r from-teal-950 via-teal-900 to-teal-800
            px-4 py-3 text-white sm:px-5"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold sm:text-base">
              {name}
            </p>
            <p className="mt-0.5 text-xs text-teal-200">
              {type.toUpperCase()}
              {file.size != null ? ` · ${formatSize(file.size)}` : ""}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              title="Open in new tab"
              aria-label="Open in new tab"
              className="rounded-lg p-2 text-white hover:bg-white/15"
            >
              <FaExternalLinkAlt />
            </a>

            <a
              href={url}
              download={name}
              title="Download file"
              aria-label="Download file"
              className="rounded-lg p-2 text-white hover:bg-white/15"
            >
              <FaDownload />
            </a>

            <button
              type="button"
              onClick={onClose}
              title="Close"
              aria-label="Close preview"
              className="rounded-lg p-2 text-white hover:bg-red-500/70"
            >
              <FaTimes />
            </button>
          </div>
        </div>

        <div
          className="flex min-h-0 flex-1 items-center justify-center
            overflow-auto bg-slate-50 p-3 sm:p-5"
        >
          {type === "image" && (
            <img
              src={url}
              alt={name}
              className="max-h-full max-w-full rounded-lg object-contain"
            />
          )}

          {type === "video" && (
            <video
              src={url}
              controls
              autoPlay
              playsInline
              className="max-h-full max-w-full rounded-lg bg-black"
            />
          )}

          {type === "audio" && (
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-sm">
              <p className="mb-5 break-all text-center font-semibold text-teal-900">
                {name}
              </p>
              <audio src={url} controls className="w-full" />
            </div>
          )}

          {type === "pdf" && (
            <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-7 text-center shadow-sm">
              <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <FaFilePdf className="text-3xl" />
              </div>
              <h3 className="break-all font-semibold text-slate-900">{name}</h3>
              <p className="mt-2 text-sm text-slate-500">
                Open this PDF in your browser&apos;s native viewer.
              </p>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex rounded-lg bg-teal-800 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-900"
              >
                Open PDF in browser
              </a>
            </div>
          )}

          {type === "text" && (
            <iframe
              src={url}
              title={name}
              className="h-full w-full rounded-lg border border-slate-200 bg-white"
            />
          )}

          {!canPreview(type) && (
            <div className="w-full max-w-md rounded-2xl border border-teal-100 bg-white p-7 text-center shadow-sm">
              <div
                className={`mx-auto mb-5 flex size-20 items-center justify-center
                  rounded-2xl ${FILE_COLORS[type] || FILE_COLORS.file}`}
              >
                <Icon className="text-4xl" />
              </div>

              <h3 className="break-all text-base font-semibold text-slate-900">
                {name}
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                This file cannot be previewed directly in the browser.
                You can open it using a compatible application or download it.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-teal-700 px-4 py-2
                    text-sm font-semibold text-teal-800 hover:bg-teal-50"
                >
                  Open File
                </a>
                <a
                  href={url}
                  download={name}
                  className="rounded-lg bg-teal-800 px-4 py-2
                    text-sm font-semibold text-white hover:bg-teal-900"
                >
                  Download
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const Attachments = ({ items = [] }) => {
  const [selectedFile, setSelectedFile] = useState(null);

  if (!items.length) return null;

  return (
    <>
      <div className="mt-1 flex flex-wrap gap-2">
        {items.map((file, index) => {
          const type = getType(file);
          const Icon = ICONS[type] || FaFileAlt;

          if (!file.url) {
            return (
              <div
                key={index}
                className="rounded-lg border border-slate-200 bg-slate-50
                  px-3 py-2 text-xs text-slate-400"
              >
                {file.fileName || "Unavailable attachment"}
              </div>
            );
          }

          // Preserve the previous image thumbnail design.
          if (type === "image") {
            return (
              <button
                key={index}
                type="button"
                onClick={() => setSelectedFile(file)}
                className="overflow-hidden rounded-lg border border-gray-200
                  bg-white transition hover:border-teal-400 hover:shadow-md"
                title={`Preview ${file.fileName || "image"}`}
              >
                <img
                  src={file.url}
                  alt={file.fileName || "image"}
                  className="max-h-48 max-w-[260px] object-cover"
                />
              </button>
            );
          }

          // Preserve the previous inline video player design.
          if (type === "video") {
            return (
              <div key={index} className="flex flex-col gap-1">
                <video
                  src={file.url}
                  controls
                  className="max-h-56 max-w-[300px] rounded-lg border border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => setSelectedFile(file)}
                  className="self-start text-xs font-medium text-teal-700
                    hover:text-teal-900 hover:underline"
                >
                  Expand preview
                </button>
              </div>
            );
          }

          // Preserve the previous inline audio player design.
          if (type === "audio") {
            return (
              <div key={index} className="flex max-w-[260px] flex-col gap-1">
                <audio src={file.url} controls className="w-full" />
                <button
                  type="button"
                  onClick={() => setSelectedFile(file)}
                  className="self-start text-xs font-medium text-teal-700
                    hover:text-teal-900 hover:underline"
                >
                  Open audio
                </button>
              </div>
            );
          }

          // Preserve the previous compact file card design.
          return (
            <button
              key={index}
              type="button"
              onClick={() => setSelectedFile(file)}
              className="flex max-w-[280px] items-center gap-2.5
                rounded-lg border border-gray-200 bg-gray-50 px-3 py-2
                text-left transition-colors hover:border-teal-200 hover:bg-teal-50"
            >
              <Icon
                className={`shrink-0 text-base ${
                  type === "pdf" ? "text-red-600" :
                  type === "word" ? "text-blue-600" :
                  type === "excel" ? "text-emerald-600" :
                  type === "powerpoint" ? "text-orange-600" :
                  "text-teal-600"
                }`}
              />
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold text-gray-700">
                  {file.fileName || "File"}
                </span>
                <span className="block text-[10px] text-gray-400">
                  {file.size != null ? formatSize(file.size) : "Open attachment"}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {selectedFile && (
        <FilePreview
          file={selectedFile}
          onClose={() => setSelectedFile(null)}
        />
      )}
    </>
  );
};
