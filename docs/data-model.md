# Modelo de datos — traza-datos54

Dos entidades persistidas: `Movement` y `Category`. El mes se deriva de la fecha al consultar — **no existe entidad de tiempo**. El dinero se guarda como entero en centavos, jamás flotante (RNF-3).

## Diagrama ER

```mermaid
erDiagram
    CATEGORY ||--o{ MOVEMENT : "clasifica"
    CATEGORY {
        string id PK "uuid"
        string nombre "único, 1..50"
        string tipo "entrada | salida | ambos"
    }
    MOVEMENT {
        string id PK "uuid"
        string tipo "entrada | salida"
        integer valor_centavos "entero > 0"
        string fecha "YYYY-MM-DD, indexada"
        string categoria_id FK "→ Category.id"
        string nota "opcional, ≤ 280"
        string creado_en "ISO 8601"
    }
```

## Tipos TypeScript

```ts
// features/finance/data/tipos.ts
export type TipoMovimiento = 'entrada' | 'salida';

export interface Movement {
  id: string;                 // uuid (expo-crypto)
  tipo: TipoMovimiento;
  valorCentavos: number;      // entero > 0
  fecha: string;              // 'YYYY-MM-DD' (día local, sin hora)
  categoriaId: string;        // FK → Category.id
  nota?: string;              // opcional, ≤ 280
  creadoEn: string;           // ISO 8601 con hora
}

export interface Category {
  id: string;
  nombre: string;             // único, 1..50 — la crea el usuario
  tipo: TipoMovimiento | 'ambos';
}
```

## Reglas de validación (funciones puras en `utils/validacion.ts`)

| Campo | Regla |
|---|---|
| `valorCentavos` | Entero, **> 0**. Se construye multiplicando la entrada del usuario × 100; la UI nunca expone decimales (es-CO). |
| `fecha` | Requerida (defecto: hoy), formato `YYYY-MM-DD` válido, no futura. |
| `tipo` | `'entrada' \| 'salida'`; la categoría elegida debe admitir ese tipo. |
| `categoriaId` | Requerida; debe existir en `categories`. |
| `nota` | Opcional, ≤ 280 caracteres. |

## Filtro por mes (derivado, nunca almacenado)

`rangoDelMes(fecha)` en `utils/fechas.ts` devuelve `[primerDía, últimoDía]` (`'2026-08-01'` → `'2026-08-31'`). Las consultas filtran con `WHERE fecha BETWEEN ? AND ?` sobre el índice. Nada más: no hay columnas ni tablas de tiempo.

## SQL — migración v1

```sql
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE,
  tipo TEXT NOT NULL CHECK (tipo IN ('entrada','salida','ambos'))
);

CREATE TABLE IF NOT EXISTS movements (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('entrada','salida')),
  valor_centavos INTEGER NOT NULL CHECK (valor_centavos > 0),
  fecha TEXT NOT NULL,
  categoria_id TEXT NOT NULL REFERENCES categories(id),
  nota TEXT,
  creado_en TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_movements_fecha ON movements(fecha);
```

## Formato de presentación (es-CO)

`formatearCOP(centavos)` en `utils/dinero.ts` → `Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })`.

## Verificación

- [ ] Ningún valor monetario usa flotante en ninguna capa.
- [ ] No existe ninguna columna, tabla ni tipo de tiempo: solo `fecha` y el filtro derivado del mes.
- [ ] Toda regla de validación vive en `utils/validacion.ts` y se ejecuta antes del repositorio.
