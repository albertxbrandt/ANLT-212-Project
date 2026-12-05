import { fireEvent, render, screen } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { api } from "../api.js"
import StatusBadge from "../components/StatusBadge.jsx"
import { useAsync } from "../hooks.js"
import Home from "../views/Home.jsx"

vi.mock("../api.js", () => ({
  api: {
    getInsights: vi.fn(),
    getLocations: vi.fn(),
  },
  messageFromError: (error) => error.message || "Could not reach the server.",
}))

function Probe({ loader }) {
  const state = useAsync(loader, [])
  if (state.loading) return <p>Loading</p>
  if (state.error) return <p>{state.error}</p>
  return <p>{state.data}</p>
}

test("status badge names the shelf tone", () => {
  render(<StatusBadge tone="expiring" />)
  expect(screen.getByText("Use soon")).toBeInTheDocument()
})

test("useAsync renders loaded data", async () => {
  render(<Probe loader={() => Promise.resolve("Rice")} />)
  expect(await screen.findByText("Rice")).toBeInTheDocument()
})

test("useAsync renders a failure", async () => {
  render(<Probe loader={() => Promise.reject(new Error("nope"))} />)
  expect(await screen.findByText("nope")).toBeInTheDocument()
})

test("useAsync keeps prior data while refreshing", async () => {
  let resolveSecond
  let calls = 0

  function ProbeReload() {
    const state = useAsync(() => {
      calls += 1
      if (calls === 1) return Promise.resolve("Eggs")
      return new Promise((resolve) => {
        resolveSecond = resolve
      })
    }, [])
    return (
      <div>
        <p>{state.data || (state.loading ? "Loading" : "")}</p>
        <p>{state.refreshing ? "Refreshing" : "Idle"}</p>
        <button type="button" onClick={state.reload}>reload</button>
      </div>
    )
  }

  render(<ProbeReload />)
  expect(await screen.findByText("Eggs")).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "reload" }))
  expect(await screen.findByText("Refreshing")).toBeInTheDocument()
  expect(screen.getByText("Eggs")).toBeInTheDocument()
  resolveSecond("Bacon")
  expect(await screen.findByText("Bacon")).toBeInTheDocument()
  expect(screen.getByText("Idle")).toBeInTheDocument()
})

test("home shows server restock and expiry rows", async () => {
  const insights = {
    loading: false,
    refreshing: false,
    error: "",
    data: {
      summary: {
        active_lots: 2,
        products_on_hand: 2,
        expiring_soon: 1,
        restock_needed: 1,
        waste_events_this_month: 1,
      },
      expiring: [{
        id: 1,
        product_name: "Spinach",
        quantity_remaining: 1,
        unit: "bag",
        expires_on: "2026-10-08",
        location_name: "Fridge",
      }],
      restock: [{
        product_id: 2,
        name: "Milk",
        unit: "gal",
        on_hand: 0.5,
        suggested_quantity: 1,
        reasons: ["Below minimum stock"],
      }],
      waste_this_month: [],
    },
  }

  render(<Home insights={insights} />)
  expect(screen.getByText("Items on hand")).toBeInTheDocument()
  expect(screen.getByText("Milk")).toBeInTheDocument()
  expect(screen.getByText("Spinach")).toBeInTheDocument()
  expect(screen.getByText("Buy 1 gal")).toBeInTheDocument()
  expect(screen.getByText("1 waste entry this month.")).toBeInTheDocument()
})
