# UP400 — friends race prototype

Play online: https://up400.onrender.com/ — create a room and send the invite link to friends.

Source: https://github.com/omkar-53/up400

Start both local services with `npm --prefix up400 run dev:friends` from the Oddone workspace, then open http://127.0.0.1:5180. Choose **Race with friends**, create a room, and share its code or invite link. The host starts with two to five players. Solo practice is still available.

Friends mode has eight original, playful prompts; a shared 20-second server clock; automatic reveals and next rounds; a synchronized sky and leaderboard; and a sound toggle for light music and feedback cues. Every submitted idea earns at least 15 m. Curated surprise answers reach up to 100 m, and matching a friend splits that lift. Clear one-edit spelling slips resolve to the same curated answer. Rarity values are editorial game design values, not population statistics.

Run `npm --prefix up400 run test`, `npm --prefix up400 run build`, and, while both services are running, `node up400/e2e.mjs` and `node up400/complete.mjs`. Set `UP400_BASE_URL=https://up400.onrender.com` before `npm run test:friends` to check the public deployment.

The [QA workflow](.github/workflows/qa.yml) runs on pushes and pull requests. It checks unit scoring rules, builds the app, then uses Chromium/Playwright to verify a five-player room, invalid room codes, duplicate names, a full room, synchronized scores, reconnection, and a complete eight-round match.

For production, run `npm run build` and then `npm start` from this directory. The same Node service serves the built frontend and Socket.IO connections, using the platform's `PORT`.

Rooms and scores live in one server process and are lost when it restarts. There is no database history, permanent identities, or global rankings yet. The existing solo practice slice still uses source-linked facts from [NASA](https://science.nasa.gov/solar-system/planets/planet-sizes-and-locations-in-our-solar-system/) and [IUPAC](https://iupac.org/what-we-do/periodic-table-of-elements/).
