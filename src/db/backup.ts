import { db } from './db'

const FORMATO = 'acero-backup'

/** Exporta todas las tablas en un objeto JSON */
export async function exportarDatos() {
  const tablas: Record<string, unknown[]> = {}
  for (const t of db.tables) tablas[t.name] = await t.toArray()
  return { formato: FORMATO, version: db.verno, fecha: new Date().toISOString(), tablas }
}

export async function descargarCopia() {
  const datos = await exportarDatos()
  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `acero-copia-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Sustituye todos los datos por los de la copia */
export async function importarDatos(texto: string) {
  const datos = JSON.parse(texto)
  if (datos?.formato !== FORMATO || typeof datos.tablas !== 'object') {
    throw new Error('El archivo no es una copia de ACERO')
  }
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) {
      await t.clear()
      const filas = datos.tablas[t.name]
      if (Array.isArray(filas) && filas.length) await t.bulkAdd(filas)
    }
  })
}
