import clsx from 'clsx'

export default function Skeleton({ variant = 'text', className = '', count = 1 }) {
  const variants = {
    text: 'h-4 w-full',
    title: 'h-8 w-3/4',
    avatar: 'h-10 w-10 rounded-full',
    card: 'h-48 w-full',
    button: 'h-10 w-24',
  }

  const skeletons = Array.from({ length: count }, (_, i) => (
    <div
      key={i}
      className={clsx(
        'animate-pulse bg-gray-200 dark:bg-gray-700 rounded',
        variants[variant],
        className
      )}
    />
  ))

  return count === 1 ? skeletons[0] : <div className="space-y-3">{skeletons}</div>
}

