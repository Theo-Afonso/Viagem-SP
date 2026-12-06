#!/bin/bash
# ============================================================
# fetch-tiles.sh — Download ÚNICO dos tiles base do mapa
# ------------------------------------------------------------
# Baixa os tiles raster (estilo OSM clássico) de zoom 13 a 16
# cobrindo a caixa que contém todos os pontos do roteiro, e
# salva em tiles/{z}/{x}/{y}.png. Depois disso o app NÃO faz
# nenhum request a servidor de mapas — o mapa sai do próprio
# site (GitHub Pages).
#
# Se a área do roteiro mudar, ajuste os ranges abaixo (calcule
# com a fórmula slippy-map: x = (lon+180)/360 * 2^z).
#
# Fonte do seed: tile.openstreetmap.de (renderização dos dados
# © OpenStreetMap contributors). Uso pontual e moderado — não
# rode este script em loop.
# ============================================================
set -u
UA="saopaulo-family-trip-seed/1.0 (one-time offline pack; site de família, uso leve)"

args=()
add() { # z x y
  local z=$1 x=$2 y=$3
  local f="tiles/$z/$x/$y.png"
  [ -s "$f" ] && return 0
  mkdir -p "tiles/$z/$x"
  args+=(-o "$f" "https://tile.openstreetmap.de/$z/$x/$y.png")
}

for ((x = 3033; x <= 3035; x++)); do for ((y = 4647; y <= 4650; y++)); do add 13 "$x" "$y"; done; done
for ((x = 6067; x <= 6071; x++)); do for ((y = 9294; y <= 9301; y++)); do add 14 "$x" "$y"; done; done
for ((x = 12135; x <= 12142; x++)); do for ((y = 18588; y <= 18602; y++)); do add 15 "$x" "$y"; done; done
for ((x = 24270; x <= 24285; x++)); do for ((y = 37177; y <= 37204; y++)); do add 16 "$x" "$y"; done; done

echo "Baixando $(( ${#args[@]} / 2 )) tiles..."
curl -s -f --retry 2 --parallel --parallel-max 3 -A "$UA" "${args[@]}" || echo "AVISO: alguns tiles podem ter falhado"

# Remove arquivos vazios de tentativas fracassadas
find tiles -name '*.png' -empty -delete
echo "Concluído: $(find tiles -name '*.png' | wc -l) tiles, $(du -sh tiles | cut -f1)"
