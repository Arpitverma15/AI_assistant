import { useRef, useState } from 'react'
import { UploadCloud, X } from 'lucide-react'
import { uploadDoc } from '../../api'

export default function UploadModal({ defaultFolderPath = '/', onClose, onUploaded }) {
  const [file, setFile] = useState(null)
  const [name, setName] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const pickFile = (f) => {
    if (!f) return
    if (f.type !== 'application/pdf' && !f.name?.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are supported.')
      return
    }
    setError('')
    setFile(f)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    pickFile(e.dataTransfer.files?.[0])
  }

  const handleUpload = async () => {
    if (!file) {
      setError('Choose a PDF to upload.')
      return
    }
    setUploading(true)
    setError('')
    try {
      await uploadDoc(file, { name: name.trim() || undefined, folderPath: defaultFolderPath })
      onUploaded?.()
      onClose?.()
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed. Try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(28, 27, 26, 0.32)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 440,
          background: 'var(--bg-page)',
          border: '1px solid var(--text-primary)',
          borderRadius: 3,
          padding: 28,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 className="font-serif" style={{ fontSize: 20 }}>
            Upload document
          </h2>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: 4, display: 'flex' }}
          >
            <X size={18} />
          </button>
        </div>

        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setDragActive(true)
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          style={{
            border: `1px dashed ${dragActive ? 'var(--text-primary)' : 'var(--border)'}`,
            borderRadius: 3,
            padding: '36px 20px',
            textAlign: 'center',
            cursor: 'pointer',
            background: dragActive ? 'var(--hover-bg)' : 'transparent',
            transition: 'background 120ms ease, border-color 120ms ease',
          }}
        >
          <UploadCloud size={26} color="var(--text-muted)" style={{ marginBottom: 10 }} />
          <div style={{ fontSize: 14, marginBottom: 4 }}>
            {file ? file.name : 'Drop PDF here or click to browse'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>PDF files only</div>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            hidden
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
        </div>

        <div className="field" style={{ marginTop: 20 }}>
          <label htmlFor="doc-name">Name (optional)</label>
          <input
            id="doc-name"
            placeholder="Defaults to the file name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div style={{ marginTop: 14, fontSize: 12, color: 'var(--text-muted)' }}>
          Uploading to: <strong style={{ color: 'var(--text-secondary)' }}>{defaultFolderPath}</strong>
        </div>

        {error && (
          <div
            style={{
              marginTop: 16,
              background: 'var(--danger-bg)',
              color: 'var(--danger)',
              border: '1px solid var(--danger)',
              borderRadius: 2,
              padding: '9px 12px',
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
          <button className="btn-secondary" onClick={onClose} style={{ flex: 1 }}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleUpload} disabled={uploading} style={{ flex: 1 }}>
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
        </div>
      </div>
    </div>
  )
}
