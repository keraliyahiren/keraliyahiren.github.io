# Hiren Keraliya — Data Scientist Portfolio

A personal portfolio website focused on Data Science, Machine Learning, and Data Analytics. The site is built with React, TypeScript, and Vite and is deployed to GitHub Pages using GitHub Actions.

**Live website:** https://keraliyahiren.github.io/  
**Source repository:** https://github.com/keraliyahiren/keraliyahiren.github.io

## Features

- Responsive portfolio interface
- Data science and analytics project showcase
- Reusable React components
- Motion and interaction effects
- Chart and visualization components
- GitHub Pages deployment workflow

## Technology stack

| Area | Tools |
|---|---|
| Application | React 19, TypeScript |
| Build tooling | Vite |
| Styling | CSS and Tailwind CSS |
| Animation | Framer Motion, GSAP |
| Icons | Lucide React |
| Routing | React Router |
| Charts | Recharts |
| UI components | Radix UI and related React libraries |
| Deployment | GitHub Actions, GitHub Pages |

## Run locally

### Requirements

- Node.js 22 (matches the GitHub Actions workflow)
- npm
- Git

### Install

```bash
git clone https://github.com/keraliyahiren/keraliyahiren.github.io.git
cd keraliyahiren.github.io
npm ci
```

### Development server

```bash
npm run dev
```

Vite prints the local development URL in the terminal.

### Quality checks and production build

```bash
npm run lint
npm run build
npm run preview
```

The production site is generated in the `dist/` directory.

## Deployment

The repository includes `.github/workflows/deploy.yml`. On pushes to `main` or `master`, the workflow:

1. Checks out the repository.
2. Sets up Node.js 22.
3. Installs locked dependencies with `npm ci`.
4. Runs `npm run build`.
5. Publishes the `dist/` directory to GitHub Pages.

The workflow can also be started manually from the GitHub Actions tab. GitHub Pages must be configured to use GitHub Actions as its deployment source.

## Project structure

The main application is under `src/`; static public assets are under `public/`. Vite and TypeScript configuration files are kept at the repository root. The exact component structure is visible in the source tree.

## Notes

- Do not commit API keys, private environment values, or local build output.
- Keep `package-lock.json` committed so the GitHub Actions build remains reproducible.
- The live deployment status can be checked in the repository's **Actions** tab.

## Maintainer

**Hiren Keraliya**  
[GitHub](https://github.com/keraliyahiren) · [LinkedIn](https://linkedin.com/in/keraliyahiren/)
