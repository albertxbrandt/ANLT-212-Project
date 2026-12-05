# Cleanup, speed, and clarity

Date: 2026-12-04

## Insights speed

`/api/insights` no longer loads every event. It reads recent consumed events for the rate and 8-week chart, uses SQL `GROUP BY` for waste totals, and only loads this month's waste rows for the home note. An index on `(event_type, occurred_on)` supports those filters. SQLite opens with a busy timeout so concurrent writes wait instead of failing immediately.

## Clearer wording

- Restock reasons: "Below minimum stock" and "Running out within a week".
- Home explains item vs product and labels each summary card.
- Goods uses "Minimum to keep on hand" instead of "Par level".
- Inventory, Places, Goods, and Trends have short how-to copy and empty states.
