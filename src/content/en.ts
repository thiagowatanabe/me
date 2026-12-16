// src/content/en.ts
import ltgReadme from "./projects/ltg.md?raw";

export type MetricItem = {
  value: string;
  label: string;
  detail?: string;
};

export type ExperienceItem = {
  id: string;
  company: string;
  companyUrl?: string;
  role: string;
  period: string;
  location?: string;
  summary: string;
  highlights: string[];
  stack: string[];
};

export type StackGroup = {
  id: string;
  label: string;
  items: string[];
};

export type CaseStudy = {
  title: string;
  tag: string;
  context: string;
  constraint: string;
  decision: string;
  tradeoff: string;
  result?: string;
};

export const profile = {
  name: "Thiago Watanabe",
  role: "Senior Software Engineer | .NET, C# and AWS",
  location: "São Paulo, Brazil",
  headline:
    "16 years building retail and loyalty systems, from part-time junior to technical lead.",
  summary:
    "Software developer for 18 years, 16 of them at Bnex, progressing from part-time junior developer to Tech Lead. Most of my career was spent building and evolving retail loyalty and CRM platforms running in live store operations — supporting 170+ retailers, 120M+ registered consumers, and 500K–1M+ daily transactions.",
  summaryExtra:
    "My core stack is .NET/C#, AWS and PostgreSQL. Over the last five years my focus moved from isolated code to the decisions that hold a product together: domain modeling, API design, distributed systems architecture and modernization of legacy codebases.",
  metrics: [
    { value: "18 yrs", label: "Software engineering", detail: "16 years at Bnex" },
    { value: "170+", label: "Retailers served", detail: "Chains up to 454 stores" },
    { value: "120M+", label: "Registered consumers" },
    { value: "500K–1M+", label: "Daily transactions" },
  ] satisfies MetricItem[],
  contact: {
    email: "thiagowatanabe1@gmail.com",
    github: "https://github.com/thiagowatanabe",
    linkedin: "https://www.linkedin.com/in/thiago-watanabe",
  },
};

export const experience: ExperienceItem[] = [
  {
    id: "conectalab",
    role: "Founder & Full-Stack Engineer",
    company: "ConectaLab",
    companyUrl: "https://conectalab.com.br",
    period: "2025 — Present",
    location: "Brazil · Remote",
    summary:
      "Software engineering and automation studio focused on high-performance web applications, intelligent workflows, and cloud infrastructure.",
    highlights: [
      "Architected and built modern web applications and bilingual (PT/EN) landing pages using Next.js, React, TypeScript, and Tailwind CSS.",
      "Deployed and managed production environments on Linux VPS servers with Docker containerization, Caddy reverse proxy (automated SSL), and CI/CD pipelines via GitHub Actions.",
      "Built commercial automations and API/webhook integrations connecting customer channels (WhatsApp) with operational workflows.",
    ],
    stack: [
      "Next.js",
      "TypeScript",
      "React",
      "Tailwind CSS",
      "Docker",
      "GitHub Actions",
      "Caddy",
      "Linux VPS",
    ],
  },
  {
    id: "ltg-project",
    role: "Software & Infrastructure Engineer (Contract Project)",
    company: "LTG Representações",
    companyUrl: "https://ltgrepresentacoes.com.br/",
    period: "2026",
    location: "Short-Term Contract · Live in Production",
    summary:
      "Development and deployment of a digital platform and integrated commercial catalog in a containerized environment, delivered within a defined contract scope.",
    highlights: [
      "Structured the web application focusing on performance, seamless navigation, and direct conversion to sales channels.",
      "Configured server infrastructure, domain routing, HTTPS certificates, and container isolation for continuous production stability.",
    ],
    stack: ["Web Architecture", "Docker", "SSL/HTTPS", "DNS", "UI/UX"],
  },
  {
    id: "rock-encantech",
    role: "Development Specialist",
    company: "Rock Encantech",
    period: "Mar 2025 — Oct 2026",
    location: "Brazil",
    summary:
      "Maintenance and evolution of the loyalty CRM used by retailers to run their own relationship programs.",
    highlights: [
      "Evolved backend services in .NET Core supporting retail relationship programs in live store operations.",
      "Built and maintained AWS integrations to sustain day-to-day operational reliability.",
    ],
    stack: [".NET Core", "C#", "AWS", "Loyalty CRM"],
  },
  {
    id: "bnex-tech-lead",
    role: "Tech Lead",
    company: "Bnex",
    period: "Jan 2020 — Feb 2025",
    location: "Brazil",
    summary:
      "Technical lead for ZoOmBox, a retail loyalty platform (self-service kiosk, consumer app, and campaign console) serving 170+ retailers (chains up to 454 stores), 120M+ registered consumers, and 500K–1M+ daily transactions.",
    highlights: [
      "Led a cross-functional squad of 4 engineers (3 developers and 1 QA) alongside the Product Owner.",
      "Spearheaded the migration of legacy on-premise systems to AWS (Lambda, S3, SQS, API Gateway) across 170+ retail environments with zero-downtime releases.",
      "Applied DDD, Clean Architecture, and Vertical Slice patterns to evolve multi-tenant loyalty services in live store operations.",
    ],
    stack: [
      "C#",
      ".NET",
      "Python",
      "React",
      "PostgreSQL",
      "AWS",
      "DDD",
      "Clean Architecture",
    ],
  },
  {
    id: "bnex-developer",
    role: "Software Developer",
    company: "Bnex",
    period: "Jan 2009 — Dec 2019",
    location: "Brazil",
    summary:
      "Built and maintained loyalty and CRM systems for retail operations across an 11-year progression from part-time junior developer.",
    highlights: [
      "Developed and evolved core retail loyalty and CRM products including ZoOmBox, GVendas, Fideleco/Kontenta, and Communicator.",
      "Maintained enterprise web, backend, and desktop workloads across C#, ASP.NET MVC, Windows Forms, and relational databases (SQL Server, PostgreSQL, Oracle).",
    ],
    stack: [
      "C#",
      "ASP.NET MVC",
      "Windows Forms",
      "SQL Server",
      "PostgreSQL",
      "Oracle",
    ],
  },
];

export const stackGroups: StackGroup[] = [
  {
    id: "backend",
    label: "Backend & Architecture",
    items: [
      "C#",
      ".NET",
      "Python",
      "SignalR",
      "DDD",
      "Clean Architecture",
      "APIs & Webhooks",
    ],
  },
  {
    id: "frontend",
    label: "Frontend & Web",
    items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "UI/UX"],
  },
  {
    id: "data",
    label: "Data & Messaging",
    items: ["PostgreSQL", "SQL Server", "Oracle", "Redis", "AWS SQS"],
  },
  {
    id: "cloud",
    label: "Cloud, DevOps & Automation",
    items: [
      "AWS (Lambda, S3, API Gateway)",
      "Docker",
      "Linux VPS",
      "Caddy",
      "GitHub Actions",
      "SSL/HTTPS & DNS",
    ],
  },
];

export const cases: CaseStudy[] = [
  {
    title: "ZoOmBox: modernizing a live loyalty platform",
    tag: "Architecture",
    context:
      "Multi-tenant platform serving 170+ retailers (chains up to 454 stores), 120M+ registered consumers, and 500K–1M+ daily transactions across self-service kiosk, consumer app, and campaign console on a legacy C# MVC codebase.",
    constraint: "No window for a rewrite. Store operations ran seven days a week.",
    decision:
      "Incremental modernization, isolating domain boundaries by layer before replacing the database, instead of a full rewrite.",
    tradeoff:
      "Two coding standards coexisted for 18 months, with real onboarding cost for the team.",
    result:
      "Migrated legacy on-premise workloads to AWS (Lambda, S3, SQS, API Gateway), eliminating deployment bottlenecks across 170+ retail environments and enabling scalable, zero-downtime cloud releases while sustaining 500K–1M+ daily transactions.",
  },
];


export type EducationItem = {
  degree: string;
  institution: string;
  period: string;
  detail?: string;
};

export const education: EducationItem[] = [
  {
    degree: "Specialization in Web Development",
    institution: "FATEC — Rio Preto College of Technology",
    period: "2017 — 2018",
  },
  {
    degree: "Bachelor's Degree in Information Systems",
    institution: "Faculdade UniFAIMI",
    period: "2007 — 2010",
  },
];

export type ProjectItem = {
  slug: string;
  name: string;
  repo: string;
  stack: string[];
  summary: string;
  year?: string;
  readme: string;
};

export const projects: ProjectItem[] = [
  {
    slug: "ltg",
    name: "LTG Representações — Omnichannel Commerce Platform",
    repo: "https://github.com/thiagowatanabe/ltg",
    stack: [
      ".NET 10",
      "C#",
      "Next.js 15",
      "React 19",
      "PostgreSQL 16",
      "Redis 7",
      "SignalR",
      "Docker",
    ],
    summary:
      "Full-stack omnichannel B2B & B2C commerce platform unifying an SSR/ISR storefront, back-office CRM with counter POS, Mercado Pago checkout, Mercado Livre & Shopee integrations, real-time SignalR analytics, and atomic inventory.",
    year: "2026",
    readme: ltgReadme,
  },
];