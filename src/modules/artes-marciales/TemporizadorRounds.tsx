import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { guardarAjuste, leerAjuste } from '../../db/db'
import { Boton, Modal } from '../../ui'
import { desbloquearAudio, pitido } from '../../lib/sonido'
import { preferencias, sonidoGolpe } from '../../lib/feedback'

interface Config { trabajo: number; descanso: number; rounds: number }
const DEFECTO: Config = { trabajo: 180, descanso: 60, rounds: 6 }
type Fase = 'listo' | 'preparar' | 'trabajo' | 'descanso' | 'fin'

/** Un-dos al empezar cada round */
function combo() {
  if (!preferencias().golpe) return
  setTimeout(() => sonidoGolpe(), 250)
  setTimeout(() => sonidoGolpe(0.8), 430)
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function TemporizadorRounds() {
  const config = useLiveQuery(async () => (await leerAjuste<Config>('rounds')) ?? DEFECTO, [], DEFECTO)
  const [abierto, setAbierto] = useState(false)
  return (
    <>
      <button onClick={() => { desbloquearAudio(); setAbierto(true) }} className="metal flex min-h-20 w-full items-center justify-between rounded-2xl border border-borde px-4 text-left">
        <span>
          <span className="block font-display text-2xl font-bold uppercase">Temporizador de rounds</span>
          <span className="num text-sm text-suave">{config.rounds} × {mmss(config.trabajo)} · descanso {mmss(config.descanso)}</span>
        </span>
        <span className="text-3xl text-acento">▶</span>
      </button>
      {abierto && <Pantalla config={config} onCerrar={() => setAbierto(false)} />}
    </>
  )
}

function Pantalla({ config, onCerrar }: { config: Config; onCerrar: () => void }) {
  const [cfg, setCfg] = useState(config)
  const [fase, setFase] = useState<Fase>('listo')
  const [round, setRound] = useState(1)
  const [fin, setFin] = useState(0)
  const [pausa, setPausa] = useState<number | null>(null)
  const [ahora, setAhora] = useState(Date.now())
  const [ajustes, setAjustes] = useState(false)
  const aviso10 = useRef('')
  const lock = useRef<{ release: () => Promise<void> } | null>(null)

  const restante = pausa ?? Math.max(0, Math.ceil((fin - ahora) / 1000))
  const corriendo = ['preparar', 'trabajo', 'descanso'].includes(fase) && pausa === null

  useEffect(() => {
    if (!corriendo) return
    const id = setInterval(() => setAhora(Date.now()), 200)
    return () => clearInterval(id)
  }, [corriendo])

  // Mantener la pantalla encendida
  useEffect(() => {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }
    if (corriendo && !lock.current) nav.wakeLock?.request('screen').then((l) => (lock.current = l)).catch(() => {})
    return () => { if (!corriendo && lock.current) { void lock.current.release(); lock.current = null } }
  }, [corriendo])

  function iniciar(f: Fase, seg: number) {
    setFase(f)
    setFin(Date.now() + seg * 1000)
    setAhora(Date.now())
  }

  useEffect(() => {
    if (!corriendo) return
    const clave = `${fase}-${round}`
    if (restante === 10 && fase !== 'preparar' && aviso10.current !== clave) {
      aviso10.current = clave
      pitido(3, 660, 0.1)
    }
    if (restante > 0) return
    if (fase === 'preparar') { pitido(1, 1046, 0.6); combo(); iniciar('trabajo', cfg.trabajo) }
    else if (fase === 'trabajo') {
      if (round >= cfg.rounds) { pitido(3, 1046, 0.5); setFase('fin') }
      else { pitido(2, 880, 0.4); iniciar('descanso', cfg.descanso) }
    } else if (fase === 'descanso') { setRound(round + 1); pitido(1, 1046, 0.6); combo(); iniciar('trabajo', cfg.trabajo) }
  }, [restante, corriendo, fase, round, cfg])

  const color = fase === 'trabajo' ? 'bg-acento text-black' : fase === 'descanso' ? 'bg-[#1d3b2a] text-ok' : 'bg-fondo text-texto'
  const etiqueta = { listo: 'Listo', preparar: 'Prepárate', trabajo: 'A trabajar', descanso: 'Descanso', fin: '¡Terminado!' }[fase]

  return (
    <div className={`fixed inset-0 z-50 flex flex-col ${color} transition-colors`} style={{ paddingTop: 'max(env(safe-area-inset-top), 16px)', paddingBottom: 'max(env(safe-area-inset-bottom), 16px)' }}>
      <div className="flex items-center justify-between px-4">
        <button className="h-12 px-2 text-lg font-medium" onClick={onCerrar}>Cerrar</button>
        {fase === 'listo' && <button className="h-12 px-2 text-lg font-medium" onClick={() => setAjustes(true)}>Ajustes</button>}
      </div>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <p className="font-display text-3xl font-bold uppercase tracking-wide">{etiqueta}</p>
        <p className="num font-display font-bold leading-none" style={{ fontSize: 'clamp(96px, 32vw, 200px)' }}>
          {fase === 'listo' ? mmss(cfg.trabajo) : fase === 'fin' ? '0:00' : mmss(restante)}
        </p>
        <p className="num font-display text-3xl font-semibold">Round {Math.min(round, cfg.rounds)} / {cfg.rounds}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 px-4">
        {fase === 'listo' || fase === 'fin' ? (
          <Boton grande className="col-span-2 !bg-texto !text-black" onClick={() => { desbloquearAudio(); setRound(1); setPausa(null); iniciar('preparar', 5) }}>
            {fase === 'fin' ? 'Otra vez' : 'Empezar'}
          </Boton>
        ) : (
          <>
            <Boton grande variante="secundario" onClick={() => {
              if (pausa === null) setPausa(restante)
              else { setFin(Date.now() + pausa * 1000); setAhora(Date.now()); setPausa(null) }
            }}>{pausa === null ? 'Pausa' : 'Seguir'}</Boton>
            <Boton grande variante="secundario" onClick={() => { setFase('listo'); setPausa(null); setRound(1) }}>Parar</Boton>
          </>
        )}
      </div>
      <Modal abierto={ajustes} onCerrar={() => setAjustes(false)} titulo="Ajustes">
        {([['trabajo', 'Trabajo', [60, 120, 180, 240, 300]], ['descanso', 'Descanso', [30, 45, 60, 90]], ['rounds', 'Rounds', [3, 4, 5, 6, 8, 10, 12]]] as const).map(([k, nombre, valores]) => (
          <div key={k} className="mb-4">
            <p className="mb-1.5 text-sm text-suave">{nombre}</p>
            <div className="flex flex-wrap gap-2">
              {valores.map((v) => (
                <button key={v} onClick={() => setCfg({ ...cfg, [k]: v })}
                  className={`num min-h-11 min-w-14 rounded-xl border px-3 ${cfg[k] === v ? 'border-acento bg-acento/15 text-acento' : 'border-borde bg-placa-2 text-suave'}`}>
                  {k === 'rounds' ? v : mmss(v)}
                </button>
              ))}
            </div>
          </div>
        ))}
        <Boton grande className="w-full" onClick={async () => { await guardarAjuste('rounds', cfg); setAjustes(false) }}>Guardar</Boton>
      </Modal>
    </div>
  )
}
