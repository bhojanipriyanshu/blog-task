import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiX } from 'react-icons/fi'
import './TagsInput.css'

export default function TagsInput({
  tags = [],
  onChange,
  maxTags = 10,
  maxLength = 30,
  placeholder = 'Add tags (press Enter or comma)',
}) {
  const [input, setInput] = useState('')
  const inputRef = useRef(null)

  const addTag = (tag) => {
    // Remove # if present and clean the tag
    const cleanTag = tag.replace(/^#/, '').trim().toLowerCase()
    
    if (!cleanTag) return
    if (cleanTag.length > maxLength) {
      return
    }
    if (tags.length >= maxTags) {
      return
    }
    if (tags.includes(cleanTag)) {
      return
    }
    
    onChange([...tags, cleanTag])
    setInput('')
  }

  const removeTag = (tagToRemove) => {
    onChange(tags.filter((tag) => tag !== tagToRemove))
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(input)
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1])
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pastedText = e.clipboardData.getData('text')
    const pastedTags = pastedText
      .split(/[,\s]+/)
      .map((t) => t.trim())
      .filter((t) => t)
    
    pastedTags.forEach((tag) => addTag(tag))
  }

  return (
    <div className="tags-input-container">
      <label className="tags-input-label">
        Tags
        <span className="tags-input-hint">
          (Max {maxTags} tags, {maxLength} chars each)
        </span>
      </label>
      
      <div className="tags-input-wrapper" onClick={() => inputRef.current?.focus()}>
        <AnimatePresence>
          {tags.map((tag) => (
            <motion.div
              key={tag}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="tag-item"
            >
              <span className="tag-hash">#</span>
              <span className="tag-text">{tag}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  removeTag(tag)
                }}
                className="tag-remove"
                aria-label={`Remove ${tag}`}
              >
                <FiX className="w-3 h-3" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder={tags.length === 0 ? placeholder : ''}
          className="tags-input-field"
          disabled={tags.length >= maxTags}
        />
      </div>
      
      {tags.length > 0 && (
        <div className="tags-input-footer">
          <span className="tags-count">
            {tags.length} / {maxTags} tags
          </span>
          <button
            type="button"
            onClick={() => onChange([])}
            className="tags-clear"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  )
}

