/**
 * Product catalog: names, shelf life, and the minimum amount to keep on hand.
 * The catalog list comes from App so this screen does not wait on its own fetch.
 */

import { useState } from "react"
import { api, messageFromError } from "../api.js"
import ErrorBanner from "../components/ErrorBanner.jsx"
import Field from "../components/Field.jsx"

const EMPTY = {
  id: null,
  name: "",
  category: "",
  unit: "",
  shelfLife: "",
  par: "",
  placeId: "",
}

export default function Goods({ locations, products, catalogReady, onChange }) {
  const [form, setForm] = useState(EMPTY)
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState(false)

  function edit(product) {
    setForm({
      id: product.id,
      name: product.name,
      category: product.category,
      unit: product.unit,
      shelfLife: String(product.shelf_life_days),
      par: String(product.par_quantity),
      placeId: product.preferred_location_id ? String(product.preferred_location_id) : "",
    })
  }

  async function save(event) {
    event.preventDefault()
    setNotice("")
    setBusy(true)
    const body = {
      name: form.name,
      category: form.category,
      unit: form.unit,
      shelf_life_days: Number(form.shelfLife),
      par_quantity: Number(form.par),
      preferred_location_id: form.placeId ? Number(form.placeId) : null,
    }
    try {
      if (form.id) await api.updateProduct(form.id, body)
      else await api.createProduct(body)
      setForm(EMPTY)
      await onChange()
    } catch (error) {
      setNotice(messageFromError(error))
    } finally {
      setBusy(false)
    }
  }

  async function remove(product) {
    setNotice("")
    setBusy(true)
    try {
      await api.deleteProduct(product.id)
      if (form.id === product.id) setForm(EMPTY)
      await onChange()
    } catch (error) {
      setNotice(messageFromError(error))
    } finally {
      setBusy(false)
    }
  }

  const placeName = Object.fromEntries(locations.map((location) => [location.id, location.name]))

  return (
    <section>
      <h2>Goods</h2>
      <p className="lede">
        Products are the foods you buy repeatedly. Shelf life fills in expiry when you stock a package.
        Minimum stock is how much you want to keep before PantryPal suggests buying more.
      </p>
      <ErrorBanner message={notice} />
      <form className="form-grid" onSubmit={save}>
        <Field label="Name">
          <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        </Field>
        <Field label="Category">
          <input required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
        </Field>
        <Field label="Unit">
          <input
            required
            placeholder="lb, gal, bag…"
            value={form.unit}
            onChange={(event) => setForm({ ...form, unit: event.target.value })}
          />
        </Field>
        <Field label="Shelf life (days)">
          <input
            required
            min="0"
            step="1"
            type="number"
            value={form.shelfLife}
            onChange={(event) => setForm({ ...form, shelfLife: event.target.value })}
          />
        </Field>
        <Field label="Minimum to keep on hand">
          <input
            required
            min="0"
            step="any"
            type="number"
            value={form.par}
            onChange={(event) => setForm({ ...form, par: event.target.value })}
          />
        </Field>
        <Field label="Usual place">
          <select value={form.placeId} onChange={(event) => setForm({ ...form, placeId: event.target.value })}>
            <option value="">None</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>{location.name}</option>
            ))}
          </select>
        </Field>
        <button className="primary" type="submit" disabled={busy}>
          {form.id ? "Save product" : "Add product"}
        </button>
        {form.id && (
          <button type="button" onClick={() => setForm(EMPTY)}>Cancel edit</button>
        )}
      </form>
      {!catalogReady && <p className="muted">Loading the catalog…</p>}
      {catalogReady && products.length === 0 && (
        <p className="muted">No products yet. Add milk, rice, or anything else you track.</p>
      )}
      <ul className="records">
        {products.map((product) => (
          <li key={product.id}>
            <div>
              <strong>{product.name}</strong>
              <span className="muted">
                {product.category}
                {" · "}
                {product.shelf_life_days} day shelf life
                {" · "}
                keep at least {product.par_quantity} {product.unit}
                {product.preferred_location_id
                  ? ` · usually ${placeName[product.preferred_location_id] || "stored"}`
                  : ""}
              </span>
            </div>
            <div className="row-actions">
              <button type="button" onClick={() => edit(product)}>Edit</button>
              <button type="button" onClick={() => remove(product)} disabled={busy}>Remove</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
