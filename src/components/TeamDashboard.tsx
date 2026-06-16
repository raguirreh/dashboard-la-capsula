import { useEffect, useState } from 'react';
import { Alert, Card, Col, Row, Spin, Typography, Tag, Badge } from 'antd';
import { ClockCircleOutlined, TeamOutlined, CrownOutlined } from '@ant-design/icons';
import { fetchTsanaMetrics, type TsanaMetrics } from '../api/sheets';
import TrendChart from './TrendChart';
import KRPanel from './KRPanel';
import MedicosPanel from './MedicosPanel';
import InfoButton, { type MetricInfo } from './InfoButton';

const { Text } = Typography;

interface Props {
  sheetId: string;
  gid: string;
  teamName: string;
  color: string;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return n.toLocaleString('es-MX');
  return String(n);
}

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  color: string;
  tag?: string;
  tagColor?: string;
  info?: MetricInfo;
}

const SHEET_LINK = 'https://docs.google.com/spreadsheets/d/11y8gWs8b7nUr0AYjNHWLKw7BO9bb0M29/edit?gid=1675917786#gid=1675917786';

function KpiCard({ title, value, subtitle, color, tag, tagColor, info }: KpiCardProps) {
  return (
    <Card
      size="small"
      style={{ borderTop: `3px solid ${color}`, height: '100%' }}
      styles={{ body: { padding: '12px 14px' } }}
    >
      <div style={{ marginBottom: 2, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 4 }}>
        <Text type="secondary" style={{ fontSize: 11, lineHeight: 1.3, flex: 1 }}>
          {title}
        </Text>
        {tag && (
          <Tag color={tagColor || 'purple'} style={{ fontSize: 9, padding: '0 4px', lineHeight: '16px' }}>
            {tag}
          </Tag>
        )}
        {info && <InfoButton info={info} size={12} />}
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color, lineHeight: 1.2 }}>{value}</div>
      {subtitle && (
        <Text type="secondary" style={{ fontSize: 10, marginTop: 2, display: 'block' }}>
          {subtitle}
        </Text>
      )}
    </Card>
  );
}

export default function TeamDashboard({ sheetId, gid, teamName, color }: Props) {
  const [metrics, setMetrics] = useState<TsanaMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sheetId) {
      setError('Sheet ID no configurado.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    fetchTsanaMetrics(sheetId, gid)
      .then(setMetrics)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [sheetId, gid]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <Spin size="large" />
        <div style={{ marginTop: 12, color: '#999' }}>Cargando datos de {teamName}...</div>
      </div>
    );
  }

  if (error) {
    return <Alert type="error" showIcon message="Error al cargar datos" description={error} style={{ marginTop: 16 }} />;
  }

  if (!metrics) return null;

  const csatColor = metrics.csat === null ? '#999' : metrics.csat >= 4.5 ? '#10b981' : metrics.csat >= 4 ? '#f59e0b' : '#ef4444';

  return (
    <div>
      {/* KRs Q2 — arriba de todo */}
      {metrics.krs.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <KRPanel krs={metrics.krs} color={color} />
        </div>
      )}

      {/* Header con mes de referencia */}
      <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'flex-end' }}>
        <Text type="secondary" style={{ fontSize: 11 }}>
          <ClockCircleOutlined style={{ marginRight: 4 }} />
          <strong>{metrics.latestMonth}</strong> · {metrics.lastUpdated}
        </Text>
      </div>

      {/* KPIs acumulados — 2 col en mobile, 3 en desktop */}
      <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
        <Col xs={12} md={8}>
          <KpiCard
            title="Suscripciones T Sana (acum.)"
            value={formatNumber(metrics.suscripciones)}
            subtitle="Total acumulado"
            color={color}
            tag="Acum."
            info={{ title: 'Suscripciones T Sana (acum.)', description: 'Total acumulado de personas suscritas al servicio T-Sana. Incluye mercado nuevo y cautivo de asegurados. Cada vez que una empresa contrata el servicio para sus colaboradores, estos se cuentan como suscriptores.', source: 'Google Sheet — Indicadores TSANA (total)', sourceLink: SHEET_LINK }}
          />
        </Col>
        <Col xs={12} md={8}>
          <KpiCard
            title="Usuarios registrados (acum.)"
            value={formatNumber(metrics.usuariosRegistrados)}
            subtitle="Con cambio de contraseña"
            color="#6366f1"
            tag="Acum."
            tagColor="blue"
            info={{ title: 'Usuarios registrados (acum.)', description: 'Usuarios que completaron el proceso de activación de su cuenta mediante el cambio de contraseña en la plataforma T-Sana. Representa la base de usuarios realmente activados sobre el total de suscriptores.', source: 'Google Sheet — Indicadores TSANA (total)', sourceLink: SHEET_LINK }}
          />
        </Col>
        <Col xs={24} md={8}>
          <KpiCard
            title="% de Registro T Sana (acum.)"
            value={`${metrics.pctRegistro.toFixed(2)}%`}
            subtitle="Usuarios activados / suscriptores"
            color="#8b5cf6"
            tag="Acum."
            tagColor="purple"
            info={{ title: '% de Registro T Sana (acum.)', description: 'Porcentaje de suscriptores que han completado el registro activando su cuenta (cambio de contraseña) sobre el total de suscripciones acumuladas.', formula: 'Usuarios registrados acum. / Suscripciones T Sana acum.', source: 'Google Sheet — Indicadores TSANA (total)', sourceLink: SHEET_LINK }}
          />
        </Col>
      </Row>

      {/* KPIs mensuales — 2x2 en mobile, 4 en desktop */}
      <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
        <Col xs={12} md={6}>
          <KpiCard
            title="Atenciones T-Sana"
            value={formatNumber(metrics.atenciones)}
            subtitle="Teleconsultas"
            color="#0ea5e9"
            tag="Mensual"
            tagColor="cyan"
            info={{ title: 'Atenciones T-Sana (mensuales)', description: 'Número de teleconsultas realizadas en el último mes disponible. Incluye atenciones de Medicina General y Pediatría realizadas a través de la plataforma T-Sana.', source: 'Google Sheet — Indicadores TSANA (total)', sourceLink: SHEET_LINK }}
          />
        </Col>
        <Col xs={12} md={6}>
          <KpiCard
            title="CSAT"
            value={metrics.csat !== null ? metrics.csat.toFixed(2) : 'N/D'}
            subtitle="Satisfacción (0–5)"
            color={csatColor}
            tag="Mensual"
            tagColor="green"
            info={{ title: 'CSAT — Customer Satisfaction Score', description: 'Puntuación de satisfacción del paciente tras su atención médica en T-Sana. Se recopila mediante encuestas post-consulta. Escala de 0 a 5 puntos, donde 5 es la máxima satisfacción.', source: 'Google Sheet — Indicadores TSANA (total)', sourceLink: SHEET_LINK, notes: 'Los valores negativos o "-" en el sheet indican meses sin datos de encuesta.' }}
          />
        </Col>
        <Col xs={12} md={6}>
          <KpiCard
            title="Usuarios únicos"
            value={formatNumber(metrics.usuariosUnicosAtenciones)}
            subtitle="Con ≥1 teleconsulta"
            color="#f59e0b"
            tag="Mensual"
            tagColor="orange"
            info={{ title: 'Usuarios únicos con atenciones', description: 'Número de usuarios distintos que realizaron al menos una teleconsulta en el último mes. A diferencia de las atenciones totales, este indicador no cuenta múltiples atenciones del mismo usuario.', formula: 'COUNT(usuarios con ≥1 atención en el mes)', source: 'Google Sheet — Indicadores TSANA (total)', sourceLink: SHEET_LINK }}
          />
        </Col>
        <Col xs={12} md={6}>
          <KpiCard
            title="MAU"
            value={`${metrics.mau.toFixed(2)}%`}
            subtitle="Activos / registrados"
            color="#10b981"
            tag="Mensual"
            tagColor="green"
            info={{ title: 'MAU — Monthly Active Users', description: 'Porcentaje de usuarios registrados que estuvieron activos durante el último mes. Mide el nivel de uso real de la plataforma T-Sana sobre la base de usuarios activados.', formula: 'Usuarios únicos activos en el mes / Usuarios registrados acumulados', source: 'Google Sheet — Indicadores TSANA (total)', sourceLink: SHEET_LINK }}
          />
        </Col>
      </Row>

      {/* Gráfica de tendencia */}
      <Card
        title="Tendencia — últimos 18 meses"
        extra={
          <Text type="secondary" style={{ fontSize: 11 }}>
            Suscripciones · Atenciones · Usuarios únicos
          </Text>
        }
        style={{ marginBottom: 12 }}
      >
        <TrendChart data={metrics.trend} color={color} />
      </Card>

      {/* Equipo Médico */}
      <div style={{ marginBottom: 12 }}>
        <MedicosPanel />
      </div>

      {/* Equipo ATC */}
      <Card
        title={
          <span>
            <TeamOutlined style={{ marginRight: 8, color: color }} />
            Equipo Atención al Cliente (ATC)
          </span>
        }
      >
        <Row gutter={[12, 12]}>
          {[
            { turno: 'Mañana',  horario: '6:00 – 14:00',  personas: 2, icon: '🌅', badgeColor: '#f59e0b' },
            { turno: 'Tarde',   horario: '14:00 – 22:00', personas: 2, icon: '☀️', badgeColor: '#0ea5e9' },
            { turno: 'Noche',   horario: '22:00 – 6:00',  personas: 1, icon: '🌙', badgeColor: '#6366f1' },
          ].map(({ turno, horario, personas, icon, badgeColor }) => (
            <Col xs={24} sm={8} key={turno}>
              <div style={{
                border: '1px solid #f0f0f0',
                borderRadius: 10,
                padding: '14px 16px',
                borderLeft: `4px solid ${badgeColor}`,
              }}>
                <div style={{ fontSize: 18, marginBottom: 6 }}>{icon}</div>
                <div style={{ fontWeight: 600, fontSize: 14, color: '#1a1a2e' }}>Turno {turno}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '4px 0' }}>
                  <ClockCircleOutlined style={{ color: '#999', fontSize: 11 }} />
                  <Text type="secondary" style={{ fontSize: 12 }}>{horario}</Text>
                </div>
                <div style={{ marginTop: 8 }}>
                  <Badge
                    count={personas}
                    style={{ backgroundColor: badgeColor, fontSize: 12 }}
                  />
                  <Text style={{ marginLeft: 8, fontSize: 12, color: '#555' }}>
                    {personas === 1 ? 'persona' : 'personas'}
                  </Text>
                </div>
              </div>
            </Col>
          ))}

          {/* Líder */}
          <Col xs={24}>
            <div style={{
              border: '1px solid #f0f0f0',
              borderRadius: 10,
              padding: '14px 16px',
              borderLeft: `4px solid ${color}`,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              flexWrap: 'wrap',
            }}>
              <CrownOutlined style={{ color, fontSize: 22 }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, color: '#1a1a2e' }}>
                  María <Tag color="purple" style={{ marginLeft: 4, fontSize: 10 }}>Líder</Tag>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                  <ClockCircleOutlined style={{ color: '#999', fontSize: 11 }} />
                  <Text type="secondary" style={{ fontSize: 12 }}>9:00 – 17:00</Text>
                </div>
              </div>
            </div>
          </Col>
        </Row>

        {/* Resumen total */}
        <div style={{
          marginTop: 16,
          padding: '10px 14px',
          background: '#f9f9fb',
          borderRadius: 8,
          display: 'flex',
          gap: 24,
          flexWrap: 'wrap',
        }}>
          <Text style={{ fontSize: 12 }}>
            <TeamOutlined style={{ marginRight: 4, color: '#888' }} />
            <strong>Total equipo:</strong> 6 personas
          </Text>
          <Text style={{ fontSize: 12, color: '#10b981' }}>
            ● Cobertura 24/7
          </Text>
        </div>
      </Card>
    </div>
  );
}
