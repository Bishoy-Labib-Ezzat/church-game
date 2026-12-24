# Church Game - Christmas Quiz

A browser-based Coptic church quiz game created for a youth ministry group. The interface is in Arabic and supports team-based play in a Christmas-themed environment.

## Features

- Configure the number of teams and enter team names.
- Play balanced turns between teams.
- Answer questions from multiple categories, including Bible, rites, doctrine, hymns, and general information.
- Track points, use double-point options, and display answers and final results.
- Use an Arabic, right-to-left interface.
- Enjoy Christmas effects such as snowfall, background music, themed images, and scenery.
- Play hymns and audio tracks included in the project.

## Run the Project

The project does not require package installation or a backend server. Open `index.html` directly in a browser, or serve the project with a static-file server.

For example, using Python:

```powershell
cd "F:\لعبة"
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Project Structure

- `index.html`: Setup, game, and results interfaces.
- `style.css`: Layout, responsive styling, and Christmas-themed presentation.
- `app.js`: Game setup, turns, questions, and scoring logic.
- `data.js`: Categories, questions, and answers.
- `christmas.js`: Christmas interface effects and features.
- `assets/`: Fonts, images, and background audio.
- `hymns/`: Hymn audio files used by the project.

## Notes

The project runs entirely in the browser and does not require a database or backend.
