import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawQuery = searchParams.get('query');

  // The Ultimate Safety Net
  const staticFallback = 'https://images.unsplash.com/photo-1488646953014-c8cb27aa8545?w=400&q=80';

  if (!rawQuery) {
    return NextResponse.redirect(staticFallback);
  }

  // Strip verbs to give the APIs clean nouns
  const cleanQuery = rawQuery.replace(/^(Breakfast at|Lunch at|Dinner at|Visit to|Explore|Tour of|Shopping at|Walk around)\s+/i, '').trim();

  // 🚨 PASTE BOTH OF YOUR KEYS HERE 🚨
  const GOOGLE_API_KEY = 'AIzaSyAB2lFGqcH9vZP2QweZs7aHbtPEg6_TQo0';
  const UNSPLASH_ACCESS_KEY = 'X549IHEjWHFVP1a-Gf7l7hdnRz0pFqvjR5D0SP5b9Zs';

  try {
    // ==========================================
    // TIER 1: GOOGLE MAPS (For 100% Accuracy)
    // ==========================================
    const googleUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(cleanQuery)}&key=${GOOGLE_API_KEY}`;
    
    const googleController = new AbortController();
    const googleTimeout = setTimeout(() => googleController.abort(), 2500); // 2.5s strict timeout

    const googleResponse = await fetch(googleUrl, { signal: googleController.signal });
    clearTimeout(googleTimeout);
    
    if (googleResponse.ok) {
        const googleData = await googleResponse.json();
        // If Google found the actual place AND it has a photo attached
        if (googleData.results && googleData.results.length > 0 && googleData.results[0].photos) {
            const photoRef = googleData.results[0].photos[0].photo_reference;
            const finalGoogleUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${photoRef}&key=${GOOGLE_API_KEY}`;
            return NextResponse.redirect(finalGoogleUrl);
        }
    }
  } catch (error) {
    console.log(`Google failed or timed out for "${cleanQuery}". Cascading to Unsplash...`);
  }

  try {
    // ==========================================
    // TIER 2: UNSPLASH (The Beautiful Fallback)
    // ==========================================
    const unsplashUrl = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(cleanQuery)}&client_id=${UNSPLASH_ACCESS_KEY}&per_page=1&orientation=landscape`;
    
    const unsplashController = new AbortController();
    const unsplashTimeout = setTimeout(() => unsplashController.abort(), 2000); 

    const unsplashResponse = await fetch(unsplashUrl, { signal: unsplashController.signal });
    clearTimeout(unsplashTimeout);

    if (unsplashResponse.ok) {
        const unsplashData = await unsplashResponse.json();
        if (unsplashData.results && unsplashData.results.length > 0) {
            return NextResponse.redirect(unsplashData.results[0].urls.regular);
        }
    }
  } catch (error) {
    console.log(`Unsplash failed for "${cleanQuery}". Cascading to Static Fallback...`);
  }

  // ==========================================
  // TIER 3: THE BULLETPROOF STATIC IMAGE
  // ==========================================
  return NextResponse.redirect(staticFallback);
}