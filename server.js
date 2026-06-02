const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 8000;

const defaultOrigins = [
  "https://ecoscan-frontend.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];
const allowedOrigins = (process.env.CORS_ORIGINS || defaultOrigins.join(","))
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      const cleanOrigin = origin ? origin.replace(/\/$/, "") : "";
      if (!origin || allowedOrigins.includes(cleanOrigin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin tidak diizinkan oleh CORS."));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

const user = {
  id: "user-001",
  name: "Eco Warrior",
  streak: 5,
};

const weeklyChallenges = [
  {
    id: "scan-organic-7",
    title: "Scan 7 sampah organik minggu ini",
    target: 7,
    progress: 3,
    isCompleted: false,
    isActive: true,
  },
  {
    id: "plastic-recycle-5",
    title: "Daur ulang 5 botol plastik",
    target: 5,
    progress: 5,
    isCompleted: true,
    isActive: true,
  },
  {
    id: "paper-sort-10",
    title: "Pisahkan 10 sampah kertas",
    target: 10,
    progress: 2,
    isCompleted: false,
    isActive: true,
  },
];

function getActiveWeeklyChallenges() {
  return weeklyChallenges.filter((challenge) => challenge.isActive);
}

function sendWeeklyChallenges(req, res) {
  const challenges = getActiveWeeklyChallenges();

  if (challenges.length === 0) {
    res.status(404).json({
      message: "Belum ada tantangan mingguan dari backend.",
      items: [],
    });
    return;
  }

  res.json(challenges);
}

function updateChallengeProgress(req, res) {
  const { id } = req.params;
  const challenge = weeklyChallenges.find((item) => String(item.id) === String(id));

  if (!challenge) {
    res.status(404).json({
      message: "Challenge tidak ditemukan.",
    });
    return;
  }

  if (!challenge.isCompleted) {
    challenge.progress += 1;
  }

  if (challenge.progress >= challenge.target) {
    challenge.progress = challenge.target;
    challenge.isCompleted = true;
  }

  res.json(challenge);
}

app.get("/", (req, res) => {
  res.json({
    message: "EcoScan Weekly Challenge & Daily Streak API aktif.",
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    corsOrigins: allowedOrigins,
    weeklyChallengeCount: getActiveWeeklyChallenges().length,
  });
});

app.get("/api/users/streak", (req, res) => {
  res.json({
    userId: user.id,
    streak: user.streak,
  });
});

app.get("/api/v1/users/streak", (req, res) => {
  res.json({
    userId: user.id,
    streak: user.streak,
  });
});

app.get("/api/challenges/weekly", sendWeeklyChallenges);
app.get("/api/v1/challenges/weekly", sendWeeklyChallenges);

app.put("/api/challenges/:id/progress", updateChallengeProgress);
app.put("/api/v1/challenges/:id/progress", updateChallengeProgress);

app.listen(PORT, () => {
  console.log(`EcoScan API berjalan di http://localhost:${PORT}`);
});
