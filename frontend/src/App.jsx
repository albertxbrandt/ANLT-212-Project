/**
 * PantryPal shell: sticky brand bar and labeled navigation for the five screens.
 * Places are loaded once here and passed into Inventory, Places, and Goods.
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
  const [locations, setLocations] = useState([])
  const [locationError, setLocationError] = useState("")

  function refreshLocations() {
    api.getLocations()
      .then((rows) => {
        setLocations(rows)
        setLocationError("")
      })
      .catch((error) => setLocationError(messageFromError(error)))
  }

  useEffect(() => {
    refreshLocations()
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
      <main key={view} className="view-pane">
        <ErrorBanner message={locationError} />
        {view === "home" && <Home />}
        {view === "inventory" && <Inventory locations={locations} />}
        {view === "places" && <Places locations={locations} onChange={refreshLocations} />}
        {view === "goods" && <Goods locations={locations} />}
        {view === "trends" && <Trends />}
      </main>
    </div>
  )
}
