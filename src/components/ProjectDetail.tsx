// src/components/ProjectDetail.tsx
import type { ProjectItem } from "../content/en";
import { MarkdownRenderer } from "./MarkdownRenderer";

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

export function ProjectDetail({
  project,
  onBack,
}: {
  project: ProjectItem;
  onBack: () => void;
}) {
  const hasBilingualSections =
    project.readme.includes('id="english"') &&
    project.readme.includes('id="portugues-br"');

  return (
    <div className="min-h-screen bg-ink-950 text-slate-200 antialiased">
      <nav className="sticky top-0 z-50 border-b border-white/5 bg-ink-950/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <button
            type="button"
            onClick={onBack}
            className="text-sm font-medium text-slate-300 transition-colors hover:text-accent-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-500"
          >
            ← Back to portfolio
          </button>

          <a
            href={project.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-slate-400 transition-colors hover:text-accent-400"
          >
            View on GitHub ↗
          </a>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-5xl px-6 py-12 sm:py-16">
        <header className="border-b border-white/10 pb-10">
          {project.year && (
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-400">
              {project.year}
            </p>
          )}
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {project.name}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
            {project.summary}
          </p>

          <ul className="mt-6 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <li
                key={tech}
                className="rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300"
              >
                {tech}
              </li>
            ))}
          </ul>

          {hasBilingualSections && (
            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs">
              <span className="text-slate-500">README language:</span>
              <button
                type="button"
                onClick={() => scrollToSection("english")}
                className="rounded-md border border-white/10 px-3 py-1 text-slate-300 transition-colors hover:border-accent-400/50 hover:text-accent-400"
              >
                English
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("portugues-br")}
                className="rounded-md border border-white/10 px-3 py-1 text-slate-300 transition-colors hover:border-accent-400/50 hover:text-accent-400"
              >
                Português (BR)
              </button>
            </div>
          )}
        </header>

        <article className="pt-10">
          <MarkdownRenderer content={project.readme} repoUrl={project.repo} />
        </article>

        <div className="mt-14 border-t border-white/10 pt-8">
          <button
            type="button"
            onClick={onBack}
            className="rounded-md border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-500"
          >
            ← Back to projects
          </button>
        </div>
      </main>
    </div>
  );
}
