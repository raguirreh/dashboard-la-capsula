import { Card, Progress, Tag, Typography, Tooltip } from 'antd';
import { CheckCircleFilled, ExclamationCircleFilled, CloseCircleFilled } from '@ant-design/icons';
import type { KRProgress } from '../api/sheets';
import InfoButton, { type MetricInfo } from './InfoButton';

const SHEET_LINK = 'https://docs.google.com/spreadsheets/d/11y8gWs8b7nUr0AYjNHWLKw7BO9bb0M29/edit?gid=1675917786#gid=1675917786';

const KR_INFO: Record<string, MetricInfo> = {
  KR1: { title: 'KR1 — Atenciones acumuladas', description: 'Suma de teleconsultas realizadas durante los meses de Q2 2026 (Abr, May, Jun). Se calcula sumando el dato mensual de "Atenciones T-Sana (mensuales)" para cada mes del trimestre.', formula: 'SUM(Atenciones Abr-26 + May-26 + Jun-26)', source: 'Google Sheet — Indicadores TSANA (total)', sourceLink: SHEET_LINK, notes: 'Jun-26 aún no tiene dato. El porcentaje se actualizará automáticamente cuando se registre.' },
  KR2: { title: 'KR2 — Suscritos activos acumulados', description: 'Total de usuarios que han activado su cuenta en T-Sana (cambio de contraseña) al cierre del Q2. Se usa el dato acumulado más reciente disponible en el sheet.', source: 'Google Sheet — Indicadores TSANA (total) → Usuarios registrados (acum.)', sourceLink: SHEET_LINK },
  KR3: { title: 'KR3 — MAU', description: 'Monthly Active Users: porcentaje de usuarios registrados que usaron la plataforma en el último mes disponible. La meta es alcanzar el 10% de actividad mensual sobre la base registrada.', formula: 'Usuarios únicos activos en el mes / Usuarios registrados acum.', source: 'Google Sheet — Indicadores TSANA (total)', sourceLink: SHEET_LINK },
  KR4: { title: 'KR4 — CSAT', description: 'Customer Satisfaction Score: promedio de la puntuación de satisfacción del paciente tras su teleconsulta. Escala de 0 a 5. La meta es mantener un puntaje superior a 4.5.', source: 'Google Sheet — Indicadores TSANA (total)', sourceLink: SHEET_LINK },
  KR5: { title: 'KR5 — Ingresos acumulados', description: 'Total de ingresos generados durante Q2 2026. Este dato no está disponible en el Google Sheet de indicadores. Requiere integración con la fuente financiera correspondiente.', notes: 'Dato no disponible en el sheet actual. Coordinar con el equipo de finanzas para agregar esta fuente.' },
};

const { Text } = Typography;

interface Props {
  krs: KRProgress[];
  color: string;
}

function formatValue(val: number | null, unit: string): string {
  if (val === null) return 'Sin dato';
  if (unit === '#') {
    if (val >= 1000) return val.toLocaleString('es-MX');
    return String(val);
  }
  if (unit === '%') return `${val.toFixed(2)}%`;
  if (unit === 'pts') return val.toFixed(2);
  if (unit === '$') return `$${val.toLocaleString('es-MX')}`;
  return String(val);
}

function formatMeta(meta: number, unit: string): string {
  if (unit === '#') {
    if (meta >= 1000) return meta.toLocaleString('es-MX');
    return String(meta);
  }
  if (unit === '%') return `${meta}%`;
  if (unit === 'pts') return String(meta);
  if (unit === '$') return `$${meta.toLocaleString('es-MX')}`;
  return String(meta);
}

function getPct(actual: number | null, meta: number): number {
  if (actual === null || meta === 0) return 0;
  return Math.min(Math.round((actual / meta) * 100), 100);
}

function getStatus(pct: number, actual: number | null): { icon: React.ReactNode; label: string; color: string } {
  if (actual === null) return { icon: <ExclamationCircleFilled />, label: 'Sin dato', color: '#d1d5db' };
  if (pct >= 100) return { icon: <CheckCircleFilled />, label: 'Logrado', color: '#10b981' };
  if (pct >= 70) return { icon: <ExclamationCircleFilled />, label: 'En curso', color: '#f59e0b' };
  return { icon: <CloseCircleFilled />, label: 'En riesgo', color: '#ef4444' };
}

function getProgressColor(pct: number, actual: number | null): string {
  if (actual === null) return '#d1d5db';
  if (pct >= 100) return '#10b981';
  if (pct >= 70) return '#f59e0b';
  return '#ef4444';
}

export default function KRPanel({ krs, color }: Props) {
  return (
    <Card
      title={
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            background: color,
            color: '#fff',
            fontWeight: 700,
            fontSize: 11,
            padding: '2px 8px',
            borderRadius: 4,
          }}>
            OKR
          </span>
          KRs Q2 — Tsana
        </span>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {krs.map((kr) => {
          const pct = getPct(kr.actual, kr.meta);
          const status = getStatus(pct, kr.actual);
          const progressColor = getProgressColor(pct, kr.actual);

          return (
            <div key={kr.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              {/* KR badge */}
              <div style={{
                minWidth: 36,
                height: 36,
                borderRadius: 8,
                background: color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Text style={{ color: '#fff', fontWeight: 700, fontSize: 11 }}>{kr.id}</Text>
              </div>

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Text style={{ fontWeight: 600, fontSize: 13 }}>{kr.label}</Text>
                    {KR_INFO[kr.id] && <InfoButton info={KR_INFO[kr.id]} size={13} />}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {kr.acumulado && kr.q2Months.length > 0 && (
                      <Tooltip title={`Datos disponibles: ${kr.q2Months.join(', ')}`}>
                        <Tag style={{ fontSize: 10, cursor: 'help' }}>
                          {kr.q2Months.length}/3 meses
                        </Tag>
                      </Tooltip>
                    )}
                    <span style={{ color: status.color, fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                      {status.icon} {status.label}
                    </span>
                  </div>
                </div>

                <Progress
                  percent={pct}
                  strokeColor={progressColor}
                  trailColor="#f0f0f0"
                  showInfo={false}
                  size="small"
                  style={{ marginBottom: 4 }}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    Real: <strong style={{ color: progressColor }}>{formatValue(kr.actual, kr.unit)}</strong>
                  </Text>
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    Meta: <strong>{formatMeta(kr.meta, kr.unit)}</strong>
                    {kr.actual !== null && (
                      <span style={{ color: progressColor, marginLeft: 6, fontWeight: 700 }}>{pct}%</span>
                    )}
                  </Text>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
