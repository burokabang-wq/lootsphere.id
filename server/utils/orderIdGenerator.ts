/**
 * Generate custom order ID in format: LSID-[ProductCode]-[RandomNumber]
 * Example: LSID-MLBB-8472, LSID-FF-2931
 */
export function generateOrderId(productName: string): string {
  // Extract product code from product name
  const productCode = extractProductCode(productName);
  
  // Generate random 4-digit number
  const randomNumber = Math.floor(1000 + Math.random() * 9000);
  
  return `LSID-${productCode}-${randomNumber}`;
}

/**
 * Extract short product code from product name
 */
function extractProductCode(productName: string): string {
  const name = productName.toUpperCase();
  
  // Common game mappings
  const gameMappings: Record<string, string> = {
    'MOBILE LEGENDS': 'MLBB',
    'FREE FIRE': 'FF',
    'PUBG': 'PUBG',
    'GENSHIN': 'GI',
    'VALORANT': 'VAL',
    'CALL OF DUTY': 'COD',
    'ARENA OF VALOR': 'AOV',
    'CLASH OF CLANS': 'COC',
    'STEAM': 'STEAM',
    'GOOGLE PLAY': 'GP',
    'APPLE': 'APPLE',
    'NETFLIX': 'NFLX',
    'SPOTIFY': 'SPOT',
    'SHOPEE': 'SHOP',
    'TOKOPEDIA': 'TOPED',
    'GRAB': 'GRAB',
    'GOJEK': 'GOJEK',
    'PLN': 'PLN',
    'TELKOM': 'TLKM',
    'INDOSAT': 'ISAT',
    'XL': 'XL',
    'TRI': 'TRI',
    'SMARTFREN': 'SMART',
  };
  
  // Check if product name contains any known game/service
  for (const [key, code] of Object.entries(gameMappings)) {
    if (name.includes(key)) {
      return code;
    }
  }
  
  // If no match, extract first letters of first 2-3 words
  const words = productName.split(' ').filter(w => w.length > 0);
  if (words.length >= 2) {
    return words.slice(0, Math.min(3, words.length))
      .map(w => w[0])
      .join('')
      .toUpperCase();
  }
  
  // Fallback: first 4 characters
  return productName.substring(0, 4).toUpperCase();
}
