// src/components/Stack.tsx
import { Section } from "./Section";
import { stackGroups } from "../content/en";

export function Stack() {
  return (
    <Section id="stack" title="Stack">
      <div className="grid gap-6 sm:grid-cols-2">
        {stackGroups.map((group) => (
          <article
            key={group.id}
            className="rounded-xl border border-white/10 bg-ink-900/60 p-6"
          >
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-400">
              {group.label}
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {group.items.map((tech) => (
                <li
                  key={tech}
                  className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-slate-300"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Section>
  );
}