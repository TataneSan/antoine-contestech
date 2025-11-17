import createMDX from '@next/mdx'
import rehypePrettyCode from 'rehype-pretty-code'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

/** @type {import('next').NextConfig} */
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self';",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' https://cdn.jsdelivr.net;",
      "style-src 'self' 'unsafe-inline';",
      "font-src 'self' data:;",
      "img-src 'self' data: blob:;",
      "connect-src 'self' https://cdn.jsdelivr.net;",
      "worker-src 'self' blob: https://cdn.jsdelivr.net;",
      "frame-src 'self' https://jupyterlite.readthedocs.io https://*.vercel.app;",
      "object-src 'none';",
      "base-uri 'self';",
      "form-action 'self';",
      "frame-ancestors 'none'"
    ].join(' ')
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
];

const nextConfig = {
  // Disable mdxRs to allow custom rehype plugins reliably
  experimental: { mdxRs: false },
  pageExtensions: ['ts', 'tsx', 'mdx'],
  webpack: (config) => {
    // Fix for monaco-editor dynamic imports (no worker-loader needed with webpack 5)
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      crypto: false,
    };

    return config;
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders
      }
    ];
  }
};

const withMDX = createMDX({
  remarkPlugins: [remarkMath],
  rehypePlugins: [
    rehypeKatex,
    [
      rehypePrettyCode,
      {
        theme: {
          light: 'github-light',
          dark: 'github-dark',
        },
        keepBackground: false,
        // Ensure empty lines are selectable/copyable
        onVisitLine(node) {
          if (node.children.length === 0) {
            node.children = [{ type: 'text', value: ' ' }]
          }
        },
        defaultLang: 'txt',
      },
    ],
  ],
})

export default withMDX(nextConfig);
