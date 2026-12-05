/**
 * Current stock: filter by place, add packages, then use, waste, or move them.
 * The product dropdown uses the shared catalog from App; only the shelf list is fetched here.
 */

import { useState } from "react"
import { api, messageFromError } from "../api.js"
import ErrorBanner from "../components/ErrorBanner.jsx"
import Field from "../components/Field.jsx"
import LocationChips from "../components/LocationChips.jsx"
import StatusBadge from "../components/StatusBadge.jsx"
import { expiryLabel, formatQty, lotTone, todayIso } from "../format.js"
import { useAsync } from "../hooks.js"

function emptyStock() {
  return {
    productId: "",
    locationId: "",
    quantity: "",
    addedOn: todayIso(),
    expiresOn: "",
  }
}

export default function Inventory({ locations, products, catalogReady, onStockChange }) {
  const [placeId, setPlaceId] = useState(null)
  const [form, setForm] = useState(emptyStock)
  const [notice, setNotice] = useState("")
  // Starts fetching as soon as App mounts this tab in the background on Home.
  const inventory = useAsync(() => api.getInventory(placeId), [placeId])

  function chooseProduct(productId) {
    const product = products.find((row) => String(row.id) === String(productId))
    setForm((current) => ({
      ...current,
      productId,
      // Prefer the product's usual place when the form has not chosen one yet.
      locationId: current.locationId || (product?.preferred_location_id ? String(product.preferred_location_id) : ""),
    }))
  }

  async function refreshShelf() {
    inventory.reload()
    if (onStockChange) await onStockChange()
  }

  async function addStock(event) {
    event.preventDefault()
    setNotice("")
    try {
      await api.stock({
        product_id: Number(form.productId),
        location_id: Number(form.locationId),
        quantity: Number(form.quantity),
        added_on: form.addedOn,
        expires_on: form.expiresOn || null,
      })
      setForm(emptyStock())
      await refreshShelf()
    } catch (error) {
      setNotice(messageFromError(error))
    }
  }

  const lots = inventory.data || []

  return (
    <section>
      <h2>Inventory</h2>
      <p className="lede">
        Each row is one package on a shelf. Use reduces what is left, Waste marks spoilage, and Move changes the place.
      </p>
      <LocationChips locations={locations} selected={placeId} onSelect={setPlaceId} />
      <ErrorBanner message={notice || inventory.error} />
      {catalogReady && products.length === 0 && (
        <p className="muted">Add a product under Goods before stocking the shelves.</p>
      )}
      <form className="form-grid" onSubmit={addStock}>
        <Field label="Product">
          <select
            required
            value={form.productId}
            onChange={(event) => chooseProduct(event.target.value)}
          >
            <option value="">Choose</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Place">
          <select
            required
            value={form.locationId}
            onChange={(event) => setForm({ ...form, locationId: event.target.value })}
          >
            <option value="">Choose</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Quantity">
          <input
            required
            min="0.01"
            step="any"
            type="number"
            value={form.quantity}
            onChange={(event) => setForm({ ...form, quantity: event.target.value })}
          />
        </Field>
        <Field label="Stocked on">
          <input
            required
            type="date"
            value={form.addedOn}
            onChange={(event) => setForm({ ...form, addedOn: event.target.value })}
          />
        </Field>
        <Field label="Expires (optional)">
          <input
            type="date"
            value={form.expiresOn}
            onChange={(event) => setForm({ ...form, expiresOn: event.target.value })}
          />
        </Field>
        <button className="primary" type="submit">Add stock</button>
      </form>
      <p className="hint">Leave expiry blank to use the product&apos;s shelf life from Goods.</p>
      {inventory.loading && !inventory.data && <p className="muted">Loading the shelves…</p>}
      {inventory.refreshing && <p className="muted">Updating…</p>}
      {!inventory.loading && lots.length === 0 && (
        <p className="muted">{placeId == null ? "Nothing is stocked yet." : "This place is empty."}</p>
      )}
      <ul className="lots">
        {lots.map((lot) => (
          <ItemRow
            key={lot.id}
            lot={lot}
            locations={locations}
            onDone={refreshShelf}
            onError={setNotice}
          />
        ))}
      </ul>
    </section>
  )
}

function ItemRow({ lot, locations, onDone, onError }) {
  const [mode, setMode] = useState(null)
  const [quantity, setQuantity] = useState(String(Math.min(1, lot.quantity_remaining)))
  const [notes, setNotes] = useState("")
  const elsewhere = locations.filter((location) => location.id !== lot.location_id)
  const [destination, setDestination] = useState(elsewhere[0]?.id || "")

  async function submit(event) {
    event.preventDefault()
    try {
      if (mode === "use") await api.consume(lot.id, Number(quantity))
      if (mode === "waste") await api.waste(lot.id, Number(quantity), notes)
      if (mode === "move") await api.move(lot.id, Number(destination))
      setMode(null)
      onError("")
      onDone()
    } catch (error) {
      onError(messageFromError(error))
    }
  }

  return (
    <li className="lot">
      <div className="lot-main">
        <div>
          <strong>{lot.product_name}</strong>
          <span className="muted">{lot.location_name}</span>
        </div>
        <span>
          {formatQty(lot.quantity_remaining)} {lot.unit}
        </span>
        <StatusBadge tone={lotTone(lot.expires_on)} />
        <span>{expiryLabel(lot.expires_on)}</span>
      </div>
      <div className="row-actions">
        <button type="button" onClick={() => setMode(mode === "use" ? null : "use")}>Use</button>
        <button type="button" onClick={() => setMode(mode === "waste" ? null : "waste")}>Waste</button>
        <button type="button" onClick={() => setMode(mode === "move" ? null : "move")} disabled={!elsewhere.length}>
          Move
        </button>
      </div>
      {mode && (
        <form className="inline-form" onSubmit={submit}>
          {mode !== "move" && (
            <Field label="Quantity">
              <input
                required
                min="0.01"
                step="any"
                type="number"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </Field>
          )}
          {mode === "waste" && (
            <Field label="Why was it wasted?">
              <input
                placeholder="Optional note"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </Field>
          )}
          {mode === "move" && (
            <Field label="New place">
              <select value={destination} onChange={(event) => setDestination(event.target.value)}>
                {elsewhere.map((location) => (
                  <option key={location.id} value={location.id}>{location.name}</option>
                ))}
              </select>
            </Field>
          )}
          <button className="primary" type="submit">Save</button>
          <button type="button" onClick={() => setMode(null)}>Cancel</button>
        </form>
      )}
    </li>
  )
}
