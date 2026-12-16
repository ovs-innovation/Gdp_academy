export const DEFAULT_WHATSAPP_MESSAGE =
  "Hello! I found Garima Dance Productions through your website\nI'm interested in your dance classes. Please share the available batches, fees, timings, and other details";

export function buildWhatsAppUrl(
  phone: string,
  message: string = DEFAULT_WHATSAPP_MESSAGE,
): string {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  const text = encodeURIComponent(message);
  if (!normalized) return `https://wa.me/?text=${text}`;
  return `https://wa.me/${normalized}?text=${text}`;
}
