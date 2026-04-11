# QR Pro | Design Your Connection

QR Pro ist eine leistungsstarke, datenschutzfreundliche Webanwendung zur Erstellung professioneller QR-Codes. Passen Sie das Design an Ihre Marke an, fügen Sie Logos hinzu und exportieren Sie in höchster Qualität – alles direkt in Ihrem Browser.

![QR Pro Preview](https://picsum.photos/seed/qrcode-generator/1200/600)

## ✨ Hauptmerkmale

- **Vielseitige Inhalte**: Erstellen Sie QR-Codes für URLs, Freitext, WLAN-Zugangsdaten und digitale Visitenkarten (vCard).
- **Individuelles Design**: 
  - Wählen Sie aus verschiedenen Mustern (Punkte, Quadrate, abgerundet).
  - Passen Sie die Ecken-Formen separat an.
  - Nutzen Sie einfarbige Töne oder moderne **Farbverläufe (Gradients)**.
- **Branding**: Laden Sie Ihr eigenes Logo hoch, passen Sie die Größe an und entfernen Sie automatisch den Hintergrund hinter dem Logo für maximale Lesbarkeit.
- **Echtzeit-Vorschau**: Jede Änderung wird sofort visualisiert.
- **Profi-Export**: Download in **PNG, JPEG oder SVG** mit einer Auflösung von bis zu 3000px.

## 🔒 Datenschutz & DSGVO

Datenschutz steht bei uns an erster Stelle:
- **Client-Side Generation**: Alle QR-Codes werden lokal in Ihrem Browser generiert. Ihre Daten (URLs, Texte, Logos) verlassen niemals Ihren Computer.
- **Keine Speicherung**: Wir speichern keine der von Ihnen eingegebenen Informationen auf unseren Servern.
- **Transparenz**: Wir nutzen lediglich Google Analytics zur anonymisierten statistischen Auswertung.

## 🛠 Technologie-Stack

- **Framework**: [React](https://reactjs.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Komponenten**: [shadcn/ui](https://ui.shadcn.com/)
- **Animationen**: [motion](https://motion.dev/)
- **QR-Engine**: [qr-code-styling](https://github.com/kozakdenys/qr-code-styling)

## 🚀 Installation & Lokaler Start

Um das Projekt lokal auszuführen, folgen Sie diesen Schritten:

1. **Abhängigkeiten installieren**:
   ```bash
   npm install
   ```

2. **Entwicklungsserver starten**:
   ```bash
   npm run dev
   ```

3. **Produktions-Build erstellen**:
   ```bash
   npm run build
   ```

## 🌐 Deployment auf GitHub Pages

Um die App auf GitHub Pages zu veröffentlichen, führen Sie folgende Schritte aus:

1. **Repository-Name prüfen**: Stellen Sie sicher, dass in der `vite.config.ts` unter `base` der korrekte Name Ihres Repositories steht (aktuell: `/qr-code-gen-web/`).
2. **Deployment ausführen**:
   ```bash
   npm run deploy
   ```
   Dieser Befehl baut die App automatisch (`npm run build`) und pusht den Inhalt des `dist`-Ordners in den `gh-pages` Branch Ihres Repositories.
3. **GitHub Einstellungen**: Gehen Sie in Ihrem GitHub Repository auf **Settings > Pages** und stellen Sie sicher, dass als Quelle der Branch `gh-pages` ausgewählt ist.

## 📸 Screenshots

### Design-Optionen
![Design Options](https://picsum.photos/seed/ui-design/800/400)

### Logo-Integration
![Logo Integration](https://picsum.photos/seed/branding/800/400)

---

Entwickelt mit ❤️ für moderne Web-Standards.
