/**
 * Normalizes plain or Markdown descriptions (including pasted single-line headings)
 * into clean line-separated blocks without altering meaning or keywords.
 */
export function normalizeDescriptionText(raw: string): string {
    if (!raw) return '';
    let text = raw.replace(/\r\n/g, '\n').trim();
    text = text.replace(/([^\n])\s+(#{1,3}\s+)/g, '$1\n\n$2');
    return text;
}

/**
 * Extracts a clean plain-text intro summary (strips Markdown #, **, *, bullets)
 * for meta descriptions, Hero previews, and compact snippets.
 */
export function getCleanGameSummary(raw: string | undefined, maxLen = 220): string {
    if (!raw) return '';
    const lines = normalizeDescriptionText(raw)
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

    const firstNonHeading = lines.find((line) => !/^#{1,3}\s+/.test(line)) || lines[0] || '';

    const cleaned = firstNonHeading
        .replace(/^#{1,6}\s+/, '')
        .replace(/^[-*•]\s+/, '')
        .replace(/^\d+\.\s+/, '')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/__([^_]+)__/g, '$1')
        .replace(/\*([^*]+)\*/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();

    if (cleaned.length <= maxLen) return cleaned;
    const sliced = cleaned.slice(0, maxLen);
    const lastSpace = sliced.lastIndexOf(' ');
    return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

/**
 * Strips trailing "| AvatarPlay" / "| Avatar Play" site suffix for clean UI card titles.
 */
export function getCleanGameTitle(rawTitle: string | undefined): string {
    if (!rawTitle) return '';
    return rawTitle.replace(/\s*\|\s*Avatar\s*Play\s*$/i, '').trim();
}
