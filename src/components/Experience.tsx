// src/components/Experience.tsx
import { Section } from "./Section";
import { experience } from "../content/en";

export function ExperienceSection() {
  return (
    <Section id="experience" title="Experience">
      <ol className="space-y-10">
        {experience.map((item) => (
          <li
            key={item.id}
            className="grid gap-3 sm:grid-cols-[180px_1fr] sm:gap-8"
          >
            <div className="pt-0.5">
              <div className="text-sm font-medium text-slate-400">
                {item.period}
              </div>
              {item.location && (
                <div className="mt-1 text-xs text-slate-500">
                  {item.location}
                </div>
              )}
            </div>

            <div className="border-l-2 border-white/10 pl-5 transition-colors hover:border-accent-400/50 sm:pl-6">
              <h3 className="text-lg font-medium text-white">{item.role}</h3>

              {item.companyUrl ? (
                <a
                  href={item.companyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-accent-400 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-500"
                >
                  {item.company}
                  <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <p className="mt-1 text-sm font-medium text-accent-400">
                  {item.company}
                </p>
              )}

              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {item.summary}
              </p>

              {item.highlights.length > 0 && (
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-400">
                  {item.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent-400/70"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              )}

              {item.stack.length > 0 && (
                <ul
                  className="mt-4 flex flex-wrap gap-2"
                  aria-label={`Technologies used at ${item.company}`}
                >
                  {item.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded border border-white/10 bg-white/[0.02] px-2.5 py-1 text-xs text-slate-300"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}