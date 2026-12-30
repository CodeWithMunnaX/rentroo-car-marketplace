// Runs jobs with the same key one after the other, so a check and the save that follows
// it can't be interrupted by another request. Works inside one server process.
const queues = new Map()

export const oneAtATime = async (key, job) => {
    const before = queues.get(key) ?? Promise.resolve()
    const mine = before.then(job)
    const settled = mine.catch(() => {})
    queues.set(key, settled)
    try {
        return await mine
    } finally {
        if (queues.get(key) === settled) queues.delete(key)
    }
}
