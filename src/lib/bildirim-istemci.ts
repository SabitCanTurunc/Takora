export const BILDIRIM_YENILE_EVENT = "takora:bildirimler-yenile";

export function bildirimleriYenile() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(BILDIRIM_YENILE_EVENT));
  }
}
