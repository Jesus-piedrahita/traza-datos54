# Contexto para IA — traza-datos54

App móvil de **finanzas personales** para registrar entradas y salidas de dinero y revisarlas agrupadas por mes. Local-first: sin backend, sin cuentas, sin conexión. Este documento da a un asistente de IA el contexto mínimo; las reglas obligatorias viven en [../AGENTS.md](../AGENTS.md).

## Qué es y para quién

Una sola persona que quiere responder una pregunta: **¿en qué se me va la plata?** Registra cada ingreso y cada gasto con su categoría, valor y fecha, y revisa el balance y la distribución del gasto mes a mes. No es contabilidad ni banca: es un cuaderno de bolsillo con balance automático.

## Decisiones de producto (cerradas)

- **Moneda**: es-CO, formato colombiano, sin decimales.
- **Tiempo**: no existen cortes ni unidades especiales. Cada movimiento tiene una fecha y ya; el "mes a mes" es solo un filtro/agrupación **derivado de la fecha**.
- **Categorías**: 100% creadas por el usuario. No hay predefinidas ni semilla.

## Vocabulario del dominio

| Término | Significado |
|---|---|
| **Movimiento** | Registro económico único: tipo + categoría + valor + fecha. |
| **Entrada** | Dinero que llega (nómina, venta, regalo). |
| **Salida** | Dinero que sale (compras, servicios, gastos hormiga). |
| **Categoría** | Clasificador creado por el usuario ("Nómina", "Granos"). |
| **Balance** | Entradas − salidas del mes visible. |
| **Mes** | Agrupación derivada de la fecha; no es una entidad ni se almacena. |

## Mapa de documentos

| Documento | Contenido |
|---|---|
| [idea.md](idea.md) | Problema, contexto y visión (qué es y qué NO es). |
| [spec.md](spec.md) | Alcance funcional del MVP. |
| [requirements.md](requirements.md) | Requerimientos RF/RNF numerados. |
| [roadmap.md](roadmap.md) | Fases de entrega. |
| [architecture.md](architecture.md) | Arquitectura técnica y decisión de almacenamiento. |
| [data-model.md](data-model.md) | Entidades, tipos TypeScript y validación. |
| [user-stories.md](user-stories.md) | Historias de usuario priorizadas. |
