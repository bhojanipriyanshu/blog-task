# ⚡ QUICK REFERENCE GUIDE

> **Fast lookup for common tasks and commands**

---

## 📦 PACKAGE INSTALLATION

### Backend
```bash
npm install dompurify jsdom express-validator express-rate-limit csurf cookie-parser slugify
```

### Frontend
```bash
npm install dompurify framer-motion react-hot-toast react-icons @headlessui/react clsx
```

---

## 🔴 CRITICAL FIXES (Do First!)

### Backend - Security
```javascript
// 1. Add authorization middleware
const checkBlogOwnership = async (req, res, next) => {
  const blog = await Blog.findById(req.params.id);
  const isOwner = blog.author.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: 'Not authorized' });
  }
  next();
};

// 2. Sanitize HTML
const { sanitizeHTML } = require('../utils/sanitize');
const sanitizedContent = sanitizeHTML(content);

// 3. Validate password
const validatePassword = (password) => {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/;
  if (!regex.test(password)) throw new Error('Weak password');
};
```

### Frontend - Security
```javascript
// 1. Fix XSS
import DOMPurify from 'dompurify';
const sanitized = DOMPurify.sanitize(content, {
  ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'a', 'img'],
  ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class']
});

// 2. Fix memory leak
useEffect(() => {
  return () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
  };
}, [photoPreview]);

// 3. Replace alert with toast
import toast from 'react-hot-toast';
toast.error('Error message');
toast.success('Success message');
```

---

## 🏷️ TAGS FEATURE

### Backend
```javascript
// 1. Update Blog schema
tags: [{
  type: String,
  trim: true,
  lowercase: true,
  maxlength: 30
}]

// 2. Process tags
const processTags = (tags) => {
  return tags
    .map(tag => tag.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, ''))
    .filter(tag => tag.length > 0 && tag.length <= 30)
    .slice(0, 10);
};

// 3. Filter by tags
const tagArray = tags.split(',').map(t => t.trim().toLowerCase());
query.tags = { $in: tagArray };
```

### Frontend
```javascript
// 1. TagsInput component
<TagsInput 
  tags={tags} 
  onChange={setTags}
  maxTags={10}
  maxLength={30}
/>

// 2. Display tags
{blog.tags?.map(tag => (
  <TagBadge key={tag} tag={tag} />
))}

// 3. Filter by tag
<Link to={`/search?tags=${tag}`}>#{tag}</Link>
```

---

## 🎨 THEME SYSTEM

### Setup
```javascript
// 1. Update tailwind.config.js
export default {
  darkMode: 'class',
  // ... rest of config
}

// 2. Create ThemeProvider
const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

useEffect(() => {
  document.documentElement.classList.remove('light', 'dark');
  document.documentElement.classList.add(theme);
  localStorage.setItem('theme', theme);
}, [theme]);

// 3. Toggle theme
const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

// 4. Use in components
<div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
```

---

## 🎯 COMMON PATTERNS

### API Call with Toast
```javascript
const handleSubmit = async () => {
  const toastId = toast.loading('Creating blog...');
  try {
    const blog = await createBlog(data);
    toast.success('Blog created!', { id: toastId });
    navigate(`/blogs/${blog.id}`);
  } catch (error) {
    toast.error(error.response?.data?.message || 'Failed', { id: toastId });
  }
};
```

### Protected Action
```javascript
// Backend
router.put('/blogs/:id', authenticate, checkBlogOwnership, updateBlog);

// Frontend
const canEdit = user && (user.role === 'admin' || getUserId(user) === getUserId(blog.author));
{canEdit && <Button onClick={handleEdit}>Edit</Button>}
```

### Pagination
```javascript
// Backend
const page = parseInt(req.query.page) || 1;
const limit = parseInt(req.query.limit) || 10;
const skip = (page - 1) * limit;

const items = await Blog.find().limit(limit).skip(skip);
const total = await Blog.countDocuments();

res.json({
  items,
  pagination: {
    page,
    limit,
    totalItems: total,
    totalPages: Math.ceil(total / limit),
    hasNext: page * limit < total,
    hasPrev: page > 1
  }
});

// Frontend
const [page, setPage] = useState(1);
const { data } = await api.get('/blogs', { params: { page, limit: 10 } });
```

### Loading States
```javascript
const [loading, setLoading] = useState(false);

const fetchData = async () => {
  setLoading(true);
  try {
    const data = await api.get('/blogs');
    setBlogs(data.items);
  } catch (error) {
    toast.error(error.message);
  } finally {
    setLoading(false);
  }
};

// In JSX
{loading ? <Skeleton /> : <BlogList blogs={blogs} />}
```

---

## 🛠️ HELPER FUNCTIONS

### Format Date
```javascript
export const formatDate = (date) => {
  const d = new Date(date);
  const now = new Date();
  const diffMins = Math.floor((now - d) / 60000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
  if (diffMins < 10080) return `${Math.floor(diffMins / 1440)}d ago`;
  
  return d.toLocaleDateString();
};
```

### Calculate Reading Time
```javascript
export const calculateReadingTime = (content, wpm = 200) => {
  const words = content.trim().split(/\s+/).length;
  return Math.ceil(words / wpm);
};
```

### Debounce
```javascript
export const debounce = (func, wait) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// Usage
const debouncedSearch = debounce((query) => {
  searchBlogs(query);
}, 500);
```

### Copy to Clipboard
```javascript
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
    return true;
  } catch (error) {
    toast.error('Failed to copy');
    return false;
  }
};
```

---

## 🎨 UI COMPONENTS

### Button
```javascript
<Button variant="primary" size="md" loading={loading} onClick={handleClick}>
  Click Me
</Button>

// Variants: primary, secondary, danger, ghost, outline
// Sizes: sm, md, lg
```

### Input
```javascript
<Input
  label="Email"
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={errors.email}
  helperText="We'll never share your email"
/>
```

### Modal
```javascript
<Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Confirm Delete">
  <p>Are you sure?</p>
  <div className="flex gap-2 mt-4">
    <Button variant="secondary" onClick={() => setIsOpen(false)}>Cancel</Button>
    <Button variant="danger" onClick={handleDelete}>Delete</Button>
  </div>
</Modal>
```

### Card
```javascript
<Card hover className="p-6">
  <h3>Card Title</h3>
  <p>Card content</p>
</Card>
```

---

## 🔍 SEARCH & FILTER

### Backend
```javascript
exports.searchBlogs = async (req, res) => {
  const { q, tags, author, sort = 'recent', page = 1, limit = 10 } = req.query;
  
  const query = {};
  if (q) query.$text = { $search: q };
  if (tags) query.tags = { $in: tags.split(',') };
  if (author) query.author = author;
  
  const sortOption = sort === 'popular' ? { likesCount: -1 } : { createdAt: -1 };
  
  const blogs = await Blog.find(query)
    .sort(sortOption)
    .limit(limit)
    .skip((page - 1) * limit);
  
  res.json({ items: blogs, /* pagination */ });
};
```

### Frontend
```javascript
const [filters, setFilters] = useState({
  q: '',
  tags: [],
  sort: 'recent'
});

const debouncedSearch = debounce((filters) => {
  searchBlogs(filters);
}, 500);

useEffect(() => {
  debouncedSearch(filters);
}, [filters]);
```

---

## 📱 RESPONSIVE DESIGN

### Breakpoints
```javascript
// Tailwind breakpoints
sm: '640px'   // Mobile landscape
md: '768px'   // Tablet
lg: '1024px'  // Desktop
xl: '1280px'  // Large desktop
2xl: '1536px' // Extra large

// Usage
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
```

### Mobile Menu
```javascript
const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

<button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
  <FiMenu />
</button>

<nav className={`${mobileMenuOpen ? 'block' : 'hidden'} md:block`}>
  {/* Navigation items */}
</nav>
```

---

## 🚀 PERFORMANCE

### React.memo
```javascript
const BlogCard = memo(({ blog, onLike }) => {
  // Component code
});
```

### useMemo
```javascript
const sanitizedContent = useMemo(() => {
  return DOMPurify.sanitize(content);
}, [content]);
```

### useCallback
```javascript
const handleLike = useCallback(() => {
  likeBlog(blogId);
}, [blogId]);
```

### Lazy Loading
```javascript
const BlogDetail = lazy(() => import('./pages/BlogDetail'));

<Suspense fallback={<Skeleton />}>
  <BlogDetail />
</Suspense>
```

---

## 🧪 TESTING

### Test API Endpoint
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!@#"}'

# Get blogs
curl http://localhost:5000/api/blogs

# Create blog (with auth)
curl -X POST http://localhost:5000/api/blogs \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","content":"Content","tags":["test"]}'
```

### Test Frontend
```javascript
// Check if component renders
console.log('Component mounted');

// Check state
console.log('State:', { user, blogs, loading });

// Check API response
console.log('API Response:', response.data);

// Check errors
console.error('Error:', error.response?.data);
```

---

## 📝 COMMON ERRORS & FIXES

### Error: "Cannot read property 'id' of undefined"
```javascript
// ❌ Bad
const userId = user.id;

// ✅ Good
const userId = user?.id || user?._id;
// Or use helper
const userId = getUserId(user);
```

### Error: "Maximum update depth exceeded"
```javascript
// ❌ Bad - missing dependencies
useEffect(() => {
  fetchData();
}, []);

// ✅ Good
const fetchData = useCallback(() => {
  // fetch logic
}, [dependency]);

useEffect(() => {
  fetchData();
}, [fetchData]);
```

### Error: "CORS policy blocked"
```javascript
// Backend - add CORS
const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
```

### Error: "401 Unauthorized"
```javascript
// Check token is being sent
console.log('Token:', localStorage.getItem('auth'));

// Check Authorization header
console.log('Headers:', api.defaults.headers.common);

// Refresh token if expired
await api.post('/auth/refresh');
```

---

## 🎯 DEPLOYMENT CHECKLIST

### Backend
- [ ] Set NODE_ENV=production
- [ ] Use environment variables
- [ ] Enable HTTPS
- [ ] Set secure cookie options
- [ ] Add rate limiting
- [ ] Enable CORS for production domain
- [ ] Add logging
- [ ] Set up error monitoring

### Frontend
- [ ] Build for production: `npm run build`
- [ ] Update API_BASE_URL to production
- [ ] Enable analytics (optional)
- [ ] Test on production
- [ ] Set up CDN for assets
- [ ] Enable gzip compression
- [ ] Add meta tags for SEO

---

## 📚 USEFUL LINKS

- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion/)
- [Headless UI](https://headlessui.com)
- [React Icons](https://react-icons.github.io/react-icons/)
- [DOMPurify](https://github.com/cure53/DOMPurify)
- [Express Validator](https://express-validator.github.io)
- [Express Rate Limit](https://github.com/express-rate-limit/express-rate-limit)

---

**💡 Tip: Bookmark this page for quick reference while implementing changes!**

