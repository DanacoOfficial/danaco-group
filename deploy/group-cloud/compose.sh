#!/bin/sh
# Copyright (c) 2026 Danaco Official | Danaco Holding Group Sp. z o.o. All rights reserved.
# Use is subject to license terms: see the LICENSE file or https://www.danaco-group.pl
# https://github.com/DanacoOfficial | support@danaco-group.pl
# Uruchamia docker compose tego stosu (Nextcloud Danaco Group) ze zmiennymi z /etc/danaco/secrets.
# Zmienne CLOUD_DB_PASSWORD, CLOUD_ADMIN_USER i CLOUD_ADMIN_PASSWORD leżą w pliku sekretów; w tym katalogu nie ma
# już dowiązania .env (polecenie właściciela 11.10.2026), więc stos uruchamia się tym skryptem, np. ./compose.sh up -d.
cd "$(dirname "$0")" || exit 1
exec docker compose --env-file /etc/danaco/secrets/danaco-group/cloud/environment.env "$@"
