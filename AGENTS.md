# Repository Guidelines

Seguiras siempre las siguientes reglas:

Arquitectura: .agents/architecutre.md
Desarrollo: .agents/develop.md
Test: .agents/test.md
Creación e invocacion de servicios externos: .agents/serviceInvoke.md

## Project Structure

Evoventa is a Next.js App Router point-of-sale app. In `src/app/`, `@admin/` contains authenticated features, `@anonym/` contains sign-in, and `api/login/route.ts` handles session requests. Keep feature-specific components, hooks, and schemas with their routes. Reusable UI lives in `src/shared/ui/src/lib/`, and shared API clients, authentication, and services live in `src/shared/`. PWA icons, the manifest, and the service worker are in `public/`.

## Local Development

- `bun install` installs dependencies from `bun.lock` and sets up Husky.
- `bun run dev` starts the development server at `http://localhost:4000`.
- `bun run lint .` runs ESLint with the Next.js TypeScript and Core Web Vitals rules.
- `bun run build` builds the app for production. Husky runs this on commit and push.
- `bun run start` serves the production build on port 4000.

Use `.env.example` as the starting point for `.env.local`. Set `NEXT_PUBLIC_DOMAIN_API` to the base URL of the Next API for local sign-in, such as `http://localhost:4000/api`. Keep secrets out of version control and `NEXT_PUBLIC_*` variables.

## Coding Style

Use TypeScript and two-space indentation. Name React components in PascalCase, hooks with a `use` prefix, and App Router entry points `page.tsx`, `layout.tsx`, or `route.ts`. Use Tailwind for styling, keep user-facing copy in Spanish, and put Formik validation in Yup schemas under each feature’s `schemas/` directory.

## Testing

The repository has Storybook examples colocated as `*.stories.tsx`. There is no configured root test script or coverage threshold. For behavior changes, run lint and build, then exercise the affected flow locally. Check input validation and failure states when relevant.

## Commits and Pull Requests

Use concise, imperative commit subjects with `feat:` or `fix:`, optionally scoped as in `fix(auth): handle invalid credentials`. Follow the PR template in `.github/pull_request_template.md`. Describe the change, link associated tasks, and list new environment variables. Screenshots are optional and help reviewers assess UI changes.

## Next.js Development

<!-- BEGIN:nextjs-agent-rules -->

### This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->
