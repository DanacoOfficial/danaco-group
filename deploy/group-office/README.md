# danaco-group/environments/production/office/config

## Cel
Konfiguracja kontenera Collabora (office.danaco-group.pl).

## Kto korzysta
Kontener `danaco-collabora` (docker compose), administrator.

## Wykaz
| Plik/katalog | Rola | Kto tworzy | Trwały |
|---|---|---|---|
| `README.md` | ten opis | admin (porządek katalogów 10.10.2026) | tak |
| `docker-compose.yml` | definicja kontenera Collabora; klucz dowodowy z `/etc/danaco/secrets/danaco-group/collabora/proof_key` | przeprowadzka VPS | tak |

## Sprzątanie
Nic nie przyrasta.
