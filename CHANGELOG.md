# Changelog

Alle wesentlichen Änderungen an diesem Projekt werden in dieser Datei dokumentiert. Das Format orientiert sich an [Keep a Changelog](https://keepachangelog.com/de/1.0.0/), Versionierung an [SemVer](https://semver.org/lang/de/).

## [1.1.0] - 2026-04-11

Erstes **GitHub Release** mit klarer Versionsführung, automatisierter Release-Pipeline und erweiterter Dokumentation.

### Added

- GitHub Actions **Release-Workflow** (bei Tag `v*.*.*`): CI, `dist`-Archiv als Download-Anhang
- **Dependabot** für npm-Abhängigkeiten
- **Issue-Templates** (Bug, Feature) und **Pull-Request-Template**
- **`SECURITY.md`** im Repository-Root (Verweis auf ausführliche Hinweise + Meldeweg)
- **`RELEASING.md`** — Anleitung für Maintainer zum Erstellen von Releases

### Fixed

- **Logo/Foto-Upload**: Vorschau blieb nach Upload weiß (`qr-code-styling` + Data-URLs / `saveAsBlob`)
- **Download**: Zuverlässiger Export per **Blob-URL** statt sehr langer `data:`-Links (verhindert leere/fehlerhafte Tabs auf Mobilgeräten)

### Changed

- README für **Auffindbarkeit** (SEO, Badges, englische Kurzbeschreibung, Themen-Keywords) erweitert

## [1.0.0] - 2026-04-11

Stabile Basisversion (Projektidentität, MIT-Lizenz, THIRD-PARTY-NOTICES, CSP/`_headers`, Rechts- und Drittanbieter-Dialoge in der App). *(Historischer Meilenstein ohne separates Git-Tag.)*

[1.1.0]: https://github.com/alivsch-ai-code/qr-code-gen-web/releases/tag/v1.1.0
