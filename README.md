# Pulse · Sales Analytics Dashboard

A modern, responsive sales analytics dashboard built with **React** and **Recharts**, with light and dark themes.

![Pulse dashboard, light mode](docs/screenshots/light.png)

## Features

- **KPI cards** for revenue, orders, average order value and conversion rate, each with a trend line and change vs the previous period
- **Revenue chart** comparing this year with the same period last year
- **Traffic sources** donut with interactive highlight
- **Sales by channel** stacked bar chart
- **Top categories** ranked bar chart
- **Busiest hours** heatmap (orders by weekday and time of day)
- **Recent orders** with status badges and a **best-selling products** table
- **Date range filter** (7D, 30D, 90D, 12M) that updates every chart at once
- **Export CSV** of the selected period
- **Light and dark mode**, remembered between visits
- **Accessible charts**: every chart has a "show as table" view, legends with values, keyboard-focusable heatmap cells, and a colorblind-checked palette
- **Responsive** layout with a slide-out menu on phones

| Dark mode | Mobile |
|---|---|
| ![Dark mode](docs/screenshots/dark.png) | ![Mobile](docs/screenshots/mobile.png) |

## Tech stack

React 19 · Recharts 3 · Vite 8 · lucide-react icons · plain CSS with design tokens

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:5174.

Useful URL options: `?theme=dark` or `?theme=light` to force a theme, and `?static` to turn off chart animations (handy for screenshots).

## Data

All numbers are sample data generated in `src/data.js` with a seeded random generator, so the dashboard looks the same on every load. Replace `getDashboard()` with real API calls to connect it to a live store.
