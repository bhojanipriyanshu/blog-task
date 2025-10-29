import clsx from 'clsx'
import { FiUser } from 'react-icons/fi'

const sizes = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-2xl',
}

export default function Avatar({ src, alt = 'Avatar', size = 'md', className = '' }) {
  return (
    <div
      className={clsx(
        'relative inline-flex items-center justify-center rounded-full overflow-hidden',
        'bg-gray-200 dark:bg-gray-700',
        sizes[size],
        className
      )}
    >
      {src ? (
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      ) : (
        <FiUser className="text-gray-500 dark:text-gray-400" />
      )}
    </div>
  )
}

