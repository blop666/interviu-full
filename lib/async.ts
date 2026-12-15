/**
 * Batas waktu untuk promise yang tidak mendukung AbortSignal sendiri
 * (mis. query database). Promise yang kalah dibiarkan berjalan, tetapi
 * hasilnya sudah tidak dipakai.
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  message = "Waktu proses habis.",
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      promise,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error(message)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
