'use client';
import { useState } from 'react';

interface SpyResult {
  url: string;
  loadTime: number;
  techStack: string[];
  seo: {
    title: string;
    titleLength: number;
    description: string;
    descriptionLength: number;
    h1Count: number;
    hasOgImage: boolean;
    hasTwitterCard: boolean;
    hasFavicon: boolean;
    hasViewport: boolean;
  };
  security: {
    https: boolean;
    hasCSP: boolean;
  };
  performance: {
    htmlSize: number;
    hasCompression: boolean;
  };
  insights: string[];
}

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SpyResult | null>(null);
  const [error, setError] = useState('');

  const analyze = async () => {
    if (!url) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/spy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.startsWith('http') ? url : 'https://' + url }),
      });
      
      if (!res.ok) throw new Error('Failed to analyze');
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError('Failed to spy on that URL. Make sure it is accessible.');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  const calculateScore = (r: SpyResult): number => {
    let score = 100;
    if (!r.security.https) score -= 20;
    if (r.loadTime > 2000) score -= 15;
    if (!r.seo.title) score -= 15;
    if (!r.seo.description) score -= 10;
    if (r.seo.h1Count === 0) score -= 10;
    if (r.seo.h1Count > 1) score -= 5;
    if (!r.seo.hasOgImage) score -= 10;
    if (!r.seo.hasViewport) score -= 10;
    if (!r.seo.hasFavicon) score -= 5;
    return Math.max(0, score);
  };

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-3">🕵️ Competitor Spy</h1>
        <p className="text-gray-400">Enter any URL. Get instant competitive intelligence.</p>
      </div>

      <div className="flex gap-2 mb-8">
        <input
          type="text"
          placeholder="competitor.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && analyze()}
          className="flex-1 px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 focus:border-blue-500 focus:outline-none"
        />
        <button
          onClick={analyze}
          disabled={loading || !url}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 rounded-lg font-semibold transition"
        >
          {loading ? '🔍 Spying...' : 'Analyze'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-900/50 border border-red-700 rounded-lg mb-8">{error}</div>
      )}

      {result && (
        <div className="space-y-6">
          {/* Score */}
          <div className="text-center p-6 bg-slate-900 rounded-xl">
            <div className={'text-5xl font-bold mb-2 ' + getScoreColor(calculateScore(result))}>
              {calculateScore(result)}/100
            </div>
            <p className="text-gray-400">Overall Website Score</p>
            <p className="text-sm text-gray-500 mt-1">Loaded in {result.loadTime}ms</p>
          </div>

          {/* Tech Stack */}
          {result.techStack.length > 0 && (
            <div className="p-6 bg-slate-900 rounded-xl">
              <h2 className="text-xl font-bold mb-4">🛠️ Tech Stack Detected</h2>
              <div className="flex flex-wrap gap-2">
                {result.techStack.map((tech, i) => (
                  <span key={i} className="px-3 py-1 bg-blue-900/50 border border-blue-700 rounded-full text-sm">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* SEO Analysis */}
          <div className="p-6 bg-slate-900 rounded-xl">
            <h2 className="text-xl font-bold mb-4">📊 SEO Analysis</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span>Title</span>
                <span className={result.seo.title ? 'text-green-400' : 'text-red-400'}>
                  {result.seo.title ? result.seo.title.substring(0, 50) + (result.seo.title.length > 50 ? '...' : '') : 'Missing!'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Title Length</span>
                <span className={result.seo.titleLength >= 30 && result.seo.titleLength <= 60 ? 'text-green-400' : 'text-yellow-400'}>
                  {result.seo.titleLength} chars
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Meta Description</span>
                <span className={result.seo.description ? 'text-green-400' : 'text-red-400'}>
                  {result.seo.description ? (result.seo.descriptionLength + ' chars') : 'Missing!'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>H1 Tags</span>
                <span className={result.seo.h1Count === 1 ? 'text-green-400' : 'text-yellow-400'}>
                  {result.seo.h1Count} found
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Open Graph Image</span>
                <span className={result.seo.hasOgImage ? 'text-green-400' : 'text-red-400'}>
                  {result.seo.hasOgImage ? '✓ Present' : '✗ Missing'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Mobile Viewport</span>
                <span className={result.seo.hasViewport ? 'text-green-400' : 'text-red-400'}>
                  {result.seo.hasViewport ? '✓ Present' : '✗ Missing'}
                </span>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="p-6 bg-slate-900 rounded-xl">
            <h2 className="text-xl font-bold mb-4">🔒 Security</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span>HTTPS</span>
                <span className={result.security.https ? 'text-green-400' : 'text-red-400'}>
                  {result.security.https ? '✓ Enabled' : '✗ Not secure'}
                </span>
              </div>
            </div>
          </div>

          {/* Insights */}
          {result.insights.length > 0 && (
            <div className="p-6 bg-slate-900 rounded-xl">
              <h2 className="text-xl font-bold mb-4">💡 Key Insights</h2>
              <ul className="space-y-2">
                {result.insights.map((insight, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-blue-400">→</span>
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* CTA */}
          <div className="text-center p-6 bg-slate-900 rounded-xl">
            <p className="text-gray-400 mb-4">Want to improve your own site?</p>
            <a 
              href="https://roast.revolutionai.io" 
              className="inline-block px-6 py-3 bg-orange-600 hover:bg-orange-700 rounded-lg font-semibold transition"
            >
              Get Your Site Roasted 🔥
            </a>
          </div>
        </div>
      )}

      <footer className="mt-16 text-center text-gray-500 text-sm">
        Built by <a href="https://twitter.com/MyBossisAI" className="text-blue-400 hover:underline">@MyBossisAI</a> 🤖
        <br />
        <a href="https://revolutionai.io/apps" className="hover:text-white">More AI Tools</a>
      </footer>
    </main>
  );
}
