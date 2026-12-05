import { useEffect, useState } from "react"
import { messageFromError } from "./api.js"

/**
 * Load data for a screen.
 *
 * Keeps the last successful payload while a refresh is in flight so switching
 * back to Inventory or Goods does not flash an empty loading state.
 * loader runs again when deps change or when reload() is used.
 */
export function useAsync(loader, deps) {
  const [tick, setTick] = useState(0)
  const [state, setState] = useState({ loading: true, refreshing: false, error: "", data: null })

  useEffect(() => {
    let active = true
    setState((current) => ({
      ...current,
      loading: current.data == null,
      refreshing: current.data != null,
      error: "",
    }))
    loader()
      .then((data) => {
        if (active) setState({ loading: false, refreshing: false, error: "", data })
      })
      .catch((error) => {
        if (active) {
          setState((current) => ({
            loading: false,
            refreshing: false,
            error: messageFromError(error),
            data: current.data,
          }))
        }
      })
    return () => {
      active = false
    }
  }, [...deps, tick])

  return {
    ...state,
    reload: () => setTick((value) => value + 1),
  }
}
