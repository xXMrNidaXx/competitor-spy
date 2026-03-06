import { NextRequest, NextResponse } from 'next/server';

const TECH_PATTERNS: Record<string, RegExp[]> = {
  'React': [/react/i, /_next/i, /react-dom/i],
  'Next.js': [/_next/i, /next\/dist/i],
  'Vue.js': [/vue\.js/i, /vue\.min\.js/i, /__vue/i],
  'Angular': [/angular/i, /ng-/i],
  'Svelte': [/svelte/i],
  'jQuery': [/jquery/i],
  'Bootstrap': [/bootstrap/i],
  'Tailwind CSS': [/tailwind/i],
  'WordPress': [/wp-content/i, /wp-includes/i],
  'Shopify': [/shopify/i, /cdn\.shopify\.com/i],
  'Webflow': [/webflow/i],
  'Wix': [/wix\.com/i, /wixstatic/i],
  'Squarespace': [/squarespace/i],
  'Google Analytics': [/google-analytics/i, /gtag/i, /ga\.js/i],
  'Google Tag Manager': [/googletagmanager/i],
  'Hotjar': [/hotjar/i],
  'Intercom': [/intercom/i],
  'Stripe': [/stripe\.com/i, /js\.stripe\.com/i],
  'Cloudflare': [/cloudflare/i, /cf-ray/i],
  'Vercel': [/vercel/i, /_vercel/i],
  'Netlify': [/netlify/i],
  'AWS': [/amazonaws\.com/i, /cloudfront/i],
  'Font Awesome': [/font-awesome/i, /fontawesome/i],
  'Google Fonts': [/fonts\.googleapis/i, /fonts\.gstatic/i],
};

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    
    if (!url || (!url.startsWith('http://') && !url.startsWith('https://'))) {
      return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
    }

    const startTime = Date.now();
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'CompetitorSpy/1.0 (https://spy.revolutionai.io)',
      },
    });
    
    const loadTime = Date.now() - startTime;
    const html = await response.text();
    const headers = Object.fromEntries(response.headers.entries());

    // Detect tech stack
    const techStack: string[] = [];
    for (const [tech, patterns] of Object.entries(TECH_PATTERNS)) {
      if (patterns.some(p => p.test(html) || Object.values(headers).some(h => p.test(h)))) {
        techStack.push(tech);
      }
    }

    // Extract SEO data
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch?.[1]?.trim() || '';
    
    const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
                      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
    const description = descMatch?.[1]?.trim() || '';
    
    const h1Matches = html.match(/<h1[^>]*>/gi) || [];
    const hasOgImage = /<meta[^>]+property=["']og:image["']/i.test(html);
    const hasTwitterCard = /<meta[^>]+name=["']twitter:card["']/i.test(html);
    const hasFavicon = /rel=["']icon["']/i.test(html) || /rel=["']shortcut icon["']/i.test(html);
    const hasViewport = /name=["']viewport["']/i.test(html);

    // Security checks
    const https = url.startsWith('https://');
    const hasCSP = !!headers['content-security-policy'];

    // Performance
    const htmlSize = html.length;
    const hasCompression = !!headers['content-encoding'];

    // Generate insights
    const insights: string[] = [];
    
    if (techStack.includes('Next.js') || techStack.includes('React')) {
      insights.push('Using modern React-based framework - good for SEO and performance');
    }
    if (techStack.includes('WordPress')) {
      insights.push('Running on WordPress - check for plugin vulnerabilities');
    }
    if (techStack.includes('Google Analytics') || techStack.includes('Google Tag Manager')) {
      insights.push('Tracking user analytics - they are data-driven');
    }
    if (techStack.includes('Intercom') || techStack.includes('Hotjar')) {
      insights.push('Using customer engagement tools - focused on conversion');
    }
    if (techStack.includes('Stripe')) {
      insights.push('Has payment integration - monetizing directly');
    }
    if (loadTime > 2000) {
      insights.push('Slow load time (' + loadTime + 'ms) - opportunity to beat them on speed');
    }
    if (!hasOgImage) {
      insights.push('Missing Open Graph image - their social shares look bad');
    }
    if (h1Matches.length > 1) {
      insights.push('Multiple H1 tags (' + h1Matches.length + ') - poor SEO structure');
    }
    if (!description) {
      insights.push('No meta description - easy to outrank them on SEO');
    }
    if (htmlSize > 500000) {
      insights.push('Large HTML payload (' + Math.round(htmlSize/1024) + 'KB) - room to optimize');
    }

    return NextResponse.json({
      url,
      loadTime,
      techStack,
      seo: {
        title,
        titleLength: title.length,
        description,
        descriptionLength: description.length,
        h1Count: h1Matches.length,
        hasOgImage,
        hasTwitterCard,
        hasFavicon,
        hasViewport,
      },
      security: {
        https,
        hasCSP,
      },
      performance: {
        htmlSize,
        hasCompression,
      },
      insights,
    });

  } catch (error) {
    console.error('Spy error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze URL' },
      { status: 500 }
    );
  }
}
