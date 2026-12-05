/**
 * PantryPal shell: sticky brand bar and labeled navigation for the five screens.
 *
 * While Home is showing, every other tab is already mounted in the background
 * (hidden) so Inventory, Places, Goods, and Trends finish loading before you
 * click them. Locations, products, and insights are fetched once and shared.
 */

import { useEffect, useState } from "react"
import { api, messageFromError } from "./api.js"
import ErrorBanner from "./components/ErrorBanner.jsx"
import Goods from "./views/Goods.jsx"
import Home from "./views/Home.jsx"
import Inventory from "./views/Inventory.jsx"
import Places from "./views/Places.jsx"
import Trends from "./views/Trends.jsx"
import { useAsync } from "./hooks.js"
import "./App.css"

const VIEWS = [
  ["home", "Home", "Overview"],
  ["inventory", "Inventory", "What's stocked"],
  ["places", "Places", "Where food lives"],
  ["goods", "Goods", "Product catalog"],
  ["trends", "Trends", "Use and waste"],
]

export default function App() {
  const [view, setView] = useState("home")
  const [locations, setLocations] = useState([])
  const [products, setProducts] = useState([])
  const [catalogReady, setCatalogReady] = useState(false)
  const [shellError, setShellError] = useState("")
  // One insights payload for both Home and Trends — avoids a double fetch.
  const insights = useAsync(() => api.getInsights(), [])

  function refreshLocations() {
    return api.getLocations()
      .then((rows) => {
        setLocations(rows)
        return rows
      })
  }

  function refreshProducts() {
    return api.getProducts()
      .then((rows) => {
        setProducts(rows)
        return rows
      })
  }

  function refreshAfterStockChange() {
    // Shelf changes affect the dashboard and trends numbers too.
    insights.reload()
    return refreshProducts()
  }

  useEffect(() => {
    let active = true
    Promise.all([refreshLocations(), refreshProducts()])
      .then(() => {
        if (active) {
          setShellError("")
          setCatalogReady(true)
        }
      })
      .catch((error) => {
        if (active) {
          setShellError(messageFromError(error))
          setCatalogReady(true)
        }
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="app">
      <header className="shell-top">
        <div className="brand-row">
          <div className="brand-mark">
            <div className="brand-glyph" aria-hidden="true" />
            <div>
              <p className="eyebrow">Household inventory</p>
              <h1>PantryPal</h1>
            </div>
          </div>
          <p className="tagline">
            See what is on the shelf, when it expires, and what to buy before you run out.
          </p>
        </div>
        <nav className="nav" aria-label="Sections">
          {VIEWS.map(([id, label, hint]) => (
            <button
              key={id}
              type="button"
              className="nav-btn"
              aria-current={view === id ? "page" : undefined}
              onClick={() => setView(id)}
            >
              <strong>{label}</strong>
              <span>{hint}</span>
            </button>
          ))}
        </nav>
      </header>
      <main>
        <ErrorBanner message={shellError} />
        {/* All tabs mount immediately so their data loads while Home is visible. */}
        <div hidden={view !== "home"} className={view === "home" ? "view-pane" : undefined}>
          <Home insights={insights} />
        </div>
        <div hidden={view !== "inventory"} className={view === "inventory" ? "view-pane" : undefined}>
          <Inventory
            locations={locations}
            products={products}
            catalogReady={catalogReady}
            onStockChange={refreshAfterStockChange}
          />
        </div>
        <div hidden={view !== "places"} className={view === "places" ? "view-pane" : undefined}>
          <Places locations={locations} onChange={refreshLocations} />
        </div>
        <div hidden={view !== "goods"} className={view === "goods" ? "view-pane" : undefined}>
          <Goods
            locations={locations}
            products={products}
            catalogReady={catalogReady}
            onChange={refreshProducts}
          />
        </div>
        <div hidden={view !== "trends"} className={view === "trends" ? "view-pane" : undefined}>
          <Trends insights={insights} />
        </div>
      </main>
    </div>
  )
}
