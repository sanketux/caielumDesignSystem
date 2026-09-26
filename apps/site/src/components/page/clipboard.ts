/**
 * Copies text. Falls back to selecting the source element so the reader can press ⌘C,
 * for browsers or embeds that refuse clipboard access.
 */
export async function copyText(text: string, fallbackSource?: Element | null): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (fallbackSource) {
      const range = document.createRange();
      range.selectNodeContents(fallbackSource);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    return false;
  }
}
