const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const withRetry = async (fn, retries = 3, delay = 500) => {
  try {
    return await fn();
  } catch (err) {
    if (retries <= 0) throw err;
    await sleep(delay);
    return withRetry(fn, retries - 1, delay * 2);
  }
};
