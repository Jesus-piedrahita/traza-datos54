# Requerimientos — traza-datos54

Requerimientos funcionales (RF) y no funcionales (RNF). La equivalencia con historias de usuario está al final de [user-stories.md](user-stories.md); las fases, en [roadmap.md](roadmap.md).

## Funcionales

| ID | Requerimiento | Prioridad | Fase |
|---|---|---|---|
| RF-1 | Crear categorías propias (nombre único, tipo entrada/salida/ambos). | P0 | 1 |
| RF-2 | Registrar movimiento (entrada/salida): categoría, valor > 0, fecha (hoy por defecto). | P0 | 1 |
| RF-3 | Listar movimientos por fecha descendente; mes actual por defecto; estado vacío. | P0 | 1 |
| RF-4 | Eliminar un movimiento previa confirmación. | P0 | 1 |
| RF-5 | Balance del mes visible: Σ entradas − Σ salidas, recalculado en vivo. | P0 | 2 |
| RF-6 | Distribución de salidas por categoría del mes visible (total y %, mayor a menor). | P0 | 2 |
| RF-7 | Navegar entre meses (historial). | P1 | 3 |
| RF-8 | Editar un movimiento existente. | P1 | 3 |

## No funcionales

| ID | Requerimiento | Criterio |
|---|---|---|
| RNF-1 | **Offline total** (local-first). | El 100% de las funciones opera sin red; no existe llamada HTTP en el código. |
| RNF-2 | **Privacidad local**. | Los datos nunca salen del dispositivo; sin cuentas ni analytics. |
| RNF-3 | **Exactitud monetaria**. | Valores como enteros en centavos; prohibido flotante para dinero (ver [data-model.md](data-model.md)). |
| RNF-4 | **Usabilidad móvil**. | Registrar un movimiento en ≤ 3 toques; teclado numérico para el valor. |
| RNF-5 | **Mantenibilidad**. | TypeScript strict; `npx tsc --noEmit` y `npm run lint` verdes por capa (AGENTS.md regla 6). |
