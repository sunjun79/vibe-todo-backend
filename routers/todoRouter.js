const express = require("express");
const mongoose = require("mongoose");
const Todo = require("../models/Todo");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.status(200).json(todos);
  } catch (error) {
    res.status(500).json({ message: "할일 목록을 불러오지 못했습니다.", error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { task } = req.body;

    if (!task || !String(task).trim()) {
      return res.status(400).json({ message: "할일 내용을 입력해 주세요." });
    }

    const todo = await Todo.create({ task });
    res.status(201).json(todo);
  } catch (error) {
    res.status(500).json({ message: "할일 저장에 실패했습니다.", error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { task, isComplete } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "올바르지 않은 할일 ID입니다." });
    }

    const updates = {};

    if (task !== undefined) {
      if (!String(task).trim()) {
        return res.status(400).json({ message: "할일 내용을 입력해 주세요." });
      }
      updates.task = task;
    }

    if (isComplete !== undefined) {
      updates.isComplete = Boolean(isComplete);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "수정할 내용을 입력해 주세요." });
    }

    const todo = await Todo.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!todo) {
      return res.status(404).json({ message: "할일을 찾을 수 없습니다." });
    }

    res.status(200).json(todo);
  } catch (error) {
    res.status(500).json({ message: "할일 수정에 실패했습니다.", error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "올바르지 않은 할일 ID입니다." });
    }

    const todo = await Todo.findByIdAndDelete(id);

    if (!todo) {
      return res.status(404).json({ message: "할일을 찾을 수 없습니다." });
    }

    res.status(200).json({ message: "할일을 삭제했습니다.", todo });
  } catch (error) {
    res.status(500).json({ message: "할일 삭제에 실패했습니다.", error: error.message });
  }
});

module.exports = router;
