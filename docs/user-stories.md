# Historias de usuario — traza-datos54

Historias en formato *Como [usuario] quiero [acción] para [beneficio]*, priorizadas (P0 = MVP, P1) y mapeadas a los RF de [requirements.md](requirements.md) y las fases del [roadmap](roadmap.md).

## P0 — MVP

### HU-01 · Crear mis categorías — Fase 1 · RF-1

> Como usuario quiero crear mis propias categorías ("Nómina", "Granos") para clasificar mis movimientos con mi lenguaje.

- [ ] Nombre único y tipo (entrada/salida/ambos); disponible de inmediato en el formulario.

### HU-02 · Registrar un movimiento — Fase 1 · RF-2

> Como usuario quiero registrar una entrada o salida con categoría, valor y fecha para capturar cada movimiento en el momento en que ocurre.

- [ ] Registro completo en ≤ 3 toques; la fecha se asume hoy.
- [ ] Valor cero/negativo o categoría vacía → error claro, no se guarda.
- [ ] Persiste al cerrar y reabrir la app.

### HU-03 · Ver mis movimientos del mes — Fase 1 · RF-3

> Como usuario quiero ver la lista de movimientos del mes actual, del más reciente al más antiguo, para revisar qué he registrado.

- [ ] Entradas y salidas distinguibles por signo y color; estado vacío con mensaje guía.

### HU-04 · Eliminar un movimiento — Fase 1 · RF-4

> Como usuario quiero eliminar un movimiento que digité mal para mantener el registro fiel a la realidad.

- [ ] Pide confirmación; lista, balance y distribución se actualizan de inmediato.

### HU-05 · Ver el balance del mes — Fase 2 · RF-5

> Como usuario quiero ver cuánto me queda (entradas − salidas) para saber si voy bien o me estoy pasando.

- [ ] Exacto contra una suma manual; se recalcula solo al agregar o eliminar.

### HU-06 · Ver en qué se va la plata — Fase 2 · RF-6

> Como usuario quiero ver la distribución de mis salidas por categoría, de mayor a menor, para descubrir en qué consumo más.

- [ ] Cada categoría muestra total y porcentaje sobre el total de salidas.

## P1 — Después del MVP

### HU-07 · Revisar meses anteriores — Fase 3 · RF-7

> Como usuario quiero navegar a cualquier mes pasado para comparar cómo he venido manejando la plata.

- [ ] Lista, balance y distribución siguen al mes elegido.

### HU-08 · Editar un movimiento — Fase 3 · RF-8

> Como usuario quiero corregir el valor o la fecha de un movimiento sin eliminarlo para no perder el historial.

- [ ] Editar conserva `creadoEn` y actualiza el registro en su sitio.

## Mapa historia → requerimiento → fase

| Historia | Prioridad | RF | Fase |
|---|---|---|---|
| HU-01 | P0 | RF-1 | 1 |
| HU-02 | P0 | RF-2 | 1 |
| HU-03 | P0 | RF-3 | 1 |
| HU-04 | P0 | RF-4 | 1 |
| HU-05 | P0 | RF-5 | 2 |
| HU-06 | P0 | RF-6 | 2 |
| HU-07 | P1 | RF-7 | 3 |
| HU-08 | P1 | RF-8 | 3 |
