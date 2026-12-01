# Pulse · Sales Analytics Dashboard

A modern, responsive sales analytics dashboard built with **React** and **Recharts**, with light and dark themes.

**[Open the live demo](https://gazitanvirahmed.github.io/pulse-dashboard/)** (sample data)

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
- **Orders page** with search, status and channel filters, sortable columns, pagination and CSV export of the filtered rows
- **Reports page** with summary figures, an orders chart and a period-by-period table compared with last year
- **Products page** with search, category and low-stock filters, sorting and CSV export
- **Customers page** built from the orders, with order count and paid total
- **Settings page** for the theme and the monthly sales goal, saved in the browser
- **Login screen** (interface only, no real authentication)
- **REST API support** with loading, error and retry states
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

By default the dashboard uses sample data from `src/data.js`, made with a seeded random generator.

To use your own REST API, copy `.env.example` to `.env.local`, set `VITE_API_URL` and restart the dev server. All requests are in `src/api.js`. The API must allow this site through CORS. No authentication header is sent, so add that in `src/api.js` if your API needs it.

| Request | Response |
|---|---|
| `GET /dashboard?range=7d\|30d\|90d\|12m` | An object with `kpis`, `series`, `totals`, `categories`, `traffic`, `trafficTotal`, `heatmap` and `products` |
| `GET /products` | A list of `{ name, category, price, stock, sold }`, with `sold` counted over the last 30 days |
| `GET /orders` | A list, newest first, of `{ id, customer, amount, status, channel, createdAt }` |

`status` is `paid`, `pending` or `refunded`; `channel` is `online`, `marketplace` or `retail`; `createdAt` is an ISO 8601 date. For the exact shape of each dashboard field, see what `getDashboard()` returns in `src/data.js` (`range` is added by the app).

Orders are filtered, sorted and paged in the browser, which suits small lists. A large store would need the API to do this.

The login screen only checks the form. It does not protect any page or data. Real sign-in needs a backend that checks every request.
