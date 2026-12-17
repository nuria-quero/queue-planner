// Tiny reactive containers: a value plus subscribers.
// The tables hold the signed-in user's rows, loaded once from Supabase (see tables.ts).
import { useSyncExternalStore } from 'react'

export type Box<T> = {
  get: () => T
  set: (next: T) => void
  use: () => T
}

export function createBox<T>(initial: T): Box<T> {
  let value = initial
  const listeners = new Set<() => void>()
  const subscribe = (fn: () => void) => {
    listeners.add(fn)
    return () => listeners.delete(fn)
  }
  return {
    get: () => value,
    set: (next) => {
      value = next
      listeners.forEach((fn) => fn())
    },
    use: () => useSyncExternalStore(subscribe, () => value),
  }
}

/** A table is a box holding an array of rows. */
export type Table<T> = Box<T[]>
export const createTable = <T>(): Table<T> => createBox<T[]>([])

export const nowIso = () => new Date().toISOString()
