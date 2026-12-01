// All data goes through this file. With no VITE_API_URL the dashboard uses the
// built-in sample data; set it in .env.local to read from a REST API instead.
import { catalog, getDashboard, orders as sampleOrders, RANGES } from './data.js'

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export const usingSampleData = !BASE

async function getJson(path, signal) {
  let res
  try {
    res = await fetch(`${BASE}${path}`, { signal, headers: { Accept: 'application/json' } })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new Error('Could not reach the API. Check the address, your connection and CORS settings.')
  }
  if (!res.ok) throw new Error(`The API returned an error (HTTP ${res.status}).`)
  try {
    return await res.json()
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new Error('The API did not return valid JSON.')
  }
}

const LISTS = ['kpis', 'series', 'categories', 'traffic', 'heatmap', 'products']

// GET /dashboard?range=7d|30d|90d|12m
export async function fetchDashboard(rangeKey, signal) {
  if (usingSampleData) return getDashboard(rangeKey)
  const body = await getJson(`/dashboard?range=${encodeURIComponent(rangeKey)}`, signal)
  if (!body?.totals || LISTS.some((key) => !Array.isArray(body[key])) || !body.heatmap.length) {
    throw new Error('The dashboard response is missing some fields. See the README for the format.')
  }
  return { ...body, range: RANGES.find((r) => r.key === rangeKey) }
}

// GET /orders  ->  newest first
export async function fetchOrders(_key, signal) {
  if (usingSampleData) return sampleOrders
  const body = await getJson('/orders', signal)
  if (!Array.isArray(body)) throw new Error('The orders response should be a list. See the README for the format.')
  return body
}

// GET /products
export async function fetchProducts(_key, signal) {
  if (usingSampleData) return catalog
  const body = await getJson('/products', signal)
  if (!Array.isArray(body)) throw new Error('The products response should be a list. See the README for the format.')
  return body
}
