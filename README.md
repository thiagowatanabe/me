# Thiago Watanabe — Portfolio

Personal portfolio published at https://thiagowatanabe.github.io/me/.

## Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Oxlint

## Scripts

```bash
npm install
npm run dev       # local development server
npm run lint      # run oxlint
npm run build     # typecheck (tsc -b) + production build into dist/
npm run preview   # preview production build locally
```

## Content

Profile data, experience, education, case studies, and projects live in `src/content/en.ts`.

## Deploy

Every push to `main` (or manual `workflow_dispatch`) triggers `.github/workflows/deploy.yml`, which runs `npm ci`, `npm run lint`, and `npm run build`, then publishes `./dist` to the `gh-pages` branch.
