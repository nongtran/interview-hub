# Caliber Technical Interview Studio

Caliber is a mock technical interview application for practicing Java and Spring,
system design, algorithms, DevOps, and AWS. It combines structured lesson
materials, a searchable question bank, AI-led interviews, live rubric feedback,
code and configuration scratchpads, and persistent session history.

## Features

- **Five interview tracks:** Java & Spring, System Design, Algorithms, DevOps,
  and AWS
- **Three difficulty levels:** Basic, Intermediate, and Advanced
- **AI interviewer:** Generates opening prompts and adapts follow-up questions
  to the candidate's answers
- **Rubric feedback:** Scores accuracy, depth, clarity, and edge-case coverage
- **Code scratchpad:** Supports Java, SQL, YAML, Terraform, pseudocode, and
  architecture responses
- **Study lessons:** Includes track-specific lessons and an AI concept tutor
- **Question bank:** Browse preset questions or launch a custom topic
- **Local history:** Stores completed sessions and lesson progress in browser
  local storage
- **Final debrief:** Summarizes strengths and produces a prioritized study plan

## Tech Stack

- React 19 and TypeScript
- Vite
- Tailwind CSS
- Express
- Google Gemini API through `@google/genai`
- Bun lockfile (npm-compatible scripts)

## Prerequisites

- Node.js 20 or newer
- A Google Gemini API key

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

   The repository also includes `bun.lock`, so Bun can be used instead:

   ```bash
   bun install
   ```

2. Create a local environment file:

   ```bash
   cp .env.example .env
   ```

3. Set `GEMINI_API_KEY` in `.env`:

   ```dotenv
   GEMINI_API_KEY="your-gemini-api-key"
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes | API key used for Gemini interview and lesson generation |
| `APP_URL` | No | Public application URL, primarily for hosted deployments |
| `PORT` | No | Server port; defaults to `3000` |

In AI Studio or a hosted environment, configure these values through the
platform's secrets or environment settings instead of committing a `.env` file.

## Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start Express with Vite middleware in development mode |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the Vite production preview |
| `npm run lint` | Run TypeScript type checking |
| `npm start` | Run the server entry point |
| `npm run clean` | Remove generated build and server output |

For a local production-style run:

```bash
npm run build
NODE_ENV=production npm start
```

## API Endpoints

The Express server provides these endpoints:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Health and active model status |
| `POST` | `/api/lessons/ask` | Ask the lesson concept tutor |
| `POST` | `/api/interview/start` | Start or advance an interview |
| `POST` | `/api/interview/respond` | Generate the next interviewer turn |
| `POST` | `/api/interview/feedback` | Score a candidate turn |
| `POST` | `/api/interview/hint` | Request a contextual hint |
| `POST` | `/api/interview/debrief` | Create a final interview debrief |

## Project Structure

```text
src/
  components/  React views and interview studio components
  data/        Tracks, questions, and lesson curriculum
  types/       Shared TypeScript models
  utils/       Local storage and markdown utilities
server.ts      Express server and Gemini API routes
vite.config.ts Vite and Tailwind configuration
```
