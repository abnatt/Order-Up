# Order Up
**From backlog to served.** A kitchen-themed project manager for club teams: tasks are orders, members are chefs, finished work is served.

**Live demo:** _add your GitHub Pages link_

## The problem
Before a club event, tasks get buried in the group chat, work gets duplicated and essentials such as booking a hall are missed. Order Up puts every task on one board with an owner and a deadline.

## Features
- To Do, In Progress and Served board, with mouse or touch dragging and status buttons
- Create, edit and delete orders, with validation and overdue badges
- Dashboard counts, chef workload, search and filters
- Weather panel and event rain check
- QR order pass with PNG download, plus a registration-link QR code
- Event countdown timer
- Chat-style importer: review each proposed order before it is added

## Screenshots
_Add images to `screenshots/`, then link them here: desktop board, phone view, QR pass, weather._

## Run it
Open the folder in VS Code and start **Live Server**. There is no build step or API key.

## How to use
Click **New order**, drag the ticket as work moves on, and click **QR pass** to share it. In **Order Inbox**, try `Rohan needs to test the mobile layout by 15 January.`

## Built with
HTML, CSS and vanilla JavaScript.

| File | Job |
|---|---|
| `index.html` | Page structure and dialogs |
| `style.css` | Design and responsive layout |
| `script.js` | Orders, board, filters, drag and drop |
| `weather.js` | Weather requests and cache |
| `qr.js` | QR drawing, download and copy |
| `countdown.js` | Events and timer |
| `chat.js` | Message parsing and proposals |

## Weather API
[Open-Meteo](https://open-meteo.com/) warns the team about rain before an outdoor event. The geocoding endpoint (`geocoding-api.open-meteo.com/v1/search`) turns a city name into coordinates, and the forecast endpoint (`api.open-meteo.com/v1/forecast`) returns the weather. Results are cached for 10 minutes. If a request fails, a Retry button appears and the board keeps working.

## Saved data
Orders, events, chat messages, the city and the weather cache are kept in the browser's `localStorage`.

## Challenges and solutions
_Write two real problems you hit and how you solved them._

## Limitations
- Data stays in one browser; there is no team sync or live chat.
- QR codes are snapshots and do not update.
- The chat importer uses simple English rules.
- Weather, QR codes and fonts need an internet connection.

## Future improvements
Shared database, sign-in and real-time updates.

## Credits
[qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT), weather data by Open-Meteo, fonts from Google Fonts. See [AI_USE.md](AI_USE.md).
