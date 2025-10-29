import { motion } from 'framer-motion'
import clsx from 'clsx'

export default function Card({ children, hover = false, className = '', ...props }) {
  const Component = hover ? motion.div : 'div'
  const motionProps = hover
    ? {
        whileHover: { y: -4, boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.2)' },
        transition: { duration: 0.2 },
      }
    : {}

  return (
    <Component
      className={clsx(
        'bg-white dark:bg-gray-800',
        'border border-gray-200 dark:border-gray-700',
        'rounded-xl shadow-sm',
        'transition-shadow',
        className
      )}
      {...motionProps}
      {...props}
    >
      {children}
    </Component>
  )
}

