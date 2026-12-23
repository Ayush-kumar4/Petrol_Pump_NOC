/** The file types that can be sold: extension, type sent to the browser, short label, and how a real file starts. */
const PDF = "%PDF-", ZIP = "PK\u0003\u0004", OLD_OFFICE = "\u00d0\u00cf\u0011\u00e0";
const types: Record<string, { mime: string; label: string; starts?: string }> = {
  pdf: { mime: "application/pdf", label: "PDF", starts: PDF },
  xlsx: { mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", label: "Excel", starts: ZIP },
  xls: { mime: "application/vnd.ms-excel", label: "Excel", starts: OLD_OFFICE },
  csv: { mime: "text/csv", label: "CSV" },
  docx: { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", label: "Word", starts: ZIP },
  doc: { mime: "application/msword", label: "Word", starts: OLD_OFFICE },
  pptx: { mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation", label: "PowerPoint", starts: ZIP },
  ppt: { mime: "application/vnd.ms-powerpoint", label: "PowerPoint", starts: OLD_OFFICE },
  txt: { mime: "text/plain", label: "Text" },
  jpg: { mime: "image/jpeg", label: "Image", starts: "\u00ff\u00d8\u00ff" },
  jpeg: { mime: "image/jpeg", label: "Image", starts: "\u00ff\u00d8\u00ff" },
  png: { mime: "image/png", label: "Image", starts: "\u0089PNG" },
  zip: { mime: "application/zip", label: "ZIP", starts: ZIP },
};
const typeOf = (name: string) => {
  const extension = name.split(".").pop()!.toLowerCase();
  return Object.hasOwn(types, extension) ? types[extension] : undefined;
};

export const MB = 1024 * 1024;
/** Mail services accept about 25 MB per message, and attachments grow by a third on the way. */
export const EMAIL_LIMIT = 18 * MB;
export const MAX_FILES = 20;
export const ACCEPT = Object.keys(types).map((x) => `.${x}`).join(",");

/** The type to store, or a message saying why the file cannot be used. */
export function checkFile(name: string, start: string): { mime: string } | { error: string } {
  const type = typeOf(name);
  if (!type) return { error: `${name} cannot be used. Choose PDF, Excel, CSV, Word, PowerPoint, text, JPG, PNG or ZIP files.` };
  if (type.starts && !start.startsWith(type.starts)) return { error: `${name} does not look like a real ${type.label} file.` };
  return { mime: type.mime };
}
/** Each kind once, in order: ["PDF", "Excel"]. */
export const kinds = (names: string[]) => [...new Set(names.map((n) => typeOf(n)?.label ?? "File"))];
export const fileSize = (bytes: number) => (bytes < MB ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / MB).toFixed(1)} MB`);
