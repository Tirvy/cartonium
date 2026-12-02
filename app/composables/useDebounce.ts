export const useDebounce = <T extends (...args: any[]) => unknown>(
  func: T,
  timeout: number,
) => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func(...args);
    }, timeout);
  };
}
