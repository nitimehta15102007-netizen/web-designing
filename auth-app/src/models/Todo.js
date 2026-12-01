const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  text: { type: String, required: true, trim: true, maxlength: 120 },
  completed: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('Todo', todoSchema);
