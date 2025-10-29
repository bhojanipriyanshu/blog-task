import { memo, useEffect, useMemo, useState, lazy, Suspense } from 'react'
const ReactQuill = lazy(() => import('react-quill'))
import 'react-quill/dist/quill.snow.css'
import TagsInput from '../TagsInput/TagsInput'
import './BlogForm.css'

function BlogForm({
  initial = null,
  onSubmit,
  submitLabel = 'Save',
  busy = false,
  error = '',
}) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState([])
  const [images, setImages] = useState([])
  const [existingImages, setExistingImages] = useState([])
  const [removed, setRemoved] = useState(new Set())

  useEffect(() => {
    if (initial) {
      setTitle(initial.title || '')
      setContent(initial.content || '')
      setTags(initial.tags || [])
      const urls = Array.isArray(initial.imageUrls)
        ? initial.imageUrls
        : initial.imageUrl
          ? [initial.imageUrl]
          : []
      setExistingImages(urls)
    }
  }, [initial])

  const modules = useMemo(
    () => ({
      toolbar: [
        [{ header: [1, 2, 3, 4, 5, 6, false] }],
        [{ font: [] }],
        [{ size: ['small', false, 'large', 'huge'] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ color: [] }, { background: [] }],
        [{ script: 'sub' }, { script: 'super' }],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ indent: '-1' }, { indent: '+1' }],
        [{ align: [] }],
        ['link', 'blockquote', 'code-block', 'clean'],
      ],
    }),
    []
  )

  const formats = [
    'header',
    'font',
    'size',
    'bold',
    'italic',
    'underline',
    'strike',
    'color',
    'background',
    'script',
    'list',
    'bullet',
    'indent',
    'align',
    'link',
    'blockquote',
    'code-block',
  ]

  const handleImagesChange = (e) => {
    const files = Array.from(e.target.files || [])
    setImages(files)
  }

  const toggleRemove = (url) => {
    setRemoved((prev) => {
      const next = new Set(prev)
      if (next.has(url)) next.delete(url)
      else next.add(url)
      return next
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // Basic sanitization to mitigate obvious XSS in content/title prior to server-side sanitation
    const sanitizedTitle = (title || '').toString().replace(/[<>]/g, '')
    const sanitizedContent = (content || '').toString()
    const form = new FormData()
    form.append('title', sanitizedTitle)
    form.append('content', sanitizedContent)
    if (tags.length > 0) {
      form.append('tags', JSON.stringify(tags))
    }
    if (removed.size) {
      form.append('removeImageUrls', JSON.stringify(Array.from(removed)))
    }
    ;(images || []).forEach((file) => form.append('images', file))
    onSubmit(form)
  }

  return (
    <form className="blog-form" onSubmit={handleSubmit}>
      <h1 className="title">{submitLabel === 'Create' ? 'Create Blog' : 'Edit Blog'}</h1>
      {error && <div className="form-error">{error}</div>}
      <label>Title</label>
      <input value={title} onChange={(e) => setTitle(e.target.value)} required />
      <label>Content</label>
      <Suspense fallback={<div>Loading editor...</div>}>
        <ReactQuill
          theme="snow"
          value={content}
          onChange={setContent}
          modules={modules}
          formats={formats}
        />
      </Suspense>

      <TagsInput tags={tags} onChange={setTags} maxTags={10} maxLength={30} />

      <label>Existing Images</label>
      {existingImages.length === 0 && <div className="muted">No images yet.</div>}
      {existingImages.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
            gap: 12,
          }}
        >
          {existingImages.map((url) => {
            const isRemoved = removed.has(url)
            return (
              <div
                key={url}
                style={{
                  position: 'relative',
                  border: '1px solid var(--tw-prose-borders, #e5e7eb)',
                  borderRadius: 8,
                  overflow: 'hidden',
                }}
              >
                <img
                  src={url}
                  alt="img"
                  style={{
                    width: '100%',
                    height: 100,
                    objectFit: 'cover',
                    filter: isRemoved ? 'grayscale(100%) opacity(0.5)' : 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={() => toggleRemove(url)}
                  style={{ position: 'absolute', top: 6, right: 6 }}
                  className="btn-ghost"
                >
                  {isRemoved ? 'Undo' : 'Remove'}
                </button>
              </div>
            )
          })}
        </div>
      )}

      <label>Add Images</label>
      <input type="file" multiple accept="image/*" onChange={handleImagesChange} />
      {images.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
            gap: 12,
            marginTop: 8,
          }}
        >
          {images.map((file, idx) => (
            <div
              key={idx}
              style={{
                border: '1px solid var(--tw-prose-borders, #e5e7eb)',
                borderRadius: 8,
                overflow: 'hidden',
              }}
            >
              <img
                src={URL.createObjectURL(file)}
                alt={file.name}
                style={{ width: '100%', height: 100, objectFit: 'cover' }}
              />
            </div>
          ))}
        </div>
      )}
      <button className="submit" disabled={busy}>
        {busy ? 'Saving...' : submitLabel}
      </button>
    </form>
  )
}

export default memo(BlogForm)
