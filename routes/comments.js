const express = require('express');
const Joi = require('joi');
const Comment = require('../models/Comment');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation schema
const commentSchema = Joi.object({
  comment: Joi.string().min(1).required(),
});

// Add comment
router.post('/:postId', auth, async (req, res) => {
  const { error } = commentSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const { comment } = req.body;

  try {
    const newComment = new Comment({ postId: req.params.postId, userId: req.user.id, comment });
    await newComment.save();
    res.status(201).json(newComment);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get comments for a post
router.get('/:postId', async (req, res) => {
  try {
    const comments = await Comment.find({ postId: req.params.postId }).populate('userId', 'name');
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;