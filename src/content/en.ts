// src/content/en.ts
import ltgReadme from "./projects/ltg.md?raw";

export type MetricItem = {
  value: string;
  label: string;
  detail?: string;
};

export type ExperienceItem = {
  company: string;
  role: string;
  period: string;
  summary: string;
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
  stack: [
    "C#",
    ".NET",
    "AWS",
    "PostgreSQL",
    "SQL Server",
    "Oracle",
    "React",
    "Python",
    "Docker",
  ],
  contact: {
    email: "thiagowatanabe1@gmail.com",
    github: "https://github.com/thiagowatanabe",
    linkedin: "https://www.linkedin.com/in/thiago-watanabe",
  },
};

export const experience: ExperienceItem[] = [
  {
    company: "Rock Encantech",
    role: "Development Specialist",
    period: "Mar 2025 — Oct 2026",
    summary:
      "Maintenance and evolution of the loyalty CRM used by retailers to run their own relationship programs. Backend in .NET Core, AWS integrations, and support of the product in live store operations.",
  },
  {
    company: "Bnex",
    role: "Tech Lead",
    period: "Jan 2020 — Feb 2025",
    summary:
      "Technical lead for ZoOmBox, a retail loyalty platform (self-service kiosk, consumer app, and campaign console) serving 170+ retailers (chains up to 454 stores), 120M+ registered consumers, and 500K–1M+ daily transactions. Led a cross-functional squad of 4 engineers (3 developers and 1 QA) alongside the Product Owner and spearheaded the migration of legacy on-premise systems to AWS (Lambda, S3, SQS, API Gateway) across 170+ retail environments with zero-downtime releases. C# MVC, Python, ReactJS, PostgreSQL, AWS (DDD, Clean Architecture, Vertical Slice).",
  },
  {
    company: "Bnex",
    role: "Software Developer",
    period: "Jan 2009 — Dec 2019",
    summary:
      "Built and maintained loyalty and CRM systems for retail: ZoOmBox, GVendas, Fideleco/Kontenta and Communicator. C#, ASP.NET MVC, Windows Forms, SQL Server, PostgreSQL, Oracle.",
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