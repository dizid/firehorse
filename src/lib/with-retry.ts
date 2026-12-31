// Used by the prerender: one failed database request during a build once baked
// "Error connecting to database" into two live blog pages (T-1162).
export async function withRetry<T>(task: () => Promise<T>, attempts = 4, delayMs = 1000): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await task()
    } catch (error) {
      if (attempt >= attempts) throw error
      await new Promise((resolve) => setTimeout(resolve, delayMs * attempt))
    }
  }
}
