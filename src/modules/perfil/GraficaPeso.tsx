import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from 'recharts'
import type { RegistroPeso } from '../../db/types'
import { fechaCorta } from '../../lib/fechas'

export function GraficaPeso({ datos, objetivo }: { datos: RegistroPeso[]; objetivo?: number }) {
  if (datos.length < 2) return <p className="py-6 text-center text-sm text-suave">Registra tu peso varios días para ver la gráfica.</p>
  const kgs = datos.map((d) => d.kg).concat(objetivo ? [objetivo] : [])
  const min = Math.floor(Math.min(...kgs) - 1)
  const max = Math.ceil(Math.max(...kgs) + 1)
  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={datos} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="gp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ff5a1f" stopOpacity={0.35} />
              <stop offset="1" stopColor="#ff5a1f" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="fecha" tickFormatter={fechaCorta} stroke="#8d949d" fontSize={12} tickLine={false} axisLine={false} minTickGap={24} />
          <YAxis domain={[min, max]} stroke="#8d949d" fontSize={12} tickLine={false} axisLine={false} />
          {objetivo && <ReferenceLine y={objetivo} stroke="#3ccf7a" strokeDasharray="4 4" />}
          <Tooltip
            contentStyle={{ background: '#1f2226', border: '1px solid #2b2f35', borderRadius: 12 }}
            labelFormatter={(f) => fechaCorta(String(f))}
            formatter={(v) => [`${v} kg`, 'Peso']}
          />
          <Area type="monotone" dataKey="kg" stroke="#ff5a1f" strokeWidth={2.5} fill="url(#gp)" dot={{ r: 3, fill: '#ff5a1f' }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
