# 🔴 BACKEND CHANGES REQUIRED (Part 2)

> **Continuation of backend modifications**

---

## 6. SEARCH & FILTER 🔍

### Priority: 🟢 MEDIUM

### A. Add Text Search Index

**Files to Modify:**
- `models/Blog.js`

**Changes:**

```javascript
// ✅ ADD text index
blogSchema.index({ title: 'text', content: 'text' });

// ✅ ADD compound indexes for performance
blogSchema.index({ createdAt: -1, likesCount: -1 });
blogSchema.index({ author: 1, createdAt: -1 });
blogSchema.index({ status: 1, publishedAt: -1 });
```

**Checklist:**
- [ ] Add text index on title and content
- [ ] Add compound index for sorting
- [ ] Add index on author + date
- [ ] Add index on status + publishedAt

---

### B. Search Endpoint

**Files to Create/Modify:**
- `controllers/blogController.js`

**Changes:**

```javascript
// ✅ ADD: Search blogs
exports.searchBlogs = async (req, res) => {
  try {
    const { 
      q,           // search query
      tags,        // comma-separated tags
      author,      // author ID
      sort = 'recent',  // recent, popular, oldest
      page = 1, 
      limit = 10 
    } = req.query;
    
    const query = { status: 'published' };
    
    // Text search
    if (q) {
      query.$text = { $search: q };
    }
    
    // Filter by tags
    if (tags) {
      const tagArray = tags.split(',').map(t => t.trim().toLowerCase());
      query.tags = { $in: tagArray };
    }
    
    // Filter by author
    if (author) {
      query.author = author;
    }
    
    // Sorting
    let sortOption = {};
    switch (sort) {
      case 'popular':
        sortOption = { likesCount: -1, viewCount: -1 };
        break;
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'recent':
      default:
        sortOption = { createdAt: -1 };
    }
    
    const blogs = await Blog.find(query)
      .populate('author', 'username email profilePhoto')
      .sort(sortOption)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    
    const count = await Blog.countDocuments(query);
    
    res.json({
      items: blogs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        totalItems: count,
        totalPages: Math.ceil(count / limit),
        hasNext: page * limit < count,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ ADD route
router.get('/blogs/search', searchBlogs);
```

**Checklist:**
- [ ] Implement `searchBlogs` controller
- [ ] Support text search
- [ ] Support tag filtering
- [ ] Support author filtering
- [ ] Support sorting (recent, popular, oldest)
- [ ] Add pagination metadata
- [ ] Create route `GET /api/blogs/search`

---

### C. Trending Blogs Endpoint

**Files to Modify:**
- `controllers/blogController.js`

**Changes:**

```javascript
// ✅ ADD: Get trending blogs
exports.getTrendingBlogs = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    // Get blogs from last 7 days, sorted by engagement
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const blogs = await Blog.find({
      status: 'published',
      createdAt: { $gte: sevenDaysAgo }
    })
      .populate('author', 'username email profilePhoto')
      .sort({ likesCount: -1, viewCount: -1, commentsCount: -1 })
      .limit(parseInt(limit))
      .exec();
    
    res.json(blogs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ ADD route
router.get('/blogs/trending', getTrendingBlogs);
```

**Checklist:**
- [ ] Implement `getTrendingBlogs` controller
- [ ] Filter by last 7 days
- [ ] Sort by engagement (likes, views, comments)
- [ ] Create route `GET /api/blogs/trending`

---

## 7. BOOKMARKS FEATURE 🔖

### Priority: 🟢 MEDIUM

**Files to Create/Modify:**
- `controllers/bookmarkController.js` (NEW FILE)
- `routes/bookmarks.js` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: controllers/bookmarkController.js
const User = require('../models/User');
const Blog = require('../models/Blog');

// POST /api/blogs/:id/bookmark
exports.bookmarkBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    
    // Check if blog exists
    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }
    
    // Add to bookmarks if not already bookmarked
    await User.findByIdAndUpdate(
      userId,
      { $addToSet: { bookmarks: id } },
      { new: true }
    );
    
    res.json({ message: 'Blog bookmarked successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE /api/blogs/:id/bookmark
exports.unbookmarkBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    
    await User.findByIdAndUpdate(
      userId,
      { $pull: { bookmarks: id } },
      { new: true }
    );
    
    res.json({ message: 'Bookmark removed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/bookmarks
exports.getBookmarks = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const userId = req.user._id;
    
    const user = await User.findById(userId)
      .populate({
        path: 'bookmarks',
        populate: { path: 'author', select: 'username email profilePhoto' },
        options: {
          sort: { createdAt: -1 },
          limit: limit * 1,
          skip: (page - 1) * limit
        }
      });
    
    const totalBookmarks = user.bookmarks.length;
    
    res.json({
      items: user.bookmarks,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        totalItems: totalBookmarks,
        totalPages: Math.ceil(totalBookmarks / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ CREATE: routes/bookmarks.js
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { bookmarkBlog, unbookmarkBlog, getBookmarks } = require('../controllers/bookmarkController');

router.post('/blogs/:id/bookmark', authenticate, bookmarkBlog);
router.delete('/blogs/:id/bookmark', authenticate, unbookmarkBlog);
router.get('/bookmarks', authenticate, getBookmarks);

module.exports = router;

// ✅ ADD to server.js
app.use('/api', require('./routes/bookmarks'));
```

**Checklist:**
- [ ] Create `controllers/bookmarkController.js`
- [ ] Implement `bookmarkBlog`
- [ ] Implement `unbookmarkBlog`
- [ ] Implement `getBookmarks`
- [ ] Create `routes/bookmarks.js`
- [ ] Register routes in server.js

---

## 8. NOTIFICATIONS SYSTEM 🔔

### Priority: 🔵 LOW

### A. Create Notification Schema

**Files to Create:**
- `models/Notification.js` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: models/Notification.js
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['like', 'comment', 'follow', 'mention'],
    required: true
  },
  blog: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Blog'
  },
  comment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  },
  fromUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  read: {
    type: Boolean,
    default: false,
    index: true
  },
  message: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
notificationSchema.index({ user: 1, read: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
```

**Checklist:**
- [ ] Create `models/Notification.js`
- [ ] Add indexes for performance
- [ ] Support notification types: like, comment, follow, mention

---

### B. Notification Endpoints

**Files to Create:**
- `controllers/notificationController.js` (NEW FILE)
- `routes/notifications.js` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: controllers/notificationController.js
const Notification = require('../models/Notification');

// GET /api/notifications
exports.getNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user._id;
    
    const notifications = await Notification.find({ user: userId })
      .populate('fromUser', 'username profilePhoto')
      .populate('blog', 'title')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    
    const count = await Notification.countDocuments({ user: userId });
    
    res.json({
      items: notifications,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        totalItems: count,
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PATCH /api/notifications/:id/read
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    
    const notification = await Notification.findOneAndUpdate(
      { _id: id, user: userId },
      { read: true },
      { new: true }
    );
    
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    
    res.json(notification);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PATCH /api/notifications/read-all
exports.markAllAsRead = async (req, res) => {
  try {
    const userId = req.user._id;
    
    await Notification.updateMany(
      { user: userId, read: false },
      { read: true }
    );
    
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/notifications/unread-count
exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const count = await Notification.countDocuments({
      user: userId,
      read: false
    });
    
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ CREATE: routes/notifications.js
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount
} = require('../controllers/notificationController');

router.get('/notifications', authenticate, getNotifications);
router.patch('/notifications/:id/read', authenticate, markAsRead);
router.patch('/notifications/read-all', authenticate, markAllAsRead);
router.get('/notifications/unread-count', authenticate, getUnreadCount);

module.exports = router;

// ✅ ADD to server.js
app.use('/api', require('./routes/notifications'));
```

**Checklist:**
- [ ] Create `controllers/notificationController.js`
- [ ] Implement `getNotifications`
- [ ] Implement `markAsRead`
- [ ] Implement `markAllAsRead`
- [ ] Implement `getUnreadCount`
- [ ] Create `routes/notifications.js`
- [ ] Register routes in server.js

---

### C. Create Notifications Helper

**Files to Create:**
- `utils/notifications.js` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: utils/notifications.js
const Notification = require('../models/Notification');

const createNotification = async ({ user, type, blog, comment, fromUser, message }) => {
  try {
    // Don't notify yourself
    if (user.toString() === fromUser.toString()) {
      return;
    }
    
    const notification = new Notification({
      user,
      type,
      blog,
      comment,
      fromUser,
      message
    });
    
    await notification.save();
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

module.exports = { createNotification };

// ✅ USE in blogController.js (when someone likes a blog)
const { createNotification } = require('../utils/notifications');

exports.likeBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    
    const blog = await Blog.findById(id);
    
    // ... like logic ...
    
    // Create notification
    await createNotification({
      user: blog.author,
      type: 'like',
      blog: blog._id,
      fromUser: userId,
      message: `${req.user.username} liked your blog "${blog.title}"`
    });
    
    res.json(blog);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

**Checklist:**
- [ ] Create `utils/notifications.js`
- [ ] Add notification on blog like
- [ ] Add notification on comment
- [ ] Add notification on follow
- [ ] Add notification on mention

---

## 9. RESPONSE NORMALIZATION 🔄

### Priority: 🟡 HIGH

**Files to Modify:**
- All model files

**Changes:**

```javascript
// ✅ ADD to ALL schemas (User, Blog, Comment, etc.)
schema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

schema.set('toObject', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});
```

**Checklist:**
- [ ] Add to `models/User.js`
- [ ] Add to `models/Blog.js`
- [ ] Add to `models/Comment.js`
- [ ] Add to `models/Notification.js`
- [ ] Test all endpoints return `id` instead of `_id`

---

## 10. ERROR HANDLING ⚠️

### Priority: 🟡 HIGH

**Files to Create/Modify:**
- `middleware/errorHandler.js` (NEW FILE)
- `server.js`

**Changes:**

```javascript
// ✅ CREATE: middleware/errorHandler.js
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      code: 'VALIDATION_ERROR',
      details: errors
    });
  }
  
  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(409).json({
      success: false,
      error: `${field} already exists`,
      code: 'DUPLICATE_ERROR'
    });
  }
  
  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: 'Invalid token',
      code: 'INVALID_TOKEN'
    });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: 'Token expired',
      code: 'TOKEN_EXPIRED'
    });
  }
  
  // Default error
  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
    code: err.code || 'INTERNAL_ERROR'
  });
};

module.exports = errorHandler;

// ✅ ADD to server.js (MUST BE LAST MIDDLEWARE)
const errorHandler = require('./middleware/errorHandler');

// ... all routes ...

app.use(errorHandler);
```

**Checklist:**
- [ ] Create `middleware/errorHandler.js`
- [ ] Handle validation errors
- [ ] Handle duplicate key errors
- [ ] Handle JWT errors
- [ ] Handle 404 errors
- [ ] Add to server.js as last middleware

---

## 11. PERFORMANCE OPTIMIZATIONS ⚡

### Priority: 🔵 LOW

**Changes:**

```javascript
// ✅ Use .lean() for read-only queries
const blogs = await Blog.find(query)
  .lean()  // Returns plain JS objects, faster
  .exec();

// ✅ Use .select() to limit fields
const users = await User.find()
  .select('username email profilePhoto')  // Only return these fields
  .exec();

// ✅ Limit population depth
const blog = await Blog.findById(id)
  .populate({
    path: 'author',
    select: 'username email profilePhoto'
  })
  .populate({
    path: 'comments',
    options: { limit: 50 },  // Limit comments
    populate: {
      path: 'author',
      select: 'username profilePhoto'
    }
  });

// ✅ Add caching (optional - requires Redis)
const redis = require('redis');
const client = redis.createClient();

const getCachedBlogs = async (key, fetchFunction) => {
  const cached = await client.get(key);
  if (cached) {
    return JSON.parse(cached);
  }
  
  const data = await fetchFunction();
  await client.setEx(key, 300, JSON.stringify(data));  // Cache for 5 minutes
  return data;
};
```

**Checklist:**
- [ ] Use `.lean()` for read-only queries
- [ ] Use `.select()` to limit fields
- [ ] Limit population depth
- [ ] Add pagination to all list endpoints
- [ ] (Optional) Implement Redis caching

---

## 12. CONFIGURATION ⚙️

### Priority: 🟡 HIGH

**Files to Modify:**
- `.env.example`
- `config/constants.js` (NEW FILE)

**Changes:**

```bash
# ✅ ADD to .env.example
# File Upload
MAX_BLOG_IMAGES=5
MAX_IMAGE_SIZE=5242880
MAX_PROFILE_PHOTO_SIZE=2097152

# Blog Settings
MAX_TAGS_PER_BLOG=10
MAX_TAG_LENGTH=30
READING_SPEED_WPM=200

# Features
ENABLE_DRAFTS=true
ENABLE_NOTIFICATIONS=true
ENABLE_BOOKMARKS=true

# Rate Limiting
LOGIN_RATE_LIMIT=5
REGISTER_RATE_LIMIT=3
BLOG_CREATION_RATE_LIMIT=10
COMMENT_RATE_LIMIT=20
```

```javascript
// ✅ CREATE: config/constants.js
module.exports = {
  MAX_BLOG_IMAGES: parseInt(process.env.MAX_BLOG_IMAGES) || 5,
  MAX_IMAGE_SIZE: parseInt(process.env.MAX_IMAGE_SIZE) || 5242880,
  MAX_PROFILE_PHOTO_SIZE: parseInt(process.env.MAX_PROFILE_PHOTO_SIZE) || 2097152,
  MAX_TAGS_PER_BLOG: parseInt(process.env.MAX_TAGS_PER_BLOG) || 10,
  MAX_TAG_LENGTH: parseInt(process.env.MAX_TAG_LENGTH) || 30,
  READING_SPEED_WPM: parseInt(process.env.READING_SPEED_WPM) || 200,
  ENABLE_DRAFTS: process.env.ENABLE_DRAFTS === 'true',
  ENABLE_NOTIFICATIONS: process.env.ENABLE_NOTIFICATIONS === 'true',
  ENABLE_BOOKMARKS: process.env.ENABLE_BOOKMARKS === 'true',
};
```

**Checklist:**
- [ ] Update `.env.example`
- [ ] Create `config/constants.js`
- [ ] Use constants throughout the app

---

## 📊 COMPLETE CHECKLIST

### 🔴 CRITICAL (Do First)
- [ ] Server-side authorization checks (6 tasks)
- [ ] HTML sanitization (5 tasks)
- [ ] Password validation (5 tasks)
- [ ] Input validation (6 tasks)

### 🟡 HIGH PRIORITY
- [ ] Tags feature (13 tasks)
- [ ] Response normalization (5 tasks)
- [ ] Error handling (6 tasks)
- [ ] Rate limiting (6 tasks)
- [ ] Configuration (3 tasks)

### 🟢 MEDIUM PRIORITY
- [ ] Blog schema updates (8 tasks)
- [ ] User schema updates (5 tasks)
- [ ] Comments enhancement (4 tasks)
- [ ] Search & filter (11 tasks)
- [ ] Bookmarks feature (6 tasks)

### 🔵 LOW PRIORITY
- [ ] Notifications system (15 tasks)
- [ ] Performance optimizations (5 tasks)

**TOTAL: 100+ Backend Tasks**

---

## 🚀 QUICK START GUIDE

1. **Install Required Packages:**
```bash
npm install dompurify jsdom express-validator express-rate-limit csurf cookie-parser slugify
```

2. **Start with Security (Day 1):**
   - Add authorization middleware
   - Implement HTML sanitization
   - Add input validation

3. **Add Tags Feature (Day 2):**
   - Update Blog schema
   - Create tags endpoints
   - Add filtering

4. **Normalize Responses (Day 3):**
   - Update all schemas
   - Test all endpoints

5. **Add Features (Day 4-5):**
   - Search & filter
   - Bookmarks
   - User enhancements

6. **Polish (Day 6):**
   - Error handling
   - Performance optimization
   - Testing

---

**Next: See FRONTEND_CHANGES.md for frontend modifications**

