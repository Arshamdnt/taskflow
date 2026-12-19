# TaskFlow

A fast, accessible Kanban board built with **React 18**, **Vite** and **Vitest**.
Tasks persist in `localStorage`; no backend required.

![CI](https://github.com/arshamdnt/taskflow/actions/workflows/ci.yml/badge.svg)

**Live demo:** https://arshamdnt.github.io/taskflow/ *(see Deploy below)*

## Features
- Add, edit (double-click or Edit), delete and prioritize tasks
- Three columns with drag and drop, plus keyboard-friendly move buttons
- Live search and a "Clear done" action
- Light and dark themes, remembered between visits
- Data persisted in `localStorage` with graceful fallback
- Responsive layout, visible focus states, labeled form controls

## Tech and design decisions
| Choice | Why |
|---|---|
| `useReducer` + pure reducer | All state transitions are in one testable function (`src/state/tasksReducer.js`) |
| Custom `useLocalStorage` hook | Reusable, handles corrupted or unavailable storage |
| Vitest + Testing Library | Unit tests for logic, behavior tests for the UI |
| GitHub Actions | Lint, test and build on every push and PR |

## Getting started
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # run tests once
npm run lint
npm run build      # output in dist/
```

## Project structure
```
src/
  components/   TaskForm, TaskCard, Column
  hooks/        useLocalStorage
  state/        tasksReducer (+ tests)
  App.jsx       composition, theme, search
```

## Deploy to GitHub Pages
1. In `vite.config.js` set `base: "/taskflow/"` (your repo name).
2. `npm run build`, then publish `dist/` (for example with the `gh-pages` package or a Pages workflow).

## Ideas for next steps
Due dates, labels, undo/redo, TypeScript migration, a REST or Firebase backend, Playwright end-to-end tests.

## License
MIT
