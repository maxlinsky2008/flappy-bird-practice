# Flappy Bird 🐦

A minimal Flappy Bird game built with **Phaser 3** (a JavaScript game engine) and **Vite** (a tool that runs the game while you build it). This is a learning project — the code is short and heavily commented so you can read it and tinker.

---

## How to play it

You need to do this once to install the engine:

```bash
npm install
```

Then, any time you want to play:

```bash
npm run dev
```

Vite will print two web addresses. Open one in your browser:

- **Local** (e.g. `http://localhost:5173`) → opens on **this computer**.
- **Network** (e.g. `http://192.168.x.x:5173`) → open this on your **phone** (phone must be on the same Wi-Fi). Then tap "Add to Home Screen" and it behaves like an app.

**Controls:** tap the screen, click the mouse, or press the **spacebar** to flap. Don't hit the pipes, the ground, or fly off the top!

To stop the game server, go back to the terminal and press `Ctrl + C`.

---

## What each file does

| File | What it's for |
|------|---------------|
| `index.html` | The web page that holds the game. Sets up the screen for mobile. |
| `src/main.js` | Starts the game. Sets the size, the sky color, and gravity. |
| `src/GameScene.js` | **The game itself** — the bird, the pipes, the score, game over. This is the file you'll edit most. |
| `package.json` | Lists the tools the project uses (Phaser, Vite). |
| `vite.config.js` | Settings for the dev server (lets your phone connect). |

---

## Want to change how it plays? (the fun part)

Open `src/GameScene.js` and look at the **DIFFICULTY SETTINGS** block near the top. Change a number, save the file, and the game reloads instantly. Try these:

| Setting | What it does | Try this |
|---------|--------------|----------|
| `GRAVITY` | How fast the bird falls | Lower = floatier, easier |
| `FLAP_STRENGTH` | How hard each tap lifts the bird | Higher = jumps higher |
| `PIPE_SPEED` | How fast pipes come at you | Lower = easier |
| `PIPE_GAP` | Size of the gap to fly through | Higher = easier |
| `PIPE_SPACING` | Time between pipes | Higher = fewer pipes |

There's no "wrong" — break it, change it, see what happens. That's how you learn.

---

## Later: turn it into a real phone app

This game can be packaged into a real **iOS / Android app** (App Store / Google Play) using a free tool called **Capacitor** — without rewriting the game. When you're ready, just ask and we'll add it.
