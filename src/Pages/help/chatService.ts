// Demo only: swap these three functions for Supabase later.
export type Message = { id: string; from: "me" | "care"; text: string; at: number };
const KEY = "support-chat";

export function loadChat(owner: string): Message[] {
  try {
    const data = JSON.parse(sessionStorage.getItem(`${KEY}:${owner}`) ?? "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
export function saveChat(owner: string, list: Message[]) {
  try {
    sessionStorage.setItem(`${KEY}:${owner}`, JSON.stringify(list));
  } catch {
    // Storage is blocked: the chat still works until the page closes
  }
}
export const makeMessage = (from: Message["from"], text: string): Message => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  from,
  text,
  at: Date.now(),
});
