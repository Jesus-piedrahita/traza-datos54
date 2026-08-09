# traza-datos54

Expo SDK **54** (managed workflow), React Native **0.81.5**, React **19.1**, TypeScript strict.

**Idioma del proyecto: español.** Toda la conversación y todo artefacto generado (documentación, UI copy, comentarios, commits) se escribe en español.

**Antes de escribir código Expo/RN, lee la documentación exacta de la v54**: https://docs.expo.dev/versions/v54.0.0/ — el SDK 54 difiere materialmente de SDKs anteriores y de los valores por defecto de los datos de entrenamiento.

## Reglas obligatorias del proyecto

Estas reglas aplican a TODO el trabajo realizado en este repositorio, ya sea por humanos o agentes de IA.

### 1. Memoria persistente con Engram

Toda solución implementada en este proyecto DEBE guardar su procedimiento en **Engram** (memoria persistente) mediante `mem_save`. Esto incluye:

- Corrección de errores (con su causa raíz)
- Decisiones de arquitectura o diseño
- Cambios de configuración o de entorno
- Descubrimientos no obvios, gotchas y patrones establecidos

Guardar el procedimiento es parte de la definición de "terminado": una tarea NO está completa hasta que su conocimiento queda persistido.

### 2. Revisión de código con gga en cada commit

**gga (Gentleman Guardian Angel)** está activo en este repositorio como hook `pre-commit` de git (`.git/hooks/pre-commit`). Cada commit es revisado automáticamente por IA antes de ser creado.

- Los hallazgos de la revisión DEBEN atenderse o justificarse explícitamente — no omitas el hook (`--no-verify`) sin aprobación del mantenedor.
- Si el hook no existe (clon fresco), reinstálalo con `gga install`.
- La configuración vive en `~/.config/gga/config` (global) o en un archivo `.gga` en la raíz del proyecto.

### 3. Arquitectura y buena implementación

**Arquitectura (dónde vive cada cosa):**

- **`app/` es solo enrutado**: las pantallas son contenedores delgados. Nada de lógica de negocio, fetch o transformaciones dentro de ellas.
- **Lógica en `hooks/`**: todo comportamiento reutilizable (data fetching, formularios, timers) vive en custom hooks.
- **Componentes presentacionales**: reciben props y renderizan; no conocen servicios ni estado externo (patrón container/presentational).

**Patrones de diseño (disciplina de decisión):**

- Ante un problema NO trivial, ANTES de implementar se analiza si existe un patrón de diseño conocido que lo resuelva (creacional, estructural o de comportamiento).
- La decisión se justifica explícitamente (comentario o descripción del PR): qué patrón se eligió y por qué — o por qué NO se necesitó ninguno.
- **Prohibido forzar patrones**: un patrón existe para un problema concreto; si el problema es simple, la solución simple gana. Un patrón sin problema que resolver es sobre-ingeniería.

**Manejo de datos:**

- Ordenar/filtrar/transformar vive en funciones puras (utils o junto al hook), nunca inline en el JSX.
- Se usa `.sort()` nativo con comparador — implementar algoritmos de ordenamiento a mano está prohibido en producción.
- Estado derivado se calcula, no se guarda: no `useState` para datos que se derivan de otras props/estado (el React Compiler memoiza).
- Máximo 2 niveles de props: si una prop baja 3+ niveles, usa Context o composición — no prop drilling.
- Composición sobre booleanos: variantes de un componente se resuelven con `children`/slots, no con `isPrimary hasIcon isLarge`.

### 4. Estructura de carpetas híbrida

El proyecto usa estructura **híbrida**: enrutado + dominio + capa compartida.

- **`app/`** — solo enrutado (expo-router). Sin lógica de negocio (regla 3).
- **`features/<dominio>/`** — nace con el primer feature real de negocio. Cada feature contiene sus propios `components/`, `hooks/` y `utils/`. Un feature vive y muere dentro de su carpeta.
- **`components/`, `hooks/`, `constants/`** — capa compartida. SOLO lo que usan 2+ features; si algo lo usa un solo feature, vive dentro de ese feature.
- **Dependencias**: los features NO se importan entre sí. Si dos features necesitan lo mismo, ese código sube a la capa compartida.
- **No mover carpetas vacías**: `features/` se crea cuando existe el primer feature, no antes.

```mermaid
graph TD
    ROOT[traza-datos54]
    ROOT --> APP["app/ — solo enrutado"]
    ROOT --> FEAT["features/ — un feature por carpeta"]
    ROOT --> SHARED["components/ · hooks/ · constants/"]
    FEAT --> EX["features/inventory/ (ejemplo futuro)"]
    EX --> EXC["components/ + hooks/ + utils/ propios"]
    SHARED -. "solo lo que usan 2+ features" .-> EX
```

### 5. Diagramas Mermaid obligatorios

Toda explicación de **arquitectura, estructura de carpetas, flujos de datos o relaciones entre módulos** DEBE incluir un diagrama [Mermaid](https://mermaid.js.org/) junto al texto.

- El diagrama vive en el mismo archivo `.md` que la explicación (Mermaid renderiza en GitHub y VS Code).
- Texto estructural sin diagrama = documentación incompleta — no cumple la definición de "terminado".
- Un diagrama desactualizado es un bug de documentación: se actualiza en el mismo commit que cambia la estructura.
- La regla 4 es el ejemplo de referencia: trae su propio diagrama.

### 6. Implementación por capas (OBLIGATORIO)

Toda creación o modificación funcional DEBE ejecutarse por capas puntuales, en orden, para evitar bloqueos del proceso.

**Las capas (de adentro hacia afuera):**

1. **Datos** — tipos, constantes y funciones puras (utils).
2. **Lógica** — hooks y servicios que usan la capa de datos.
3. **Presentación** — componentes que consumen los hooks.
4. **Enrutado** — pantallas en `app/` que componen los componentes.

**Reglas del proceso:**

- Se completa y verifica una capa ANTES de empezar la siguiente (una capa no existe hasta que compila con `npx tsc --noEmit` y pasa lint).
- Prohibido escribir todas las capas a la vez: un cambio que toca 4 capas sin verificación intermedia es exactamente el bloqueo que esta regla previene.
- Si una capa revela un error en una capa anterior, se regresa a ESA capa, se corrige y se re-verifica — no se "parchea" desde la capa actual.
- Una modificación que solo toca una capa (ej. ajustar un util) no necesita recorrer las demás.

```mermaid
flowchart LR
    D["1. Datos<br/>tipos · constantes · utils"] --> L["2. Lógica<br/>hooks · servicios"]
    L --> P["3. Presentación<br/>componentes"]
    P --> R["4. Enrutado<br/>app/"]
    R -. "error en capa anterior:<br/>regresar y corregir allí" .-> D
```

### 7. Tests obligatorios para lógica de negocio

El código lo escribe la IA; los tests son la validación del mantenedor. La lógica de negocio SIN tests es código no verificado — y código no verificado no está terminado.

**Qué exige test (obligatorio):**

- Toda función pura de negocio: cálculos de dinero, balances, agrupaciones por fecha/mes, distribución por categoría, validaciones con zod, transformaciones.
- Toda decisión de negocio dentro de hooks o servicios (la parte pura y extraíble).

**Qué NO exige test:**

- Componentes de presentación y pantallas — se verifican con lint + `tsc` + correr la app.

**Reglas del test:**

- Cada función de negocio cubre como MÍNIMO: caso feliz, caso borde (cero, vacío, valores extremos) y caso de error esperado.
- El test vive junto al archivo que prueba: `utils/fechas.ts` → `utils/fechas.test.ts`. En features: `features/<dominio>/utils/`.
- Los tests se escriben en la MISMA capa de la regla 6: la capa de Datos o Lógica no se da por terminada hasta que `npm test` pasa.
- Runner: `jest-expo`. Comando: `npm test`.
- Tests que prueban lo obvio (`expect(1+1).toBe(2)`) o que reimplementan la función en el test no cuentan: el test debe probar COMPORTAMIENTO contra la especificación de `docs/spec.md`.

### 8. Uso de skills del proyecto

El proyecto tiene sus propias skills en `.agents/skills/` (18 skills: Expo, React, arquitectura, accesibilidad, data fetching, etc.). Antes de ejecutar una tarea que coincida con una de ellas, SE DEBE leer su `SKILL.md` correspondiente.

- Las skills del proyecto se listan en `.atl/skill-registry.md` con su ubicación exacta y descripción (regla 5: ese archivo ES la referencia estructural).
- Solo se usan las skills de scope **project** (`.agents/skills/`). Las de otros proyectos (ej. `almacen-*` de almacenTienda) NO aplican aquí.
- Si ninguna skill coincide con la tarea, se procede sin inyección (`skill_resolution: none`).
- **Sincronización**: al instalar o quitar skills, ejecutar `scripts/sync-skills.sh --apply` (modo check sin `--apply` solo reporta). El script añade skills nuevas a `.atl/skill-registry.md` y a la tabla de referencia de este AGENTS.md, preservando las descripciones curadas, y actualiza el fingerprint del cache para que `gentle-ai skill-registry refresh` NO regenere el registro con skills globales de otros proyectos. **Prohibido** usar `gentle-ai skill-registry refresh` en este proyecto. La sección "Auto-invoke Skills" se actualiza a mano (mapeos con criterio humano).

## Auto-invoke Skills

Al realizar estas acciones, SIEMPRE invocar la habilidad correspondiente PRIMERO (leer su `SKILL.md`):

| Tipo de Acción | Habilidad a Invocar |
|----------------|---------------------|
| Escribir componentes React Native / UI nativa | `building-native-ui` |
| Crear pantallas, navegación o estilos con Expo Router | `building-native-ui` |
| Componer componentes (compound, slots, children) | `composition-patterns` |
| Escribir tipos avanzados (generics, utility types) | `typescript-advanced-types` |
| Diseñar interfaces UI de alta calidad | `frontend-design` |
| Diseñar apps móviles (flujo, pantallas, Sleek) | `design-mobile-apps` |
| Data fetching / llamadas de red / offline | `native-data-fetching` |
| Optimizar rendimiento React/RN | `react-best-practices` |
| Auditar o mejorar accesibilidad | `accessibility` |
| Crear rutas API (EAS Hosting) | `expo-api-routes` |
| Workflows CI/CD con EAS | `expo-cicd-workflows` |
| Desplegar a App Store / Play Store / web | `expo-deployment` |
| Builds y distribución de development clients | `expo-dev-client` |
| Configurar Tailwind CSS v4 en Expo | `expo-tailwind-setup` |
| SEO (web) | `seo` |
| Migrar código web a nativo | `use-dom` |
| Backend Node.js (si llega a existir) | `nodejs-backend-patterns` |
| Decisiones de arquitectura Node.js | `nodejs-best-practices` |
| Actualizar SDK de Expo / arreglar dependencias | `upgrading-expo` |
| Escribir tests de lógica de negocio | Sin skill dedicada — aplicar regla 7 (jest-expo) |
| Validar schemas / lógica de datos | Sin skill dedicada — aplicar regla 3 y 7 (funciones puras + zod + tests) |

## Skills del proyecto (referencia rápida)

<!-- skills:tabla:start -->
| Skill | Descripción | URL |
|-----------|-------------|-----|
| `accessibility` | Auditoría y mejora de accesibilidad (WCAG 2.2) | [SKILL.md](./.agents/skills/accessibility/SKILL.md) |
| `building-native-ui` | Guía completa de UI nativa con Expo Router | [SKILL.md](./.agents/skills/building-native-ui/SKILL.md) |
| `composition-patterns` | Patrones de composición React (compound components) | [SKILL.md](./.agents/skills/composition-patterns/SKILL.md) |
| `design-mobile-apps` | Diseño de apps móviles y proyectos Sleek | [SKILL.md](./.agents/skills/design-mobile-apps/SKILL.md) |
| `expo-api-routes` | Rutas API en Expo Router con EAS Hosting | [SKILL.md](./.agents/skills/expo-api-routes/SKILL.md) |
| `expo-cicd-workflows` | Workflows CI/CD con EAS en YAML | [SKILL.md](./.agents/skills/expo-cicd-workflows/SKILL.md) |
| `expo-deployment` | Despliegue a App Store, Play Store y web | [SKILL.md](./.agents/skills/expo-deployment/SKILL.md) |
| `expo-dev-client` | Builds y distribución de development clients | [SKILL.md](./.agents/skills/expo-dev-client/SKILL.md) |
| `expo-tailwind-setup` | Tailwind CSS v4 en Expo (NativeWind v5) | [SKILL.md](./.agents/skills/expo-tailwind-setup/SKILL.md) |
| `frontend-design` | Interfaces frontend con diseño de alta calidad | [SKILL.md](./.agents/skills/frontend-design/SKILL.md) |
| `native-data-fetching` | Data fetching: fetch, React Query, SWR, offline | [SKILL.md](./.agents/skills/native-data-fetching/SKILL.md) |
| `nodejs-backend-patterns` | Backends Node.js: middleware, auth, APIs | [SKILL.md](./.agents/skills/nodejs-backend-patterns/SKILL.md) |
| `nodejs-best-practices` | Principios y decisiones de arquitectura Node.js | [SKILL.md](./.agents/skills/nodejs-best-practices/SKILL.md) |
| `react-best-practices` | Optimización de rendimiento React/Next.js (Vercel) | [SKILL.md](./.agents/skills/react-best-practices/SKILL.md) |
| `seo` | Optimización para motores de búsqueda | [SKILL.md](./.agents/skills/seo/SKILL.md) |
| `typescript-advanced-types` | Tipos avanzados: generics, utility types, template literals | [SKILL.md](./.agents/skills/typescript-advanced-types/SKILL.md) |
| `upgrading-expo` | Guías para actualizar SDK de Expo y arreglar deps | [SKILL.md](./.agents/skills/upgrading-expo/SKILL.md) |
| `use-dom` | Componentes DOM de Expo (web → nativo) | [SKILL.md](./.agents/skills/use-dom/SKILL.md) |
<!-- skills:tabla:end -->

## Flags del stack que cambian cómo escribes código

Todas en `app.json`:

- **`newArchEnabled: true`** — La Nueva Arquitectura está activada. Verifica la compatibilidad de las librerías antes de añadir dependencias nativas.
- **`experiments.reactCompiler: true`** — NO añadas `useMemo` / `useCallback` / `React.memo` por rendimiento; el compilador memoiza automáticamente. Sigue las Reglas de React estrictamente — las violaciones ahora fallan en build/lint.
- **`experiments.typedRoutes: true`** — `router.push()` y `<Link href>` se verifican en tiempo de compilación contra los tipos generados en `.expo/types/`. Usa strings de ruta reales; no hagas casts alrededor de `Href`.
- **Managed workflow** — `/ios` y `/android` están en gitignore y se regeneran. El comportamiento nativo se cambia vía `app.json` + config plugins, nunca editando código nativo (no existe en el repo).

## Enrutado (expo-router v6)

- El entry point es `expo-router/entry` (ver `main` en `package.json`). No hay `index.ts`.
- `app/` usa enrutado basado en archivos. `app/_layout.tsx` es el layout raíz. `app/(tabs)/` es un grupo de rutas — la URL es `/`, no `/(tabs)/`.
- `unstable_settings.anchor = '(tabs)'` en `_layout.tsx` hace que `/` resuelva dentro del grupo de tabs.
- `import 'react-native-reanimated'` al inicio de `app/_layout.tsx` es esencial (Reanimated 4 + `react-native-worklets`). No lo elimines.

## Convenciones

- Alias de rutas `@/*` → raíz del repo. Importa siempre como `@/components/...`, `@/hooks/...`, `@/constants/...`.
- Temas: usa `ThemedText` / `ThemedView` (`components/themed-*.tsx`) + `useThemeColor()` en lugar de `Text` / `View` con colores hardcodeados. Los colores viven en `constants/theme.ts` (claro + oscuro).
- Archivos por plataforma: `*.web.ts(x)`, `*.ios.ts(x)`, por defecto `.tsx`. Metro elige el correcto automáticamente — nunca importes con el sufijo de plataforma.

## Comandos

- `npm start` → `expo start` (servidor de desarrollo). `npm run android|ios|web` para apuntar a una plataforma.
- `npm run lint` → ejecuta `expo lint` (no `eslint` directo). Usa este comando; no invoques `eslint .` directamente.
- Verificación de tipos: `npx tsc --noEmit` (no existe script npm para ello).
- Tests: `npm test` → ejecuta `jest` con preset `jest-expo`. Obligatorio para lógica de negocio (regla 7).
- **`npm run reset-project` es destructivo** — mueve el `app/` actual a `app-example/` y vacía `app/`. Nunca lo ejecutes salvo que se pida explícitamente.

## Gotchas

- `.expo/types/` y `expo-env.d.ts` están en gitignore pero son requeridos por `tsconfig.json`. Se regeneran con `npx expo start`. Si `tsc` no encuentra los tipos de rutas, inicia el dev server una vez.
- No hay CI, ni codegen, ni archivos de entorno, ni backend. Si una tarea asume que alguno existe, confirma antes de añadirlo. (Excepciones: el hook `pre-commit` de gga SÍ está activo y jest-expo SÍ está configurado para lógica de negocio — ver "Reglas obligatorias del proyecto".)
