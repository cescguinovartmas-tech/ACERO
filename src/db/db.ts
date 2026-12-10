import Dexie, { type EntityTable } from 'dexie'
import type { Ajuste, RegistroPeso, SesionMarcial } from './types'

/**
 * Base de datos local (IndexedDB). Cada módulo tiene su tabla.
 * Para añadir tablas: subir la versión y declarar el nuevo esquema.
 */
export class AceroDB extends Dexie {
  ajustes!: EntityTable<Ajuste, 'clave'>
  pesos!: EntityTable<RegistroPeso, 'id'>
  marciales!: EntityTable<SesionMarcial, 'id'>
  // Tablas de fases posteriores (esquema ya reservado)
  entrenos!: EntityTable<any, 'id'>
  menus!: EntityTable<any, 'fecha'>
  favoritos!: EntityTable<any, 'recetaId'>

  constructor() {
    super('acero')
    this.version(1).stores({
      ajustes: '&clave',
      pesos: '++id, fecha',
      marciales: '++id, fecha',
      entrenos: '++id, fecha',
      menus: '&fecha',
      favoritos: '&recetaId',
    })
    this.version(2).stores({ entrenos: '++id, fecha, inicio' })
  }
}

export const db = new AceroDB()

export async function leerAjuste<T>(clave: string): Promise<T | undefined> {
  return (await db.ajustes.get(clave))?.valor as T | undefined
}
export async function guardarAjuste<T>(clave: string, valor: T) {
  await db.ajustes.put({ clave, valor })
}
