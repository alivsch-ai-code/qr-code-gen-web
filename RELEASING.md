# Releases erstellen

## Semantische Version

- **`package.json`** → Feld `version` (z. B. `1.2.0`)
- **`CHANGELOG.md`** → neuen Abschnitt unter `[Unreleased]` bzw. datierte Version eintragen
- **Git-Tag** im Format **`v` + Version**, z. B. `v1.2.0`

## Ablauf

1. Änderungen committen und auf `main` pushen.
2. Version und Changelog anpassen, erneut committen.
3. Tag setzen und pushen — der Workflow **Release** legt automatisch ein GitHub Release an und hängt das **`dist`‑ZIP** an:

```bash
git tag -a v1.2.0 -m "Release v1.2.0"
git push origin main
git push origin v1.2.0
```

4. Auf GitHub unter **Releases** prüfen; bei Bedarf Beschreibung nachbearbeiten.

## Manuell (ohne Tag)

Unter **Releases → Draft a new release**: Tag wählen oder anlegen, Titel z. B. `v1.2.0`, Notizen aus `CHANGELOG.md` einfügen.

## CI

Jeder Push/PR auf `main`/`master` läuft durch [`.github/workflows/ci.yml`](.github/workflows/ci.yml). Releases werden nur bei passenden Tags ausgelöst ([`.github/workflows/release.yml`](.github/workflows/release.yml)).
