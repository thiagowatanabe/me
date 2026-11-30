// src/components/MarkdownRenderer.tsx
import type { ReactNode } from "react";
import { ArchitectureDiagram } from "./ArchitectureDiagram";

type ListItemBlock = {
  text: string;
  subItems: string[];
  codeBlocks: { lang: string; code: string }[];
};

type Block =
  | { type: "anchor"; id: string }
  | { type: "hr" }
  | { type: "heading"; level: 1 | 2 | 3 | 4; text: string }
  | { type: "code"; lang: string; code: string }
  | { type: "table"; headers: string[]; alignments: ("left" | "center" | "right")[]; rows: string[][] }
  | { type: "list"; ordered: boolean; items: ListItemBlock[] }
  | { type: "paragraph"; text: string };

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.startsWith("|")) return false;
  const cells = trimmed
    .slice(1, trimmed.endsWith("|") ? -1 : undefined)
    .split("|")
    .map((c) => c.trim());
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function parseTableRow(line: string): string[] {
  const trimmed = line.trim();
  const inner = trimmed.slice(
    trimmed.startsWith("|") ? 1 : 0,
    trimmed.endsWith("|") ? -1 : undefined,
  );
  return inner.split("|").map((c) => c.trim());
}

function parseTableAlignments(
  line: string,
): ("left" | "center" | "right")[] {
  return parseTableRow(line).map((cell) => {
    const starts = cell.startsWith(":");
    const ends = cell.endsWith(":");
    if (starts && ends) return "center";
    if (ends) return "right";
    return "left";
  });
}

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    const anchorMatch = trimmed.match(/^<a\s+id="([^"]+)"\s*><\/a>$/);
    if (anchorMatch) {
      blocks.push({ type: "anchor", id: anchorMatch[1] });
      i += 1;
      continue;
    }

    if (/^-{3,}$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i += 1;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4;
      blocks.push({ type: "heading", level, text: headingMatch[2] });
      i += 1;
      continue;
    }

    const fenceMatch = trimmed.match(/^```(.*)$/);
    if (fenceMatch) {
      const lang = fenceMatch[1].trim().toLowerCase();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: "code", lang, code: codeLines.join("\n") });
      continue;
    }

    if (
      trimmed.startsWith("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableRow(trimmed);
      const alignments = parseTableAlignments(lines[i + 1]);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseTableRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: "table", headers, alignments, rows });
      continue;
    }

    const ulMatch = line.match(/^-\s+(.+)$/);
    const olMatch = line.match(/^\d+\.\s+(.+)$/);
    if (ulMatch || olMatch) {
      const ordered = Boolean(olMatch);
      const itemRe = ordered ? /^\d+\.\s+(.+)$/ : /^-\s+(.+)$/;
      const items: ListItemBlock[] = [];

      while (i < lines.length) {
        const currentLine = lines[i];
        const match = currentLine.match(itemRe);
        if (!match) break;

        const item: ListItemBlock = {
          text: match[1],
          subItems: [],
          codeBlocks: [],
        };
        i += 1;

        while (i < lines.length) {
          const next = lines[i];
          const nextTrimmed = next.trim();
          if (!nextTrimmed) {
            break;
          }

          const subMatch = next.match(/^\s{2,}-\s+(.+)$/);
          if (subMatch) {
            item.subItems.push(subMatch[1]);
            i += 1;
            continue;
          }

          const nestedFence = next.match(/^\s{2,}```(.*)$/);
          if (nestedFence) {
            const lang = nestedFence[1].trim().toLowerCase();
            const nestedCode: string[] = [];
            const indentLen = next.indexOf("```");
            i += 1;
            while (i < lines.length && !lines[i].trim().startsWith("```")) {
              const rawCodeLine = lines[i];
              nestedCode.push(
                rawCodeLine.length >= indentLen &&
                  rawCodeLine.slice(0, indentLen).trim() === ""
                  ? rawCodeLine.slice(indentLen)
                  : rawCodeLine,
              );
              i += 1;
            }
            if (i < lines.length) i += 1;
            item.codeBlocks.push({ lang, code: nestedCode.join("\n") });
            continue;
          }

          if (/^\s{2,}\S/.test(next) && !itemRe.test(next)) {
            item.text += ` ${nextTrimmed}`;
            i += 1;
            continue;
          }

          break;
        }

        items.push(item);

        if (i < lines.length && !lines[i].trim()) {
          const afterBlank = lines[i + 1];
          if (afterBlank && itemRe.test(afterBlank)) {
            i += 1;
          } else {
            break;
          }
        }
      }

      blocks.push({ type: "list", ordered, items });
      continue;
    }

    const paraLines: string[] = [trimmed];
    i += 1;
    while (i < lines.length) {
      const next = lines[i];
      const nextTrimmed = next.trim();
      if (
        !nextTrimmed ||
        /^-{3,}$/.test(nextTrimmed) ||
        /^#{1,4}\s+/.test(nextTrimmed) ||
        nextTrimmed.startsWith("```") ||
        /^<a\s+id="[^"]+"\s*><\/a>$/.test(nextTrimmed) ||
        /^-\s+/.test(next) ||
        /^\d+\.\s+/.test(next) ||
        (nextTrimmed.startsWith("|") &&
          i + 1 < lines.length &&
          isTableSeparator(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(nextTrimmed);
      i += 1;
    }

    blocks.push({ type: "paragraph", text: paraLines.join(" ") });
  }

  return blocks;
}

function resolveHref(href: string, repoUrl: string): {
  resolved: string;
  isAnchor: boolean;
} {
  if (href.startsWith("#")) {
    return { resolved: href, isAnchor: true };
  }
  if (/^https?:\/\//i.test(href)) {
    return { resolved: href, isAnchor: false };
  }
  const base = repoUrl.replace(/\/$/, "");
  const cleanPath = href.replace(/^\.\//, "");
  return { resolved: `${base}/blob/main/${cleanPath}`, isAnchor: false };
}

function scrollToElementId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

function renderInlineSimple(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const tokenRe = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[1] !== undefined) {
      nodes.push(
        <code
          key={`${keyPrefix}-code-${idx}`}
          className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[0.85em] text-accent-400"
        >
          {match[1]}
        </code>,
      );
    } else if (match[2] !== undefined) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-white">
          {match[2]}
        </strong>,
      );
    } else if (match[3] !== undefined) {
      nodes.push(
        <em key={`${keyPrefix}-i-${idx}`} className="italic text-slate-300">
          {match[3]}
        </em>,
      );
    }

    lastIndex = tokenRe.lastIndex;
    idx += 1;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function renderInline(
  text: string,
  repoUrl: string,
  keyPrefix: string,
): ReactNode[] {
  const nodes: ReactNode[] = [];
  const linkRe = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = linkRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        ...renderInlineSimple(
          text.slice(lastIndex, match.index),
          `${keyPrefix}-seg-${idx}`,
        ),
      );
    }

    const label = match[1];
    const rawHref = match[2].trim();
    const { resolved, isAnchor } = resolveHref(rawHref, repoUrl);

    if (isAnchor) {
      const targetId = resolved.slice(1);
      nodes.push(
        <a
          key={`${keyPrefix}-link-${idx}`}
          href={resolved}
          onClick={(event) => {
            event.preventDefault();
            scrollToElementId(targetId);
          }}
          className="font-medium text-accent-400 underline decoration-accent-400/40 underline-offset-4 transition-colors hover:text-white"
        >
          {renderInlineSimple(label, `${keyPrefix}-lbl-${idx}`)}
        </a>,
      );
    } else {
      nodes.push(
        <a
          key={`${keyPrefix}-link-${idx}`}
          href={resolved}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-accent-400 underline decoration-accent-400/40 underline-offset-4 transition-colors hover:text-white"
        >
          {renderInlineSimple(label, `${keyPrefix}-lbl-${idx}`)}
        </a>,
      );
    }

    lastIndex = linkRe.lastIndex;
    idx += 1;
  }

  if (lastIndex < text.length) {
    nodes.push(
      ...renderInlineSimple(text.slice(lastIndex), `${keyPrefix}-tail`),
    );
  }

  return nodes;
}

export function MarkdownRenderer({
  content,
  repoUrl,
}: {
  content: string;
  repoUrl: string;
}) {
  const blocks = parseBlocks(content);

  return (
    <div className="space-y-4 text-sm leading-relaxed text-slate-300 sm:text-base">
      {blocks.map((block, index) => {
        const key = `block-${index}`;

        switch (block.type) {
          case "anchor":
            return <div key={key} id={block.id} className="scroll-mt-24" />;

          case "hr":
            return <hr key={key} className="my-10 border-white/10" />;

          case "heading": {
            if (block.level === 1) {
              return (
                <h2
                  key={key}
                  className="text-2xl font-semibold tracking-tight text-white sm:text-3xl"
                >
                  {renderInline(block.text, repoUrl, key)}
                </h2>
              );
            }
            if (block.level === 2) {
              return (
                <h3
                  key={key}
                  className="border-b border-white/10 pb-2 pt-4 text-xl font-semibold tracking-tight text-white sm:text-2xl"
                >
                  {renderInline(block.text, repoUrl, key)}
                </h3>
              );
            }
            if (block.level === 3) {
              return (
                <h4
                  key={key}
                  className="pt-4 text-lg font-medium text-accent-400"
                >
                  {renderInline(block.text, repoUrl, key)}
                </h4>
              );
            }
            return (
              <h5 key={key} className="pt-2 text-base font-medium text-white">
                {renderInline(block.text, repoUrl, key)}
              </h5>
            );
          }

          case "code":
            if (block.lang === "mermaid") {
              return <ArchitectureDiagram key={key} source={block.code} />;
            }
            return (
              <div
                key={key}
                className="my-4 overflow-hidden rounded-xl border border-white/10 bg-ink-900/70"
              >
                {block.lang && (
                  <div className="border-b border-white/5 px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    {block.lang}
                  </div>
                )}
                <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                  <code>{block.code}</code>
                </pre>
              </div>
            );

          case "table":
            return (
              <div
                key={key}
                className="my-5 overflow-x-auto rounded-xl border border-white/10 bg-ink-900/50"
              >
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.03]">
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={`${key}-h-${hIdx}`}
                          className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-accent-400"
                          style={{
                            textAlign: block.alignments[hIdx] ?? "left",
                          }}
                        >
                          {renderInline(header, repoUrl, `${key}-h-${hIdx}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {block.rows.map((row, rIdx) => (
                      <tr key={`${key}-r-${rIdx}`}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={`${key}-r-${rIdx}-c-${cIdx}`}
                            className="px-4 py-3 align-top text-xs leading-relaxed text-slate-300 sm:text-sm"
                            style={{
                              textAlign: block.alignments[cIdx] ?? "left",
                            }}
                          >
                            {renderInline(
                              cell,
                              repoUrl,
                              `${key}-r-${rIdx}-c-${cIdx}`,
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "list": {
            const ListTag = block.ordered ? "ol" : "ul";
            return (
              <ListTag
                key={key}
                className={`space-y-2 pl-5 ${
                  block.ordered ? "list-decimal" : "list-disc"
                } marker:text-accent-400`}
              >
                {block.items.map((item, itemIdx) => (
                  <li key={`${key}-item-${itemIdx}`} className="pl-1">
                    <span>
                      {renderInline(item.text, repoUrl, `${key}-item-${itemIdx}`)}
                    </span>

                    {item.subItems.length > 0 && (
                      <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-slate-500">
                        {item.subItems.map((sub, subIdx) => (
                          <li key={`${key}-item-${itemIdx}-sub-${subIdx}`}>
                            {renderInline(
                              sub,
                              repoUrl,
                              `${key}-item-${itemIdx}-sub-${subIdx}`,
                            )}
                          </li>
                        ))}
                      </ul>
                    )}

                    {item.codeBlocks.map((cb, cbIdx) => (
                      <pre
                        key={`${key}-item-${itemIdx}-cb-${cbIdx}`}
                        className="mt-2 overflow-x-auto rounded-lg border border-white/10 bg-ink-900/70 p-3 font-mono text-xs leading-relaxed text-slate-200"
                      >
                        <code>{cb.code}</code>
                      </pre>
                    ))}
                  </li>
                ))}
              </ListTag>
            );
          }

          case "paragraph":
            return (
              <p key={key} className="leading-relaxed text-slate-300">
                {renderInline(block.text, repoUrl, key)}
              </p>
            );
        }
      })}
    </div>
  );
}
