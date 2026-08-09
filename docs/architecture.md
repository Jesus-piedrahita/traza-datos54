# Arquitectura técnica — traza-datos54

Aplicación Expo SDK 54 (managed, Nueva Arquitectura), local-first, con un único dominio: `finance`. Respeta las reglas de AGENTS.md: `app/` solo enruta, la lógica vive en hooks, los componentes son presentacionales, y la implementación se hace por capas (Datos → Lógica → Presentación → Enrutado).

## Decisión de almacenamiento: expo-sqlite

**Recomendación: `expo-sqlite`** (`npx expo install expo-sqlite`). Comparación sobre SDK 54:

| Criterio | AsyncStorage | expo-sqlite |
|---|---|---|
| Modelo | Clave-valor; sin consultas. | Relacional con SQL real. |
| Balance y distribución | Cargar **todo** el historial a memoria y agregar en JS. | `SUM` / `GROUP BY` en el motor, sin traer filas. |
| Escala (historial que crece mes a mes) | Se degrada: el dataset siempre se lee completo. | Índice por fecha; consultas acotadas al mes visible. |
| Migraciones de esquema | Manuales y frágiles. | `PRAGMA user_version` + migraciones versionadas. |
| Integración SDK 54 | Paquete community; pensado para datos ligeros. | Paquete oficial Expo, compatible con Nueva Arquitectura, API síncrona + `SQLiteProvider`. |

**Justificación**: las dos consultas centrales — balance (`SUM` por tipo) y distribución (`GROUP BY` categoría) — son agregaciones SQL naturales, y el historial crece sin límite. AsyncStorage obligaría a mantener el historial completo en memoria para cada cómputo. Si luego hacen falta preferencias ligeras, `expo-sqlite/kv-store` las cubre sin otra dependencia.

## Estructura de carpetas (híbrida, AGENTS.md regla 4)

`features/` nace con el primer feature real: `finance`. El cliente SQLite vive **dentro** del feature mientras solo él lo use.

```mermaid
graph TD
    ROOT[traza-datos54]
    ROOT --> APP["app/ — solo enrutado"]
    ROOT --> FIN["features/finance/"]
    ROOT --> SHARED["components/ · hooks/ · constants/<br/>capa compartida (solo lo que usan 2+ features)"]

    APP --> TABS["(tabs)/<br/>index.tsx → mes actual<br/>historial.tsx → Fase 3"]
    APP --> NUEVO["movimiento/nuevo.tsx<br/>modal de registro"]

    FIN --> DATA["data/<br/>db.ts · migraciones · movementRepository.ts"]
    FIN --> HOOKS["hooks/<br/>useMovements · useBalance ·<br/>useDistribucion · useCrearMovimiento · useCategorias"]
    FIN --> COMP["components/<br/>MovementForm · MovementList ·<br/>BalanceSummary · CategoryDistribution"]
    FIN --> UTILS["utils/<br/>fechas.ts · dinero.ts · validacion.ts"]

    SHARED -. "ThemedText · ThemedView · theme" .-> FIN
```

## Flujo de datos de un movimiento (pantalla → storage)

```mermaid
flowchart LR
    S["app/movimiento/nuevo.tsx<br/>pantalla delgada (solo enrutado)"] --> F["MovementForm<br/>componente presentacional"]
    F --> H["useCrearMovimiento()<br/>hook (capa de lógica)"]
    H --> V["validarMovimiento()<br/>función pura en utils/"]
    H --> R["movementRepository.create()<br/>capa de datos"]
    R --> DB[("SQLite<br/>tabla movements")]
    DB --> Q["useMovements(mes visible)<br/>re-consulta tras mutar"]
    Q --> L["MovementList + BalanceSummary<br/>se actualizan solos"]
```

Puntos clave:

- **Patrón elegido: Repository** (AGENTS.md regla 3). Problema no trivial: aislar el motor de datos del dominio. Los hooks hablan con `movementRepository`, no con SQL; si el motor cambia, solo cambia `data/`. Ningún otro patrón — formulario y lista son simples, forzar más estructura sería sobre-ingeniería.
- **Validación en función pura** (`utils/validacion.ts`), antes de tocar la base de datos.
- **Estado derivado se calcula, no se guarda**: el mes visible deriva de la fecha (`utils/fechas.ts`); balance y distribución son `SELECT` sobre `movements`. No existen tablas ni `useState` para ellos.

## Implementación por capas (regla 6)

```mermaid
flowchart LR
    D["1. Datos<br/>tipos · dinero.ts · fechas.ts · validacion.ts · repositorio + migración"] --> L["2. Lógica<br/>useMovements · useBalance · useDistribucion · useCrearMovimiento"]
    L --> P["3. Presentación<br/>MovementForm · MovementList · BalanceSummary · CategoryDistribution"]
    P --> R["4. Enrutado<br/>(tabs)/index.tsx · movimiento/nuevo.tsx"]
    R -. "error en capa anterior:<br/>regresar y corregir allí" .-> D
```

Una capa no existe hasta que compila con `npx tsc --noEmit` y pasa `npm run lint`.

## Consideraciones del stack SDK 54

| Flag / feature | Impacto en este diseño |
|---|---|
| `newArchEnabled: true` | expo-sqlite es compatible; verificar compatibilidad antes de añadir cualquier dependencia nativa futura. |
| `experiments.reactCompiler: true` | **Prohibido** `useMemo` / `useCallback` / `React.memo` por rendimiento: el compilador memoiza. |
| `experiments.typedRoutes: true` | Rutas reales (`/movimiento/nuevo`), sin casts alrededor de `Href`. |
| Managed workflow | Sin código nativo: todo vía `app.json` + config plugins. |
| `import 'react-native-reanimated'` | Se mantiene al inicio de `app/_layout.tsx`; el `SQLiteProvider` se monta después de ese import. |

## Inicialización de la base de datos

`app/_layout.tsx` envuelve el árbol con `<SQLiteProvider databaseName="traza.db" onInit={migrar}>`. La función `migrar` vive en `features/finance/data/` y aplica migraciones versionadas con `PRAGMA user_version` (v1: tablas `categories` + `movements`, ver [data-model.md](data-model.md)).

## Verificación

- [ ] Ninguna pantalla en `app/` contiene lógica de negocio ni SQL.
- [ ] Toda consulta pasa por `movementRepository`; ningún hook importa `expo-sqlite` directamente.
- [ ] Balance y distribución se calculan con agregación SQL sobre el rango de fechas del mes visible, no iterando arrays en JS.
- [ ] tsc + lint verdes al cierre de cada capa.
