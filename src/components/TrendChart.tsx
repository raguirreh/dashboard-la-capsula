import { useMemo } from 'react';
import type { MonthlyPoint } from '../api/sheets';

interface Props {
  data: MonthlyPoint[];
  color: string;
}

const W = 700;
const H = 220;
const PAD = { top: 24, right: 24, bottom: 44, left: 64 };

function buildPath(data: MonthlyPoint[], key: keyof MonthlyPoint, maxY: number): string {
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  return data
    .map((d, i) => {
      const x = PAD.left + (i / Math.max(data.length - 1, 1)) * innerW;
      const y = PAD.top + innerH - ((d[key] as number) / maxY) * innerH;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export default function TrendChart({ data, color }: Props) {
  const { paths, labels, yTicks } = useMemo(() => {
    if (!data.length) return { paths: null, labels: [], yTicks: [] };

    const maxSus = Math.max(...data.map((d) => d.suscripciones), 1);
    const maxAten = Math.max(...data.map((d) => d.atenciones), 1);
    const maxUniq = Math.max(...data.map((d) => d.usuariosUnicosAtenciones), 1);

    const innerW = W - PAD.left - PAD.right;
    const innerH = H - PAD.top - PAD.bottom;

    // Use suscripciones scale for left axis
    const yTicks = Array.from({ length: 5 }, (_, i) => {
      const frac = i / 4;
      return {
        y: PAD.top + innerH - frac * innerH,
        val: Math.round(maxSus * frac),
      };
    });

    const labels = data.map((d, i) => ({
      x: PAD.left + (i / Math.max(data.length - 1, 1)) * innerW,
      label: d.month,
    }));

    return {
      paths: {
        suscripciones: buildPath(data, 'suscripciones', maxSus),
        atenciones: buildPath(data, 'atenciones', maxAten),
        usuariosUnicos: buildPath(data, 'usuariosUnicosAtenciones', maxUniq),
      },
      labels,
      yTicks,
    };
  }, [data]);

  if (!data.length || !paths) {
    return <div style={{ textAlign: 'center', color: '#999', padding: 40 }}>Sin datos de tendencia</div>;
  }

  // Show every Nth label to avoid overlap
  const step = Math.ceil(labels.length / 8);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }}>
      {/* Grid */}
      {yTicks.map((t) => (
        <g key={t.val}>
          <line x1={PAD.left} y1={t.y} x2={W - PAD.right} y2={t.y} stroke="#f0f0f0" strokeWidth={1} />
          <text x={PAD.left - 6} y={t.y + 4} textAnchor="end" fontSize={10} fill="#aaa">
            {t.val >= 1000 ? `${(t.val / 1000).toFixed(0)}k` : t.val}
          </text>
        </g>
      ))}

      {/* Lines */}
      <path d={paths.suscripciones} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
      <path d={paths.atenciones} fill="none" stroke="#0ea5e9" strokeWidth={2} strokeLinejoin="round" />
      <path d={paths.usuariosUnicos} fill="none" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5,3" strokeLinejoin="round" />

      {/* Dots — suscripciones */}
      {data.map((d, i) => {
        const innerH = H - PAD.top - PAD.bottom;
        const maxSus = Math.max(...data.map((d) => d.suscripciones), 1);
        const x = PAD.left + (i / Math.max(data.length - 1, 1)) * (W - PAD.left - PAD.right);
        const y = PAD.top + innerH - (d.suscripciones / maxSus) * innerH;
        return <circle key={i} cx={x} cy={y} r={2.5} fill={color} />;
      })}

      {/* X labels */}
      {labels.map((l, i) =>
        i % step === 0 ? (
          <text key={i} x={l.x} y={H - 8} textAnchor="middle" fontSize={9} fill="#888">
            {l.label}
          </text>
        ) : null,
      )}

      {/* Legend */}
      <rect x={PAD.left} y={6} width={10} height={4} fill={color} rx={2} />
      <text x={PAD.left + 14} y={13} fontSize={10} fill="#555">Suscripciones</text>
      <rect x={PAD.left + 110} y={6} width={10} height={4} fill="#0ea5e9" rx={2} />
      <text x={PAD.left + 124} y={13} fontSize={10} fill="#555">Atenciones</text>
      <rect x={PAD.left + 210} y={6} width={10} height={4} fill="#f59e0b" rx={2} />
      <text x={PAD.left + 224} y={13} fontSize={10} fill="#555">Usuarios únicos</text>
    </svg>
  );
}
