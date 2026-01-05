const express = require("express");
const morgan = require("morgan");
const mongoose = require("mongoose");
const { readdirSync } = require("fs");
// const authRoutes = require("./routes/auth");
const cors = require("cors");
require("dotenv").config();

const app = express();

// To access image directory on browser
app.use("/api/uploads", express.static("uploads"));

//db
mongoose
  .connect(process.env.DATABASE)
  .then(() => console.log("DB connected"))
  .catch((err) => console.log("DB Error =>", err));

//middlewares
app.use(express.json({ limit: "5mb" })); //5mb = max data receiving
app.use(morgan("dev"));
app.use(
  cors({
    origin: "http://localhost:3000", // frontend ka origin
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
// //routes middlewares
// app.use("/api", authRoutes);
readdirSync("./routes").forEach((file) => {
  const route = require(`./routes/${file}`);
  app.use("/api", route);
});

//app.get routes

app.listen(8000, () => console.log("Server is running on port 8000")); // server port number
