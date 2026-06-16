export interface MonthlyPoint {
  month: string;
  suscripciones: number;
  usuariosRegistrados: number;
  atenciones: number;
  csat: number | null;
  usuariosUnicosAtenciones: number;
  mau: number; // percentage 0-100
  pctRegistro: number; // percentage 0-100
}

export interface KRProgress {
  id: string;
  label: string;
  actual: number | null;
  meta: number;
  unit: string; // '#', '%', 'pts'
  acumulado: boolean; // si es suma del período o valor puntual
  q2Months: string[]; // meses del Q2 que se sumaron
}

export interface TsanaMetrics {
  // Latest values
  suscripciones: number;
  usuariosRegistrados: number;
  pctRegistro: number;
  atenciones: number;
  csat: number | null;
  usuariosUnicosAtenciones: number;
  mau: number;
  latestMonth: string;
  trend: MonthlyPoint[];
  krs: KRProgress[];
  lastUpdated: string;
}

function csvExportUrl(sheetId: string, gid: string) {
  return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
}

function parseNumber(val: string | undefined): number {
  if (!val || val.trim() === '-' || val.trim() === '') return 0;
  // Remove thousands separators (dots in Spanish locale) and spaces
  const clean = val.trim().replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
  return parseFloat(clean) || 0;
}

function parsePercent(val: string | undefined): number {
  if (!val || val.trim() === '-' || val.trim() === '') return 0;
  const clean = val.trim().replace('%', '').replace(/\s/g, '').replace(',', '.');
  return parseFloat(clean) || 0;
}

function parseCsat(val: string | undefined): number | null {
  if (!val || val.trim() === '-' || val.trim() === '') return null;
  const clean = val.trim().replace(',', '.');
  const n = parseFloat(clean);
  return isNaN(n) ? null : n;
}

function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  const lines = text.split('\n');
  for (const line of lines) {
    // Simple CSV split (handles quoted fields)
    const cells: string[] = [];
    let inQuote = false;
    let cur = '';
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        inQuote = !inQuote;
      } else if (c === ',' && !inQuote) {
        cells.push(cur);
        cur = '';
      } else {
        cur += c;
      }
    }
    cells.push(cur);
    rows.push(cells);
  }
  return rows;
}

export async function fetchTsanaMetrics(sheetId: string, gid: string): Promise<TsanaMetrics> {
  const url = csvExportUrl(sheetId, gid);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error al cargar datos: ${res.status}`);
  const text = await res.text();
  const rows = parseCSV(text);

  // Find the header row: contains "Indicador" and month columns
  let headerRowIdx = -1;
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].some((c) => c.trim() === 'Indicador')) {
      headerRowIdx = i;
      break;
    }
  }
  if (headerRowIdx < 0) throw new Error('No se encontró la estructura esperada en el sheet');

  const headerRow = rows[headerRowIdx];

  // Find month columns (only "real" data columns, stop before blank gap)
  const monthCols: { index: number; label: string }[] = [];
  for (let c = 5; c < headerRow.length; c++) {
    const cell = headerRow[c].trim();
    if (!cell) break; // gap before KR columns
    monthCols.push({ index: c, label: cell });
  }

  // Find each metric row by matching col 2
  const findRow = (name: string) => {
    for (let i = headerRowIdx + 1; i < rows.length; i++) {
      const indicator = rows[i][2]?.trim() ?? '';
      if (indicator.toLowerCase().includes(name.toLowerCase())) return rows[i];
    }
    return null;
  };

  const rowSuscripciones = findRow('Suscripciones T Sana (acum.)');
  const rowUsuariosReg = findRow('Usuarios registrados (acum.)');
  const rowPctRegistro = findRow('% de Registro T Sana (acum.)');
  const rowAtenciones = findRow('Atenciones T-Sana (mensuales)');
  const rowCsat = findRow('CSAT');
  const rowUsuariosUnicos = findRow('Usuarios únicos con atenciones');
  const rowMau = findRow('MAU');

  const getLatest = (row: string[] | null, parser: (v: string) => number | null = parseNumber) => {
    if (!row) return null;
    for (let i = monthCols.length - 1; i >= 0; i--) {
      const v = row[monthCols[i].index]?.trim();
      if (v && v !== '-' && v !== '') return parser(v);
    }
    return null;
  };

  // Build trend (last 18 months with any data)
  const trendPoints: MonthlyPoint[] = [];
  for (const { index, label } of monthCols) {
    const susVal = rowSuscripciones?.[index]?.trim();
    if (!susVal && !rowAtenciones?.[index]?.trim()) continue;

    trendPoints.push({
      month: label,
      suscripciones: parseNumber(rowSuscripciones?.[index]),
      usuariosRegistrados: parseNumber(rowUsuariosReg?.[index]),
      pctRegistro: parsePercent(rowPctRegistro?.[index]),
      atenciones: parseNumber(rowAtenciones?.[index]),
      csat: parseCsat(rowCsat?.[index]),
      usuariosUnicosAtenciones: parseNumber(rowUsuariosUnicos?.[index]),
      mau: parsePercent(rowMau?.[index]),
    });
  }

  const latestMonth = monthCols[monthCols.length - 1]?.label ?? '';

  // Q2 2026: Abr-26, May-26, Jun-26
  const Q2_MONTHS = ['Abr-26', 'May-26', 'Jun-26'];
  const q2Cols = monthCols.filter((m) => Q2_MONTHS.includes(m.label));

  // KR1: Atenciones acumuladas Q2 (suma de meses disponibles)
  const q2AtencionesMonths: string[] = [];
  let q2Atenciones = 0;
  for (const col of q2Cols) {
    const v = parseNumber(rowAtenciones?.[col.index]);
    if (v > 0) { q2Atenciones += v; q2AtencionesMonths.push(col.label); }
  }

  // KR2: Suscritos activos acumulados (usuarios registrados acum. último mes)
  const kr2Actual = (getLatest(rowUsuariosReg) as number) ?? 0;

  // KR3: MAU último mes disponible
  const kr3Actual = (getLatest(rowMau, parsePercent) as number) ?? 0;

  // KR4: CSAT último mes disponible
  const kr4Actual = getLatest(rowCsat, parseCsat) as number | null;

  const krs: KRProgress[] = [
    {
      id: 'KR1',
      label: 'Atenciones acumuladas',
      actual: q2Atenciones,
      meta: 5081,
      unit: '#',
      acumulado: true,
      q2Months: q2AtencionesMonths,
    },
    {
      id: 'KR2',
      label: 'Suscritos activos acumulados',
      actual: kr2Actual,
      meta: 55000,
      unit: '#',
      acumulado: true,
      q2Months: [],
    },
    {
      id: 'KR3',
      label: 'MAU',
      actual: kr3Actual,
      meta: 10,
      unit: '%',
      acumulado: false,
      q2Months: [],
    },
    {
      id: 'KR4',
      label: 'CSAT',
      actual: kr4Actual,
      meta: 4.5,
      unit: 'pts',
      acumulado: false,
      q2Months: [],
    },
    {
      id: 'KR5',
      label: 'Ingresos acumulados',
      actual: null, // sin dato en sheet
      meta: 25000,
      unit: '$',
      acumulado: true,
      q2Months: [],
    },
  ];

  return {
    suscripciones: (getLatest(rowSuscripciones) as number) ?? 0,
    usuariosRegistrados: (getLatest(rowUsuariosReg) as number) ?? 0,
    pctRegistro: (getLatest(rowPctRegistro, parsePercent) as number) ?? 0,
    atenciones: (getLatest(rowAtenciones) as number) ?? 0,
    csat: getLatest(rowCsat, parseCsat) as number | null,
    usuariosUnicosAtenciones: (getLatest(rowUsuariosUnicos) as number) ?? 0,
    mau: (getLatest(rowMau, parsePercent) as number) ?? 0,
    latestMonth,
    trend: trendPoints.slice(-18),
    krs,
    lastUpdated: new Date().toLocaleString('es-MX'),
  };
}
