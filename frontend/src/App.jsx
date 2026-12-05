/**
 * PantryPal shell: sticky brand bar and labeled navigation for the five screens.
 *
 * Locations and products are loaded once at startup and shared with Inventory,
 * Places, and Goods so those screens do not wait on a fresh catalog fetch.
 * Visited views stay mounted (hidden when inactive) so returning is instant.
 */

import { useEffect, useState } from "react"
import { api, messageFromError } from "./api.js"
import ErrorBanner from "./components/ErrorBanner.jsx"
import Goods from "./views/Goods.jsx"
import Home from "./views/Home.jsx"
import Inventory from "./views/Inventory.jsx"
import Places from "./views/Places.jsx"
import Trends from "./views/Trends.jsx"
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
  const [visited, setVisited] = useState({ home: true })
  const [locations, setLocations] = useState([])
  const [products, setProducts] = useState([])
  const [catalogReady, setCatalogReady] = useState(false)
  const [shellError, setShellError] = useState("")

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

  useEffect(() => {
    let active = true
    // One round of shared data for every screen that needs places or the catalog.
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

  function openView(id) {
    setView(id)
    setVisited((current) => (current[id] ? current : { ...current, [id]: true }))
  }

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
              onClick={() => openView(id)}
            >
              <strong>{label}</strong>
              <span>{hint}</span>
            </button>
          ))}
        </nav>
      </header>
      <main>
        <ErrorBanner message={shellError} />
        {visited.home && (
          <div hidden={view !== "home"} className={view === "home" ? "view-pane" : undefined}>
            <Home />
          </div>
        )}
        {visited.inventory && (
          <div hidden={view !== "inventory"} className={view === "inventory" ? "view-pane" : undefined}>
            <Inventory
              locations={locations}
              products={products}
              catalogReady={catalogReady}
            />
          </div>
        )}
        {visited.places && (
          <div hidden={view !== "places"} className={view === "places" ? "view-pane" : undefined}>
            <Places locations={locations} onChange={refreshLocations} />
          </div>
        )}
        {visited.goods && (
          <div hidden={view !== "goods"} className={view === "goods" ? "view-pane" : undefined}>
            <Goods
              locations={locations}
              products={products}
              catalogReady={catalogReady}
              onChange={refreshProducts}
            />
          </div>
        )}
        {visited.trends && (
          <div hidden={view !== "trends"} className={view === "trends" ? "view-pane" : undefined}>
            <Trends />
          </div>
        )}
      </main>
    </div>
  )
}
