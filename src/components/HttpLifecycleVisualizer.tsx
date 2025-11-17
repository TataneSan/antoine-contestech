"use client"

import { useEffect, useMemo, useState } from "react"

type ResponsePreview = {
  status: number
  headers: Record<string, string>
  body: string
}

type Step = {
  id: number
  title: string
  caption: string
  accent?: "blue" | "emerald" | "rose" | "amber" | "slate"
  response?: ResponsePreview
}

type Scenario = "success" | "validation_error" | "server_error"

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
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs border whitespace-nowrap ${cls}`}>{children}</span>
  )
}

function CodeKV({ obj }: { obj: Record<string, string> }) {
  const entries = Object.entries(obj)
  if (!entries.length) return null
  return (
    <pre className="text-xs bg-slate-900/90 text-slate-50 rounded-md p-3 overflow-x-auto">
{entries.map(([k, v]) => `${k}: ${v}`).join("\n")}
    </pre>
  )
}

function CodeJSON({ text }: { text: string }) {
  return (
    <pre className="text-xs bg-slate-900/90 text-slate-50 rounded-md p-3 overflow-x-auto">{text}</pre>
  )
}

export function HttpLifecycleVisualizer() {
  const [scenario, setScenario] = useState<Scenario>("success")
  const [stepIndex, setStepIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1000)

  const steps: Step[] = useMemo(() => {
    const base: Step[] = [
      {
        id: 0,
        title: "Client → API",
        caption: "POST /signup (JSON) via proxy/load balancer",
        accent: "blue",
      },
      {
        id: 1,
        title: "Middleware",
        caption:
          "request-id, limiteur de débit, parsing JSON, auth (optionnel)",
      },
      {
        id: 2,
        title: "Validation",
        caption: "Schéma (ex. Zod) — email, mot de passe",
      },
    ]

    if (scenario === "validation_error") {
      return [
        ...base,
        {
          id: 3,
          title: "Réponse 422",
          caption:
            "Entrée invalide — JSON d’erreur stable avec correlationId",
          accent: "amber",
          response: {
            status: 422,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "X-Request-ID": "b3b0d2b1c45e",
            },
            body: JSON.stringify(
              {
                error: "invalid_input",
                message: "email invalide",
                correlationId: "b3b0d2b1c45e",
              },
              null,
              2
            ),
          },
        },
      ]
    }

    const afterValidationOk: Step[] = [
      {
        id: 3,
        title: "Contrôleur",
        caption: "Hachage du mot de passe (bcrypt/argon2)",
      },
      {
        id: 4,
        title: "DB",
        caption: "INSERT user et création de session",
      },
    ]

    if (scenario === "server_error") {
      return [
        ...base,
        ...afterValidationOk,
        {
          id: 5,
          title: "Erreur interne",
          caption:
            "Exception capturée → réponse JSON stable + journalisation",
          accent: "rose",
          response: {
            status: 500,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "X-Request-ID": "b3b0d2b1c45e",
            },
            body: JSON.stringify(
              {
                error: "server_error",
                message: "unexpected error",
                correlationId: "b3b0d2b1c45e",
              },
              null,
              2
            ),
          },
        },
      ]
    }

    // success
    return [
      ...base,
      ...afterValidationOk,
      {
        id: 5,
        title: "Réponse 201",
        caption:
          "JSON minimal + Set-Cookie sécurisé (session) + request-id",
        accent: "emerald",
        response: {
          status: 201,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Set-Cookie":
              "sid=abc123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000",
            "X-Request-ID": "b3b0d2b1c45e",
          },
          body: JSON.stringify({ id: "user_123" }, null, 2),
        },
      },
      {
        id: 6,
        title: "Proxy → Client",
        caption: "Transmission réponse + journaux corrélés",
        accent: "blue",
      },
    ]
  }, [scenario])

  useEffect(() => {
    if (!playing) return
    if (stepIndex >= steps.length - 1) {
      setPlaying(false)
      return
    }
    const t = setInterval(() => {
      setStepIndex((s) => Math.min(s + 1, steps.length - 1))
    }, speed)
    return () => clearInterval(t)
  }, [playing, stepIndex, steps.length, speed])

  // reset when scenario changes
  useEffect(() => {
    setStepIndex(0)
    setPlaying(false)
  }, [scenario])

  const current = steps[stepIndex]

  return (
    <div className="w-full max-w-3xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-slate-700 dark:text-slate-200">
          Cycle requête-réponse API
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Scénario:</span>
          <div className="flex gap-2">
            <button
              className={`px-2 py-1 rounded border ${
                scenario === "success"
                  ? "border-emerald-500 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/20"
                  : "border-slate-300 dark:border-slate-600"
              }`}
              onClick={() => setScenario("success")}
            >
              Succès (201)
            </button>
            <button
              className={`px-2 py-1 rounded border ${
                scenario === "validation_error"
                  ? "border-amber-500 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20"
                  : "border-slate-300 dark:border-slate-600"
              }`}
              onClick={() => setScenario("validation_error")}
            >
              Validation 422
            </button>
            <button
              className={`px-2 py-1 rounded border ${
                scenario === "server_error"
                  ? "border-rose-500 text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-900/20"
                  : "border-slate-300 dark:border-slate-600"
              }`}
              onClick={() => setScenario("server_error")}
            >
              Erreur 500
            </button>
          </div>
        </div>
      </div>

      {/* Stepper */}
      <div className="overflow-x-auto">
        <div className="min-w-[520px] grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(120px, 1fr))` }}>
          {steps.map((s, idx) => {
            const active = idx === stepIndex
            const done = idx < stepIndex
            const accent =
              s.accent === "emerald"
                ? "bg-emerald-500"
                : s.accent === "rose"
                ? "bg-rose-500"
                : s.accent === "amber"
                ? "bg-amber-500"
                : s.accent === "blue"
                ? "bg-blue-500"
                : "bg-slate-500"
            return (
              <div key={s.id} className="relative p-2">
                <div
                  className={`h-1 rounded ${done ? "bg-slate-400 dark:bg-slate-600" : "bg-slate-200 dark:bg-slate-700"}`}
                />
                <div className="absolute -top-2 left-2 flex items-center gap-2">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-medium text-white shadow ${accent} ${
                      active ? "ring-2 ring-offset-2 ring-blue-300 dark:ring-blue-700 ring-offset-white dark:ring-offset-slate-900" : ""
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div className={`text-xs ${active ? "font-semibold" : "text-slate-500 dark:text-slate-400"}`}>{s.title}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Current card */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Pill variant="blue">{current.title}</Pill>
          <Pill>Étape {stepIndex + 1} / {steps.length}</Pill>
          {current.response ? (
            <Pill variant={current.response.status >= 400 ? "rose" : "emerald"}>
              {current.response.status}
            </Pill>
          ) : null}
        </div>

        <div className="text-sm text-slate-700 dark:text-slate-200">{current.caption}</div>

        {current.response ? (
          <div className="grid md:grid-cols-2 gap-3 mt-2">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">En-têtes</div>
              <CodeKV obj={current.response.headers} />
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Corps</div>
              <CodeJSON text={current.response.body} />
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-600 dark:text-slate-300">
            Pas de réponse à cette étape.
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50"
          onClick={() => {
            setPlaying(false)
            setStepIndex((i) => Math.max(0, i - 1))
          }}
          disabled={stepIndex === 0}
        >
          ← Précédent
        </button>

        <button
          className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors"
          onClick={() => {
            if (stepIndex >= steps.length - 1) setStepIndex(0)
            setPlaying((p) => !p)
          }}
        >
          {playing ? "⏸ Pause" : stepIndex >= steps.length - 1 ? "↻ Recommencer" : "▶ Lecture"}
        </button>

        <button
          className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors disabled:opacity-50"
          onClick={() => {
            setPlaying(false)
            setStepIndex((i) => Math.min(steps.length - 1, i + 1))
          }}
          disabled={stepIndex === steps.length - 1}
        >
          Suivant →
        </button>

        <button
          className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors"
          onClick={() => {
            setPlaying(false)
            setStepIndex(0)
          }}
        >
          ↻ Reset
        </button>

        <div className="ml-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <span>Vitesse</span>
          <input
            type="range"
            min={200}
            max={2000}
            step={100}
            value={speed}
            onChange={(e) => setSpeed(parseInt(e.target.value))}
            className="w-32"
          />
          <span className="tabular-nums">{speed}ms</span>
        </div>
      </div>

      <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
        Bonnes pratiques: identifiant de requête, erreurs JSON stables, cookies sécurisés, fermeture gracieuse.
      </div>
    </div>
  )
}
