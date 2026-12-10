import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router-dom'
import { Bar, BarChart, ResponsiveContainer, XAxis, ReferenceLine, Cell } from 'recharts'
import { aFecha, DIAS_CORTO, diaSemana, fechaLarga, hoy } from '../../lib/fechas'
import { Anillo, Boton, Pagina, Tarjeta } from '../../ui'
import { LogoA } from '../../ui/Logo'
import { useHorario, usePerfil, usePesoActual, usePesos } from '../perfil/datos'
import { useRutina } from '../gimnasio/datos'
import { useObjetivoDia } from '../nutricion/entrenoDia'
import { useMenu } from '../alimentacion/datos'
import { sumarMacros } from '../alimentacion/generador'
import { textoTipoDia } from '../alimentacion/VistaMenu'
import { calcularAsistencia, useSesiones } from '../artes-marciales/datos'
import { PlanDelDia } from './PlanDelDia'
import { calcularResumen } from './estadisticas'

export function PaginaInicio() {
  const perfil = usePerfil()
  const peso = usePesoActual(perfil)
  const horario = useHorario()
  const { rutina } = useRutina(perfil, horario)
  const h = hoy()
  const objetivo = useObjetivoDia(perfil, peso, h)
  const menu = useMenu(h)
  const sesiones = useSesiones()
  usePesos()
  const navegar = useNavigate()
  const desde = perfil ? aFecha(new Date(perfil.creado)) : h
  const resumen = useLiveQuery(() => calcularResumen(desde), [desde, menu, sesiones])
  if (!perfil || !objetivo) return null

  const comido = menu ? sumarMacros(menu.comidas.filter((c) => c.comida === true).map((c) => c.macros)) : { kcal: 0, proteina: 0, carbohidratos: 0, grasas: 0 }
  const hechas = menu?.comidas.filter((c) => c.comida === true).length ?? 0
  const pendientes = calcularAsistencia(sesiones, horario, desde).pendientes

  return (
    <Pagina titulo="Airon" subtitulo={`${fechaLarga(h)} · ${textoTipoDia(objetivo)}`} derecha={<LogoA size={44} />}>
      <PlanDelDia
        horario={horario}
        rutina={rutina}
        resumenMenu={
          <div className="flex items-center justify-between gap-2">
            <span className="num text-suave">{menu ? `${hechas}/${menu.comidas.length} comidas` : 'Sin menú aún'}</span>
            <Boton variante="secundario" onClick={() => navegar('/alimentacion')}>Ver menú de hoy</Boton>
          </div>
        }
      />

      {pendientes.length > 0 && (
        <button onClick={() => navegar('/deporte?sub=marciales')} className="rounded-2xl border border-aviso/40 bg-aviso/10 p-4 text-left">
          Tienes {pendientes.length} clase{pendientes.length > 1 ? 's' : ''} de artes marciales sin marcar esta semana. <span className="text-acento">Responder →</span>
        </button>
      )}

      <Tarjeta titulo="Hoy llevas">
        <div className="flex items-center justify-around gap-3">
          <Anillo valor={comido.kcal} objetivo={objetivo.kcal} tam={150} grosor={13}>
            <span className="num font-display text-4xl font-extrabold leading-none">{comido.kcal}</span>
            <span className="num text-xs text-suave">de {objetivo.kcal} kcal</span>
          </Anillo>
          <div className="flex flex-col items-center gap-2">
            <Anillo valor={comido.proteina} objetivo={objetivo.proteina} tam={104} grosor={10} color="#34d17a">
              <span className="num font-display text-2xl font-extrabold leading-none">{comido.proteina}</span>
              <span className="num text-[11px] text-suave">/ {objetivo.proteina} g</span>
            </Anillo>
            <span className="text-xs uppercase tracking-widest text-suave">Proteína</span>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-suave">Marca tus comidas como "Comida" en el menú para que cuenten.</p>
      </Tarjeta>

      <div className="grid grid-cols-2 gap-2">
        <Boton grande onClick={() => navegar('/deporte?sub=gimnasio')}>Empezar entreno</Boton>
        <Boton grande variante="secundario" onClick={() => navegar('/alimentacion')}>Ver menú de hoy</Boton>
      </div>

      {resumen && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Racha valor={resumen.rachaEntreno} texto="Racha de entreno" />
            <Racha valor={resumen.rachaDieta} texto="Racha de dieta" />
          </div>

          <Tarjeta titulo="Esta semana">
            <div className="grid grid-cols-3 gap-2 text-center">
              <Dato valor={String(resumen.semana.entrenos)} texto="Entrenos" />
              <Dato valor={resumen.semana.pesoMedio ? `${resumen.semana.pesoMedio.toLocaleString('es-ES')}` : '—'} texto="Peso medio (kg)" />
              <Dato valor={resumen.semana.kcalMedia ? String(resumen.semana.kcalMedia) : '—'} texto="kcal medias" />
            </div>
            {resumen.ultimos7.some((d) => d.kcal > 0) && <>
            <p className="mb-1 mt-4 text-sm text-suave">Calorías comidas los últimos 7 días (verde: dentro del objetivo)</p>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resumen.ultimos7} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
                  <XAxis dataKey="fecha" tickFormatter={(f) => DIAS_CORTO[diaSemana(String(f))]} stroke="#8d949d" fontSize={12} tickLine={false} axisLine={false} />
                  <ReferenceLine y={objetivo.kcal} stroke="#8d949d" strokeDasharray="4 4" />
                  <Bar dataKey="kcal" radius={[6, 6, 0, 0]}>
                    {resumen.ultimos7.map((d) => (
                      <Cell key={d.fecha} fill={d.objetivo && d.kcal >= d.objetivo * 0.85 && d.kcal <= d.objetivo * 1.12 ? '#34d17a' : '#ff4a1c'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            </>}
          </Tarjeta>
        </>
      )}
    </Pagina>
  )
}

function Racha({ valor, texto }: { valor: number; texto: string }) {
  return (
    <div className="tarjeta relative overflow-hidden rounded-3xl p-4">
      <p className="num font-display text-5xl font-extrabold italic leading-none"><span className="texto-fuego">{valor}</span> <span className="text-3xl not-italic">🔥</span></p>
      <p className="text-sm text-suave">{texto} · {valor === 1 ? 'día' : 'días'}</p>
    </div>
  )
}
function Dato({ valor, texto }: { valor: string; texto: string }) {
  return (
    <div className="rounded-xl bg-placa-2 p-3">
      <p className="num font-display text-2xl font-bold">{valor}</p>
      <p className="text-xs text-suave">{texto}</p>
    </div>
  )
}
