import { useRef, useState } from 'react'
import { Boton, Tarjeta } from '../../ui'
import { descargarCopia, importarDatos } from '../../db/backup'

export function CopiaSeguridad() {
  const input = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null)
  const [confirmar, setConfirmar] = useState<File | null>(null)

  async function importar(f: File) {
    try {
      await importarDatos(await f.text())
      setMsg({ ok: true, texto: 'Datos importados correctamente.' })
    } catch (e) {
      setMsg({ ok: false, texto: e instanceof Error ? e.message : 'No se pudo importar.' })
    }
    setConfirmar(null)
  }

  return (
    <Tarjeta titulo="Copia de seguridad">
      <p className="mb-3 text-sm text-suave">Tus datos se guardan solo en este dispositivo. Exporta una copia de vez en cuando.</p>
      <div className="grid grid-cols-2 gap-2">
        <Boton variante="secundario" onClick={() => descargarCopia()}>Exportar</Boton>
        <Boton variante="secundario" onClick={() => input.current?.click()}>Importar</Boton>
      </div>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) setConfirmar(f)
          e.target.value = ''
        }}
      />
      {confirmar && (
        <div className="mt-3 rounded-xl border border-aviso/40 bg-aviso/10 p-3 text-sm">
          <p className="mb-2">Importar sustituirá todos tus datos actuales. ¿Continuar?</p>
          <div className="grid grid-cols-2 gap-2">
            <Boton variante="fantasma" onClick={() => setConfirmar(null)}>Cancelar</Boton>
            <Boton onClick={() => importar(confirmar)}>Sí, importar</Boton>
          </div>
        </div>
      )}
      {msg && <p className={`mt-3 text-sm ${msg.ok ? 'text-ok' : 'text-peligro'}`}>{msg.texto}</p>}
    </Tarjeta>
  )
}
