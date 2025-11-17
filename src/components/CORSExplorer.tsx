"use client"
/* eslint-disable react/no-unescaped-entities */

import React, { useMemo, useState } from "react"

type ServerPolicy = "public-wildcard" | "exact-allowlist" | "subdomain-wildcard"
type Method = "GET" | "POST" | "PUT" | "DELETE" | "PATCH" | "HEAD"
type CType = "text/plain" | "application/json" | "application/x-www-form-urlencoded" | "multipart/form-data"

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

function Code({ children }: { children: React.ReactNode }) {
  return (
    <pre className="text-xs bg-slate-900/90 text-slate-50 rounded-md p-3 overflow-x-auto leading-5">
      {children}
    </pre>
  )
}

function isSimpleMethod(m: Method) {
  return m === "GET" || m === "HEAD" || m === "POST"
}
function isSimpleContentType(ct: CType) {
  return ct === "text/plain" || ct === "application/x-www-form-urlencoded" || ct === "multipart/form-data"
}

function hostMatchesSubdomain(origin: string, base = "example.com") {
  try {
    const url = new URL(origin)
    return url.hostname === base || url.hostname.endsWith("." + base)
  } catch {
    return false
  }
}

export function CORSExplorer() {
  // Request parameters (simulated browser)
  const [origin, setOrigin] = useState("https://app.example.com")
  const [method, setMethod] = useState<Method>("POST")
  const [ctype, setCtype] = useState<CType>("application/json")
  const [customHeaderXAuth, setCustomHeaderXAuth] = useState(true)
  const [credentials, setCredentials] = useState(true)

  // Server policy (simulated API)
  const [policy, setPolicy] = useState<ServerPolicy>("exact-allowlist")
  const [allowMethods, setAllowMethods] = useState<(Method | "OPTIONS")[]>(["GET", "POST", "PUT", "DELETE", "OPTIONS"])
  const [allowHeaders, setAllowHeaders] = useState<string[]>(["Content-Type", "X-Auth-Token"])
  const [exposeHeaders, setExposeHeaders] = useState<string[]>(["X-Request-ID"])
  const [allowCredentials, setAllowCredentials] = useState(true)

  // Preflight detection
  const requiresPreflight = useMemo(() => {
    const customHeaderPresent = customHeaderXAuth
    const simple = isSimpleMethod(method) && isSimpleContentType(ctype) && !customHeaderPresent
    return !simple
  }, [method, ctype, customHeaderXAuth])

  type Decision = {
    allowed: boolean
    reason: string
    headers: Record<string, string>
  }

  function computeACAOHeader(): { value: string | null; allowedByPolicy: boolean; reason: string } {
    if (policy === "public-wildcard") {
      return { value: "*", allowedByPolicy: true, reason: "Politique: public (ACAO=*)" }
    }
    if (policy === "exact-allowlist") {
      const allow = origin === "https://app.example.com" || origin === "https://admin.example.com"
      return {
        value: allow ? origin : null,
        allowedByPolicy: allow,
        reason: allow ? "Origin sur liste blanche" : "Origin non autorisé",
      }
    }
    // subdomain wildcard
    const ok = hostMatchesSubdomain(origin, "example.com")
    return { value: ok ? origin : null, allowedByPolicy: ok, reason: ok ? "Sous-domaine autorisé" : "Hors domaine" }
  }

  function decidePreflight(): Decision {
    const h: Record<string, string> = {}
    // Browser sends: Origin, Access-Control-Request-Method, Access-Control-Request-Headers
    // Server must decide:
    // 1) If method allowed
    const methodAllowed = allowMethods.includes(method) && allowMethods.includes("OPTIONS")
    // 2) If headers allowed
    const requestedHeaders = ["Content-Type", ...(customHeaderXAuth ? ["X-Auth-Token"] : [])]
    const headersAllowed = requestedHeaders.every((hdr) =>
      allowHeaders.map((h) => h.toLowerCase()).includes(hdr.toLowerCase())
    )
    // 3) Decide ACAO and credentials
    const { value: acao, allowedByPolicy, reason: originReason } = computeACAOHeader()

    // Credentials constraint: if credentials requested, ACAO cannot be "*"
    const usingWildcard = acao === "*"
    const credentialsConstraintOK = !(credentials && usingWildcard)

    // Final decision
    const ok = methodAllowed && headersAllowed && allowedByPolicy && credentialsConstraintOK

    if (ok) {
      h["Access-Control-Allow-Methods"] = Array.from(new Set(["OPTIONS", ...allowMethods])).join(", ")
      h["Access-Control-Allow-Headers"] = requestedHeaders.join(", ")
      h["Vary"] = "Origin"
      h["Access-Control-Allow-Origin"] = credentials && usingWildcard ? "" : (acao || "")
      // If wildcard + credentials is invalid, echo origin instead (most servers implement echo)
      if (credentials && usingWildcard) {
        h["Access-Control-Allow-Origin"] = origin
      }
      if (allowCredentials) h["Access-Control-Allow-Credentials"] = "true"
      return { allowed: true, reason: "Preflight OK", headers: h }
    }

    const reasons: string[] = []
    if (!allowedByPolicy) reasons.push(originReason)
    if (!methodAllowed) reasons.push("Méthode non autorisée")
    if (!headersAllowed) reasons.push("En-têtes non autorisés")
    if (!credentialsConstraintOK) reasons.push('Credentials demandés mais ACAO="*" invalide → écho origin requis')
    return { allowed: false, reason: reasons.join("; "), headers: {} }
  }

  function decideActual(): Decision {
    const h: Record<string, string> = {}
    const { value: acao, allowedByPolicy, reason: originReason } = computeACAOHeader()
    const usingWildcard = acao === "*"
    const credentialsConstraintOK = !(credentials && usingWildcard)
    const ok = allowedByPolicy && credentialsConstraintOK

    if (ok) {
      h["Access-Control-Allow-Origin"] = credentials && usingWildcard ? origin : (acao || "")
      h["Vary"] = "Origin"
      if (allowCredentials && credentials) h["Access-Control-Allow-Credentials"] = "true"
      if (exposeHeaders.length) h["Access-Control-Expose-Headers"] = exposeHeaders.join(", ")
      return { allowed: true, reason: "Requête autorisée", headers: h }
    }
    const reasons: string[] = []
    if (!allowedByPolicy) reasons.push(originReason)
    if (!credentialsConstraintOK) reasons.push('Credentials demandés mais ACAO="*" invalide → écho origin requis')
    return { allowed: false, reason: reasons.join("; "), headers: {} }
  }

  const preflight = useMemo(() => (requiresPreflight ? decidePreflight() : null), [requiresPreflight, method, ctype, customHeaderXAuth, allowMethods, allowHeaders, allowCredentials, credentials, policy, origin])
  const actual = useMemo(() => decideActual(), [policy, origin, allowCredentials, credentials])

  // Status summary
  const status = useMemo(() => {
    if (requiresPreflight) {
      if (!preflight) return { label: "Preflight requis", variant: "amber" as const }
      return preflight.allowed
        ? { label: "Preflight: OK", variant: "emerald" as const }
        : { label: "Preflight: BLOQUÉ", variant: "rose" as const }
    }
    return { label: "Preflight non requis (simple)", variant: "blue" as const }
  }, [requiresPreflight, preflight])

  const finalStatus = useMemo(() => {
    return actual.allowed
      ? { label: "Requête: AUTORISÉE", variant: "emerald" as const }
      : { label: "Requête: BLOQUÉE", variant: "rose" as const }
  }, [actual])

  const requestHeadersPreview = useMemo(() => {
    const obj: Record<string, string> = { Origin: origin }
    if (requiresPreflight) {
      obj["Access-Control-Request-Method"] = method
      const reqH = ["Content-Type", ...(customHeaderXAuth ? ["X-Auth-Token"] : [])]
      if (reqH.length) obj["Access-Control-Request-Headers"] = reqH.join(", ")
    } else {
      if (ctype) obj["Content-Type"] = ctype
      if (customHeaderXAuth) obj["X-Auth-Token"] = "secret"
    }
    if (credentials) obj["Credentials"] = "include"
    return obj
  }, [origin, requiresPreflight, method, ctype, customHeaderXAuth, credentials])

  return (
    <div className="w-full max-w-4xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="text-sm text-slate-800 dark:text-slate-200">Explorateur CORS (Origin, Credentials, Preflight)</div>
        <div className="flex items-center gap-2 text-xs">
          <Pill variant={status.variant}>{status.label}</Pill>
          <Pill variant={finalStatus.variant}>{finalStatus.label}</Pill>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Client side */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Client (navigateur)</div>
          <div className="text-xs space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-24 text-slate-500">Origin</span>
              <select
                className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs flex-1"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
              >
                <option>https://app.example.com</option>
                <option>https://admin.example.com</option>
                <option>https://evil.com</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-24 text-slate-500">Méthode</span>
              <select
                className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                value={method}
                onChange={(e) => setMethod(e.target.value as Method)}
              >
                <option>GET</option>
                <option>POST</option>
                <option>PUT</option>
                <option>DELETE</option>
                <option>PATCH</option>
                <option>HEAD</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-24 text-slate-500">Content-Type</span>
              <select
                className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                value={ctype}
                onChange={(e) => setCtype(e.target.value as CType)}
              >
                <option>text/plain</option>
                <option>application/json</option>
                <option>application/x-www-form-urlencoded</option>
                <option>multipart/form-data</option>
              </select>
            </div>

            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={customHeaderXAuth} onChange={(e) => setCustomHeaderXAuth(e.target.checked)} />
              <span>En-tête personnalisé: X-Auth-Token</span>
            </label>

            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={credentials} onChange={(e) => setCredentials(e.target.checked)} />
              <span>Envoyer avec credentials (cookies/Authorization)</span>
            </label>
          </div>
        </div>

        {/* Server policy */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Serveur (API)</div>
          <div className="text-xs space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-28 text-slate-500">Politique</span>
              <select
                className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                value={policy}
                onChange={(e) => setPolicy(e.target.value as ServerPolicy)}
              >
                <option value="public-wildcard">Public (ACAO: *)</option>
                <option value="exact-allowlist">Liste blanche exacte (app/admin)</option>
                <option value="subdomain-wildcard">Sous-domaines *.example.com</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-28 text-slate-500">Allow-Credentials</span>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={allowCredentials} onChange={(e) => setAllowCredentials(e.target.checked)} />
                <span>{allowCredentials ? "true" : "false"}</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-28 text-slate-500">Allow-Methods</span>
              <div className="flex flex-wrap gap-1">
                {(["GET", "POST", "PUT", "DELETE", "PATCH", "HEAD", "OPTIONS"] as const).map((m) => {
                  const active = allowMethods.includes(m)
                  return (
                    <button
                      key={m}
                      className={`px-2 py-0.5 rounded border text-[11px] ${
                        active ? "border-blue-500 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20" : "border-slate-300 dark:border-slate-600"
                      }`}
                      onClick={() =>
                        setAllowMethods((prev) => (active ? prev.filter((x) => x !== m) : [...prev, m]))
                      }
                    >
                      {m}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <div className="text-slate-500 text-xs mb-1">Allow-Headers</div>
              <div className="flex flex-wrap gap-1">
                {["Content-Type", "X-Auth-Token", "Authorization"].map((h) => {
                  const active = allowHeaders.map((x) => x.toLowerCase()).includes(h.toLowerCase())
                  return (
                    <button
                      key={h}
                      className={`px-2 py-0.5 rounded border text-[11px] ${
                        active ? "border-blue-500 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20" : "border-slate-300 dark:border-slate-600"
                      }`}
                      onClick={() =>
                        setAllowHeaders((prev) =>
                          active ? prev.filter((x) => x.toLowerCase() !== h.toLowerCase()) : [...prev, h]
                        )
                      }
                    >
                      {h}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <div className="text-slate-500 text-xs mb-1">Expose-Headers</div>
              <div className="flex flex-wrap gap-1">
                {["X-Request-ID", "X-RateLimit-Remaining", "ETag"].map((h) => {
                  const active = exposeHeaders.map((x) => x.toLowerCase()).includes(h.toLowerCase())
                  return (
                    <button
                      key={h}
                      className={`px-2 py-0.5 rounded border text-[11px] ${
                        active ? "border-emerald-500 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/20" : "border-slate-300 dark:border-slate-600"
                      }`}
                      onClick={() =>
                        setExposeHeaders((prev) =>
                          active ? prev.filter((x) => x.toLowerCase() !== h.toLowerCase()) : [...prev, h]
                        )
                      }
                    >
                      {h}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Request / Response preview */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="flex items-center justify-between">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {requiresPreflight ? "Preflight (OPTIONS)" : "Requête (directe)"}
            </div>
            <Pill variant={status.variant}>{status.label}</Pill>
          </div>
          <Code>
{Object.entries(requestHeadersPreview).map(([k,v]) => `${k}: ${v}`).join("\n")}
          </Code>
          {requiresPreflight && preflight ? (
            <>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-2">Réponse préflight</div>
              {preflight.allowed ? (
                <Code>{Object.entries(preflight.headers).map(([k,v]) => `${k}: ${v}`).join("\n")}</Code>
              ) : (
                <div className="text-xs text-rose-600 dark:text-rose-400">{preflight.reason}</div>
              )}
            </>
          ) : null}
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="flex items-center justify-between">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Réponse finale</div>
            <Pill variant={finalStatus.variant}>{finalStatus.label}</Pill>
          </div>
          {actual.allowed ? (
            <Code>{Object.entries(actual.headers).map(([k,v]) => `${k}: ${v}`).join("\n")}</Code>
          ) : (
            <div className="text-xs text-rose-600 dark:text-rose-400">{actual.reason}</div>
          )}
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            Rappel: avec credentials, ne pas utiliser `Access-Control-Allow-Origin: *`. Faites écho de l’origine autorisée et ajoutez Vary: Origin.
          </div>
        </div>
      </div>

      <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
        Conseils: préférez listes blanches par origin, exposez les en-têtes utiles via Expose-Headers, et gardez les règles
        cohérentes côté proxy/API et app. Les en-têtes de requête personnalisés déclenchent un preflight.
      </div>
    </div>
  )
}
