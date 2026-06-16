export const TEAMS = {
  tsana: {
    name: 'Tsana',
    color: '#7c3aed',
    sheetId: '11y8gWs8b7nUr0AYjNHWLKw7BO9bb0M29',
    gid: '1675917786',
  },
  quereteSano: {
    name: 'Quererte Sano',
    color: '#db2777',
    sheetId: import.meta.env.VITE_SHEET_ID_QUERETE_SANO || '',
    gid: import.meta.env.VITE_GID_QUERETE_SANO || '0',
  },
} as const;

export type TeamKey = keyof typeof TEAMS;
