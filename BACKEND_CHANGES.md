# 🔴 BACKEND CHANGES REQUIRED

> **Complete checklist of all backend modifications needed for the blog application**

---

## 📋 TABLE OF CONTENTS

1. [Security & Authorization](#1-security--authorization-)
2. [Tags Feature](#2-tags-feature-)
3. [Blog Schema Updates](#3-blog-schema-updates-)
4. [User Schema Updates](#4-user-schema-updates-)
5. [Comments Enhancement](#5-comments-enhancement-)
6. [Search & Filter](#6-search--filter-)
7. [Bookmarks Feature](#7-bookmarks-feature-)
8. [Notifications System](#8-notifications-system-)
9. [Response Normalization](#9-response-normalization-)
10. [Error Handling](#10-error-handling-)
11. [Performance Optimizations](#11-performance-optimizations-)
12. [Configuration](#12-configuration-)

---

## 1. SECURITY & AUTHORIZATION 🔐

### Priority: 🔴 CRITICAL

### A. Server-Side Authorization Checks

**Files to Modify:**
- `routes/blogs.js` or `controllers/blogController.js`
- `routes/comments.js` or `controllers/commentController.js`

**Changes:**

```javascript
// ✅ ADD: Authorization middleware
const checkBlogOwnership = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }
    
    const isOwner = blog.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Not authorized to modify this blog' });
    }
    
    req.blog = blog;
    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ APPLY to routes:
router.put('/blogs/:id', authenticate, checkBlogOwnership, updateBlog);
router.delete('/blogs/:id', authenticate, checkBlogOwnership, deleteBlog);
router.delete('/blogs/:id/comments/:commentId', authenticate, checkCommentOwnership, deleteComment);
```

**Checklist:**
- [ ] Add `checkBlogOwnership` middleware
- [ ] Add `checkCommentOwnership` middleware
- [ ] Apply to PUT `/blogs/:id`
- [ ] Apply to DELETE `/blogs/:id`
- [ ] Apply to DELETE `/blogs/:id/comments/:commentId`
- [ ] Apply to PUT `/blogs/:id/comments/:commentId` (if exists)

---

### B. HTML Sanitization

**Install Package:**
```bash
npm install dompurify jsdom
```

**Files to Modify:**
- `controllers/blogController.js`
- `utils/sanitize.js` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: utils/sanitize.js
const createDOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');

const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);

const sanitizeHTML = (dirty) => {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li', 'a', 'img', 'blockquote', 'code', 'pre', 'span'
    ],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'target']
  });
};

module.exports = { sanitizeHTML };

// ✅ USE in blogController.js
const { sanitizeHTML } = require('../utils/sanitize');

exports.createBlog = async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    
    // Sanitize content
    const sanitizedContent = sanitizeHTML(content);
    
    const blog = new Blog({
      title: title.trim(),
      content: sanitizedContent,
      tags,
      author: req.user._id
    });
    
    await blog.save();
    res.status(201).json(blog);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
```

**Checklist:**
- [ ] Install `dompurify` and `jsdom`
- [ ] Create `utils/sanitize.js`
- [ ] Sanitize content in `createBlog`
- [ ] Sanitize content in `updateBlog`
- [ ] Sanitize comment text in `addComment`

---

### C. CSRF Protection

**Install Package:**
```bash
npm install csurf cookie-parser
```

**Files to Modify:**
- `server.js` or `app.js`

**Changes:**

```javascript
// ✅ ADD to server.js
const cookieParser = require('cookie-parser');
const csrf = require('csurf');

app.use(cookieParser());

// CSRF protection for state-changing routes
const csrfProtection = csrf({ cookie: true });

// Apply to routes
app.use('/api/blogs', csrfProtection);
app.use('/api/auth/register', csrfProtection);
app.use('/api/auth/login', csrfProtection);

// Send CSRF token to client
app.get('/api/csrf-token', csrfProtection, (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});
```

**Checklist:**
- [ ] Install `csurf` and `cookie-parser`
- [ ] Add CSRF middleware
- [ ] Create `/api/csrf-token` endpoint
- [ ] Apply to state-changing routes

---

### D. Rate Limiting

**Install Package:**
```bash
npm install express-rate-limit
```

**Files to Modify:**
- `server.js` or `app.js`
- `middleware/rateLimiter.js` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: middleware/rateLimiter.js
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: 'Too many login attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 attempts
  message: 'Too many registration attempts, please try again later',
});

const blogCreationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 blogs per hour
  message: 'Too many blogs created, please try again later',
});

const commentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // 20 comments per hour
  message: 'Too many comments, please try again later',
});

module.exports = {
  loginLimiter,
  registerLimiter,
  blogCreationLimiter,
  commentLimiter,
};

// ✅ APPLY in routes
const { loginLimiter, registerLimiter, blogCreationLimiter, commentLimiter } = require('../middleware/rateLimiter');

router.post('/auth/login', loginLimiter, login);
router.post('/auth/register', registerLimiter, register);
router.post('/blogs', authenticate, blogCreationLimiter, createBlog);
router.post('/blogs/:id/comments', authenticate, commentLimiter, addComment);
```

**Checklist:**
- [ ] Install `express-rate-limit`
- [ ] Create `middleware/rateLimiter.js`
- [ ] Apply `loginLimiter` to `/auth/login`
- [ ] Apply `registerLimiter` to `/auth/register`
- [ ] Apply `blogCreationLimiter` to `POST /blogs`
- [ ] Apply `commentLimiter` to `POST /blogs/:id/comments`

---

### E. Password Validation

**Files to Modify:**
- `controllers/authController.js`
- `utils/validators.js` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: utils/validators.js
const validatePassword = (password) => {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/;
  
  if (!regex.test(password)) {
    throw new Error(
      'Password must be at least 8 characters and include uppercase, lowercase, number, and special character'
    );
  }
  
  return true;
};

const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(email)) {
    throw new Error('Invalid email format');
  }
  return true;
};

const validateMobile = (mobile) => {
  if (!mobile) return true; // Optional field
  const regex = /^[0-9+()\-\s]{7,20}$/;
  if (!regex.test(mobile)) {
    throw new Error('Invalid mobile number format');
  }
  return true;
};

module.exports = { validatePassword, validateEmail, validateMobile };

// ✅ USE in authController.js
const { validatePassword, validateEmail, validateMobile } = require('../utils/validators');

exports.register = async (req, res) => {
  try {
    const { email, password, mobile } = req.body;
    
    validateEmail(email);
    validatePassword(password);
    validateMobile(mobile);
    
    // Continue with registration...
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
```

**Checklist:**
- [ ] Create `utils/validators.js`
- [ ] Add password validation to `register`
- [ ] Add password validation to `resetPassword`
- [ ] Add email validation
- [ ] Add mobile validation

---

### F. Input Validation & Sanitization

**Install Package:**
```bash
npm install express-validator
```

**Files to Modify:**
- `middleware/validators.js` (NEW FILE)
- Apply to all routes

**Changes:**

```javascript
// ✅ CREATE: middleware/validators.js
const { body, validationResult } = require('express-validator');

const validateBlog = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be 1-200 characters'),
  body('content')
    .trim()
    .isLength({ min: 1, max: 50000 })
    .withMessage('Content must be 1-50000 characters'),
  body('tags')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Maximum 10 tags allowed'),
  body('tags.*')
    .trim()
    .isLength({ max: 30 })
    .withMessage('Each tag must be max 30 characters'),
];

const validateComment = [
  body('text')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be 1-1000 characters'),
];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed',
      details: errors.array() 
    });
  }
  next();
};

module.exports = {
  validateBlog,
  validateComment,
  handleValidationErrors,
};

// ✅ APPLY in routes
const { validateBlog, handleValidationErrors } = require('../middleware/validators');

router.post('/blogs', authenticate, validateBlog, handleValidationErrors, createBlog);
router.put('/blogs/:id', authenticate, validateBlog, handleValidationErrors, updateBlog);
```

**Checklist:**
- [ ] Install `express-validator`
- [ ] Create `middleware/validators.js`
- [ ] Add blog validation
- [ ] Add comment validation
- [ ] Add user registration validation
- [ ] Apply to all relevant routes

---

## 2. TAGS FEATURE 🏷️

### Priority: 🟡 HIGH

### A. Update Blog Schema

**Files to Modify:**
- `models/Blog.js`

**Changes:**

```javascript
// ✅ ADD to Blog schema
const blogSchema = new mongoose.Schema({
  // ... existing fields
  
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
    maxlength: 30
  }],
  
  // ... rest of schema
});

// ✅ ADD index for tags
blogSchema.index({ tags: 1 });

// ✅ ADD validation
blogSchema.pre('save', function(next) {
  if (this.tags && this.tags.length > 10) {
    next(new Error('Maximum 10 tags allowed'));
  }
  next();
});
```

**Checklist:**
- [ ] Add `tags` field to schema
- [ ] Add index on `tags`
- [ ] Add validation for max 10 tags
- [ ] Add validation for max 30 chars per tag

---

### B. Tags Endpoints

**Files to Create/Modify:**
- `routes/tags.js` (NEW FILE)
- `controllers/tagController.js` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: controllers/tagController.js
const Blog = require('../models/Blog');

// GET /api/tags - Get all unique tags with count
exports.getAllTags = async (req, res) => {
  try {
    const tags = await Blog.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { tag: '$_id', count: 1, _id: 0 } }
    ]);
    
    res.json(tags);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/tags/popular - Get trending tags (top 20)
exports.getPopularTags = async (req, res) => {
  try {
    const tags = await Blog.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
      { $project: { tag: '$_id', count: 1, _id: 0 } }
    ]);
    
    res.json(tags);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ CREATE: routes/tags.js
const express = require('express');
const router = express.Router();
const { getAllTags, getPopularTags } = require('../controllers/tagController');

router.get('/', getAllTags);
router.get('/popular', getPopularTags);

module.exports = router;

// ✅ ADD to server.js
app.use('/api/tags', require('./routes/tags'));
```

**Checklist:**
- [ ] Create `controllers/tagController.js`
- [ ] Create `routes/tags.js`
- [ ] Implement `GET /api/tags`
- [ ] Implement `GET /api/tags/popular`
- [ ] Register routes in server.js

---

### C. Tags Filtering

**Files to Modify:**
- `controllers/blogController.js`

**Changes:**

```javascript
// ✅ UPDATE: listBlogs to support tags filter
exports.listBlogs = async (req, res) => {
  try {
    const { page = 1, limit = 10, tags } = req.query;
    
    const query = {};
    
    // Filter by tags
    if (tags) {
      const tagArray = tags.split(',').map(t => t.trim().toLowerCase());
      query.tags = { $in: tagArray };
    }
    
    const blogs = await Blog.find(query)
      .populate('author', 'username email profilePhoto')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    
    const count = await Blog.countDocuments(query);
    
    res.json({
      items: blogs,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalItems: count
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

**Checklist:**
- [ ] Add tags filtering to `listBlogs`
- [ ] Support comma-separated tags
- [ ] Case-insensitive tag matching

---

### D. Tags Processing

**Files to Modify:**
- `controllers/blogController.js`

**Changes:**

```javascript
// ✅ ADD: Process tags before saving
const processTags = (tags) => {
  if (!tags || !Array.isArray(tags)) return [];
  
  return tags
    .map(tag => tag.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, ''))
    .filter(tag => tag.length > 0 && tag.length <= 30)
    .slice(0, 10); // Max 10 tags
};

exports.createBlog = async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    
    const processedTags = processTags(tags);
    
    const blog = new Blog({
      title,
      content,
      tags: processedTags,
      author: req.user._id
    });
    
    await blog.save();
    res.status(201).json(blog);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
```

**Checklist:**
- [ ] Create `processTags` helper function
- [ ] Sanitize tags (remove special chars)
- [ ] Enforce max 10 tags
- [ ] Enforce max 30 chars per tag
- [ ] Convert to lowercase

---

## 3. BLOG SCHEMA UPDATES 📝

### Priority: 🟢 MEDIUM

**Files to Modify:**
- `models/Blog.js`

**Changes:**

```javascript
// ✅ ADD new fields
const blogSchema = new mongoose.Schema({
  // ... existing fields
  
  viewCount: {
    type: Number,
    default: 0
  },
  readingTime: {
    type: Number, // in minutes
    default: 0
  },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'published'
  },
  publishedAt: {
    type: Date
  },
  slug: {
    type: String,
    unique: true,
    sparse: true
  }
}, {
  timestamps: true
});

// ✅ ADD: Calculate reading time before save
blogSchema.pre('save', function(next) {
  if (this.isModified('content')) {
    const wordsPerMinute = 200;
    const wordCount = this.content.split(/\s+/).length;
    this.readingTime = Math.ceil(wordCount / wordsPerMinute);
  }
  next();
});

// ✅ ADD: Generate slug before save
const slugify = require('slugify');

blogSchema.pre('save', function(next) {
  if (this.isModified('title') && !this.slug) {
    this.slug = slugify(this.title, { lower: true, strict: true }) + '-' + Date.now();
  }
  next();
});
```

**Checklist:**
- [ ] Add `viewCount` field
- [ ] Add `readingTime` field
- [ ] Add `status` field (draft/published)
- [ ] Add `publishedAt` field
- [ ] Add `slug` field
- [ ] Auto-calculate reading time
- [ ] Auto-generate slug
- [ ] Install `slugify` package

---

## 4. USER SCHEMA UPDATES 👤

### Priority: 🟢 MEDIUM

**Files to Modify:**
- `models/User.js`

**Changes:**

```javascript
// ✅ ADD new fields
const userSchema = new mongoose.Schema({
  // ... existing fields
  
  bio: {
    type: String,
    maxlength: 500
  },
  socialLinks: {
    twitter: String,
    github: String,
    linkedin: String,
    website: String
  },
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  following: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  bookmarks: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Blog'
  }]
}, {
  timestamps: true
});
```

**Checklist:**
- [ ] Add `bio` field
- [ ] Add `socialLinks` object
- [ ] Add `followers` array
- [ ] Add `following` array
- [ ] Add `bookmarks` array

---

## 5. COMMENTS ENHANCEMENT 💬

### Priority: 🟢 MEDIUM

**Files to Modify:**
- `models/Comment.js` or Blog schema if comments are embedded

**Changes:**

```javascript
// ✅ UPDATE Comment schema
const commentSchema = new mongoose.Schema({
  // ... existing fields
  
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  parentComment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  },
  edited: {
    type: Boolean,
    default: false
  },
  editedAt: {
    type: Date
  }
}, {
  timestamps: true
});
```

**Checklist:**
- [ ] Add `likes` array
- [ ] Add `parentComment` for nested replies
- [ ] Add `edited` flag
- [ ] Add `editedAt` timestamp

---

## Continue reading in BACKEND_CHANGES_PART2.md...

**Checklist Progress:**
- Security: 0/6 complete
- Tags: 0/4 complete
- Blog Schema: 0/1 complete
- User Schema: 0/1 complete
- Comments: 0/1 complete

**Total Tasks: 50+**

