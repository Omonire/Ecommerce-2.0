import { useState, useEffect } from 'react'
import { Star } from 'lucide-react'

export default function StarRating({ rating = 0, count = 0, size = 'sm', interactive = false, onChange }) {
  const [hover, setHover] = useState(0)
  const sizes = { xs: 'w-3 h-3', sm: 'w-4 h-4', md: 'w-5 h-5', lg: 'w-6 h-6' }

  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`}
            onMouseEnter={() => interactive && setHover(star)}
            onMouseLeave={() => interactive && setHover(0)}
            onClick={() => interactive && onChange?.(star)}
          >
            <Star
              className={`${sizes[size]} ${
                star <= (hover || rating)
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-slate-200 text-slate-200'
              } transition-colors`}
            />
          </button>
        ))}
      </div>
      {count > 0 && <span className="text-xs text-slate-500 ml-1">({count})</span>}
    </div>
  )
}
