# PantryPal project history

Date: 2026-12-04

This plan records what was built for the household inventory assignment and how it changed over time.

## Assignment requirements

- Database: SQLite at `backend/data/household.db`
- Folders: `frontend/` (React + Vite) and `backend/` (Flask)
- `plans/` keeps dated plan files from AI work
- `start.bat` launches both the API and the UI

## Proposal coverage

Built as **PantryPal**, a single-household inventory tracker:

- Storage places: fridge, freezer, pantry, and custom places
- Item lifecycle: stock, use, waste, move, with an event log
- Shelf life: product shelf-life days and expiry on each stored package
- Usage patterns: 8-week use chart on Trends
- Predictive replenishment: 28-day use rate, days left, buy suggestions
- Waste tracking: Waste action, monthly waste note, used-vs-wasted summary

## What happened, in order

### 1. Initial build (2026-10-07)

Started from the React + Flask starter. Replaced the blank status page with PantryPal screens and wired SQLite instead of unused MongoDB notes.

- Data model: locations, products, lots (stored packages), events
- Backend split: `db.py` (storage), `inventory.py` (rules), `app.py` (HTTP)
- Frontend screens: Home, Inventory, Places, Goods, Trends
- Seeded demo household so Home and Trends are not empty on first launch
- Unit tests: pytest for rules/API, Vitest for UI helpers
- Plans saved: `2026-10-07-household-inventory.plan.md`, `2026-10-07-unit-testing.plan.md`
- First PR merged: [#1](https://github.com/albertxbrandt/ANLT-212-Project/pull/1)

### 2. Rename and wording (2026-10-07)

- App renamed from Larder to **PantryPal**
- Home label changed from "Lots on hand" to **Items on hand**
- Branch history rewritten so GitHub no longer pointed at the old name
- Plan: `2026-10-07-pantrypal-rename.plan.md`

### 3. Cleanup, speed, and clarity (2026-12-04)

- Insights no longer loads every event; it uses recent use rows, SQL waste totals, and this month's waste rows
- Clearer user language: item vs product, minimum stock, running out within a week
- Screen intros, empty states, and a README how-to section
- Plan: `2026-12-04-cleanup-clarity.plan.md`
- Follow-up PR: [#2](https://github.com/albertxbrandt/ANLT-212-Project/pull/2)

## How to run and test

- Windows: `start.bat` (both apps), `test.bat` (tests + frontend build)
- App: http://localhost:5173
- API: http://localhost:5000
- `npm test` runs pytest and Vitest without starting the servers

## Current shape

```
frontend/   React screens and Vitest tests
backend/    Flask routes, inventory rules, SQLite
plans/      Dated plans (this file included)
tests/      Python unit tests
start.bat   Starts API + UI
test.bat    Installs, tests, builds
```

## Soft spot left from the proposal review

Lifecycle events are stored and used for trends and restocking. There is still no dedicated "history of this item" screen that lists one package's events in order. Everything else from the proposal and assignment checklist is in place.
