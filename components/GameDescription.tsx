import React from 'react';

/**
 * Normalizes plain or Markdown descriptions (including pasted single-line headings)
 * into clean line-separated blocks without altering meaning or keywords.
 */
function normalizeDescriptionText(raw: string): string {
    if (!raw) return '';
    let text = raw.replace(/\r\n/g, '\n').trim();

    // If someone pasted headings inline without newlines (e.g. "text. ## Features - A"),
    // split inline ## / ### headings onto their own paragraph cleanly.
    text = text.replace(/([^\n])\s+(#{1,3}\s+)/g, '$1\n\n$2');
    return text;
}

/**
 * Extracts a clean plain-text intro summary (strips Markdown #, **, *, bullets)
 * for meta descriptions and compact hero previews.
 */
export function getCleanGameSummary(raw: string | undefined, maxLen = 220): string {
    if (!raw) return '';
    const lines = normalizeDescriptionText(raw)
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

    // Skip top title line if it's purely a markdown heading (# ...) and another paragraph follows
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
 * Renders **bold** and *italic* inline tokens cleanly as React nodes (zero innerHTML).
 */
function renderInlineTokens(text: string): React.ReactNode[] {
    const tokens = text.split(/(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*)/g);
    return tokens.map((part, idx) => {
        if ((part.startsWith('**') && part.endsWith('**')) || (part.startsWith('__') && part.endsWith('__'))) {
            return (
                <strong key={idx} className="font-semibold text-foreground">
                    {part.slice(2, -2)}
                </strong>
            );
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
            return (
                <em key={idx} className="italic text-foreground/90">
                    {part.slice(1, -1)}
                </em>
            );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
}

interface GameDescriptionProps {
    text?: string;
    compact?: boolean;
    className?: string;
}

export default function GameDescription({
    text,
    compact = false,
    className = '',
}: GameDescriptionProps) {
    if (!text) return null;

    const lines = normalizeDescriptionText(text).split('\n');
    const blocks: React.ReactNode[] = [];

    let listItems: { ordered: boolean; content: string }[] = [];
    let paragraphLines: string[] = [];
    let keyIndex = 0;

    const flushParagraph = () => {
        if (paragraphLines.length === 0) return;
        const joined = paragraphLines.join(' ').trim();
        if (joined) {
            blocks.push(
                <p
                    key={`p-${keyIndex++}`}
                    className={`${compact ? 'text-sm' : 'text-sm sm:text-base'} text-muted-foreground leading-relaxed`}
                >
                    {renderInlineTokens(joined)}
                </p>
            );
        }
        paragraphLines = [];
    };

    const flushList = () => {
        if (listItems.length === 0) return;
        const isOrdered = listItems[0].ordered;
        const ListTag = isOrdered ? 'ol' : 'ul';
        blocks.push(
            <ListTag
                key={`list-${keyIndex++}`}
                className={
                    isOrdered
                        ? `list-decimal pl-5 space-y-1.5 ${compact ? 'text-sm' : 'text-sm sm:text-base'} text-muted-foreground`
                        : `space-y-1.5 ${compact ? 'text-sm' : 'text-sm sm:text-base'} text-muted-foreground`
                }
            >
                {listItems.map((item, idx) => (
                    <li
                        key={idx}
                        className={isOrdered ? 'pl-1 leading-relaxed' : 'flex items-start gap-2.5 leading-relaxed'}
                    >
                        {!isOrdered && (
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                        )}
                        <span>{renderInlineTokens(item.content)}</span>
                    </li>
                ))}
            </ListTag>
        );
        listItems = [];
    };

    for (const rawLine of lines) {
        const line = rawLine.trim();

        if (!line) {
            flushParagraph();
            flushList();
            continue;
        }

        const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
        if (headingMatch) {
            flushParagraph();
            flushList();
            const level = headingMatch[1].length;
            const headingText = headingMatch[2].replace(/\*\*([^*]+)\*\*/g, '$1').trim();
            blocks.push(
                <h3
                    key={`h-${keyIndex++}`}
                    className={
                        level === 1
                            ? `${compact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'} font-bold text-white pt-1`
                            : `${compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'} font-bold text-white pt-2 pb-1 border-b border-white/10`
                    }
                >
                    {headingText}
                </h3>
            );
            continue;
        }

        const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
        if (bulletMatch) {
            flushParagraph();
            if (listItems.length > 0 && listItems[0].ordered) {
                flushList();
            }
            listItems.push({ ordered: false, content: bulletMatch[1].trim() });
            continue;
        }

        const orderedMatch = line.match(/^\d+\.\s+(.+)$/);
        if (orderedMatch) {
            flushParagraph();
            if (listItems.length > 0 && !listItems[0].ordered) {
                flushList();
            }
            listItems.push({ ordered: true, content: orderedMatch[1].trim() });
            continue;
        }

        // Also promote standalone plain-text section headings (e.g. "How to Play ...:" or "Game Features")
        const isPlainHeading =
            line.length <= 75 &&
            !/[.!?](?:\s|$)/.test(line) &&
            !line.includes(':') &&
            /^(?:Game Features|Key Features|How to Play|Features|Controls)\b/i.test(line) ||
            (line.length <= 75 && !/[.!?](?:\s|$)/.test(line) && line.endsWith(':') && !line.slice(0, -1).includes(':'));

        if (isPlainHeading && paragraphLines.length === 0) {
            flushList();
            blocks.push(
                <h3
                    key={`h-${keyIndex++}`}
                    className={`${compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'} font-bold text-white pt-2 pb-1 border-b border-white/10`}
                >
                    {line.replace(/:$/, '')}
                </h3>
            );
            continue;
        }

        flushList();
        paragraphLines.push(line);
    }

    flushParagraph();
    flushList();

    return <div className={`space-y-3 ${className}`}>{blocks}</div>;
}
