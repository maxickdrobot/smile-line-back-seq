import express from "express";
import morgan from "morgan";
import passport from "passport";
import setConfig from "./config/config.js";
import sessionConfig from "./config/session.js";
import configurePassport from "./config/passport.js";
import indexRouter from "./api/index.js";
import { errorMiddleware } from "./api/common/middleware/errorMiddleware.js";
import http from "http";
import { initSocket } from "./socket/index.js";
import cors from "cors";

const PORT = process.env.PORT || 3000;
const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173/",
    credentials: true,
  }),
);

app.use(morgan("dev"));

app.use(express.json());

await setConfig();

app.use(sessionConfig);

configurePassport(passport);
app.use(passport.initialize());
app.use(passport.session());

app.use("/api", indexRouter);

app.use(errorMiddleware);

const server = http.createServer(app);

initSocket(server);

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
