# Queue Cure Thought Process Sheet

## Problem

Small clinics often manage patient queues manually with paper tokens or verbal
announcements. This can create confusion for receptionists and patients because
people do not always know which token is currently being served or how long
they may need to wait.

## Goal

Build a simple clinic token queue management system with two screens:

- Receptionist view: add patients, call the next token, and set average
  consultation time.
- Patient waiting room view: show the current token, patients waiting, and
  estimated wait time.

The most important requirement was live synchronization. When the receptionist
clicks **Call Next**, the waiting room screen should update immediately without
manual refresh.

## Chosen Tech Stack

- **Node.js + Express** for the backend API.
- **Socket.io** for real-time updates between screens.
- **React + Vite** for the frontend.
- **Plain CSS** for a clean, responsive user interface.
- **In-memory JavaScript object** for storage, because this MVP does not require
  a database.

## Data Model

The backend stores one queue state object:

```js
{
  currentToken: 0,
  lastTokenIssued: 0,
  avgConsultTime: 10,
  queue: [
    { token: 1, name: "Patient Name", addedAt: "timestamp" }
  ],
  history: []
}
```

This keeps the app beginner-friendly and easy to understand.

## Main User Flow

1. Receptionist enters a patient name.
2. Server assigns the next token number.
3. Patient is added to the queue.
4. Server emits `queue-updated`.
5. Receptionist and Waiting Room screens both update instantly.
6. Receptionist clicks **Call Next Patient**.
7. Server moves the first waiting patient into `currentToken`.
8. Server emits another `queue-updated`.
9. Waiting Room immediately shows the new token being served.

## Error Handling

I added basic error handling for important cases:

- Empty patient name is rejected.
- Calling next with an empty queue returns `No patients waiting.`
- Average consultation time must be between 1 and 240 minutes.
- Frontend screens show success and error messages clearly.

## UI Decisions

- The receptionist screen uses cards for each task: add patient, call next, and
  set consultation time.
- The waiting room screen uses a large highlighted **Now Serving** section
  because it may be shown on a tablet or TV.
- The layout is responsive for mobile and small screens.
- Current token and queue count are visually emphasized.

## Real-Time Sync Decision

I used Socket.io because the project needed event-driven updates with no
polling. Instead of each screen repeatedly asking the server for data, the
server broadcasts a `queue-updated` event whenever the state changes.

This keeps both views synchronized and makes the waiting room update at the
exact moment the receptionist changes the queue.

## Stretch Goal Included

I included the optional token lookup search bar on the waiting room screen.
Patients can enter their token number to see:

- Whether their token is currently being served.
- Their position in the queue.
- Their estimated wait time.
- Whether their token has already passed or has not been issued yet.

## What I Would Improve Next

- Add a reset queue / end-of-day button.
- Persist state to a JSON file or database.
- Add sound notification when a new token is called.
- Add authentication for receptionist access.
- Add separate clinic rooms or multiple doctors.

## Final Result

Queue Cure is a working full-stack prototype that meets the submission
requirements:

- Receptionist view
- Patient waiting room view
- Live Socket.io synchronization
- GitHub-ready README
- Socket event diagram
- Thought process documentation
