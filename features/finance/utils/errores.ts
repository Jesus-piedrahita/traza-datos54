/**
 * Traducción de errores SQLite a errores de dominio.
 * Detecta la violación de la restricción UNIQUE (p. ej. nombre de categoría
 * duplicado) para que el repositorio pueda responder "ya existe".
 */
export function esErrorDeUnicidad(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const codigo = String((error as { code?: unknown }).code ?? '');
  const mensaje = String((error as { message?: unknown }).message ?? '');
  return /UNIQUE/i.test(`${codigo} ${mensaje}`);
}
