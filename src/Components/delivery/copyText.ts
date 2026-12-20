/** Copies text to the clipboard. Returns false if the browser refused. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // older browsers, or a page that is not on https
    const box = document.createElement("textarea");
    box.value = text;
    box.setAttribute("readonly", "");
    box.style.position = "fixed";
    box.style.opacity = "0";
    document.body.appendChild(box);
    box.select();
    try {
      const ok = document.execCommand("copy");
      box.remove();
      return ok;
    } catch {
      box.remove();
      return false;
    }
  }
}
