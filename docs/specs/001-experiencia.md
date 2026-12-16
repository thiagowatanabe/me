# SPEC-001: Atualização da Seção de Experiência & Stack Técnica

## 1. Objetivo e Posicionamento
Atualizar a seção de **Experiência & Trajetória** do portfólio pessoal (`thiagowatanabe.github.io/me/`) para refletir a atuação ponta a ponta — unindo **Engenharia Full-Stack**, **Automação & IA** e **Infraestrutura/DevOps** — e conectando o perfil profissional aos projetos reais em produção (**ConectaLab** e **LTG Representações**).

### Diretrizes Visuais e de UX
* **Hierarquia:** Linha do tempo vertical limpa ou cards empilhados com borda lateral sutil, destacando o cargo, empresa/projeto, período e tags de tecnologia.
* **Escaneabilidade:** Máximo de 3 a 4 bullets por experiência, iniciando cada item com um verbo de ação + entrega + tecnologia/impacto.
* **Conexão com Ecossistema:** Links externos clicáveis (`target="_blank" rel="noopener noreferrer"`) para `https://conectalab.com.br` e `https://ltgrepresentacoes.com.br/`.
* **Sem barras de porcentagem:** Substituir gráficos subjetivos de nível de habilidade por badges/tags agrupadas por domínio técnico.

---

## 2. Estrutura de Dados Bilíngue (`EXPERIENCES`)

```typescript
export interface ExperienceItem {
  id: string;
  role: {
    pt: string;
    en: string;
  };
  company: string;
  companyUrl?: string;
  period: {
    pt: string;
    en: string;
  };
  location: {
    pt: string;
    en: string;
  };
  summary: {
    pt: string;
    en: string;
  };
  highlights: {
    pt: string[];
    en: string[];
  };
  stack: string[];
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "conectalab",
    role: {
      pt: "Fundador & Engenheiro Full-Stack",
      en: "Founder & Full-Stack Engineer",
    },
    company: "ConectaLab",
    companyUrl: "[https://conectalab.com.br](https://conectalab.com.br)",
    period: {
      pt: "2026 — Presente",
      en: "2026 — Present",
    },
    location: {
      pt: "Brasil · Remoto",
      en: "Brazil · Remote",
    },
    summary: {
      pt: "Estúdio de engenharia de software e automação focado em aplicações web de alta performance, fluxos inteligentes e infraestrutura em nuvem.",
      en: "Software engineering and automation studio focused on high-performance web applications, intelligent workflows, and cloud infrastructure.",
    },
    highlights: {
      pt: [
        "Arquitetura e desenvolvimento de aplicações web modernas e landing pages bilíngues (PT/EN) utilizando Next.js, React, TypeScript e Tailwind CSS.",
        "Implantação e gestão de ambientes de produção em servidores Linux (VPS) com conteinerização Docker, proxy reverso Caddy (SSL automático) e pipelines de CI/CD via GitHub Actions.",
        "Desenvolvimento de automações comerciais e integrações via APIs e webhooks conectando canais de atendimento (WhatsApp) e fluxos operacionais.",
      ],
      en: [
        "Architected and built modern web applications and bilingual (PT/EN) landing pages using Next.js, React, TypeScript, and Tailwind CSS.",
        "Deployed and managed production environments on Linux VPS servers with Docker containerization, Caddy reverse proxy (automated SSL), and CI/CD pipelines via GitHub Actions.",
        "Built commercial automations and API/webhook integrations connecting customer channels (WhatsApp) with operational workflows.",
      ],
    },
    stack: ["Next.js", "TypeScript", "React", "Docker", "GitHub Actions", "Caddy", "Linux VPS"],
  },
  {
    id: "ltg-project",
    role: {
      pt: "Engenheiro de Software & Infraestrutura (Projeto / Contrato)",
      en: "Software & Infrastructure Engineer (Contract Project)",
    },
    company: "LTG Representações",
    companyUrl: "https://ltgrepresentacoes.com.br",
    period: {
      pt: "2026",
      en: "2026",
    },
    location: {
      pt: "Projeto de Curta Duração · Em Produção",
      en: "Short-Term Contract · Live in Production",
    },
    summary: {
      pt: "Desenvolvimento e implantação de plataforma digital e catálogo comercial integrado em ambiente containerizado, entregue sob escopo e prazo definidos.",
      en: "Development and deployment of a digital platform and integrated commercial catalog in a containerized environment, delivered within a defined contract scope.",
    },
    highlights: {
      pt: [
        "Estruturação da aplicação web com foco em desempenho, navegação fluida e conversão direta para canais comerciais.",
        "Configuração de servidor, roteamento de domínio, certificados HTTPS e isolamento de containers para estabilidade contínua em produção.",
      ],
      en: [
        "Structured the web application focusing on performance, seamless navigation, and direct conversion to sales channels.",
        "Configured server infrastructure, domain routing, HTTPS certificates, and container isolation for continuous production stability.",
      ],
    },
    stack: ["Web Architecture", "Docker", "SSL/HTTPS", "DNS", "UI/UX"],
  },
];