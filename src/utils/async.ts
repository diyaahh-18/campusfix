export class TimeoutError extends Error {
  constructor(message = 'Request timed out. Please check your connection and try again.') {
    super(message);
    this.name = 'TimeoutError';
  }
}

/**
 * Wraps an async operation with a hard timeout so network hangs fail gracefully.
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs = 10000,
  timeoutMessage?: string
): Promise<T> {
  let timerId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timerId = setTimeout(() => {
      reject(new TimeoutError(timeoutMessage));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
  }
}
