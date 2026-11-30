// src/App.tsx
import { useCallback, useEffect, useState } from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { ExperienceSection } from "./components/Experience";
import { CaseStudies } from "./components/CaseStudies";
import { Stack } from "./components/Stack";
import { Contact } from "./components/Contact";
import { EducationSection } from "./components/Education";
import { Projects } from "./components/Projects";
import { ProjectDetail } from "./components/ProjectDetail";
import { profile, projects } from "./content/en";

const CURRENT_YEAR = new Date().getFullYear();

function parseProjectSlug(hash: string): string | null {
  const match = hash.match(/^#\/projects\/([^/?#]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export default function App() {
  const [projectSlug, setProjectSlug] = useState<string | null>(() =>
    parseProjectSlug(window.location.hash),
  );

  useEffect(() => {
    const onHashChange = () => {
      const next = parseProjectSlug(window.location.hash);
      setProjectSlug(next);

      if (next !== null) {
        window.scrollTo({ top: 0, behavior: "auto" });
      } else if (window.location.hash === "#projects") {
        window.requestAnimationFrame(() => {
          document
            .getElementById("projects")
            ?.scrollIntoView({ behavior: "auto" });
        });
      }
    };

    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const handleBackToProjects = useCallback(() => {
    window.location.hash = "#projects";
  }, []);

  const footer = (
    <footer className="border-t border-white/5 py-10">
      <div className="mx-auto w-full max-w-5xl px-6">
        <p className="text-xs text-slate-600">
          © {CURRENT_YEAR} {profile.name}
        </p>
      </div>
    </footer>
  );

  if (projectSlug !== null) {
    const project = projects.find((item) => item.slug === projectSlug);

    if (!project) {
      return (
        <div className="flex min-h-screen flex-col bg-ink-950 text-slate-200 antialiased">
          <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-start justify-center px-6 py-24">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-400">
              404
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-white">
              Project not found
            </h1>
            <button
              type="button"
              onClick={handleBackToProjects}
              className="mt-6 rounded-md border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-white/30 hover:text-white"
            >
              ← Back to projects
            </button>
          </main>
          {footer}
        </div>
      );
    }

    return (
      <>
        <ProjectDetail project={project} onBack={handleBackToProjects} />
        <div className="bg-ink-950">{footer}</div>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-ink-950 text-slate-200 antialiased">
      <Header />
      <main>
        <Hero />
        <About />
        <ExperienceSection />
        <EducationSection />
        <CaseStudies />
        <Projects />
        <Stack />
        <Contact />
      </main>
      {footer}
    </div>
  );
}
