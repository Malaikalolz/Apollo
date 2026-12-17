# Apollo 🔥

A cute fire-spirit digital pet that you feed by finishing your daily puzzles. Add streaks like Wordle, Connections or Krillion with a link and a drop time, mark them done, and keep Apollo happy.

## Features
- Add any streak with a link, plus a live countdown to the next puzzle drop
- Happiness bar and moods: Apollo gets hungry, sad or angry when streaks are undone, and sleeps or relaxes when everything is done
- Articulated SVG character: blinks, yawns, scratches his head, uses his phone, wanders around the page, talks with jokes and dream bubbles
- Best-streak records and an orange GitHub-style activity grid (months and weekdays labelled)
- "Pick a Streak" button, drag-and-drop Apollo, fire rain with an umbrella when everything is done
- Wall light switch for light/dark mode that Apollo reacts to
- Duplicate links and names are blocked; everything is saved in the browser (localStorage)

## Run it
Open `index.html` in a browser. No build step and no dependencies.

## Files
| File | Language | What it holds |
| --- | --- | --- |
| `index.html` | HTML + inline SVG | Page structure and Apollo's drawing |
| `style.css` | CSS | Layout, dark mode, animations |
| `app.js` | JavaScript | Streak logic, moods, speech, wandering, saving |
| `images/` | WebP | Light and dark logos |
| `tests/run.js` | Node.js | Simulated-browser tests (jsdom) |

## Tests
```
npm install
npm test
```
The suite loads the page in a simulated browser with a fake clock and checks duplicate blocking, streak counting across days, mood by time of day, the all-nighter state, fire rain, Pick a Streak, dragging, waking Apollo up, dark mode, and long idle runs. It checks logic, not how things look, so still open the page in a real browser.

## Publish with GitHub Pages
Settings → Pages → deploy from the `main` branch, root folder.
