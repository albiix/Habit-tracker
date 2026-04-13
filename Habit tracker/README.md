# System: Daily Quest Tracker
### Solo Leveling Themed Habit Tracker

A dark, immersive habit tracking web app styled after the Solo Leveling anime system UI.

## Features
- Click any cell to mark a habit complete — auto-saves to localStorage
- Hunter Rank system (E → D → C → B → A → S → SS → SSS) based on monthly progress
- Level-up animation when you rank up
- Daily EXP bar + monthly progress bar
- Analytics: per-habit completion bars, daily power level chart, activity heatmap
- Floating particles + scanline effect for that system UI feel
- Navigate months with arrow buttons

## Deploy to GitHub Pages (Free)

### Step 1 — Create a GitHub repo
1. Go to [github.com](https://github.com) and sign in
2. Click **New repository**
3. Name it: `habit-tracker` (or anything you like)
4. Set it to **Public**
5. Click **Create repository**

### Step 2 — Upload files
Option A — GitHub web UI (easiest):
1. On your new repo page, click **Add file → Upload files**
2. Drag and drop all 3 files: `index.html`, `style.css`, `app.js`
3. Click **Commit changes**

Option B — Git CLI:
```bash
git init
git add .
git commit -m "initial: solo leveling habit tracker"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/habit-tracker.git
git push -u origin main
```

### Step 3 — Enable GitHub Pages
1. In your repo, go to **Settings → Pages**
2. Under **Source**, select **Deploy from a branch**
3. Choose **main** branch, **/ (root)** folder
4. Click **Save**
5. Wait ~60 seconds, then visit:
   `https://YOUR_USERNAME.github.io/habit-tracker`

## Customizing Your Habits
Open `app.js` and edit the `HABITS` array at the top:
```js
const HABITS = [
  { name: "Wake up at 5:00", icon: "DAWN" },
  { name: "Gym",             icon: "STR"  },
  // Add or remove entries here
];
```
The `icon` field is a short 3-4 letter stat code shown in the table.

## Data Storage
All data is saved in your browser's localStorage — no server needed.
To back up: open DevTools → Application → Local Storage → copy the `sl_habit_data` value.
