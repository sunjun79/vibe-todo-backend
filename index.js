require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const Todo = require("./models/Todo");
const todoRouter = require("./routers/todoRouter");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

app.use(express.json());
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});
app.use("/todos", todoRouter);

app.get("/", (req, res) => {
  res.json({
    ok: true,
    message: "Express 서버가 실행 중입니다.",
    node: process.version,
  });
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    await Todo.createCollection();
    console.log("연결 성공");
    console.log(`MongoDB: ${mongoose.connection.host}/${mongoose.connection.name}`);

    const server = app.listen(PORT, () => {
      console.log(`서버가 포트 ${PORT}번에서 실행 중입니다.`);
    });

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(`포트 ${PORT}번이 이미 사용 중입니다. 기존 서버를 종료한 뒤 다시 시작해 주세요.`);
      } else {
        console.error("서버 실행 실패:", error.message);
      }
      process.exit(1);
    });
  } catch (error) {
    console.error("몽고디비 연결 실패:", error.message);
    process.exit(1);
  }
}

startServer();
