# DevGrid Frontend

The DevGrid frontend is a React 19 and TypeScript single-page application built with Vite. It provides learner onboarding, learning-path progress, protected assessments, peer-community features, notifications, and the administrator content workspace.

the platform is more focused on students who are ready/willing to discover the role that suits them, and learn through a structured role's path, and submit projects to showcase their proof of work and mastery of skills. and to connect with alumni if possible.

## Prerequisites

- Node.js and npm
- The DevGrid backend running on `http://localhost:5000`

The frontend calls `/api/*`. Vite proxies these requests to the backend in development and removes the `/api` prefix, so `/api/auth/login` becomes the backend route `/auth/login`.

## Start development

```powershell
npm install
npm run dev
```

Vite prints the local application URL, normally `http://localhost:5173`.

For features that use background work, run the backend API and worker in separate terminals:

```powershell
cd ../Backend
npm run dev
```

```powershell
cd ../Backend
npm run worker
```

## Scripts

- `npm run dev` - start the Vite development server with hot-module replacement.
- `npm run build` - type-check the app and create a production build in `dist/`.
- `npm run lint` - run ESLint.
- `npm run preview` - serve the generated production build locally.

## Application areas

- Authentication: sign up, sign in, refresh-token handling, and protected routes.
- Career paths: browse roles, choose a path, view ordered learning nodes, and open resources.
- Assessments: complete fullscreen protected EASY, MEDIUM, and ADVANCED stages for published video-resource assessments.
- Community: role-wide peer leaderboard, activity feed, cheers, and alumni view.
- Notifications: in-app inbox, cheer and milestone preferences, and optional browser push.
- Profile: personal, learning, and community summaries.
- Administration: role and path CMS pages plus transcript upload, AI question-bank review, and assessment publishing.

## Routes

Public routes are `/`, `/signup`, and `/login`.

Authenticated learner routes include `/home`, `/roles`, `/roleTarget`, `/path`, `/resources/:role/:nodeId`, `/assessments/:nodeId/:resourceId`, `/peers`, `/peers/alumni`, `/notifications`, and `/profile`.

Administrator routes are nested under `/admin`, including role management, path management, and `/admin/paths/:pathId/assessments` for the assessment workspace.

## Authentication and API client

`src/utils/auth.ts` stores the access token in `localStorage`, attaches it as a Bearer token, and retries one failed request after a single shared refresh operation. The backend refresh token remains in an httpOnly cookie, so requests use `withCredentials: true`.

## Browser push

When a user enables browser notifications, `src/utils/pushNotifications.ts` obtains the backend VAPID public key, registers `public/sw.js`, creates a Push API subscription, and sends it to the backend. Browser push requires a configured backend VAPID key pair and a browser that supports service workers, PushManager, and notifications.

## Project structure

```text
src/
|- components/     Shared layout, navigation, notification bell, and route guards
|- pages/          Learner, community, assessment, profile, and admin page components
|- types/          TypeScript contracts for API data and UI state
|- utils/          Axios auth client, Web Push helper, and progress synchronization
|- styles/         Global Tailwind CSS and design tokens
`- main.tsx        React Router configuration and application bootstrap
```

## Notes

- The in-app `AI_Assistant` component is a local keyword-based helper. It does not make an AI API request.
- Weekly digests are not part of the application. Notifications cover cheers and learning milestones only.
- For the complete cross-project architecture, backend API reference, database model, worker behavior, and assessment-generation workflow, see [`../DevGrid_merged_documentation.md`].
