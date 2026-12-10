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
