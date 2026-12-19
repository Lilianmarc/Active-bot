import { useEffect, useState } from 'react'

// State that survives a page refresh. Falls back safely if storage is blocked or damaged.
export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      if (saved !== null) {
        const parsed = JSON.parse(saved)
        const start = typeof initial === 'function' ? initial() : initial
        if (!Array.isArray(start) || Array.isArray(parsed)) return parsed
      }
    } catch (error) {
      console.error(`Could not load ${key}`, error)
    }
    return typeof initial === 'function' ? initial() : initial
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error(`Could not save ${key}`, error)
    }
  }, [key, value])
  return [value, setValue]
}

export const newId = () => Date.now() + Math.floor(Math.random() * 1000)
