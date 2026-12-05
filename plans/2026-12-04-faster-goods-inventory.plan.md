# Faster Goods and Inventory loading

Date: 2026-12-04

API responses for products and inventory were already ~17ms. The delay felt like remounting each screen and refetching the catalog on every visit.

## Changes

- Prefetch locations and products once in `App` and share them with Goods and Inventory
- Keep visited screens mounted (hidden when inactive) so returning is instant
- Soft-refresh in `useAsync`: keep the last list while updating instead of blanking the page
- Enable SQLite WAL for smoother concurrent reads

## Result

Goods opens from the shared catalog with no second fetch. Inventory only fetches the shelf list on first visit, then reuses it when you come back.
