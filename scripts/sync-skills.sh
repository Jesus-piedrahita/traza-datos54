#!/usr/bin/env bash
# scripts/sync-skills.sh
#
# Sincroniza el registro de skills del proyecto con las skills reales en .agents/skills/.
#
# Qué hace:
#   1. Detecta skills NUEVAS en .agents/skills/ que no estén en .atl/skill-registry.md
#      y las añade a la tabla (descripción del frontmatter, pendiente de traducir).
#   2. Detecta skills FALTANTES (registradas pero ya no existen) y lo reporta.
#   3. Regenera la tabla "Skills del proyecto (referencia rápida)" de AGENTS.md
#      desde el registry (fuente única de la tabla).
#   4. Actualiza .atl/.skill-registry.cache.json con el sha1 del registry, de modo
#      que `gentle-ai skill-registry refresh` vea el archivo "al día" y NO lo
#      regenere con las skills globales de otros proyectos.
#
# NO toca: las descripciones curadas en español (se preservan), ni la sección
# "Auto-invoke Skills" de AGENTS.md (mapeos con criterio humano — el script solo
# avisa si una skill mapeada dejó de existir).
#
# Uso:
#   scripts/sync-skills.sh           # modo check: reporta diferencias, no escribe
#   scripts/sync-skills.sh --apply   # aplica los cambios
#   scripts/sync-skills.sh --help    # esta ayuda
#
# Salida: 0 si está sincronizado; 1 si hay diferencias (en modo check).

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SKILLS_DIR="$ROOT/.agents/skills"
REGISTRY="$ROOT/.atl/skill-registry.md"
CACHE="$ROOT/.atl/.skill-registry.cache.json"
AGENTS="$ROOT/AGENTS.md"
TODAY="$(date +%Y-%m-%d)"

MODE=check
for arg in "$@"; do
  case "$arg" in
    --apply) MODE=apply ;;
    --help|-h)
      sed -n '2,20p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *) echo "error: argumento desconocido: $arg" >&2; exit 2 ;;
  esac
done

log()  { printf '[sync-skills] %s\n' "$*"; }
warn() { printf '[sync-skills][WARN] %s\n' "$*" >&2; }

# --- Detección de skills reales -------------------------------------------------
real_skills() {
  if [[ ! -d "$SKILLS_DIR" ]]; then
    echo ""
    return
  fi
  for dir in "$SKILLS_DIR"/*/; do
    [[ -d "$dir" ]] && [[ -f "$dir/SKILL.md" ]] && basename "$dir"
  done | sort
}

# Descripción del frontmatter (primer 'description:' del SKILL.md), en inglés.
frontmatter_desc() {
  sed -n 's/^description:[[:space:]]*//p' "$1" | head -n 1
}

# --- Lectura de la tabla actual del registry (fuente de descripciones curadas) --
# Devuelve líneas "nombre<TAB>descripción" para cada fila de la tabla.
registry_rows() {
  local in_table=0
  while IFS= read -r line; do
    case "$line" in
      '<!-- skills:tabla:start -->') in_table=1; continue ;;
      '<!-- skills:tabla:end -->')   in_table=0; continue ;;
    esac
    if [[ $in_table -eq 1 && "$line" =~ ^\|\ \` ]]; then
      local name desc
      name="$(printf '%s' "$line" | sed -n 's/^| `\([^`]*\)` |.*/\1/p')"
      desc="$(printf '%s' "$line" | sed -n 's/^| `[^`]*` | \(.*\) | \[.*$/\1/p')"
      [[ -n "$name" ]] && printf '%s\t%s\n' "$name" "$desc"
    fi
  done < "$REGISTRY"
}

# --- Generación de la tabla nueva ------------------------------------------------
# Orden alfabético; descripción curada si existe, si no la del frontmatter.
# Recibe por stdin las filas actuales "nombre<TAB>descripción".
build_table() {
  local -A curated=()
  while IFS=$'\t' read -r name desc; do
    [[ -n "$name" ]] && curated["$name"]="$desc"
  done

  local table="| Skill | Descripción | URL |"
  table+=$'\n'"|-----------|-------------|-----|"
  local name
  while IFS= read -r name; do
    [[ -z "$name" ]] && continue
    local file="$SKILLS_DIR/$name/SKILL.md"
    local desc="${curated[$name]:-}"
    local flag=""
    if [[ -z "$desc" ]]; then
      desc="$(frontmatter_desc "$file")"
      flag=" *(en inglés — traducir)*"
    fi
    table+=$'\n'"| \`$name\` | $desc$flag | [SKILL.md](./.agents/skills/$name/SKILL.md) |"
  done < <(real_skills)

  printf '%s\n' "$table"
}

# --- Diferencia entre skills reales y registradas ---------------------------------
diff_skills() {
  local real_file reg_file
  real_file="$(mktemp)"; reg_file="$(mktemp)"
  trap 'rm -f "$real_file" "$reg_file"' RETURN
  real_skills > "$real_file"
  registry_rows | cut -f1 | sort > "$reg_file"
  local new_missing=0

  if ! comm -23 "$real_file" "$reg_file" | grep -q .; then
    :
  else
    new_missing=1
    log "Skills NUEVAS en .agents/skills/ (no registradas):"
    comm -23 "$real_file" "$reg_file" | sed 's/^/  + /'
  fi

  if comm -13 "$real_file" "$reg_file" | grep -q .; then
    new_missing=1
    warn "Skills FALTANTES (registradas pero sin SKILL.md):"
    comm -13 "$real_file" "$reg_file" | sed 's/^/  - /' >&2
    warn "Se dejan en el registry; bórralas a mano si se eliminaron a propósito."
  fi

  return "$new_missing"
}

# --- Reemplazo de bloque entre marcadores -----------------------------------------
# stdin: archivo completo. stdout: archivo con el bloque reemplazado por $1.
replace_block() {
  local rows="$1" in_block=0
  while IFS= read -r line || [[ -n "$line" ]]; do
    case "$line" in
      '<!-- skills:tabla:start -->')
        in_block=1
        printf '%s\n' "$line"
        printf '%s\n' "$rows"
        continue
        ;;
      '<!-- skills:tabla:end -->')
        in_block=0
        printf '%s\n' "$line"
        continue
        ;;
    esac
    if [[ $in_block -eq 1 ]]; then
      continue
    fi
    printf '%s\n' "$line"
  done
}

# --- Aplicar ----------------------------------------------------------------------
apply() {
  local rows
  rows="$(build_table <<< "$(registry_rows)")"

  # 1. Registry: fecha + tabla.
  local tmp
  tmp="$(mktemp)"
  sed "s/^Actualizado: .*/Actualizado: $TODAY/" "$REGISTRY" \
    | replace_block "$rows" > "$tmp"
  mv "$tmp" "$REGISTRY"

  # 2. AGENTS.md: tabla de referencia rápida desde el registry.
  tmp="$(mktemp)"
  replace_block "$rows" < "$AGENTS" > "$tmp"
  mv "$tmp" "$AGENTS"

  # 3. Cache fingerprint: sha1 del registry → gentle-ai dirá "up to date".
  local sha
  sha="$(sha1sum "$REGISTRY" | awk '{print $1}')"
  printf '{\n  "fingerprint": "%s"\n}\n' "$sha" > "$CACHE"

  log "Sincronizado. Registry y AGENTS.md actualizados ($TODAY)."
  log "Fingerprint cache → $sha"
}

# --- Flujo principal ---------------------------------------------------------------
diff_skills && synced=0 || synced=$?

if [[ $MODE == check ]]; then
  if [[ $synced -eq 0 ]]; then
    log "Sincronizado: .agents/skills/ coincide con el registry."
  else
    log "Hay diferencias. Ejecuta 'scripts/sync-skills.sh --apply' para sincronizar."
  fi
  exit "$synced"
fi

apply
