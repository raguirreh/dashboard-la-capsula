import { useState } from 'react';
import { Card, Col, InputNumber, Row, Select, Tag, Typography, Divider, Tooltip } from 'antd';
import { MedicineBoxOutlined, InfoCircleOutlined, CalendarOutlined } from '@ant-design/icons';

const { Text } = Typography;

const HORAS_TURNO = 8;

// Feriados oficiales Perú 2025-2026
const PERU_HOLIDAYS: Record<string, string> = {
  // 2025
  '2025-01-01': 'Año Nuevo',
  '2025-04-17': 'Jueves Santo',
  '2025-04-18': 'Viernes Santo',
  '2025-05-01': 'Día del Trabajo',
  '2025-06-29': 'San Pedro y San Pablo',
  '2025-07-28': 'Fiestas Patrias',
  '2025-07-29': 'Gran Mariscal Ramón Castilla',
  '2025-08-30': 'Santa Rosa de Lima',
  '2025-10-08': 'Batalla de Angamos',
  '2025-11-01': 'Todos los Santos',
  '2025-12-08': 'Inmaculada Concepción',
  '2025-12-25': 'Navidad',
  // 2026
  '2026-01-01': 'Año Nuevo',
  '2026-04-02': 'Jueves Santo',
  '2026-04-03': 'Viernes Santo',
  '2026-05-01': 'Día del Trabajo',
  '2026-06-29': 'San Pedro y San Pablo',
  '2026-07-28': 'Fiestas Patrias',
  '2026-07-29': 'Gran Mariscal Ramón Castilla',
  '2026-08-30': 'Santa Rosa de Lima',
  '2026-10-08': 'Batalla de Angamos',
  '2026-11-01': 'Todos los Santos',
  '2026-12-08': 'Inmaculada Concepción',
  '2026-12-25': 'Navidad',
};

function toDateKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isWeekend(d: Date) {
  const dow = d.getDay();
  return dow === 0 || dow === 6;
}

const DAY_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

const TURNOS = [
  { key: 'manana', label: 'Mañana', horario: '7:00 – 15:00', icon: '🌅', noche: false },
  { key: 'tarde',  label: 'Tarde',  horario: '15:00 – 23:00', icon: '☀️', noche: false },
  { key: 'noche',  label: 'Noche',  horario: '23:00 – 7:00',  icon: '🌙', noche: true },
];

const SCHEDULE = {
  lv: { label: 'Lunes – Viernes', medicina: { manana: 4, tarde: 4, noche: 1 }, pediatria: { manana: 3, tarde: 3, noche: 1 } },
  sd: { label: 'Sábado – Domingo', medicina: { manana: 3, tarde: 3, noche: 1 }, pediatria: { manana: 3, tarde: 3, noche: 1 } },
};

interface Costos {
  medNormal: number;
  medNoche: number;
  pedNormal: number;
  pedNoche: number;
}

function calcCostoTurno(medicos: number, pediatras: number, esFeriado: boolean, esNoche: boolean, costos: Costos): number {
  // Noche o feriado → tarifa feriado en todos los turnos del día
  const useAlta = esNoche || esFeriado;
  const cMed = useAlta ? costos.medNoche : costos.medNormal;
  const cPed = useAlta ? costos.pedNoche : costos.pedNormal;
  return (medicos * cMed + pediatras * cPed) * HORAS_TURNO;
}

function calcCostoDia(date: Date, costos: Costos): { costo: number; feriado?: string } {
  const key = toDateKey(date);
  const feriado = PERU_HOLIDAYS[key];
  const sched = isWeekend(date) ? SCHEDULE.sd : SCHEDULE.lv;
  let costo = 0;
  for (const t of TURNOS) {
    const med = sched.medicina[t.key as keyof typeof sched.medicina];
    const ped = sched.pediatria[t.key as keyof typeof sched.pediatria];
    costo += calcCostoTurno(med, ped, !!feriado, t.noche, costos);
  }
  return { costo, feriado };
}

function formatSoles(n: number) {
  return `S/. ${n.toLocaleString('es-PE', { minimumFractionDigits: 0 })}`;
}

function getDaysInMonth(year: number, month: number): Date[] {
  const days: Date[] = [];
  const d = new Date(year, month, 1);
  while (d.getMonth() === month) {
    days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

// Build month options for 2025-2026
const MONTH_OPTIONS = (() => {
  const opts: { label: string; value: string }[] = [];
  const names = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  for (const year of [2025, 2026]) {
    for (let m = 0; m < 12; m++) {
      opts.push({ label: `${names[m]} ${year}`, value: `${year}-${m}` });
    }
  }
  return opts;
})();

interface TurnoGridProps {
  dia: typeof SCHEDULE.lv;
  costos: Costos;
  color: string;
  esFeriado: boolean;
}

function TurnoGrid({ dia, costos, color, esFeriado }: TurnoGridProps) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {TURNOS.map((t) => {
        const med = dia.medicina[t.key as keyof typeof dia.medicina];
        const ped = dia.pediatria[t.key as keyof typeof dia.pediatria];
        const costo = calcCostoTurno(med, ped, esFeriado, t.noche, costos);
        const useAlta = t.noche || esFeriado;
        return (
          <Tooltip
            key={t.key}
            title={
              <div style={{ fontSize: 12 }}>
                <div>🩺 {med} méd × S/.{useAlta ? costos.medNoche : costos.medNormal}/h × {HORAS_TURNO}h</div>
                <div>👶 {ped} ped × S/.{useAlta ? costos.pedNoche : costos.pedNormal}/h × {HORAS_TURNO}h</div>
                {esFeriado && !t.noche && <div style={{ color: '#fcd34d', marginTop: 2 }}>🗓 Tarifa feriado aplicada</div>}
                <div style={{ marginTop: 4, fontWeight: 700 }}>Total: {formatSoles(costo)}</div>
              </div>
            }
          >
            <div style={{
              flex: 1,
              textAlign: 'center',
              background: esFeriado ? '#fef2f2' : t.noche ? '#fef3c7' : '#f9f9fb',
              borderRadius: 8,
              padding: '8px 4px',
              borderTop: `3px solid ${esFeriado ? '#ef4444' : t.noche ? '#f59e0b' : color}`,
              cursor: 'default',
            }}>
              <div style={{ fontSize: 14, marginBottom: 2 }}>{t.icon}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: esFeriado ? '#ef4444' : t.noche ? '#f59e0b' : color }}>
                {med + ped}
              </div>
              <div style={{ fontSize: 9, color: '#888' }}>méd.</div>
              <div style={{ fontSize: 10, color: '#555', fontWeight: 600, marginTop: 2 }}>
                {formatSoles(costo)}
              </div>
            </div>
          </Tooltip>
        );
      })}
    </div>
  );
}

interface DayDetailProps {
  date: Date;
  costos: Costos;
}

function DayDetail({ date, costos }: DayDetailProps) {
  const { costo, feriado } = calcCostoDia(date, costos);
  const weekend = isWeekend(date);
  const sched = weekend ? SCHEDULE.sd : SCHEDULE.lv;
  const dow = DAY_LABELS[date.getDay()];
  const dayNum = date.getDate();

  let bg = '#f9f9fb';
  let border = '#e5e7eb';
  let textColor = '#374151';
  if (feriado) { bg = '#fef2f2'; border = '#fca5a5'; textColor = '#b91c1c'; }
  else if (weekend) { bg = '#f0f9ff'; border = '#bae6fd'; textColor = '#0369a1'; }

  return (
    <Tooltip
      title={
        <div style={{ fontSize: 12, minWidth: 200 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>
            {dow} {dayNum} — {feriado ? `🗓 ${feriado}` : weekend ? 'Fin de semana' : 'Día laboral'}
          </div>
          {TURNOS.map((t) => {
            const med = sched.medicina[t.key as keyof typeof sched.medicina];
            const ped = sched.pediatria[t.key as keyof typeof sched.pediatria];
            const useAlta = t.noche || !!feriado;
            const c = calcCostoTurno(med, ped, !!feriado, t.noche, costos);
            return (
              <div key={t.key} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                <span>{t.icon} {t.label} {useAlta && !t.noche ? <span style={{ color: '#fbbf24' }}>★feriado</span> : ''}</span>
                <span style={{ fontWeight: 600 }}>{formatSoles(c)}</span>
              </div>
            );
          })}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.3)', marginTop: 6, paddingTop: 4, fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
            <span>Total día</span>
            <span>{formatSoles(costo)}</span>
          </div>
        </div>
      }
    >
      <div style={{
        padding: '6px 4px',
        borderRadius: 8,
        background: bg,
        border: `1px solid ${border}`,
        textAlign: 'center',
        cursor: 'default',
        minWidth: 0,
      }}>
        <div style={{ fontSize: 9, color: textColor, fontWeight: 600 }}>{dow}</div>
        <div style={{ fontSize: 13, fontWeight: 700, color: textColor }}>{dayNum}</div>
        {feriado && (
          <div style={{ fontSize: 8, color: '#dc2626', lineHeight: 1.1, marginTop: 1 }}>🗓</div>
        )}
        <div style={{ fontSize: 9, color: '#6b7280', marginTop: 1 }}>{formatSoles(costo).replace('S/. ', 'S/.')}</div>
      </div>
    </Tooltip>
  );
}

export default function MedicosPanel() {
  const now = new Date();
  const [costos, setCostos] = useState<Costos>({ medNormal: 30, medNoche: 35, pedNormal: 40, pedNoche: 45 });
  const [selectedMonth, setSelectedMonth] = useState(`${now.getFullYear()}-${now.getMonth()}`);

  const set = (key: keyof Costos) => (val: number | null) =>
    setCostos((prev) => ({ ...prev, [key]: val ?? prev[key] }));

  const [yearStr, monthStr] = selectedMonth.split('-');
  const year = parseInt(yearStr);
  const month = parseInt(monthStr);
  const days = getDaysInMonth(year, month);

  // Monthly totals
  let costoMes = 0;
  let feriadosCount = 0;
  let lvCount = 0; let sdCount = 0;
  for (const d of days) {
    const { costo, feriado } = calcCostoDia(d, costos);
    costoMes += costo;
    if (feriado) feriadosCount++;
    if (isWeekend(d)) sdCount++; else lvCount++;
  }

  // Base costs (no holidays for comparison)
  const costoDiaLV = TURNOS.reduce((acc, t) => acc + calcCostoTurno(
    SCHEDULE.lv.medicina[t.key as keyof typeof SCHEDULE.lv.medicina],
    SCHEDULE.lv.pediatria[t.key as keyof typeof SCHEDULE.lv.pediatria],
    false, t.noche, costos), 0);
  const costoDiaSD = TURNOS.reduce((acc, t) => acc + calcCostoTurno(
    SCHEDULE.sd.medicina[t.key as keyof typeof SCHEDULE.sd.medicina],
    SCHEDULE.sd.pediatria[t.key as keyof typeof SCHEDULE.sd.pediatria],
    false, t.noche, costos), 0);

  // Build calendar grid (start on Sunday=0)
  const firstDow = days[0].getDay();
  const calendarCells: (Date | null)[] = [
    ...Array(firstDow).fill(null),
    ...days,
  ];
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);

  return (
    <Card
      title={
        <span>
          <MedicineBoxOutlined style={{ marginRight: 8, color: '#0ea5e9' }} />
          Equipo Médico
        </span>
      }
    >
      {/* Totales */}
      <Row gutter={[12, 12]} style={{ marginBottom: 20 }}>
        {[
          { n: 51, label: 'Total médicos', color: '#0ea5e9', bg: '#f0f9ff' },
          { n: 28, label: 'Medicina General', color: '#7c3aed', bg: '#f5f3ff' },
          { n: 23, label: 'Pediatría', color: '#db2777', bg: '#fdf2f8' },
        ].map(({ n, label, color, bg }) => (
          <Col xs={8} key={label}>
            <div style={{ textAlign: 'center', padding: '12px 8px', background: bg, borderRadius: 10 }}>
              <div style={{ fontSize: 28, fontWeight: 700, color }}>{n}</div>
              <Text type="secondary" style={{ fontSize: 11 }}>{label}</Text>
            </div>
          </Col>
        ))}
      </Row>

      {/* Costos editables */}
      <div style={{ background: '#f8fafc', borderRadius: 10, padding: '14px 16px', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
          <Text strong style={{ fontSize: 13 }}>Costos por hora</Text>
          <Tooltip title="En feriados peruanos, la tarifa noche/feriado aplica a TODOS los turnos del día (no solo al nocturno).">
            <InfoCircleOutlined style={{ color: '#bbb', fontSize: 12, cursor: 'help' }} />
          </Tooltip>
          <Tag color="orange" style={{ fontSize: 10, marginLeft: 'auto' }}>🌙 Noche / Feriado</Tag>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: '🩺 Med. General', color: '#7c3aed', normalKey: 'medNormal' as const, nocheKey: 'medNoche' as const },
            { label: '👶 Pediatría', color: '#db2777', normalKey: 'pedNormal' as const, nocheKey: 'pedNoche' as const },
          ].map(({ label, color, normalKey, nocheKey }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Text style={{ fontSize: 12, fontWeight: 600, color, minWidth: 120 }}>{label}</Text>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Text type="secondary" style={{ fontSize: 11 }}>Regular:</Text>
                <InputNumber prefix="S/." min={1} value={costos[normalKey]} onChange={set(normalKey)} style={{ width: 100 }} size="small" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Text type="secondary" style={{ fontSize: 11 }}>🌙 Noche/Feriado:</Text>
                <InputNumber prefix="S/." min={1} value={costos[nocheKey]} onChange={set(nocheKey)} style={{ width: 100 }} size="small" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grillas base L-V / S-D */}
      <div style={{ marginBottom: 6 }}>
        <Text type="secondary" style={{ fontSize: 11 }}>Pasa el cursor sobre cada turno para ver el desglose</Text>
      </div>
      {Object.values(SCHEDULE).map((dia) => (
        <div key={dia.label} style={{ marginBottom: 16 }}>
          <Tag color="blue" style={{ fontWeight: 600, fontSize: 11, marginBottom: 8 }}>{dia.label}</Tag>
          <Row gutter={[12, 12]}>
            {[
              { label: '🩺 Medicina General', color: '#7c3aed' },
              { label: '👶 Pediatría', color: '#db2777' },
            ].map(({ label, color }) => (
              <Col xs={24} sm={12} key={label}>
                <Text style={{ fontSize: 12, fontWeight: 600, color, display: 'block', marginBottom: 6 }}>{label}</Text>
                <TurnoGrid dia={dia} costos={costos} color={color} esFeriado={false} />
              </Col>
            ))}
          </Row>
        </div>
      ))}

      {/* Con feriado — ejemplo */}
      <div style={{ marginBottom: 16 }}>
        <Tag color="red" style={{ fontWeight: 600, fontSize: 11, marginBottom: 8 }}>🗓 Día feriado (ejemplo)</Tag>
        <Row gutter={[12, 12]}>
          {[
            { label: '🩺 Medicina General', color: '#7c3aed' },
            { label: '👶 Pediatría', color: '#db2777' },
          ].map(({ label, color }) => (
            <Col xs={24} sm={12} key={label}>
              <Text style={{ fontSize: 12, fontWeight: 600, color, display: 'block', marginBottom: 6 }}>{label}</Text>
              <TurnoGrid dia={SCHEDULE.lv} costos={costos} color={color} esFeriado={true} />
            </Col>
          ))}
        </Row>
        <Text type="secondary" style={{ fontSize: 10, marginTop: 4, display: 'block' }}>
          En feriados todos los turnos aplican tarifa noche/feriado
        </Text>
      </div>

      <Divider style={{ margin: '12px 0' }} />

      {/* Costo mensual detallado */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <CalendarOutlined style={{ color: '#7c3aed' }} />
        <Text strong style={{ fontSize: 13 }}>Costo mensual con feriados</Text>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
        <Select
          value={selectedMonth}
          onChange={setSelectedMonth}
          options={MONTH_OPTIONS}
          style={{ width: 180 }}
          size="small"
        />
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: '#6b7280' }}>
            📅 {lvCount} días L-V · {sdCount} días S-D
          </span>
          {feriadosCount > 0 && (
            <Tag color="red" style={{ fontSize: 10 }}>🗓 {feriadosCount} feriado{feriadosCount > 1 ? 's' : ''}</Tag>
          )}
        </div>
      </div>

      {/* Leyenda */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
        {[
          { bg: '#f9f9fb', border: '#e5e7eb', label: 'L–V laboral' },
          { bg: '#f0f9ff', border: '#bae6fd', label: 'S–D / fin de semana' },
          { bg: '#fef2f2', border: '#fca5a5', label: '🗓 Feriado' },
        ].map(({ bg, border, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 12, height: 12, borderRadius: 3, background: bg, border: `1px solid ${border}` }} />
            <Text type="secondary" style={{ fontSize: 10 }}>{label}</Text>
          </div>
        ))}
      </div>

      {/* Encabezados días de la semana */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, marginBottom: 3 }}>
        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((d) => (
          <div key={d} style={{ textAlign: 'center', fontSize: 9, fontWeight: 600, color: '#9ca3af', padding: '2px 0' }}>{d}</div>
        ))}
      </div>

      {/* Calendario */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3 }}>
        {calendarCells.map((d, i) =>
          d ? (
            <DayDetail key={i} date={d} costos={costos} />
          ) : (
            <div key={i} />
          )
        )}
      </div>

      {/* Resumen mensual */}
      <div style={{
        marginTop: 14,
        padding: '14px 16px',
        background: '#f9f9fb',
        borderRadius: 10,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
        border: '1px solid #e5e7eb',
      }}>
        <div>
          <Text type="secondary" style={{ fontSize: 11 }}>Costo total del mes seleccionado</Text>
          {feriadosCount > 0 && (
            <div style={{ fontSize: 10, color: '#dc2626', marginTop: 2 }}>
              Incluye {feriadosCount} feriado{feriadosCount > 1 ? 's' : ''} con tarifa adicional
            </div>
          )}
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, color: '#0ea5e9' }}>{formatSoles(costoMes)}</div>
      </div>

      {/* Costos base sin feriados para comparar */}
      <Row gutter={[10, 10]} style={{ marginTop: 10 }}>
        <Col xs={8}>
          <div style={{ textAlign: 'center', padding: '10px 6px', background: '#f0fdf4', borderRadius: 8, border: '1px solid #bbf7d0' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#16a34a' }}>{formatSoles(costoDiaLV)}</div>
            <Text type="secondary" style={{ fontSize: 10 }}>Día L–V (base)</Text>
          </div>
        </Col>
        <Col xs={8}>
          <div style={{ textAlign: 'center', padding: '10px 6px', background: '#fff7ed', borderRadius: 8, border: '1px solid #fed7aa' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#ea580c' }}>{formatSoles(costoDiaSD)}</div>
            <Text type="secondary" style={{ fontSize: 10 }}>Día S–D (base)</Text>
          </div>
        </Col>
        <Col xs={8}>
          <div style={{ textAlign: 'center', padding: '10px 6px', background: '#fef2f2', borderRadius: 8, border: '1px solid #fca5a5' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#dc2626' }}>
              {formatSoles(TURNOS.reduce((acc, t) => acc + calcCostoTurno(
                SCHEDULE.lv.medicina[t.key as keyof typeof SCHEDULE.lv.medicina],
                SCHEDULE.lv.pediatria[t.key as keyof typeof SCHEDULE.lv.pediatria],
                true, t.noche, costos), 0))}
            </div>
            <Text type="secondary" style={{ fontSize: 10 }}>🗓 Día feriado</Text>
          </div>
        </Col>
      </Row>

      <div style={{ marginTop: 12, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <Text style={{ fontSize: 11 }}>🩺 <strong>2 especialidades</strong></Text>
        <Text style={{ fontSize: 11 }}>🕐 <strong>3 turnos · {HORAS_TURNO}h c/u</strong></Text>
        <Text style={{ fontSize: 11, color: '#10b981' }}>● Cobertura 24/7 · 7 días</Text>
      </div>
    </Card>
  );
}
