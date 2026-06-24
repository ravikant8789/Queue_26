# Queue Cure

Queue Cure is a full-stack clinic token queue management system with two
real-time synchronized views:

- A receptionist screen for issuing and calling tokens
- A waiting room screen for displaying the current token and estimated waits

## Project Structure

```text
queue-cure-26/
|-- server/
|   |-- index.js
|   |-- package-lock.json
|   `-- package.json
|-- client/
|   |-- index.html
|   |-- src/
|   |   |-- App.jsx
|   |   |-- Receptionist.jsx
|   |   |-- WaitingRoom.jsx
|   |   |-- main.jsx
|   |   |-- socket.js
|   |   `-- styles.css
|   |-- package-lock.json
|   |-- vite.config.js
|   `-- package.json
|-- .gitignore
|-- DEPLOYMENT.md
|-- SOCKET_EVENT_DIAGRAM.md
|-- SUBMISSION_CHECKLIST.md
|-- THOUGHT_PROCESS.md
`-- README.md
```

## Tech Stack

- Node.js and Express
- Socket.io
- React with Vite
- Plain CSS
- In-memory data storage

## Requirements

- Node.js 20.19 or newer
- npm

## Install And Run

Open a terminal in the project root and install the backend:

```powershell
cd server
npm install
npm run dev
```

The API and Socket.io server will run at `http://localhost:3001`.

Open a second terminal in the project root and install the frontend:

```powershell
cd client
npm install
npm run dev
```

The Vite app will run at `http://localhost:5173`.

Open:

- `http://localhost:5173/receptionist`
- `http://localhost:5173/waiting-room`

The root URL, `http://localhost:5173`, also provides links to both views.

## Submission Materials

This repository includes all written materials needed for submission:

- `README.md` - setup, run instructions, API details, and usage guide
- `DEPLOYMENT.md` - step-by-step Render deployment guide
- `SOCKET_EVENT_DIAGRAM.md` - Socket.io flow diagram for live queue updates
- `THOUGHT_PROCESS.md` - problem, approach, decisions, and improvements
- `SUBMISSION_CHECKLIST.md` - final portfolio checklist and demo video script

For a working prototype submission, run the app locally and share either:

- A deployed prototype link, or
- A short demo video showing both screens updating live

## How To Use

1. Open the receptionist view.
2. Enter a patient's name and select **Issue Token**.
3. Adjust the average consultation time if needed.
4. Open the waiting room view on another screen.
5. Select **Call Next Patient** from the receptionist view.

Both screens update through Socket.io. No polling or manual refresh is used.

Patients can enter their token number in the waiting room lookup to see their
queue position and estimated wait.

## API

### Get Queue State

```http
GET /api/state
```

### Add Patient

```http
POST /api/add-patient
Content-Type: application/json

{ "name": "Asha Patel" }
```

### Call Next Patient

```http
POST /api/call-next
```

Calling this endpoint with an empty queue returns a successful response with
the message `No patients waiting.`

### Set Average Consultation Time

```http
POST /api/set-avg-time
Content-Type: application/json

{ "minutes": 15 }
```

Valid consultation times are whole minutes from 1 to 240.

## Configuration

The backend supports these optional environment variables:

- `PORT`: API port, default `3001`
- `CLIENT_ORIGIN`: allowed frontend origin, default `http://localhost:5173`
  - You can allow multiple origins with commas, for example:
    `http://localhost:5173,https://queue-cure-client.onrender.com`

The frontend supports:

- `VITE_API_URL`: backend URL, default `http://localhost:3001`

## Production Build Check

```powershell
cd client
npm run build
```

## Deployment

See `DEPLOYMENT.md` for the recommended Render deployment flow.

## Data Storage

Queue data is held in server memory. It resets whenever the backend process is
restarted, which is intentional for this MVP.
