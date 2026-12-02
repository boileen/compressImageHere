import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

export const MAX_FILES = 12
export const MAX_TOTAL_BYTES = 150 * 1024 * 1024

const ACCEPTED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'application/pdf',
])
const ACCEPTED_EXT = /\.(jpe?g|png|webp|heic|heif|pdf)$/i
const REJECTED_EXT = /\.(mp4|docx|gif)$/i

const BatchContext = createContext(null)

let sequence = 0

function makeItem(file) {
  return {
    id: `file-${++sequence}`,
    file,
    name: file.name,
    mime: file.type || 'application/octet-stream',
    thumbnailUrl: /^image\//.test(file.type) ? URL.createObjectURL(file) : null,
    originalBytes: file.size,
    // Filled by decoder.js in Phase 4.
    originalDims: { w: 0, h: 0 },
    status: 'ready',
    result: null,
    error: null,
  }
}

function revokeItem(item) {
  if (item.thumbnailUrl) URL.revokeObjectURL(item.thumbnailUrl)
  if (item.result?.url) URL.revokeObjectURL(item.result.url)
}

export function BatchProvider({ children }) {
  const [files, setFiles] = useState([])
  const [toasts, setToasts] = useState([])
  const [settingsSnapshot, setSettingsSnapshot] = useState(null)
  const filesRef = useRef([])
  const timers = useRef(new Map())

  const commit = useCallback((next) => {
    filesRef.current = next
    setFiles(next)
  }, [])

  const notify = useCallback((message, tone = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setToasts((current) => [...current, { id, message, tone }])
    const timer = setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
      timers.current.delete(id)
    }, 4500)
    timers.current.set(id, timer)
    return id
  }, [])

  const dismissToast = useCallback((id) => {
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  useEffect(() => {
    const active = timers.current
    return () => {
      active.forEach(clearTimeout)
      // Read the ref at cleanup time — the array is replaced on every commit.
      filesRef.current.forEach(revokeItem)
    }
  }, [])

  const addFiles = useCallback(
    (input) => {
      const incoming = Array.from(input || [])
      if (incoming.length === 0) return { accepted: 0, skipped: 0, ids: [] }

      const next = [...filesRef.current]
      const acceptedIds = []
      let totalBytes = next.reduce((sum, item) => sum + item.originalBytes, 0)
      let accepted = 0
      let unsupported = 0
      let overflow = 0

      for (const file of incoming) {
        if (
          REJECTED_EXT.test(file.name) ||
          (!ACCEPTED_MIME.has(file.type) && !ACCEPTED_EXT.test(file.name))
        ) {
          unsupported += 1
          continue
        }
        if (next.length >= MAX_FILES || totalBytes + file.size > MAX_TOTAL_BYTES) {
          overflow += 1
          continue
        }
        const item = makeItem(file)
        next.push(item)
        acceptedIds.push(item.id)
        totalBytes += file.size
        accepted += 1
      }

      commit(next)

      if (accepted) {
        notify(`${accepted} image${accepted === 1 ? '' : 's'} added to the queue.`, 'success')
      }
      if (overflow) {
        notify(
          `Maximum ${MAX_FILES} files per batch. ${overflow} additional file${overflow === 1 ? '' : 's'} were skipped.`,
          'warning',
        )
      }
      if (unsupported) {
        notify(
          `${unsupported} unsupported file${unsupported === 1 ? '' : 's'} were skipped. Use JPG, PNG, WebP, HEIC, or PDF.`,
          'error',
        )
      }

      return { accepted, skipped: unsupported + overflow, ids: acceptedIds }
    },
    [commit, notify],
  )

  const removeFile = useCallback(
    (id) => {
      const item = filesRef.current.find((entry) => entry.id === id)
      if (item) revokeItem(item)
      commit(filesRef.current.filter((entry) => entry.id !== id))
    },
    [commit],
  )

  const clearAll = useCallback(
    (options) => {
      filesRef.current.forEach(revokeItem)
      commit([])
      if (!(options && options.silent === true)) {
        notify('Queue cleared.', 'info')
      }
    },
    [commit, notify],
  )

  const setStatus = useCallback(
    (id, status, error = null) => {
      commit(
        filesRef.current.map((item) =>
          item.id === id ? { ...item, status, error } : item,
        ),
      )
    },
    [commit],
  )

  const updateItem = useCallback(
    (id, patch) => {
      commit(
        filesRef.current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      )
    },
    [commit],
  )

  const setResult = useCallback(
    (id, result) => {
      commit(
        filesRef.current.map((item) => {
          if (item.id !== id) return item
          if (item.result?.url && item.result.url !== result?.url) {
            URL.revokeObjectURL(item.result.url)
          }
          return { ...item, result, status: 'done', error: null }
        }),
      )
    },
    [commit],
  )

  const reorderFiles = useCallback(
    (fromIndex, toIndex) => {
      const current = filesRef.current
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= current.length ||
        toIndex >= current.length
      ) {
        return
      }
      const next = [...current]
      const [moved] = next.splice(fromIndex, 1)
      next.splice(toIndex, 0, moved)
      commit(next)
    },
    [commit],
  )

  const reverseFiles = useCallback(() => {
    if (filesRef.current.length < 2) return
    commit([...filesRef.current].reverse())
  }, [commit])

  const totalSavedBytes = useMemo(
    () =>
      files.reduce((sum, item) => {
        if (!item.result) return sum
        return sum + Math.max(0, item.originalBytes - item.result.bytes)
      }, 0),
    [files],
  )

  const value = useMemo(
    () => ({
      files,
      toasts,
      settingsSnapshot,
      totalSavedBytes,
      addFiles,
      removeFile,
      clearAll,
      setStatus,
      setResult,
      updateItem,
      reorderFiles,
      reverseFiles,
      setSettingsSnapshot,
      notify,
      dismissToast,
    }),
    [
      files,
      toasts,
      settingsSnapshot,
      totalSavedBytes,
      addFiles,
      removeFile,
      clearAll,
      setStatus,
      setResult,
      updateItem,
      reorderFiles,
      reverseFiles,
      notify,
      dismissToast,
    ],
  )

  return <BatchContext.Provider value={value}>{children}</BatchContext.Provider>
}

export function useBatch() {
  const context = useContext(BatchContext)
  if (!context) throw new Error('useBatch must be used inside <BatchProvider>')
  return context
}
