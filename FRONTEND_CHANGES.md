# 🔵 FRONTEND CHANGES REQUIRED

> **Complete checklist of all frontend modifications needed for the blog application**

---

## 📋 TABLE OF CONTENTS

1. [Security Fixes](#1-security-fixes-)
2. [Package Installation](#2-package-installation-)
3. [Theme System](#3-theme-system-)
4. [Design System Components](#4-design-system-components-)
5. [Tags Feature](#5-tags-feature-)
6. [Code Quality Fixes](#6-code-quality-fixes-)
7. [Page Redesigns](#7-page-redesigns-)
8. [New Features](#8-new-features-)
9. [Services Updates](#9-services-updates-)
10. [Routes Updates](#10-routes-updates-)
11. [Performance Optimizations](#11-performance-optimizations-)
12. [Configuration](#12-configuration-)

---

## 1. SECURITY FIXES 🔐

### Priority: 🔴 CRITICAL

### A. Install DOMPurify

**Command:**
```bash
npm install dompurify
npm install --save-dev @types/dompurify
```

**Checklist:**
- [ ] Install `dompurify` package
- [ ] Install type definitions

---

### B. Fix XSS in BlogDetail

**Files to Modify:**
- `src/pages/BlogDetail/BlogDetail.jsx`

**Changes:**

```javascript
// ✅ ADD import
import DOMPurify from 'dompurify';
import { useMemo } from 'react';

// ✅ REPLACE the dangerouslySetInnerHTML section
export default function BlogDetail() {
  // ... existing code ...
  
  // ✅ ADD: Sanitize content
  const sanitizedContent = useMemo(() => {
    if (!blog?.content) return '';
    
    return DOMPurify.sanitize(blog.content, {
      ALLOWED_TAGS: [
        'p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'ul', 'ol', 'li', 'a', 'img', 'blockquote', 'code', 'pre', 'span', 'div'
      ],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'target', 'rel']
    });
  }, [blog?.content]);
  
  // ✅ REPLACE old sanitization with:
  return (
    <div 
      className="post-content"
      dangerouslySetInnerHTML={{ __html: sanitizedContent }}
    />
  );
}
```

**Checklist:**
- [ ] Import DOMPurify
- [ ] Create `sanitizedContent` with useMemo
- [ ] Replace old regex sanitization
- [ ] Test with malicious HTML

---

### C. Fix BlogDetail Route Protection

**Files to Modify:**
- `src/App.jsx`

**Changes:**

```javascript
// ✅ OPTION 1: Make it truly public (recommended)
// Keep as is but ensure backend validates auth for actions

// ✅ OPTION 2: Protect the route
<Route 
  path="/blogs/:id" 
  element={
    <PrivateRoute>
      <BlogDetail />
    </PrivateRoute>
  } 
/>
```

**Checklist:**
- [ ] Decide: public or protected route
- [ ] Update route configuration
- [ ] Test unauthenticated access

---

### D. Fix Memory Leak in Register

**Files to Modify:**
- `src/pages/Register/Register.jsx`

**Changes:**

```javascript
// ✅ ADD cleanup for URL.createObjectURL
useEffect(() => {
  return () => {
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }
  };
}, [photoPreview]);
```

**Checklist:**
- [ ] Add useEffect cleanup
- [ ] Test image preview
- [ ] Verify no memory leaks

---

## 2. PACKAGE INSTALLATION 📦

### Priority: 🟡 HIGH

**Command:**
```bash
npm install framer-motion react-hot-toast react-icons @headlessui/react clsx
```

**Packages:**
- `framer-motion` - Smooth animations
- `react-hot-toast` - Better toast notifications
- `react-icons` - Icon library
- `@headlessui/react` - Accessible UI components
- `clsx` - Conditional classnames utility

**Checklist:**
- [ ] Install all packages
- [ ] Verify package.json updated
- [ ] Test imports work

---

## 3. THEME SYSTEM 🎨

### Priority: 🟡 HIGH

### A. Update Tailwind Config

**Files to Modify:**
- `tailwind.config.js`

**Changes:**

```javascript
import typography from '@tailwindcss/typography'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class', // ✅ CHANGE from 'media' to 'class'
  theme: {
    extend: {
      colors: {
        // ✅ ADD custom color palette
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
      },
      animation: {
        // ✅ ADD custom animations
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [typography],
}
```

**Checklist:**
- [ ] Change darkMode to 'class'
- [ ] Add custom color palette
- [ ] Add custom animations
- [ ] Add keyframes

---

### B. Create Theme Provider

**Files to Create:**
- `src/context/ThemeProvider.jsx` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: src/context/ThemeProvider.jsx
import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    // Check localStorage first
    const stored = localStorage.getItem('theme');
    if (stored) return stored;
    
    // Check system preference
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    
    // Remove old theme
    root.classList.remove('light', 'dark');
    
    // Add new theme
    root.classList.add(theme);
    
    // Save to localStorage
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
```

**Checklist:**
- [ ] Create `src/context/ThemeProvider.jsx`
- [ ] Implement theme state management
- [ ] Add localStorage persistence
- [ ] Add system preference detection
- [ ] Export `useTheme` hook

---

### C. Add Theme Provider to App

**Files to Modify:**
- `src/App.jsx`

**Changes:**

```javascript
// ✅ ADD import
import { ThemeProvider } from './context/ThemeProvider.jsx'

export default function App() {
  return (
    <ThemeProvider> {/* ✅ ADD wrapper */}
      <AuthProvider>
        <ToastProvider>
          <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-200">
            <Header />
            <main className="container mx-auto px-4 py-6 flex-1">
              {/* ... routes ... */}
            </main>
          </div>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
```

**Checklist:**
- [ ] Import ThemeProvider
- [ ] Wrap App with ThemeProvider
- [ ] Add transition classes to root div
- [ ] Test theme switching

---

### D. Create Theme Toggle Button

**Files to Create:**
- `src/components/ThemeToggle/ThemeToggle.jsx` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: src/components/ThemeToggle/ThemeToggle.jsx
import { useTheme } from '../../context/ThemeProvider';
import { FiSun, FiMoon } from 'react-icons/fi';
import { motion } from 'framer-motion';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <motion.button
      onClick={toggleTheme}
      className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      aria-label="Toggle theme"
    >
      {theme === 'light' ? (
        <FiMoon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
      ) : (
        <FiSun className="w-5 h-5 text-gray-700 dark:text-gray-300" />
      )}
    </motion.button>
  );
}
```

**Checklist:**
- [ ] Create `src/components/ThemeToggle/ThemeToggle.jsx`
- [ ] Add sun/moon icons
- [ ] Add animations
- [ ] Add to Header component

---

## 4. DESIGN SYSTEM COMPONENTS 🎨

### Priority: 🟡 HIGH

### A. Create UI Components Folder

**Command:**
```bash
mkdir -p src/components/ui
```

**Checklist:**
- [ ] Create `src/components/ui` folder

---

### B. Create Button Component

**Files to Create:**
- `src/components/ui/Button.jsx` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: src/components/ui/Button.jsx
import { motion } from 'framer-motion';
import clsx from 'clsx';

export default function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  disabled = false,
  loading = false,
  className = '',
  ...props 
}) {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    ghost: 'bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 focus:ring-gray-500',
    outline: 'border-2 border-primary-600 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 focus:ring-primary-500',
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };
  
  return (
    <motion.button
      className={clsx(baseStyles, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      {...props}
    >
      {loading ? (
        <>
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Loading...
        </>
      ) : children}
    </motion.button>
  );
}
```

**Checklist:**
- [ ] Create Button component
- [ ] Add variants (primary, secondary, danger, ghost, outline)
- [ ] Add sizes (sm, md, lg)
- [ ] Add loading state
- [ ] Add animations

---

### C. Create Input Component

**Files to Create:**
- `src/components/ui/Input.jsx` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: src/components/ui/Input.jsx
import clsx from 'clsx';
import { forwardRef } from 'react';

const Input = forwardRef(({ 
  label, 
  error, 
  helperText,
  className = '',
  ...props 
}, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={clsx(
          'w-full px-4 py-2 rounded-lg border transition-all duration-200',
          'bg-white dark:bg-gray-800',
          'text-gray-900 dark:text-gray-100',
          'placeholder-gray-400 dark:placeholder-gray-500',
          'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
          error 
            ? 'border-red-500 focus:ring-red-500' 
            : 'border-gray-300 dark:border-gray-600',
          className
        )}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{helperText}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
```

**Checklist:**
- [ ] Create Input component
- [ ] Add label support
- [ ] Add error state
- [ ] Add helper text
- [ ] Add dark mode styles

---

### D. Create Card Component

**Files to Create:**
- `src/components/ui/Card.jsx` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: src/components/ui/Card.jsx
import { motion } from 'framer-motion';
import clsx from 'clsx';

export default function Card({ children, className = '', hover = false, ...props }) {
  return (
    <motion.div
      className={clsx(
        'bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm',
        hover && 'hover:shadow-md transition-shadow duration-200',
        className
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
```

**Checklist:**
- [ ] Create Card component
- [ ] Add hover effect option
- [ ] Add animations
- [ ] Add dark mode styles

---

### E. Create Modal Component

**Files to Create:**
- `src/components/ui/Modal.jsx` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: src/components/ui/Modal.jsx
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { FiX } from 'react-icons/fi';

export default function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-50" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className={clsx(
                'w-full transform overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-xl transition-all',
                sizes[size]
              )}>
                <div className="flex items-center justify-between mb-4">
                  <Dialog.Title className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {title}
                  </Dialog.Title>
                  <button
                    onClick={onClose}
                    className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                </div>
                {children}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
```

**Checklist:**
- [ ] Create Modal component
- [ ] Add size variants
- [ ] Add animations
- [ ] Add close button
- [ ] Add backdrop

---

---

### F. Create Additional UI Components

**Files to Create:**
- `src/components/ui/Badge.jsx`
- `src/components/ui/Avatar.jsx`
- `src/components/ui/Skeleton.jsx`
- `src/components/ui/EmptyState.jsx`
- `src/components/ui/Dropdown.jsx`

**Quick Implementation Guide:**

```javascript
// Badge.jsx - For tags, status indicators
export default function Badge({ children, variant = 'default' }) {
  const variants = {
    default: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    primary: 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200',
    success: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    danger: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  };
  return (
    <span className={clsx('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', variants[variant])}>
      {children}
    </span>
  );
}

// Avatar.jsx - User profile pictures
export default function Avatar({ src, alt, size = 'md' }) {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };
  return (
    <img
      src={src || '/default-avatar.png'}
      alt={alt}
      className={clsx('rounded-full object-cover', sizes[size])}
    />
  );
}

// Skeleton.jsx - Loading placeholders
export default function Skeleton({ className = '', variant = 'text' }) {
  const variants = {
    text: 'h-4 w-full',
    title: 'h-8 w-3/4',
    avatar: 'h-12 w-12 rounded-full',
    card: 'h-48 w-full',
  };
  return (
    <div className={clsx('animate-pulse bg-gray-200 dark:bg-gray-700 rounded', variants[variant], className)} />
  );
}

// EmptyState.jsx - No data states
export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="text-center py-12">
      {Icon && <Icon className="mx-auto h-12 w-12 text-gray-400" />}
      <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">{title}</h3>
      {description && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
```

**Checklist:**
- [ ] Create Badge component
- [ ] Create Avatar component
- [ ] Create Skeleton component
- [ ] Create EmptyState component
- [ ] Create Dropdown component (use Headless UI Menu)

---

## 5. TAGS FEATURE 🏷️

### Priority: 🟡 HIGH

### A. Create TagsInput Component

**Files to Create:**
- `src/components/TagsInput/TagsInput.jsx` (NEW FILE)
- `src/components/TagsInput/TagsInput.css` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: src/components/TagsInput/TagsInput.jsx
import { useState, useRef } from 'react';
import { FiX } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import './TagsInput.css';

export default function TagsInput({ tags = [], onChange, maxTags = 10, maxLength = 30 }) {
  const [input, setInput] = useState('');
  const inputRef = useRef(null);

  const addTag = (tag) => {
    // Remove # if present
    const cleanTag = tag.replace(/^#/, '').trim().toLowerCase();

    // Validation
    if (!cleanTag) return;
    if (cleanTag.length > maxLength) {
      alert(`Tag must be ${maxLength} characters or less`);
      return;
    }
    if (tags.length >= maxTags) {
      alert(`Maximum ${maxTags} tags allowed`);
      return;
    }
    if (tags.includes(cleanTag)) {
      alert('Tag already added');
      return;
    }

    onChange([...tags, cleanTag]);
    setInput('');
  };

  const removeTag = (tagToRemove) => {
    onChange(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text');
    const pastedTags = pastedText.split(/[,\s]+/).filter(Boolean);

    pastedTags.forEach(tag => addTag(tag));
  };

  return (
    <div className="tags-input-wrapper">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Tags (Twitter-style hashtags)
      </label>
      <div
        className="tags-input-container"
        onClick={() => inputRef.current?.focus()}
      >
        <AnimatePresence>
          {tags.map((tag) => (
            <motion.span
              key={tag}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="tag-chip"
            >
              #{tag}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeTag(tag);
                }}
                className="tag-remove"
              >
                <FiX className="w-3 h-3" />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>

        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder={tags.length === 0 ? '#javascript #react #webdev' : ''}
          className="tag-input"
          maxLength={maxLength}
        />
      </div>
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
        Press Enter or comma to add tags. {tags.length}/{maxTags} tags
      </p>
    </div>
  );
}
```

```css
/* ✅ CREATE: src/components/TagsInput/TagsInput.css */
.tags-input-wrapper {
  width: 100%;
}

.tags-input-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.75rem;
  border: 1px solid rgb(209 213 219);
  border-radius: 0.5rem;
  background-color: white;
  cursor: text;
  transition: all 0.2s;
}

.dark .tags-input-container {
  background-color: rgb(31 41 55);
  border-color: rgb(75 85 99);
}

.tags-input-container:focus-within {
  outline: none;
  ring: 2px;
  ring-color: rgb(59 130 246);
  border-color: transparent;
}

.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  background-color: rgb(59 130 246);
  color: white;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 500;
}

.tag-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.125rem;
  border-radius: 9999px;
  transition: background-color 0.2s;
}

.tag-remove:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.tag-input {
  flex: 1;
  min-width: 120px;
  border: none;
  outline: none;
  background: transparent;
  font-size: 0.875rem;
  color: rgb(17 24 39);
}

.dark .tag-input {
  color: rgb(243 244 246);
}

.tag-input::placeholder {
  color: rgb(156 163 175);
}

.dark .tag-input::placeholder {
  color: rgb(107 114 128);
}
```

**Checklist:**
- [ ] Create TagsInput component
- [ ] Add # prefix handling
- [ ] Add tag validation (max length, max count)
- [ ] Add keyboard support (Enter, Backspace, Comma)
- [ ] Add paste support
- [ ] Add animations
- [ ] Create CSS file

---

### B. Update BlogForm with Tags

**Files to Modify:**
- `src/components/BlogForm/BlogForm.jsx`

**Changes:**

```javascript
// ✅ ADD import
import TagsInput from '../TagsInput/TagsInput';

export default function BlogForm({ initial, onSubmit, submitLabel, busy, error }) {
  // ✅ ADD tags state
  const [tags, setTags] = useState(initial?.tags || []);

  // ... existing code ...

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);

    // ✅ ADD tags to form data
    tags.forEach(tag => formData.append('tags[]', tag));

    // ... rest of submit logic ...
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* ... existing fields ... */}

      {/* ✅ ADD tags input */}
      <TagsInput
        tags={tags}
        onChange={setTags}
        maxTags={10}
        maxLength={30}
      />

      {/* ... rest of form ... */}
    </form>
  );
}
```

**Checklist:**
- [ ] Import TagsInput
- [ ] Add tags state
- [ ] Add TagsInput to form
- [ ] Include tags in form submission
- [ ] Handle initial tags for edit mode

---

### C. Create TagBadge Component

**Files to Create:**
- `src/components/TagBadge/TagBadge.jsx` (NEW FILE)

**Changes:**

```javascript
// ✅ CREATE: src/components/TagBadge/TagBadge.jsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function TagBadge({ tag, clickable = true }) {
  const badge = (
    <motion.span
      whileHover={clickable ? { scale: 1.05 } : {}}
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 hover:bg-primary-200 dark:hover:bg-primary-800 transition-colors"
    >
      #{tag}
    </motion.span>
  );

  if (clickable) {
    return (
      <Link to={`/search?tags=${tag}`}>
        {badge}
      </Link>
    );
  }

  return badge;
}
```

**Checklist:**
- [ ] Create TagBadge component
- [ ] Add link to tag search
- [ ] Add hover animation
- [ ] Add dark mode styles

---

### D. Display Tags in Blog Cards

**Files to Modify:**
- `src/pages/Home/Home.jsx`

**Changes:**

```javascript
// ✅ ADD import
import TagBadge from '../../components/TagBadge/TagBadge';

// ✅ ADD tags display in blog card
<div className="post">
  {/* ... existing content ... */}

  {/* ✅ ADD tags section */}
  {b.tags && b.tags.length > 0 && (
    <div className="px-4 pb-2 flex flex-wrap gap-1">
      {b.tags.slice(0, 5).map(tag => (
        <TagBadge key={tag} tag={tag} />
      ))}
      {b.tags.length > 5 && (
        <span className="text-xs text-gray-500">+{b.tags.length - 5} more</span>
      )}
    </div>
  )}

  {/* ... rest of card ... */}
</div>
```

**Checklist:**
- [ ] Import TagBadge
- [ ] Display tags in blog cards
- [ ] Limit to 5 tags with "+X more"
- [ ] Add proper spacing

---

## Continue reading in FRONTEND_CHANGES_PART2.md for remaining sections...

**Checklist Progress:**
- Security Fixes: 0/4 complete
- Package Installation: 0/1 complete
- Theme System: 0/4 complete
- Design System: 0/10 complete
- Tags Feature: 0/4 complete

**Total Tasks: 100+**

