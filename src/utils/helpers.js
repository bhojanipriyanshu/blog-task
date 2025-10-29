// Normalize user ID (handle both _id and id)
export const getUserId = (user) => {
  if (!user) return null;
  return user.id || user._id;
};

// Format date consistently
export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const now = new Date();
  const diffMs = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return d.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined 
  });
};

// Calculate reading time
export const calculateReadingTime = (content, wpm = 200) => {
  if (!content) return 0;
  const words = content.trim().split(/\s+/).length;
  return Math.ceil(words / wpm);
};

// Truncate text
export const truncateText = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};

// Get excerpt from HTML content
export const getExcerpt = (htmlContent, maxLength = 200) => {
  if (!htmlContent) return '';
  // Remove HTML tags
  const text = htmlContent.replace(/<[^>]*>/g, '');
  return truncateText(text, maxLength);
};

// Check if user is owner or admin
export const canModify = (user, resource) => {
  if (!user || !resource) return false;
  const userId = getUserId(user);
  const authorId = getUserId(resource.author);
  return user.role === 'admin' || userId === authorId;
};

// Format number with K, M suffix
export const formatNumber = (num) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

// Debounce function
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Copy to clipboard
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy:', error);
    return false;
  }
};

