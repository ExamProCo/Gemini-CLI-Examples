## Architecture
- `main.go`: Contains the Go backend server, API handlers, and SQLite initialization.
- `static/`: Contains the frontend assets.
  - `index.html`: Main entry point, loads Mithril.js via CDN.
  - `app.js`: Mithril.js application logic and API interaction.
  - `style.css`: Application styling.
- `todos.db`: SQLite database file (automatically created if not present).
