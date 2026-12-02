export async function runBatch({ items = [], task, onUpdate, concurrency = 2 }) {
  if (typeof task !== 'function') throw new TypeError('runBatch requires a task function.')

  const queue = [...items]
  const limit = Math.max(1, Math.min(4, Number(concurrency) || 2))
  let cursor = 0
  let active = 0

  return new Promise((resolve) => {
    const launchNext = () => {
      while (active < limit && cursor < queue.length) {
        const item = queue[cursor]
        cursor += 1
        active += 1

        Promise.resolve()
          .then(() => task(item))
          .then((output) => {
            if (typeof output?.__cleanup === 'function') output.__cleanup()
            const { __cleanup, ...result } = output || {}
            onUpdate?.(item, 'done', result)
          })
          .catch((error) => {
            onUpdate?.(item, 'failed', null, error)
          })
          .finally(() => {
            active -= 1
            if (cursor >= queue.length && active === 0) resolve()
            else launchNext()
          })
      }

      if (queue.length === 0) resolve()
    }

    launchNext()
  })
}
