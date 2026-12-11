#!/usr/bin/env bash
# Pregătește media pentru scroll-scrubbing.
# Sursele sunt în media-src/ (copii; originalele rămân neatinse în ~/Downloads/videocafeagold/sitecafeagold).
# Pentru variante 16:9 pune în media-src/ fișiere „<nume>-desktop.mp4” și rulează din nou: npm run media
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=media-src
OUT=public/media
MAX=3000000 # ~3 MB per fișier
mkdir -p "$OUT/video" "$OUT/poster" "$OUT/frames"

size() { stat -f%z "$1"; }

for f in "$SRC"/*.mp4; do
  b=$(basename "$f" .mp4)
  echo "→ $b"

  # H.264 all-intra (-g 1): fiecare cadru e keyframe, deci seek-ul la scroll e instant. Fără audio.
  crf=23; tune=""
  case "$b" in 1-fruct*) tune="-aq-mode 3 -aq-strength 0.9";; esac
  while :; do
    ffmpeg -v error -y -i "$f" -an -c:v libx264 -preset veryslow $tune -crf $crf -g 1 -keyint_min 1 -sc_threshold 0 \
      -pix_fmt yuv420p -profile:v high -movflags +faststart "$OUT/video/$b.mp4"
    [ "$(size "$OUT/video/$b.mp4")" -le $MAX ] && break
    crf=$((crf + 1))
  done
  echo "   mp4  crf=$crf"

  # VP9 WebM, tot all-intra
  crf=40
  while :; do
    ffmpeg -v error -y -i "$f" -an -c:v libvpx-vp9 -b:v 0 -crf $crf -g 1 -row-mt 1 -deadline good -cpu-used 2 \
      -pix_fmt yuv420p "$OUT/video/$b.webm"
    [ "$(size "$OUT/video/$b.webm")" -le $MAX ] && break
    crf=$((crf + 2))
  done
  echo "   webm crf=$crf"

  TMP=$(mktemp -d)
  # Poster WebP din primul cadru (+ JPG de rezervă)
  ffmpeg -v error -y -i "$f" -frames:v 1 "$TMP/first.png"
  cwebp -quiet -q 80 "$TMP/first.png" -o "$OUT/poster/$b.webp"

  # Secvență de cadre WebP pentru motorul canvas (iOS/Safari): un cadru din două → 61 cadre
  mkdir -p "$OUT/frames/$b"; rm -f "$OUT/frames/$b"/*.webp
  case "$b" in *-desktop) SCALE="1280:720";; *) SCALE="540:960";; esac
  ffmpeg -v error -y -i "$f" -vf "select='not(mod(n\,2))',scale=$SCALE:flags=lanczos" -fps_mode vfr "$TMP/%03d.png"
  for png in "$TMP"/[0-9]*.png; do cwebp -quiet -q 64 -m 6 "$png" -o "$OUT/frames/$b/$(basename "$png" .png).webp"; done
  rm -rf "$TMP"
done

# Open Graph: ultimul cadru al clipului 4 (inima din lapte), compus 1200x630 (cadrul vertical peste fundalul lui estompat, luminos)
C="$SRC/4-ceasca-mobil.mp4"
if [ -f "$C" ]; then
  TMP=$(mktemp -d)
  ffmpeg -v error -y -sseof -0.25 -i "$C" -frames:v 1 -update 1 "$TMP/last.png"
  cwebp -quiet -q 82 "$TMP/last.png" -o "$OUT/poster/og-ceasca.webp"
  ffmpeg -v error -y -i "$TMP/last.png" -filter_complex \
    "[0]scale=1200:-2,crop=1200:630,boxblur=40:2,eq=brightness=-0.04:saturation=1.05[bg];[0]scale=-2:630[fg];[bg][fg]overlay=(W-w)/2:0" \
    -q:v 3 public/og-image.jpg
  rm -rf "$TMP"
fi

echo; echo "Dimensiuni:"
for x in "$OUT"/video/* "$OUT"/poster/* public/og-image.jpg; do printf "%8.2f MB  %s\n" "$(echo "$(size "$x")/1000000" | bc -l)" "$x"; done
du -sh "$OUT"/frames/*

# Manifest: ce variante există pentru fiecare clip (main.js îl citește la build)
{
  echo "{"
  first=1
  for k in $(ls "$OUT"/video/*.mp4 | xargs -n1 basename | sed -E 's/-(mobil|desktop)\.mp4$//' | sort -u); do
    v=""
    [ -f "$OUT/video/$k-mobil.mp4" ] && v="\"mobil\""
    [ -f "$OUT/video/$k-desktop.mp4" ] && v="${v:+$v, }\"desktop\""
    [ $first -eq 1 ] || echo ","
    printf '  "%s": [%s]' "$k" "$v"
    first=0
  done
  echo; echo "}"
} > src/media.json
echo "Manifest: $(tr -d '\n' < src/media.json)"
