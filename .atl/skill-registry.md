# Skill Registry — traza-datos54

<!-- Curado manualmente para este proyecto: SOLO skills en .agents/skills/ (scope project).
     El auto-generador (gentle-ai skill-registry refresh) vuelve a añadir las skills globales de
     ~/.config/opencode/skills/ y ~/.agents/skills/ — si eso pasa, recortar de nuevo a esta lista. -->

Actualizado: 2026-08-09

## Contrato

Índice de las skills propias del proyecto. Antes de ejecutar una tarea, leer el `SKILL.md` de la skill que coincida con el trabajo (el archivo es la fuente de verdad). Regla 8 de `AGENTS.md`.

## Skills del proyecto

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

## Protocolo de carga

1. Empareja la tarea con la columna Descripción.
2. Lee el `SKILL.md` exacto de la skill que coincida ANTES de escribir código, revisar o crear artefactos.
3. Si ninguna skill coincide, se procede sin inyección de skills (`skill_resolution: none`).
