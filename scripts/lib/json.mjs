export const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

export function parseObject(text) {
  try {
    const value = JSON.parse(text);
    return isObject(value) ? value : null;
  } catch {
    return null;
  }
}
