# footprint-chart

Visor interactivo en Svelte 5 + TypeScript para explorar la evolución temporal de una variable (OHLC), la distribución de actividad ejecutada por escalón (`[piso, techo)`) y su contexto histórico.

## Capacidades actuales

- **Vista de 1 punto (`/`):** tabla footprint anclada a `Open` y `Close`, con modo predeterminado de volumen ejecutado (escalado al máximo de la vela entre ambas columnas) y conmutador a modo de disponibilidad + totales por columna en el pie.
- **Línea de tiempo (`/timeline`):**
  - Conexión a Binance Futures (`BTCUSDT 5m`) mediante `/api/candles` con paginación de 24 velas cerradas y caché local en SQLite (`node:sqlite` en `data/candles.db`).
  - Paginación por `fromId` en `aggTrades` con precisión decimal (`0.01`) y manejo explícito del límite histórico de 48h de Binance.
  - Desplazamiento 2D con clic y arrastre, selector de fecha/hora histórica, hora dual `UTC / local` y auto-refresco mediante `$effect` al cerrar cada vela de 5 minutos.
- **Explorador histórico por escalón (`ControlChartModal`):** al pulsar el ícono de ojo de cualquier fila, abre una gráfica con velas OHLC convencionales y 6 líneas de referencia (`Máx`, `Sup`, `C+`, `C-`, `Inf`, `Mín`), arrastre horizontal y zoom temporal con rueda.

## Entorno DevContainer y Contenedor

* **Imagen dedicada:** `devcontainer-footprint-chart:latest` (Node 24 con `node:sqlite`)
* **Puerto declarado:** `5173`
* **Workspace:** `/workspace`

### Construir la imagen del proyecto
```bash
docker build -t devcontainer-footprint-chart:latest -f .devcontainer/Dockerfile .
```

### Probar y compilar (contenedor efímero `--rm`)
```bash
docker run --rm -v "$(pwd)":/workspace -w /workspace devcontainer-footprint-chart:latest npm test
docker run --rm -v "$(pwd)":/workspace -w /workspace devcontainer-footprint-chart:latest npm run build
```

### Levantar el servidor de desarrollo en contenedor efímero
```bash
docker run --rm -p 5173:5173 -v "$(pwd)":/workspace -w /workspace devcontainer-footprint-chart:latest npm run dev
```
