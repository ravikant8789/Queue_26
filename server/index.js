const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 3001;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const allowedOrigins = CLIENT_ORIGIN.split(",").map((origin) => origin.trim());

const corsOptions = {
  origin(origin, callback) {
    // Allow server-to-server tools and local requests with no browser origin.
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
};

app.use(cors(corsOptions));
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
  },
});

// Queue data is intentionally stored in memory for this small local app.
const state = {
  currentToken: 0,
  lastTokenIssued: 0,
  avgConsultTime: 10,
  queue: [],
  history: [],
};

function emitQueueUpdate() {
  io.emit("queue-updated", state);
}

app.get("/api/state", (req, res) => {
  res.json(state);
});

app.get("/", (req, res) => {
  res.json({
    name: "Queue Cure API",
    status: "ok",
    stateEndpoint: "/api/state",
  });
});

app.post("/api/add-patient", (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";

  if (!name) {
    return res.status(400).json({ error: "Patient name is required." });
  }

  const patient = {
    token: state.lastTokenIssued + 1,
    name,
    addedAt: new Date().toISOString(),
  };

  state.lastTokenIssued = patient.token;
  state.queue.push(patient);
  emitQueueUpdate();

  return res.status(201).json({
    message: "Patient added successfully.",
    token: patient.token,
    patient,
    state,
  });
});

app.post("/api/call-next", (req, res) => {
  if (state.queue.length === 0) {
    return res.json({
      message: "No patients waiting.",
      calledPatient: null,
      state,
    });
  }

  const calledPatient = state.queue.shift();
  state.currentToken = calledPatient.token;
  state.history.push({
    ...calledPatient,
    calledAt: new Date().toISOString(),
  });

  emitQueueUpdate();

  return res.json({
    message: `Token #${calledPatient.token} is now being served.`,
    calledPatient,
    state,
  });
});

app.post("/api/set-avg-time", (req, res) => {
  const minutes = Number(req.body.minutes);

  if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 240) {
    return res.status(400).json({
      error: "Average consultation time must be between 1 and 240 minutes.",
    });
  }

  state.avgConsultTime = Math.round(minutes);
  emitQueueUpdate();

  return res.json({
    message: "Average consultation time updated.",
    state,
  });
});

io.on("connection", (socket) => {
  // Give a newly opened screen the latest state immediately.
  socket.emit("queue-updated", state);
});

server.listen(PORT, () => {
  console.log(`Queue Cure server running at http://localhost:${PORT}`);
});
