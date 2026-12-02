import { useCallback, useState } from 'react'
import { runBatch, ZeroByteOutputError } from '../engine/index.js'
import { useBatch } from '../context/BatchContext.jsx'

export default function useBatchTask() {
  const { files, setStatus, setResult, updateItem, notify } = useBatch()
  const [busy, setBusy] = useState(false)

  const run = useCallback(
    async (items, task, label = 'Processing') => {
      const queue = items?.length ? items : files
      if (!queue.length) {
        notify('Add at least one file first.', 'warning')
        return false
      }

      setBusy(true)
      let failures = 0
      let unreachable = 0

      await runBatch({
        items: queue,
        concurrency: 2,
        task,
        onUpdate: (item, status, result, error) => {
          if (status === 'failed') {
            failures += 1
            setStatus(item.id, 'failed', error)
            return
          }

          const blob = result?.blob
          if (!blob || blob.size === 0) {
            failures += 1
            setStatus(item.id, 'failed', new ZeroByteOutputError())
            return
          }

          if (result.originalDims && !item.originalDims?.w) {
            updateItem(item.id, { originalDims: result.originalDims })
          }

          const url = URL.createObjectURL(blob)
          setResult(item.id, {
            blob,
            url,
            bytes: blob.size,
            dims: result.dims || item.originalDims || { w: 0, h: 0 },
            format: result.format || 'bin',
            filename: result.filename,
            savedPct: item.originalBytes
              ? ((item.originalBytes - blob.size) / item.originalBytes) * 100
              : 0,
            meta: result.meta || {},
          })

          if (result.meta?.reachable === false) unreachable += 1
        },
      })

      if (failures) notify(`${failures} file${failures === 1 ? '' : 's'} failed. Use Retry on the row.`, 'error')
      if (unreachable) notify('Minimum size reached for one or more files.', 'warning')
      if (!failures && !unreachable) notify(`${label} complete.`, 'success')

      setBusy(false)
      return failures === 0
    },
    [files, notify, setResult, setStatus, updateItem],
  )

  return { run, busy }
}
