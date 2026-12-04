# API Studio 3D

A futuristic, direct-browser 3D API testing workbench built with Next.js App Router, TypeScript, Tailwind CSS, React Three Fiber, and Monaco Editor.

## Features

- **Interactive 3D Telemetry Stage**: Lazy-loaded React Three Fiber scene featuring a glowing geometric core, animated wireframe spheres, orbital rings, particle field, pointer parallax, reduced-motion support, and automatic 2D SVG fallback when WebGL is unavailable.
- **Full HTTP Request Builder**: Supports `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, and `OPTIONS` with Zod URL validation, request cancellation (`AbortController`), configurable timeouts, and cURL export.
- **Request Configuration**:
  - **Params**: Dynamic query string builder synced with the URL bar and enable/disable toggles.
  - **Headers**: Custom header editor with quick presets and browser header guidance.
  - **Body**: JSON (Monaco Editor with formatting and validation), Raw text, Form URL-encoded, and Multipart form data (text + file upload).
  - **Authentication**: No Auth, Bearer Token, Basic Auth, and API Key (Header or Query Param).
- **Rich Response Telemetry Viewer**: Status badges, latency (`ms`), payload size, collapsible/searchable syntax-highlighted JSON tree, Raw view, sandboxed Preview, Response Headers table, Copy, and Download.
- **Built-in Local Mock Endpoints**: Zero-CORS local endpoints (`/api/mock/users`, `/api/mock/echo`, `/api/mock/status/[code]`) for testing all 7 HTTP methods without external dependencies.
- **Security-First Local Storage**: Request history, collections, and saved requests persist in `localStorage` while Bearer tokens, Basic Auth passwords, API keys, and sensitive headers remain strictly in session memory. External credential dispatches require explicit user confirmation.

## Technology Stack

- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript (`strict: true`)
- **Styling & Motion**: Tailwind CSS v4 + Framer Motion + Lucide React
- **3D Engine**: Three.js + React Three Fiber (`@react-three/fiber`) + `@react-three/drei`
- **Editor & State**: Monaco Editor (`@monaco-editor/react`) + Zustand + Zod

## Installation

```bash
npm install
```

## Development Commands

```bash
# Start local development server
npm run dev

# Run TypeScript type check
npx tsc --noEmit

# Run ESLint
npm run lint

# Build for production
npm run build

# Start production server
npm start
```

## Deployment Instructions (Vercel)

1. Push the repository to GitHub (`main` branch).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the default Next.js framework preset and root directory (`./`).
4. No required environment variables are needed (see `.env.example` for optional public metadata).
5. Deploy — pushes to `main` trigger production deployments and pull requests generate preview deployments automatically.
