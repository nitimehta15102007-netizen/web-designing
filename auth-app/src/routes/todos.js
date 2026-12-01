const express = require('express');
const mongoose = require('mongoose');
const Todo = require('../models/Todo');
const { createAuthMiddleware } = require('../middleware/auth');

function createTodoRouter({ jwtSecret }) {
  const router = express.Router();
  const authenticate = createAuthMiddleware(jwtSecret);

  router.get('/todos', authenticate, async (req, res, next) => {
    try {
      const todos = await Todo.find({ userId: req.userId }).sort({ createdAt: -1 }).select('text completed createdAt');
      return res.json({ todos });
    } catch (error) {
      return next(error);
    }
  });

  router.post('/todos', authenticate, async (req, res, next) => {
    try {
      const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      if (!text || text.length > 120) {
        return res.status(400).json({ message: 'Enter a task between 1 and 120 characters.' });
      }
      const todo = await Todo.create({ userId: req.userId, text });
      return res.status(201).json({ todo: publicTodo(todo) });
    } catch (error) {
      return next(error);
    }
  });

  router.patch('/todos/:id', authenticate, async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id) || typeof req.body?.completed !== 'boolean') {
        return res.status(400).json({ message: 'Invalid task update.' });
      }
      const todo = await Todo.findOneAndUpdate(
        { _id: req.params.id, userId: req.userId },
        { completed: req.body.completed },
        { new: true, runValidators: true }
      ).select('text completed createdAt');
      if (!todo) return res.status(404).json({ message: 'Task not found.' });
      return res.json({ todo: publicTodo(todo) });
    } catch (error) {
      return next(error);
    }
  });

  router.delete('/todos/:id', authenticate, async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid task ID.' });
      const todo = await Todo.findOneAndDelete({ _id: req.params.id, userId: req.userId });
      if (!todo) return res.status(404).json({ message: 'Task not found.' });
      return res.status(204).end();
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

function publicTodo(todo) {
  return { id: todo.id, text: todo.text, completed: todo.completed, createdAt: todo.createdAt };
}

module.exports = { createTodoRouter };
