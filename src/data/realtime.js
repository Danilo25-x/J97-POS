// Escucha cambios de Supabase en las tablas de cartera e inventario.
// Cada aviso sólo refresca la tabla que cambió, con una pausa para agrupar ráfagas.
import { getSupabase } from './supabase.js'
import { refreshTable } from './sync.js'

const TABLES = ['customers', 'credits', 'credit_payments', 'sales', 'sale_items', 'products', 'product_variants']
const PAUSA_MS = 800

let channel = null
let escuchandoSesion = false
const timers = new Map()

function programar(table) {
  clearTimeout(timers.get(table))
  timers.set(table, setTimeout(() => refreshTable(table), PAUSA_MS))
}

export function stopRealtime() {
  if (channel) { getSupabase().removeChannel(channel); channel = null }
}

export async function startRealtime() {
  const sb = getSupabase()
  if (!escuchandoSesion) {
    escuchandoSesion = true
    sb.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') startRealtime()
      if (event === 'SIGNED_OUT') stopRealtime()
    })
  }
  const { data } = await sb.auth.getSession()
  if (!data?.session) return
  stopRealtime()
  channel = sb.channel('j97-cambios')
  for (const table of TABLES) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => programar(table))
  }
  channel.subscribe()
}
