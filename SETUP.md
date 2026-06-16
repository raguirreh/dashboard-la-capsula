# Dashboard Equipos — Guía de configuración

## 1. Preparar los Google Sheets

### Estructura esperada de cada hoja (fila 1 = encabezados)

| Mes | Usuarios Totales | Nuevos Registros | Churn | Usuarios Activos |
|-----|-----------------|-----------------|-------|-----------------|
| Ene 2025 | 500 | 80 | 12 | 420 |
| Feb 2025 | 568 | 90 | 10 | 480 |

- **Mes**: Texto del mes (ej. "Ene 2025", "2025-01", etc.)
- **Usuarios Totales**: Total acumulado de usuarios registrados
- **Nuevos Registros**: Usuarios nuevos ese mes
- **Churn**: Usuarios que se dieron de baja ese mes
- **Usuarios Activos**: Usuarios que usaron la plataforma ese mes

### Compartir la hoja como pública (solo lectura)
1. Abrir el Google Sheet
2. Clic en "Compartir" → "Cambiar a cualquier persona con el enlace"
3. Asegurarse que el rol sea "Lector"
4. Copiar el ID de la URL: `docs.google.com/spreadsheets/d/**ESTE-ID**/edit`

## 2. Obtener API Key de Google

1. Ir a [Google Cloud Console](https://console.cloud.google.com)
2. Crear un proyecto nuevo (o usar uno existente)
3. Buscar "Google Sheets API" y habilitarla
4. Ir a "Credenciales" → "Crear credenciales" → "Clave de API"
5. (Recomendado) Restringir la clave a solo "Google Sheets API" y al dominio de tu sitio

## 3. Configurar variables de entorno

Copia `.env.example` a `.env` y llena los valores:

```bash
cp .env.example .env
```

```env
VITE_GOOGLE_API_KEY=AIzaSy...tu-api-key
VITE_SHEET_ID_TSANA=1BxiMVs0...id-del-sheet-tsana
VITE_SHEET_ID_QUERETE_SANO=1BxiMVs0...id-del-sheet-quererte-sano
```

## 4. Desarrollo local

```bash
npm install
npm run dev
```

## 5. Deploy en Cloudflare Pages

En el dashboard de Cloudflare Pages:
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Variables de entorno:** agregar las 3 variables de `.env` en la configuración del proyecto

## Cómo se actualizan los datos

Los datos se cargan automáticamente cada vez que:
- Se abre la página
- Se cambia de tab entre Tsana y Quererte Sano
- Se hace clic en el botón "Actualizar"
