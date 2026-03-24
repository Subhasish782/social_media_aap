const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const postApi = require("./routes/post");
const userApi = require("./routes/user");
const profileApi = require("./routes/profile");
const bodyparser = require("body-parser");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 8080;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:3000";
const MONGO_URI = process.env.MONGO_URI;
const MONGO_URI_LOCAL =
  process.env.MONGO_URI_LOCAL || "mongodb://127.0.0.1:27017/socialmedia_app";

if (!MONGO_URI) {
  console.error("Missing MONGO_URI in server/.env");
  process.exit(1);
}

app.use(cors({
  origin: [CLIENT_ORIGIN]
}));
app.use(bodyparser.urlencoded({ extended: true }));
app.use(bodyparser.json());
app.use(express.json());
app.use("/api/posts", postApi);
app.use("/api/users", userApi);
app.use("/api/profile", profileApi);

app.get("/", (req, res) => {
  res.send("Hello from Express!");
});

const connectMongo = async () => {
  try {
    await mongoose.connect(MONGO_URI, {
      bufferCommands: false
    });
    console.log("Connected to MongoDB (primary URI)");
    return;
  } catch (primaryErr) {
    console.warn("Primary MongoDB connection failed. Trying local MongoDB...");
    console.warn(primaryErr.message);
  }

  if (MONGO_URI_LOCAL === MONGO_URI) {
    throw new Error("Local MongoDB URI is same as primary and also failed.");
  }

  await mongoose.connect(MONGO_URI_LOCAL, {
    bufferCommands: false
  });
  console.log("Connected to MongoDB (local fallback)");
};

const startServer = async () => {
  try {
    await connectMongo();
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Could not connect to any MongoDB instance.");
    console.error(err.message);
    process.exit(1);
  }
};

startServer();
