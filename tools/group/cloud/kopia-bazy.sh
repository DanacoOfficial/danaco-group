#!/bin/bash
# Copyright (c) 2026 Danaco Official | Danaco Holding Group Sp. z o.o. All rights reserved.
# Use is subject to license terms: see the LICENSE file or https://www.danaco-group.pl
# https://github.com/DanacoOfficial | support@danaco-group.pl
# Nextcloud danaco-group (kontenery danaco-group-cloud-db-1 / danaco-group-cloud-app-1) — dobowa kopia bazy nextcloud i config.php.
# Dodane w fali 2 audytu 07.10.2026 (wczesniej bazy chmury nikt nie kopiowal); wzor: danaco-aio kopia-bazy.sh.
# Uruchamia: danaco-group-cloud-kopia.timer -> danaco-group-cloud-kopia.service (admin:danaco-projekty, UMask 0007).
# Rotacja tygodniowa bez kasowania: pliki nextcloud-<dzien>.dump i config-<dzien>.php nadpisywane co 7 dni.
# Kopia NIE obejmuje plikow uzytkownikow (data/files) — tylko baze i config.php (zawiera sekrety: plik 0640, katalog 2770).
# Odtworzenie bazy: docker exec -i danaco-group-cloud-db-1 pg_restore -U nextcloud -d nextcloud --clean --if-exists < PLIK
#   (przed odtworzeniem: docker exec -u www-data danaco-group-cloud-app-1 php occ maintenance:mode --on)
set -euo pipefail
KAT="${KAT:-/srv/projects/danaco-group/environments/production/data/cloud/kopie}"
DB=danaco-group-cloud-db-1
APP=danaco-group-cloud-app-1
DZIEN="$(LC_ALL=C date -u +%a)"
CEL="$KAT/nextcloud-$DZIEN.dump"
CFG="$KAT/config-$DZIEN.php"
TMP="$CEL.tworzenie"
CTMP="$CFG.tworzenie"
trap 'rm -f "$TMP" "$CTMP"' EXIT  # sprzata tez po exit 1 z kontroli
docker exec $DB pg_dump -U nextcloud -d nextcloud -Fc > "$TMP"
# Kontrola: archiwum musi dac sie odczytac i zawierac tabele oc_*.
LISTA="$(docker exec -i $DB pg_restore -l < "$TMP")"
LTAB="$(grep -c ' TABLE public oc_' <<<"$LISTA" || true)"
[ "$LTAB" -gt 50 ] || { echo "kontrola nieudana: tylko $LTAB tabel oc_* w archiwum" >&2; exit 1; }
docker exec $APP cat /var/www/html/config/config.php > "$CTMP"
grep -q '$CONFIG' "$CTMP" || { echo "kontrola nieudana: config.php bez \$CONFIG" >&2; exit 1; }
chmod 0640 "$TMP" "$CTMP"
mv -f "$TMP" "$CEL"
mv -f "$CTMP" "$CFG"
echo "kopia danaco-group nextcloud: $CEL ($(stat -c %s "$CEL") B, $LTAB tabel), $CFG"
