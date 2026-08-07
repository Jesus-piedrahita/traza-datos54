# traza-datos54

Expo SDK **54** (managed workflow), React Native **0.81.5**, React **19.1**, TypeScript strict.

**Before writing Expo/RN code, read the exact v54 docs**: https://docs.expo.dev/versions/v54.0.0/ — SDK 54 differs materially from earlier SDKs and from training-data defaults.

## Stack flags that change how you write code

All in `app.json`:

- **`newArchEnabled: true`** — New Architecture is on. Check library compatibility before adding native deps.
- **`experiments.reactCompiler: true`** — Do NOT add `useMemo` / `useCallback` / `React.memo` for performance; the compiler memoizes. Follow the Rules of React strictly — violations now fail at build/lint time.
- **`experiments.typedRoutes: true`** — `router.push()` and `<Link href>` are type-checked against generated types in `.expo/types/`. Use real route strings; don't cast around `Href`.
- **Managed workflow** — `/ios` and `/android` are gitignored and regenerated. Change native behavior via `app.json` + config plugins, never by editing native code (there is none in the repo).

## Routing (expo-router v6)

- Entry is `expo-router/entry` (see `package.json` `main`). There is no `index.ts`.
- `app/` is file-based routing. `app/_layout.tsx` is the root layout. `app/(tabs)/` is a route group — URL is `/`, not `/(tabs)/`.
- `unstable_settings.anchor = '(tabs)'` in `_layout.tsx` makes `/` resolve into the tabs group.
- `import 'react-native-reanimated'` at the top of `app/_layout.tsx` is load-bearing (Reanimated 4 + `react-native-worklets`). Don't remove it.

## Conventions

- Path alias `@/*` → repo root. Always import as `@/components/...`, `@/hooks/...`, `@/constants/...`.
- Theming: use `ThemedText` / `ThemedView` (`components/themed-*.tsx`) + `useThemeColor()` instead of raw `Text` / `View` with hardcoded colors. Colors live in `constants/theme.ts` (light + dark).
- Platform files: `*.web.ts(x)`, `*.ios.ts(x)`, default `.tsx`. Metro picks the right one automatically — never import with the platform suffix.

## Commands

- `npm start` → `expo start` (dev server). `npm run android|ios|web` to target a platform.
- `npm run lint` → runs `expo lint` (not raw `eslint`). Use this; don't invoke `eslint .` directly.
- Type check: `npx tsc --noEmit` (no npm script exists for it).
- **No test runner is configured** (no Jest, no Vitest). Verify with lint + tsc + running the app. Don't claim to have "run the tests."
- **`npm run reset-project` is destructive** — it moves the current `app/` into `app-example/` and blanks `app/`. Never run unless explicitly asked.

## Gotchas

- `.expo/types/` and `expo-env.d.ts` are gitignored but required by `tsconfig.json`. They regenerate on `npx expo start`. If `tsc` can't find route types, start the dev server once.
- No CI, no pre-commit hooks, no codegen, no env files, no backend. If a task assumes any of these exist, confirm before adding them.
