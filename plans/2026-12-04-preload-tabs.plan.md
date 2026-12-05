# Preload all tabs from Home

Date: 2026-12-04

## Why

Switching away from Home still felt like a wait because Inventory, Places, Goods, and Trends only started loading after you clicked them.

## What changed

- Mount every tab as soon as the app starts; keep inactive tabs `hidden` instead of unmounted
- Prefetch locations and products once in `App` and share them with Inventory, Places, and Goods
- Fetch insights once in `App` and pass the same payload to Home and Trends
- Let Inventory start its shelf-list request while Home is still on screen
- After stock/use/waste/move, refresh the shelf list and kick insights so Home and Trends stay current

## Files

- `frontend/src/App.jsx`
- `frontend/src/views/Home.jsx`
- `frontend/src/views/Trends.jsx`
- `frontend/src/views/Inventory.jsx`

## Result

While the user reads Home, the other tabs finish loading in the background, so navigation feels immediate.
