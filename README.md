# footprint-chart

Boceto inicial en Svelte 5 + TypeScript de un gráfico personalizado (tiempo × precio) enfocado en **un punto/intervalo de tiempo** con tabla de dos columnas por nivel de precio (volumen, % ejecutado vs. disponible y barra de dos tonos).

## Entorno DevContainer y Contenedor

* **Imagen dedicada:** `devcontainer-footprint-chart:latest`
* **Puerto declarado:** `5173`
* **Workspace:** `/workspace`

### Construir la imagen del proyecto
```bash
docker build -t devcontainer-footprint-chart:latest -f .devcontainer/Dockerfile .
```

### Instalar dependencias, probar y compilar (contenedor efímero `--rm`)
```bash
docker run --rm --user 1000:1000 -e HOME=/tmp -v "$(pwd)":/workspace -w /workspace devcontainer-footprint-chart:latest npm install
docker run --rm --user 1000:1000 -e HOME=/tmp -v "$(pwd)":/workspace -w /workspace devcontainer-footprint-chart:latest npm test
docker run --rm --user 1000:1000 -e HOME=/tmp -v "$(pwd)":/workspace -w /workspace devcontainer-footprint-chart:latest npm run build
```

### Levantar el servidor de desarrollo en contenedor efímero
```bash
docker run --rm -p 5173:5173 -v "$(pwd)":/workspace -w /workspace devcontainer-footprint-chart:latest npm run dev
```
