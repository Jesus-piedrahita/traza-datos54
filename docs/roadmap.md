# Roadmap — traza-datos54

Entrega incremental por fases. Cada fase produce una app usable y tiene un **criterio de salida** verificable.

```mermaid
flowchart LR
    F0["Fase 0 · Setup"] --> F1["Fase 1 · Registro"]
    F1 --> F2["Fase 2 · Balance y distribución"]
    F2 --> F3["Fase 3 · Historial por mes"]
    F3 --> F4["Fase 4+ · Ideas futuras"]
```

## Fase 0 — Setup

Instalar expo-sqlite (decisión en [architecture.md](architecture.md)), crear el esqueleto `features/finance/` y la migración v1 de la base de datos.

**Salida**: la app abre y crea la base de datos vacía; `npx tsc --noEmit` y `npm run lint` verdes.

## Fase 1 — Registro (RF-1 a RF-4)

Crear categorías, registrar movimientos, listarlos (mes actual) y eliminarlos. Implementación por capas: Datos → Lógica → Presentación → Enrutado, verificando tsc + lint en cada una (AGENTS.md regla 6).

**Salida**: creo una categoría, registro una entrada y dos salidas, las veo en la lista, elimino una con confirmación, y todo persiste al cerrar y reabrir la app.

## Fase 2 — Balance y distribución (RF-5, RF-6)

Balance del mes visible y distribución de salidas por categoría.

**Salida**: con los datos de ejemplo (nómina $1.200.000 + granos + verduras + aseo), balance y distribución coinciden con una suma manual.

## Fase 3 — Historial por mes (RF-7, RF-8)

Navegar entre meses (el mes es solo un filtro sobre la fecha) y editar movimientos.

**Salida**: consulto cualquier mes pasado con su balance y corrijo un movimiento sin eliminarlo.

## Fase 4+ — Ideas futuras

Exportar CSV, recordatorios locales, presupuestos por categoría. Ninguna entra sin su historia de usuario y spec propia.
