# BlackHatters Collective — Static Showcase Site

100% static HTML/CSS/JS showcase website (no backend, no database, no login gate).  
Designed for **GitHub Pages** or any static web host.

## Structure
- `index.html` — Landing page (Hero, Identity, Gallery, Core Operations, Interactive Showcase Terminal)
- `css/cyber.css` — Black / White / Red / Green theme & responsive layout
- `js/showcase.js` — 3D wireframe sphere, counters, parallax, glitch, terminal
- `js/showcase-audio.js` — Sequential 1 -> 2 -> 3 -> 4 -> 5 background music loop
- `img/` — Brand & showcase visuals
- `music/` — Split MP3 tracks (`Part 1` to `Part 5`, each < 25 MB for standard GitHub push)

## Host on GitHub Pages
1. Create a new empty GitHub repository (e.g. `BlackHatters-Showcase`).
2. Push **only the contents of this `showcase-site/` folder** to the `main` branch:
   ```bash
   cd showcase-site
   git init -b main
   git add -A
   git commit -m "Initial BlackHatters static showcase"
   git remote add origin https://github.com/<your-username>/<your-showcase-repo>.git
   git push -u origin main
   ```
3. In GitHub repo **Settings -> Pages**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` / `/ (root)` -> **Save**.
4. Wait ~1 minute and open `https://<your-username>.github.io/<your-showcase-repo>/`.
