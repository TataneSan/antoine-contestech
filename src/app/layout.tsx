import '../styles/globals.css'
import 'katex/dist/katex.min.css'
import { Analytics } from '@vercel/analytics/react'
import Script from 'next/script'
import type { ReactNode } from 'react'
import type { Metadata, Viewport } from 'next'
import { Navigation } from '@/components/Navigation'
import { ScrollProgress } from '@/components/ScrollProgress'
import { BackToTop } from '@/components/BackToTop'
import { Toaster } from '@/components/Toaster'
import { MistralCopilot } from '@/components/MistralCopilot'

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: 'LearnCS',
  description: "Explications L1→L3 claires et progressives, sans évaluation automatique.",
  openGraph: {
    title: 'LearnCS — L1→L3',
    description: "Explications L1→L3 claires et progressives, sans évaluation automatique.",
    type: 'website',
    images: ['/opengraph-image'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LearnCS — L1→L3',
    description: "Explications L1→L3 claires et progressives, sans évaluation automatique.",
    images: ['/twitter-image'],
  },
  icons: { icon: '/icon.svg' },
  alternates: { canonical: '/' },
}
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className="dark" suppressHydrationWarning>
      <head>
        {/* Appliquer le thème avant le rendu pour éviter le flash clair */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => {
  try {
    const stored = localStorage.getItem('theme');
    const wantDark = stored ? stored === 'dark' : true; // sombre par défaut
    document.documentElement.classList.toggle('dark', wantDark);
  } catch (_) {
    document.documentElement.classList.add('dark');
  }
})();`,
          }}
        />
        {/* Surlignage client pour les blocs non traités par rehype-pretty-code */}
        <Script
          id="hljs"
          src="https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/highlight.min.js"
          strategy="afterInteractive"
          />
        <Script id="hljs-init" strategy="afterInteractive">
          {`(function(){
  function highlightNew(root){
    var scope = root || document;
    var nodes = scope.querySelectorAll('pre code');
    if (!window.hljs) return;
    nodes.forEach(function(code){
      if (code.hasAttribute && code.hasAttribute('data-codeblock')) return; // ne pas toucher aux CodeBlock client
      if (code.dataset && code.dataset.hljsApplied === '1') return;
      var text = code.textContent || '';
      var cls = code.className || '';
      var m = cls.match(/language-([a-z0-9+-]+)/i);
      var lang = m ? m[1] : '';
      try {
        var html = '';
        if (lang && typeof window.hljs.highlight === 'function') {
          html = window.hljs.highlight(text, { language: lang }).value;
        } else if (typeof window.hljs.highlightAuto === 'function') {
          html = window.hljs.highlightAuto(text).value;
        }
        if (html) {
          code.innerHTML = html;
          if (!code.classList.contains('hljs')) code.classList.add('hljs');
          if (code.dataset) code.dataset.hljsApplied = '1';
        }
      } catch (_) {}
    });
  }
  function setup(){
    var container = document.getElementById('content') || document.body;
    if(!container) return;
    var observer = new MutationObserver(function(mutations){
      mutations.forEach(function(m){
        m.addedNodes.forEach(function(n){ if(n && n.nodeType===1) highlightNew(n); });
      });
    });
    observer.observe(container, { childList: true, subtree: true });
  }
  function initHighlightWhenReady(){
    if (window.hljs) { highlightNew(); return; }
    var tries = 0; var t = setInterval(function(){
      if (window.hljs || ++tries > 200) { clearInterval(t); if (window.hljs) highlightNew(); }
    }, 50);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setup(); initHighlightWhenReady(); });
  else { setup(); initHighlightWhenReady(); }
})();`}
        </Script>
        <meta name="color-scheme" content="dark light" />
      </head>
      <body className="min-h-screen antialiased">
        {/* Lien d'évitement pour l'accessibilité */}
        <a
          href="#content"
          className="sr-only focus:not-sr-only fixed top-2 left-2 z-[100] bg-blue-600 text-white px-3 py-2 rounded shadow"
        >
          Aller au contenu principal
        </a>
        <div className="bg-overlay"></div>
        <ScrollProgress />
        <Navigation />
        <main id="content" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 text-slate-900 dark:text-slate-100">
          {children}
        </main>
        <BackToTop />
        <MistralCopilot />
        <Toaster />
        <footer className="border-t border-slate-200 dark:border-slate-800 p-6 text-sm text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-3">
            <p>
              © {new Date().getFullYear()} LearnCS — Site fait par Antoine Contes
            </p>
            <nav aria-label="Liens de pied de page" className="flex items-center gap-4">
              <a href="/docs" className="hover:underline">Docs</a>
              <a href="/playgrounds" className="hover:underline">Playgrounds</a>
              <a href="/about" className="hover:underline">À propos</a>
              <a href="/style-guide" className="hover:underline">Guide des styles</a>
              <span className="hidden sm:inline text-xs text-muted">Recherche: ⌘/Ctrl+K</span>
            </nav>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  )
}
