"use client"
/* eslint-disable react/no-unescaped-entities */

import React, { useMemo, useState } from "react"

type ContentType = "json" | "html" | "binary"
type CachePolicy = "public-600" | "public-3600" | "no-store" | "must-revalidate" | "private-0"

function Pill({
  children,
  variant = "slate",
}: {
  children: React.ReactNode
  variant?: "blue" | "emerald" | "rose" | "amber" | "slate"
}) {
  const cls =
    variant === "blue"
      ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200/60 dark:border-blue-800/60"
      : variant === "emerald"
      ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/60"
      : variant === "rose"
      ? "bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 border-rose-200/60 dark:border-rose-800/60"
      : variant === "amber"
      ? "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/60"
      : "bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200/60 dark:border-slate-700/60"
  return <span className={`px-2 py-0.5 rounded-full text-xs border whitespace-nowrap ${cls}`}>{children}</span>
}

function CodeBlock({ children }: { children: React.ReactNode }) {
  return (
    <pre className="text-xs bg-slate-900/90 text-slate-50 rounded-md p-3 overflow-x-auto leading-5">
      {children}
    </pre>
  )
}

function HeaderKV({ obj }: { obj: Record<string, string> }) {
  const entries = Object.entries(obj)
  if (!entries.length) return null
  return <CodeBlock>{entries.map(([k, v]) => `${k}: ${v}`).join("\n")}</CodeBlock>
}

export function HttpHeadersExplorer() {
  const [contentType, setContentType] = useState<ContentType>("json")
  const [cachePolicy, setCachePolicy] = useState<CachePolicy>("public-600")

  // Cookie flags
  const [includeCookie, setIncludeCookie] = useState(true)
  const [cookieHttpOnly, setCookieHttpOnly] = useState(true)
  const [cookieSecure, setCookieSecure] = useState(true)
  const [cookieSameSite, setCookieSameSite] = useState<"Lax" | "Strict" | "None">("Lax")

  // Tracing
  const [includeRequestId, setIncludeRequestId] = useState(true)
  const [includeETag, setIncludeETag] = useState(true)

  // CORS exposure (read-only hint here)
  const [exposeRequestId, setExposeRequestId] = useState(false)

  const headers = useMemo(() => {
    const out: Record<string, string> = {}

    // Content-Type
    out["Content-Type"] =
      contentType === "json"
        ? "application/json; charset=utf-8"
        : contentType === "html"
        ? "text/html; charset=utf-8"
        : "application/octet-stream"

    // Cache-Control
    switch (cachePolicy) {
      case "no-store":
        out["Cache-Control"] = "no-store"
        break
      case "must-revalidate":
        out["Cache-Control"] = "max-age=0, must-revalidate"
        break
      case "private-0":
        out["Cache-Control"] = "private, max-age=0"
        break
      case "public-3600":
        out["Cache-Control"] = "public, max-age=3600"
        break
      case "public-600":
      default:
        out["Cache-Control"] = "public, max-age=600"
    }

    if (includeETag) {
      out["ETag"] = 'W/"abc123"' // weak ETag demo
    }

    if (includeRequestId) {
      out["X-Request-ID"] = "b3b0d2b1c45e"
    }

    if (includeCookie) {
      const attrs = [
        "sid=abc123",
        cookieHttpOnly ? "HttpOnly" : undefined,
        cookieSecure ? "Secure" : undefined,
        `SameSite=${cookieSameSite}`,
        "Path=/",
        "Max-Age=2592000",
      ]
        .filter(Boolean)
        .join("; ")
      out["Set-Cookie"] = attrs
    }

    if (exposeRequestId) {
      // Frequently useful in frontends when you want to read request-id
      out["Access-Control-Expose-Headers"] = "X-Request-ID"
    }

    return out
  }, [
    contentType,
    cachePolicy,
    includeETag,
    includeRequestId,
    includeCookie,
    cookieHttpOnly,
    cookieSecure,
    cookieSameSite,
    exposeRequestId,
  ])

  const cacheAssessment = useMemo(() => {
    if (headers["Cache-Control"]?.includes("no-store")) {
      return { label: "Non-cacheable (no-store)", variant: "rose" as const }
    }
    const isPrivate = headers["Cache-Control"]?.includes("private")
    const maxAgeMatch = headers["Cache-Control"]?.match(/max-age=(\d+)/)
    const maxAge = maxAgeMatch ? parseInt(maxAgeMatch[1], 10) : 0

    if (isPrivate && maxAge === 0) {
      return { label: "Privé, revalidation requise", variant: "amber" as const }
    }
    if (maxAge > 0) {
      return { label: `Cacheable (${isPrivate ? "privé" : "public"}, max-age=${maxAge}s)`, variant: "emerald" as const }
    }
    return { label: "Revalidation (max-age=0/must-revalidate)", variant: "blue" as const }
  }, [headers])

  const cookieAssessment = useMemo(() => {
    if (!includeCookie) return { label: "Pas de cookie de session", variant: "slate" as const }
    const ok = cookieHttpOnly && cookieSecure && (cookieSameSite === "Lax" || cookieSameSite === "Strict")
    return ok
      ? { label: "Cookie sécurisé (HttpOnly, Secure, SameSite OK)", variant: "emerald" as const }
      : { label: "Cookie à sécuriser (vérifiez HttpOnly/Secure/SameSite)", variant: "amber" as const }
  }, [includeCookie, cookieHttpOnly, cookieSecure, cookieSameSite])

  const tracingAssessment = useMemo(() => {
    return includeRequestId
      ? { label: "Traçabilité: X-Request-ID présent", variant: "blue" as const }
      : { label: "Traçabilité absente", variant: "rose" as const }
  }, [includeRequestId])

  return (
    <div className="w-full max-w-3xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="text-sm text-slate-800 dark:text-slate-200">Explorateur d’en-têtes HTTP (réponse)</div>
        <div className="flex items-center gap-2 text-xs">
          <Pill variant="emerald">Bonnes pratiques</Pill>
          <Pill>Cache</Pill>
          <Pill>Cookies</Pill>
          <Pill>Traçabilité</Pill>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Content */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Contenu & format</div>
          <div className="flex flex-wrap gap-2">
            <button
              className={`px-2 py-1 rounded border text-xs ${
                contentType === "json"
                  ? "border-blue-500 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20"
                  : "border-slate-300 dark:border-slate-600"
              }`}
              onClick={() => setContentType("json")}
            >
              application/json
            </button>
            <button
              className={`px-2 py-1 rounded border text-xs ${
                contentType === "html"
                  ? "border-blue-500 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20"
                  : "border-slate-300 dark:border-slate-600"
              }`}
              onClick={() => setContentType("html")}
            >
              text/html
            </button>
            <button
              className={`px-2 py-1 rounded border text-xs ${
                contentType === "binary"
                  ? "border-blue-500 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20"
                  : "border-slate-300 dark:border-slate-600"
              }`}
              onClick={() => setContentType("binary")}
            >
              application/octet-stream
            </button>
          </div>

          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-3">Traçabilité</div>
          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={includeRequestId} onChange={(e) => setIncludeRequestId(e.target.checked)} />
            Inclure X-Request-ID
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={exposeRequestId} onChange={(e) => setExposeRequestId(e.target.checked)} />
            Access-Control-Expose-Headers: X-Request-ID
          </label>
        </div>

        {/* Cache */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Cache</div>
          <div className="flex flex-wrap gap-2">
            <button
              className={`px-2 py-1 rounded border text-xs ${
                cachePolicy === "public-600"
                  ? "border-blue-500 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20"
                  : "border-slate-300 dark:border-slate-600"
              }`}
              onClick={() => setCachePolicy("public-600")}
            >
              public, max-age=600
            </button>
            <button
              className={`px-2 py-1 rounded border text-xs ${
                cachePolicy === "public-3600"
                  ? "border-blue-500 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20"
                  : "border-slate-300 dark:border-slate-600"
              }`}
              onClick={() => setCachePolicy("public-3600")}
            >
              public, max-age=3600
            </button>
            <button
              className={`px-2 py-1 rounded border text-xs ${
                cachePolicy === "must-revalidate"
                  ? "border-blue-500 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20"
                  : "border-slate-300 dark:border-slate-600"
              }`}
              onClick={() => setCachePolicy("must-revalidate")}
            >
              must-revalidate
            </button>
            <button
              className={`px-2 py-1 rounded border text-xs ${
                cachePolicy === "no-store"
                  ? "border-blue-500 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20"
                  : "border-slate-300 dark:border-slate-600"
              }`}
              onClick={() => setCachePolicy("no-store")}
            >
              no-store
            </button>
            <button
              className={`px-2 py-1 rounded border text-xs ${
                cachePolicy === "private-0"
                  ? "border-blue-500 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20"
                  : "border-slate-300 dark:border-slate-600"
              }`}
              onClick={() => setCachePolicy("private-0")}
            >
              private, max-age=0
            </button>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={includeETag} onChange={(e) => setIncludeETag(e.target.checked)} />
            Inclure ETag (revalidation conditionnelle)
          </label>
        </div>

        {/* Cookie */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Cookie de session</div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={includeCookie} onChange={(e) => setIncludeCookie(e.target.checked)} />
            Inclure Set-Cookie (sid)
          </label>
          <div className={`grid grid-cols-2 gap-2 ${!includeCookie ? "opacity-50 pointer-events-none" : ""}`}>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={cookieHttpOnly}
                onChange={(e) => setCookieHttpOnly(e.target.checked)}
              />
              HttpOnly
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input type="checkbox" checked={cookieSecure} onChange={(e) => setCookieSecure(e.target.checked)} />
              Secure
            </label>
            <div className="col-span-2 flex items-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">SameSite</span>
              <select
                className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                value={cookieSameSite}
                onChange={(e) => setCookieSameSite(e.target.value as any)}
              >
                <option value="Lax">Lax</option>
                <option value="Strict">Strict</option>
                <option value="None">None</option>
              </select>
            </div>
          </div>
        </div>

        {/* Assessments */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Impact</div>
          <div className="flex flex-wrap gap-2">
            <Pill variant={cacheAssessment.variant}>{cacheAssessment.label}</Pill>
            <Pill variant={cookieAssessment.variant}>{cookieAssessment.label}</Pill>
            <Pill variant={tracingAssessment.variant}>{tracingAssessment.label}</Pill>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Astuce: pour des APIs, préférez JSON stable et incluez un identifiant de requête. Cookies de session doivent
            être HttpOnly + Secure, SameSite=Lax/Strict selon le cas.
          </div>
        </div>
      </div>

      {/* Headers Preview */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 bg-slate-50/60 dark:bg-slate-800/40">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Aperçu des en-têtes</div>
        <HeaderKV obj={headers} />
      </div>
    </div>
  )
}
