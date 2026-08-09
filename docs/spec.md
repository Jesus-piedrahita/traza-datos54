# Especificación funcional — MVP

Qué hace la app en su primera versión útil. Lectura de 2 minutos.

## Decisiones de producto (cerradas)

- **Moneda**: es-CO, sin decimales.
- **Tiempo**: sin cortes — cada movimiento tiene fecha; el mes se deriva de la fecha para filtrar y agrupar.
- **Categorías**: 100% creadas por el usuario (sin predefinidas).

## Alcance del MVP

| # | Funcionalidad | Criterio de aceptación |
|---|---|---|
| F-1 | Crear categoría | Nombre único + tipo (entrada/salida/ambos); queda disponible de inmediato en el formulario. |
| F-2 | Registrar movimiento | Categoría + valor > 0 + fecha (hoy por defecto); persiste al cerrar y reabrir la app. |
| F-3 | Listar movimientos | Orden fecha descendente, mes actual por defecto; estado vacío con mensaje guía. |
| F-4 | Eliminar movimiento | Pide confirmación; lista, balance y distribución se actualizan sin recargar. |
| F-5 | Balance del mes visible | Entradas − salidas; exacto contra una suma manual; muestra $0 sin movimientos. |
| F-6 | Distribución por categoría | Solo salidas, de mayor a menor, con total y porcentaje. |

Reglas de forma, válidas en todo lo anterior: valor cero/negativo o categoría vacía → error y no se guarda nada; registrar un movimiento toma ≤ 3 toques desde la pantalla principal.

## Fuera de alcance del MVP

- Navegar a meses anteriores (historial) y editar movimientos → Fase 3.
- Presupuestos, exportar datos, recordatorios → Fase 4+.
- Multi-moneda, sincronización, cuentas, respaldo en la nube.

## Trazabilidad

Cada funcionalidad tiene su requerimiento numerado en [requirements.md](requirements.md) y su historia en [user-stories.md](user-stories.md). Las fases están en [roadmap.md](roadmap.md).
