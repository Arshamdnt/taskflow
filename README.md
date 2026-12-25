# TaskFlow

A fast, accessible Kanban board built with **React 18**, **Vite** and **Vitest**.
Everything is stored in your browser (`localStorage`); no backend required.

![CI](https://github.com/arshamdnt/taskflow/actions/workflows/ci.yml/badge.svg)

**Live demo:** https://arshamdnt.github.io/taskflow/ *(see Deploy below)*

![TaskFlow screenshot](docs/screenshot.png)

## Features
- Multiple boards, each with its own tasks; switch, add and delete boards
- Add, fully edit (title, priority, due date, labels), delete and prioritize tasks, with **due dates** (overdue and due-soon highlighting) and **labels**
- Drag and drop (mouse, **touch** and **keyboard**) between columns and reorder inside a column, powered by `@dnd-kit`, with screen reader announcements
- Live search (title and labels), priority filter and "Clear done"
- **Export / import JSON backups** with validation and sanitizing of imported data
- Undo after deleting, progress bar, light and dark themes
- Responsive layout, visible focus states, labeled form controls

## Tech and design decisions
| Choice | Why |
|---|---|
| `useReducer` + pure reducer | All task transitions live in one testable function (`src/state/tasksReducer.js`) |
| `React.memo`, `useCallback`, `useMemo`, `useDeferredValue` | Cards and columns re-render only when their own data changes |
| `src/lib/backup.js` | Imported files are validated field by field before they touch app state |
| Custom `useLocalStorage` hook | Handles corrupted or unavailable storage |
| Vitest + Testing Library | Unit tests for logic and helpers, behavior tests for the UI |
| GitHub Actions | Lint, test and build on every push and PR |

## Getting started
```bash
npm install
npm run dev        # http://localhost:5173
npm test
npm run lint
npm run build
```

## Project structure
```
src/
  components/   TaskForm, TaskCard, Column, BoardBar
  hooks/        useLocalStorage
  lib/          tasks (due dates, labels), backup (export/import)
  state/        tasksReducer (+ tests)
  App.jsx       composition, boards, theme, search
```

## Backup format
`Export JSON` downloads `{ app: "taskflow", version: 1, boards, tasks }`. Import replaces all data after confirmation; invalid tasks are dropped.

## Deploy to GitHub Pages
1. In `vite.config.js` set `base: "/taskflow/"`.
2. `npm run build`, then publish `dist/` (for example with the `gh-pages` package).

## Ideas for next steps
TypeScript, Playwright end-to-end tests, PWA support.

## License
MIT
