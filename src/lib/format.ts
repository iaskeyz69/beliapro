import { resolve, sep } from 'node:path';
import { statSync } from 'node:fs';

/** Turn a small slice of markdown into safe HTML for headings and paragraphs. */
export function inlineHtml(text: string | null | undefined): string {
  if (!text) return '';
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white">$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label: string, href: string) => {
      const safe = href.trim();
      if (!/^(https?:\/\/|mailto:|\/|#)/.test(safe)) return label;
      return `<a href="${safe}">${label}</a>`;
    });
}

export function imageSrc(src: string | null | undefined): string {
  if (!src) return '';
  return encodeURI(src);
}

type ImageChoice =
  | { discriminant: 'url'; value: string | null }
  | { discriminant: 'upload'; value: string | null }
  | null
  | undefined;

export function resolveImage(image: ImageChoice, fallback = ''): string {
  if (!image) return imageSrc(fallback);
  return imageSrc(image.value) || imageSrc(fallback);
}

export function lines(text: string | null | undefined): string[] {
  if (!text) return [];
  return text.split('\n');
}

const FILE_KINDS: Record<string, { kind: string; icon: string }> = {
  pdf: { kind: 'PDF', icon: 'picture_as_pdf' },
  doc: { kind: 'Word', icon: 'description' },
  docx: { kind: 'Word', icon: 'description' },
  xls: { kind: 'Excel', icon: 'table' },
  xlsx: { kind: 'Excel', icon: 'table' },
  ppt: { kind: 'PowerPoint', icon: 'slideshow' },
  pptx: { kind: 'PowerPoint', icon: 'slideshow' },
  zip: { kind: 'ZIP', icon: 'folder_zip' },
  png: { kind: 'Image', icon: 'image' },
  jpg: { kind: 'Image', icon: 'image' },
  jpeg: { kind: 'Image', icon: 'image' },
  gif: { kind: 'Image', icon: 'image' },
  webp: { kind: 'Image', icon: 'image' },
  svg: { kind: 'Image', icon: 'image' },
};

export type PublicFile = {
  href: string;
  label: string;
  extension: string;
  kind: string;
  icon: string;
  sizeLabel: string | null;
  downloadName: string;
};

export function describePublicFile(
  publicPath: string | null | undefined,
  label: string,
): PublicFile | null {
  if (!publicPath || !publicPath.startsWith('/')) return null;
  const pathOnly = decodeURI(publicPath.split('?')[0].split('#')[0]);
  if (pathOnly.includes('..') || pathOnly.includes('\\')) return null;

  const root = resolve(process.cwd(), 'public');
  const abs = resolve(root, pathOnly.replace(/^\/+/, ''));
  if (abs !== root && !abs.startsWith(root + sep)) return null;

  const extension = (pathOnly.split('.').pop() || '').toLowerCase();
  const meta = FILE_KINDS[extension] ?? {
    kind: extension ? extension.toUpperCase() : 'File',
    icon: 'attach_file',
  };
  const safeLabel = label.trim() || 'Download';
  const downloadName = `${safeLabel.replace(/[^\w.-]+/g, '-')}${extension ? `.${extension}` : ''}`;

  let sizeLabel: string | null = null;
  try {
    sizeLabel = formatBytes(statSync(abs).size);
  } catch {
    sizeLabel = null;
  }

  return {
    href: encodeURI(pathOnly),
    label: safeLabel,
    extension,
    kind: meta.kind,
    icon: meta.icon,
    sizeLabel,
    downloadName,
  };
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
