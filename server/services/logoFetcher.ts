/**
 * Logo Fetcher Service
 * Fetches app icons/logos from iTunes Search API and Google Play Store
 */

interface iTunesSearchResult {
  resultCount: number;
  results: Array<{
    trackId: number;
    trackName: string;
    artworkUrl60: string;
    artworkUrl100: string;
    artworkUrl512: string;
    bundleId: string;
  }>;
}

interface LogoFetchResult {
  success: boolean;
  logoUrl?: string;
  source?: 'itunes' | 'google-play';
  error?: string;
}

/**
 * Fetch app icon from iTunes Search API
 * @param appName - Name of the app to search
 * @param country - Country code (default: 'us')
 * @returns Logo URL or null
 */
export async function fetchFromiTunes(appName: string, country: string = 'us'): Promise<LogoFetchResult> {
  try {
    const searchTerm = encodeURIComponent(appName);
    const url = `https://itunes.apple.com/search?term=${searchTerm}&country=${country}&entity=software&limit=5`;
    
    console.log(`[LogoFetcher] Searching iTunes for: ${appName}`);
    
    const response = await fetch(url);
    if (!response.ok) {
      return {
        success: false,
        error: `iTunes API returned ${response.status}`
      };
    }
    
    const data: iTunesSearchResult = await response.json();
    
    if (data.resultCount === 0) {
      return {
        success: false,
        error: 'No results found on iTunes'
      };
    }
    
    // Get the first result's highest resolution artwork
    const firstResult = data.results[0];
    const logoUrl = firstResult.artworkUrl512 || firstResult.artworkUrl100 || firstResult.artworkUrl60;
    
    console.log(`[LogoFetcher] Found logo from iTunes: ${logoUrl}`);
    
    return {
      success: true,
      logoUrl,
      source: 'itunes'
    };
  } catch (error: any) {
    console.error('[LogoFetcher] iTunes fetch error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch from iTunes'
    };
  }
}

/**
 * Fetch app icon from Google Play Store
 * Uses web scraping to get the icon URL
 * @param appName - Name of the app to search
 * @returns Logo URL or null
 */
export async function fetchFromGooglePlay(appName: string): Promise<LogoFetchResult> {
  try {
    // Google Play Store search URL
    const searchTerm = encodeURIComponent(appName);
    const url = `https://play.google.com/store/search?q=${searchTerm}&c=apps`;
    
    console.log(`[LogoFetcher] Searching Google Play for: ${appName}`);
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    
    if (!response.ok) {
      return {
        success: false,
        error: `Google Play returned ${response.status}`
      };
    }
    
    const html = await response.text();
    
    // Extract app icon URL from HTML
    // Google Play uses img tags with specific patterns
    const iconRegex = /https:\/\/play-lh\.googleusercontent\.com\/[^"'\s]+/g;
    const matches = html.match(iconRegex);
    
    if (!matches || matches.length === 0) {
      return {
        success: false,
        error: 'No icon found on Google Play'
      };
    }
    
    // Get the first icon URL (usually the main app icon)
    // Filter out very small icons (thumbnails)
    const logoUrl = matches.find(url => url.includes('=w') || url.includes('=s')) || matches[0];
    
    console.log(`[LogoFetcher] Found logo from Google Play: ${logoUrl}`);
    
    return {
      success: true,
      logoUrl,
      source: 'google-play'
    };
  } catch (error: any) {
    console.error('[LogoFetcher] Google Play fetch error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch from Google Play'
    };
  }
}

/**
 * Fetch app logo from multiple sources with fallback
 * Tries iTunes first, then Google Play
 * @param appName - Name of the app
 * @param country - Country code for iTunes (default: 'us')
 * @returns Logo URL and source
 */
export async function fetchAppLogo(appName: string, country: string = 'us'): Promise<LogoFetchResult> {
  // Try iTunes first (more reliable API)
  const iTunesResult = await fetchFromiTunes(appName, country);
  if (iTunesResult.success) {
    return iTunesResult;
  }
  
  console.log('[LogoFetcher] iTunes failed, trying Google Play...');
  
  // Fallback to Google Play
  const googlePlayResult = await fetchFromGooglePlay(appName);
  if (googlePlayResult.success) {
    return googlePlayResult;
  }
  
  // Both failed
  return {
    success: false,
    error: `Failed to fetch logo from both sources. iTunes: ${iTunesResult.error}, Google Play: ${googlePlayResult.error}`
  };
}
