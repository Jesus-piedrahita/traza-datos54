/**
 * Schemas de validación del dominio financiero (zod v4, API core estable).
 * Fuente de verdad de las reglas: docs/data-model.md, tabla
 * "Reglas de validación".
 *
 * Estas reglas se ejecutan ANTES del repositorio: nada llega a SQLite
 * sin pasar por aquí.
 */
import { z } from 'zod';

const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Verifica que 'YYYY-MM-DD' sea una fecha real de calendario.
 * El regex solo no basta: aceptaría '2026-02-30'. Se reconstruye un Date
 * local y se comparan los componentes (Date desborda fechas imposibles:
 * new Date(2026, 1, 30) cae en marzo).
 */
function esFechaDeCalendario(fecha: string): boolean {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const reconstruida = new Date(anio, mes - 1, dia);
  return (
    reconstruida.getFullYear() === anio &&
    reconstruida.getMonth() === mes - 1 &&
    reconstruida.getDate() === dia
  );
}

/** Día local actual en 'YYYY-MM-DD', calculado en el momento de validar. */
function hoyLocal(): string {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

/**
 * Fecha requerida: formato 'YYYY-MM-DD', fecha real de calendario y no
 * futura. La comparación `fecha <= hoy` es lexicográfica, válida porque
 * el formato ISO de ancho fijo ordena igual que el tiempo. Hoy ES válido
 * (es el valor por defecto del formulario).
 */
const fechaSchema = z
  .string()
  .regex(REGEX_FECHA, 'La fecha debe tener formato YYYY-MM-DD')
  .refine(esFechaDeCalendario, 'La fecha no existe en el calendario')
  .refine((fecha) => fecha <= hoyLocal(), 'La fecha no puede ser futura');

/** Schema de categoría: nombre único 1..50 (unicidad la garantiza la BD), tipo. */
export const categoriaSchema = z.object({
  nombre: z
    .string()
    .min(1, 'El nombre es obligatorio')
    .max(50, 'El nombre no puede superar 50 caracteres'),
  tipo: z.enum(['entrada', 'salida', 'ambos'], 'El tipo debe ser entrada, salida o ambos'),
});

/** Schema de movimiento: las reglas de negocio de docs/data-model.md. */
export const movimientoSchema = z.object({
  tipo: z.enum(['entrada', 'salida'], 'El tipo debe ser entrada o salida'),
  valorCentavos: z
    .number()
    .int('El valor debe ser un entero en centavos')
    .positive('El valor debe ser mayor que cero'),
  fecha: fechaSchema,
  categoriaId: z.string().min(1, 'La categoría es obligatoria'),
  nota: z.string().max(280, 'La nota no puede superar 280 caracteres').optional(),
});

export type CategoriaInput = z.infer<typeof categoriaSchema>;
export type MovimientoInput = z.infer<typeof movimientoSchema>;
