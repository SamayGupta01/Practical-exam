const express = require('express');
const Joi = require('joi');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation schemas
const postSchema = Joi.object({
  title: Joi.string().min(1).required(),
  content: Joi.string().min(1).required(),
  tags: Joi.array().items(Joi.string()).optional(),
});

// Create post
router.post('/', auth, async (req, res) => {
  const { error } = postSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const { title, content, tags } = req.body;

  try {
    const existingPost = await Post.findOne({ title });
    if (existingPost) return res.status(400).json({ message: 'Post title must be unique' });

    const post = new Post({ userId: req.user.id, title, content, tags });
    await post.save();
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all posts with comments
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find().populate('userId', 'name').sort({ createdAt: -1 });
    const postsWithComments = await Promise.all(posts.map(async (post) => {
      const comments = await Comment.find({ postId: post._id }).populate('userId', 'name');
      return { ...post.toObject(), comments };
    }));
    res.json(postsWithComments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get trending posts (based on number of comments)
router.get('/trending', async (req, res) => {
  try {
    const posts = await Post.find().populate('userId', 'name');
    const postsWithCommentCount = await Promise.all(posts.map(async (post) => {
      const commentCount = await Comment.countDocuments({ postId: post._id });
      return { ...post.toObject(), commentCount };
    }));
    const trending = postsWithCommentCount.sort((a, b) => b.commentCount - a.commentCount).slice(0, 10);
    res.json(trending);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update post
router.put('/:id', auth, async (req, res) => {
  const { error } = postSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  const { title, content, tags } = req.body;

  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.userId.toString() !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });

    if (title !== post.title) {
      const existingPost = await Post.findOne({ title });
      if (existingPost) return res.status(400).json({ message: 'Post title must be unique' });
    }

    post.title = title;
    post.content = content;
    post.tags = tags;
    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete post
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.userId.toString() !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Unauthorized' });

    await Comment.deleteMany({ postId: req.params.id });
    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;