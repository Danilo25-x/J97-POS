// Vuelve a ejecutar la carga de una pantalla cuando cambia alguna de sus tablas.
import { useEffect, useRef } from 'react'
import { subscribeData } from './sync.js'

export function useDataChanged(tables, callback) {
  const ref = useRef(callback)
  ref.current = callback
  useEffect(() => subscribeData((table) => { if (tables.includes(table)) ref.current() }), [])
}
