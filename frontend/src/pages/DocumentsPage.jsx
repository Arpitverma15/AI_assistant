import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Folder, FileText, Eye, Trash2, X, Upload } from 'lucide-react'
import PageShell from '../components/shared/PageShell.jsx'
import UploadModal from '../components/shared/UploadModal.jsx'
import { getFolders, createFolder, deleteFolder, getDocs, deleteDoc, getDoc } from '../api'

function formatDate(ts) {
  if (!ts) return ''
  return new Date(ts).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

function joinPath(parentPath, name) {
  const base = parentPath === '/' ? '' : parentPath
  return `${base}/${name}`
}

function crumbsFor(path) {
  const parts = path.split('/').filter(Boolean)
  const crumbs = [{ label: 'All documents', path: '/' }]
  let cursor = ''
  for (const part of parts) {
    cursor += `/${part}`
    crumbs.push({ label: part, path: cursor })
  }
  return crumbs
}

export default function DocumentsPage() {
  const navigate = useNavigate()
  const [currentPath, setCurrentPath] = useState('/')
  const [folders, setFolders] = useState([])
  const [newFolderName, setNewFolderName] = useState('')
  const [creatingFolder, setCreatingFolder] = useState(false)

  const [docs, setDocs] = useState([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingDocs, setLoadingDocs] = useState(false)

  const [showUpload, setShowUpload] = useState(false)
  const [previewDoc, setPreviewDoc] = useState(null)
  const [previewSrc, setPreviewSrc] = useState(null)
  const [previewLoading, setPreviewLoading] = useState(false)

  const sentinelRef = useRef(null)

  const loadFolders = useCallback((path) => {
    getFolders(path)
      .then((res) => setFolders(res.data?.folders || []))
      .catch(() => setFolders([]))
  }, [])

  useEffect(() => {
    loadFolders(currentPath)
  }, [currentPath, loadFolders])

  const loadDocs = useCallback((pageNum, folderPath, replace) => {
    setLoadingDocs(true)
    getDocs({ page: pageNum, limit: 20, folderPath })
      .then((res) => {
        const results = res.data?.documents || []
        setDocs((prev) => (replace ? results : [...prev, ...results]))
        setHasMore(Boolean(res.data?.hasMore))
      })
      .catch(() => {
        if (replace) setDocs([])
        setHasMore(false)
      })
      .finally(() => setLoadingDocs(false))
  }, [])

  useEffect(() => {
    setPage(1)
    loadDocs(1, currentPath, true)
  }, [currentPath, loadDocs])

  // Infinite scroll
  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingDocs) {
          setPage((p) => {
            const next = p + 1
            loadDocs(next, currentPath, false)
            return next
          })
        }
      },
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, loadingDocs, currentPath, loadDocs])

  const handleCreateFolder = async () => {
    const name = newFolderName.trim()
    if (!name) return
    setCreatingFolder(true)
    try {
      await createFolder(joinPath(currentPath, name))
      setNewFolderName('')
      loadFolders(currentPath)
    } catch {
      // no-op, keep it simple in UI
    } finally {
      setCreatingFolder(false)
    }
  }

  const handleDeleteFolder = async (path, e) => {
    e.stopPropagation()
    try {
      await deleteFolder(path)
      loadFolders(currentPath)
    } catch {
      // no-op
    }
  }

  const handleDeleteDoc = async (id) => {
    try {
      await deleteDoc(id)
      setDocs((prev) => prev.filter((d) => d._id !== id))
    } catch {
      // no-op
    }
  }

  const openPreview = async (doc) => {
    setPreviewDoc(doc)
    setPreviewLoading(true)
    setPreviewSrc(null)
    try {
      const res = await getDoc(doc._id)
      const full = res.data?.document
      if (full?.pdfBase64) {
        setPreviewSrc(`data:${full.mimeType || 'application/pdf'};base64,${full.pdfBase64}`)
      }
    } catch {
      setPreviewSrc(null)
    } finally {
      setPreviewLoading(false)
    }
  }

  const closePreview = () => {
    setPreviewDoc(null)
    setPreviewSrc(null)
  }

  return (
    <PageShell title="Documents" subtitle="Your uploaded PDFs, organized by folder">
      {/* Action bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 24,
          flexWrap: 'wrap',
          marginBottom: 24,
        }}
      >
        <div className="field" style={{ minWidth: 220 }}>
          <label htmlFor="new-folder">New folder</label>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <input
              id="new-folder"
              placeholder="Folder name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
              style={{ flex: 1 }}
            />
            <button
              className="btn-secondary"
              onClick={handleCreateFolder}
              disabled={creatingFolder || !newFolderName.trim()}
            >
              Create
            </button>
          </div>
        </div>

        <button
          className="btn-primary"
          onClick={() => setShowUpload(true)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          <Upload size={15} />
          Upload
        </button>
      </div>

      {/* Breadcrumb */}
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
        {crumbsFor(currentPath).map((c, i, arr) => (
          <span key={c.path}>
            <span
              onClick={() => setCurrentPath(c.path)}
              style={{
                cursor: 'pointer',
                color: i === arr.length - 1 ? 'var(--text-primary)' : 'var(--text-muted)',
                fontWeight: i === arr.length - 1 ? 600 : 400,
                textDecoration: i === arr.length - 1 ? 'none' : 'underline',
              }}
            >
              {c.label}
            </span>
            {i < arr.length - 1 && <span> &gt; </span>}
          </span>
        ))}
      </div>

      {/* Folder grid */}
      {folders.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: 12,
            marginBottom: 28,
          }}
        >
          {folders.map((f) => (
            <div
              key={f._id || f.path}
              onClick={() => setCurrentPath(f.path)}
              style={{
                position: 'relative',
                border: '1px solid var(--border)',
                borderRadius: 3,
                padding: '16px 14px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: 'transparent',
              }}
              className="folder-card"
            >
              <Folder size={18} color="var(--text-secondary)" />
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 500,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {f.name}
              </span>
              <button
                onClick={(e) => handleDeleteFolder(f.path, e)}
                className="folder-delete"
                style={{
                  position: 'absolute',
                  top: 6,
                  right: 6,
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  padding: 3,
                  display: 'none',
                }}
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .folder-card:hover .folder-delete { display: flex !important; }
        .folder-delete:hover { color: var(--danger) !important; }
        .doc-row:hover .doc-actions { opacity: 1; }
      `}</style>

      {/* Document list */}
      <div style={{ border: '1px solid var(--border)', borderRadius: 3 }}>
        {docs.length === 0 && !loadingDocs && (
          <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
            No documents yet. Upload a PDF to get started.
          </div>
        )}
        {docs.map((doc, i) => (
          <div
            key={doc._id}
            className="doc-row"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '14px 18px',
              borderBottom: i === docs.length - 1 ? 'none' : '1px solid var(--row-divider)',
            }}
          >
            <FileText size={18} color="var(--text-secondary)" />
            <div
              onClick={() => navigate(`/documents/${doc._id}`)}
              style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
            >
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 500,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {doc.name || 'Untitled document'}
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              {formatDate(doc.createdAt)}
            </div>
            <div className="doc-actions" style={{ display: 'flex', gap: 6, opacity: 0.7 }}>
              <button
                onClick={() => openPreview(doc)}
                title="Preview"
                style={{
                  background: 'none',
                  border: '1px solid var(--border)',
                  borderRadius: 2,
                  padding: 6,
                  display: 'flex',
                  color: 'var(--text-secondary)',
                }}
              >
                <Eye size={14} />
              </button>
              <button
                onClick={() => handleDeleteDoc(doc._id)}
                title="Delete"
                style={{
                  background: 'none',
                  border: '1px solid var(--border)',
                  borderRadius: 2,
                  padding: 6,
                  display: 'flex',
                  color: 'var(--text-secondary)',
                }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        <div ref={sentinelRef} style={{ height: 1 }} />
        {loadingDocs && (
          <div style={{ padding: '14px 18px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            Loading…
          </div>
        )}
      </div>

      {showUpload && (
        <UploadModal
          folders={folders}
          defaultFolderPath={currentPath}
          onClose={() => setShowUpload(false)}
          onUploaded={() => {
            setPage(1)
            loadDocs(1, currentPath, true)
          }}
        />
      )}

      {previewDoc && (
        <div
          onClick={closePreview}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(28, 27, 26, 0.32)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: 24,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 760,
              height: '85vh',
              background: 'var(--bg-page)',
              border: '1px solid var(--text-primary)',
              borderRadius: 3,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 600 }}>
                {previewDoc.name || 'Preview'}
              </span>
              <button
                onClick={closePreview}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', display: 'flex' }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ flex: 1, padding: 0 }}>
              {previewLoading && (
                <div style={{ padding: 24, color: 'var(--text-muted)', fontSize: 14 }}>Loading preview…</div>
              )}
              {!previewLoading && previewSrc && (
                <iframe title="Document preview" src={previewSrc} style={{ width: '100%', height: '100%', border: 'none' }} />
              )}
              {!previewLoading && !previewSrc && (
                <div style={{ padding: 24, color: 'var(--text-muted)', fontSize: 14 }}>
                  Preview unavailable for this document.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </PageShell>
  )
}
