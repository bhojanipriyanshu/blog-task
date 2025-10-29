import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function TagBadge({ tag, clickable = true }) {
  const content = (
    <motion.span
      whileHover={clickable ? { scale: 1.05 } : {}}
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 transition-colors"
    >
      <span className="mr-0.5">#</span>
      {tag}
    </motion.span>
  )

  if (clickable) {
    return (
      <Link to={`/search?tags=${tag}`} className="no-underline">
        {content}
      </Link>
    )
  }

  return content
}

