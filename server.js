require("dotenv/config");
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const userRoute = require("./routes/userRoute.js");
const transferRoute = require("./routes/transferRoute.js");
const PORT = process.env.PORT || 8000;

const app = express();
app.use(cookieParser());

app.use(express.json({ limit: "20mb", extended: true }));
app.use(
  express.urlencoded({ limit: "20mb", extended: true, parameterLimit: 50000 })
);

app.use(express.urlencoded({ extended: false }));
app.use(cors({ origin: "*" }));

app.use("/api/v1", userRoute, transferRoute);

app.get("/", (req, res, next) => {
  res.status(200).send("Please request our api at /v1");
});

app.listen(PORT, () => {
  console.log(`server listening on port ${PORT}...`);
});
