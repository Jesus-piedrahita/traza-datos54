# La idea — traza-datos54

Un cuaderno digital de bolsillo para anotar la plata que entra y la que sale, con balance automático y memoria histórica. Esta página conserva la idea cruda antes de convertirla en especificación.

## El problema

Cada mes llega la nómina y empieza a salir por decenas de huecos: granos, verduras, aseo, transporte… A fin de mes la pregunta es siempre la misma — **¿en qué se me fue la plata?** — y la respuesta vive solo en la memoria. El papel se pierde, las notas del celular no suman, y ninguna app bancaria registra el efectivo ni los gastos hormiga por concepto.

## El contexto real

El 01 de agosto entran **$1.200.000** de nómina. Contra esa entrada se registran las salidas, cada una con su categoría, su valor y su fecha: compra de granos, compra de verduras, productos de aseo. Como un débito y crédito personal: la entrada por un lado, las salidas por el otro, y la diferencia es lo que queda.

```mermaid
flowchart LR
    E["Entrada<br/>Nómina $1.200.000 · 01 ago"] --> M["Movimientos de agosto"]
    M --> S1["Salida: granos<br/>$85.000 · 03 ago"]
    M --> S2["Salida: verduras<br/>$42.000 · 05 ago"]
    M --> S3["Salida: aseo<br/>$60.000 · 07 ago"]
    M --> B["Balance = entradas − salidas"]
```

## La visión

- **Control del mes**: saber cuánto queda de la entrada mientras avanzan los gastos.
- **Conciencia del gasto**: ver la distribución por categoría y descubrir dónde se consume más.
- **Memoria histórica**: registros mes tras mes, consultables, sin esfuerzo de organización — el mes se deriva solo de la fecha, no hay nada que "abrir" ni "cerrar".
- **Balance de las finanzas personales**: entradas, salidas y diferencia, siempre a la vista.

Registrar un movimiento debe ser tan rápido como anotarlo en un papel: si toma más de unos segundos, no se va a usar.

## Qué NO es

| No es… | Por qué importa decirlo |
|---|---|
| Contabilidad | No hay asientos dobles, impuestos ni reportes fiscales. |
| Bancaria | No se conecta a bancos ni lee extractos; todo se digita a mano. |
| Multiusuario | Una persona, un dispositivo, sus datos. |
| Multi-dispositivo / nube | Local-first: los datos viven en el teléfono (privacidad por diseño). |
| Presupuestador (todavía) | Los presupuestos son Fase 4+, no la base. |

## Siguiente paso

El alcance concreto de la primera versión útil está en [spec.md](spec.md).
