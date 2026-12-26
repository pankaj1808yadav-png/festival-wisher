export function sanitizeRecipientName(raw: string | null | undefined): string {
  if (!raw) return '';
  return raw
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 32);
}

export function buildPersonalizedUrl(baseUrl: string, recipientName?: string): string {
  const cleanName = sanitizeRecipientName(recipientName);
  try {
    const url = new URL(baseUrl);
    if (cleanName) {
      url.searchParams.set('to', cleanName);
    } else {
      url.searchParams.delete('to');
    }
    return url.toString();
  } catch {
    if (!cleanName) return baseUrl;
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}to=${encodeURIComponent(cleanName)}`;
  }
}

export function buildWhatsAppShareText(shareUrl: string, recipientName?: string): string {
  const cleanName = sanitizeRecipientName(recipientName);
  const greeting = cleanName ? `अरे ${cleanName}!` : 'अरे भाई!';
  return [
    `${greeting} Ho Ho Ho! 🎅`,
    'Santa लाया है तेरे लिए एक मज़ेदार Christmas surprise!',
    'जल्दी खोलकर देख क्या गिफ्ट मिला है और Gift Catcher गेम में अपना score बना:',
    shareUrl,
    '— मेरी तरफ से, Merry Christmas! 🎄🎁',
  ].join('\n');
}

export function buildWhatsAppShareUrl(shareUrl: string, recipientName?: string): string {
  const text = buildWhatsAppShareText(shareUrl, recipientName);
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
