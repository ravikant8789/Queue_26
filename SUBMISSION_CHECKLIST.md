# Queue Cure Submission Checklist

Submit these 4 items to your Wooble portfolio.

## 1. Working Prototype Link Or Demo Video

Local prototype links:

- Receptionist View: `http://localhost:5173/receptionist`
- Waiting Room View: `http://localhost:5173/waiting-room`

To make a demo video:

1. Start the backend:

   ```powershell
   cd server
   npm install
   npm run dev
   ```

2. Start the frontend in another terminal:

   ```powershell
   cd client
   npm install
   npm run dev
   ```

3. Open both screens side by side:

   - `http://localhost:5173/receptionist`
   - `http://localhost:5173/waiting-room`

4. Record this flow:

   - Add a patient from the receptionist view.
   - Show the token appearing in the queue.
   - Click **Call Next Patient**.
   - Show the waiting room updating instantly.
   - Change the average consultation time.
   - Use the token lookup on the waiting room screen.

## 2. GitHub Repository With README

Before uploading to GitHub, make sure these files are included:

- `README.md`
- `server/index.js`
- `server/package.json`
- `server/package-lock.json`
- `client/index.html`
- `client/package.json`
- `client/package-lock.json`
- `client/vite.config.js`
- `client/src/App.jsx`
- `client/src/Receptionist.jsx`
- `client/src/WaitingRoom.jsx`
- `client/src/socket.js`
- `client/src/styles.css`
- `SOCKET_EVENT_DIAGRAM.md`
- `THOUGHT_PROCESS.md`
- `SUBMISSION_CHECKLIST.md`

Do not upload:

- `node_modules/`
- `client/dist/`
- `.env`

These are already covered by `.gitignore`.

## 3. Socket Event Diagram

Use:

- `SOCKET_EVENT_DIAGRAM.md`

It contains a Mermaid sequence diagram and explains the `queue-updated` event.

## 4. Thought Process Sheet

Use:

- `THOUGHT_PROCESS.md`

It explains the problem, solution, architecture, real-time sync decision, error
handling, UI choices, and future improvements.

## Final Submission Text

You can paste this into your portfolio description:

Queue Cure is a full-stack clinic token queue management system built with
Node.js, Express, Socket.io, React, Vite, and plain CSS. It has a Receptionist
view for adding patients, calling the next token, and setting average
consultation time, plus a Patient Waiting Room view that displays the current
token, queue count, estimated wait time, and token lookup. Both screens update
instantly using Socket.io through a `queue-updated` event, with no polling.
