"use client"
import { useMemo, useState } from 'react'

type FlowStep = { title: string; caption?: string; from?: string; to?: string }

function Pills({ items, active, onSelect }:{items:string[], active:string, onSelect:(v:string)=>void}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it) => (
        <button
          key={it}
          onClick={() => onSelect(it)}
          className={`px-3 py-1.5 rounded-full text-sm border transition ${
            active === it
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white/80 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}
        >{it}</button>
      ))}
    </div>
  )
}

function FlowCards({ steps }:{steps:FlowStep[]}) {
  const [i, setI] = useState(0)
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2 px-0.5">
        <div className="flex gap-1">
          {steps.map((_, idx) => (
            <button key={idx} aria-label={`Étape ${idx+1}`} className={`h-1.5 w-6 rounded-full ${i===idx?'bg-blue-600':'bg-slate-300 dark:bg-slate-600'}`} onClick={() => setI(idx)} />
          ))}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">{i+1}/{steps.length}</div>
      </div>
      {/* Scroller horizontal sur mobile, grille compacte dès md */}
      <div className="-mx-1 px-1">
        <div className="md:hidden flex gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory">
          {steps.map((s, idx) => (
            <div
              key={idx}
              onClick={()=>setI(idx)}
              className={`snap-center shrink-0 w-[260px] rounded-md border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/70 backdrop-blur px-3 py-2 transition ring-1 ring-transparent ${i===idx?'ring-blue-500/40':''}`}
            >
              <div className="text-[13px] font-medium text-slate-800 dark:text-slate-100 truncate">{s.title}</div>
              {s.caption && <div className="text-[12px] text-slate-600 dark:text-slate-300 mt-0.5 break-words line-clamp-2">{s.caption}</div>}
              {(s.from||s.to) && (
                <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  {s.from && <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 whitespace-nowrap">{s.from}</span>}
                  {s.from && s.to && <span className="text-slate-400">→</span>}
                  {s.to && <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 whitespace-nowrap">{s.to}</span>}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="hidden md:grid gap-2 grid-cols-2 xl:grid-cols-3">
          {steps.map((s, idx) => (
            <div key={idx} onClick={()=>setI(idx)} className={`rounded-md border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/70 backdrop-blur px-3 py-2 transition ring-1 ring-transparent ${i===idx?'ring-blue-500/40':''}`}>
              <div className="text-[13px] font-medium text-slate-800 dark:text-slate-100 truncate">{s.title}</div>
              {s.caption && <div className="text-[12px] text-slate-600 dark:text-slate-300 mt-0.5 break-words line-clamp-2">{s.caption}</div>}
              {(s.from||s.to) && (
                <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  {s.from && <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 whitespace-nowrap">{s.from}</span>}
                  {s.from && s.to && <span className="text-slate-400">→</span>}
                  {s.to && <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 whitespace-nowrap">{s.to}</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AttackSwitch({ onAttack }:{onAttack:(k:string)=>void}) {
  const [k, setK] = useState('XSS')
  const change = (v:string) => { setK(v); onAttack(v) }
  const items = ['XSS','CSRF','Fixation','Token leak']
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-slate-600 dark:text-slate-300">Menace:</span>
      <Pills items={items} active={k} onSelect={change} />
    </div>
  )
}

function MiniCanvas({ variant }:{variant:'session'|'oauth'|'api'}) {
  // simple decorative gradient background differing by variant
  const bg = variant==='session' ? 'from-blue-500/20 to-cyan-500/20' : variant==='oauth' ? 'from-violet-500/20 to-fuchsia-500/20' : 'from-emerald-500/20 to-teal-500/20'
  return (
    <div className={`h-28 w-full rounded-md border border-slate-200 dark:border-slate-700 bg-gradient-to-r ${bg} relative overflow-hidden`}></div>
  )
}

export function AuthSecurityShowcase() {
  const tabs = ['Sessions', 'OAuth PKCE', 'APIs & JWT'] as const
  type Tab = typeof tabs[number]
  const [tab, setTab] = useState<Tab>('Sessions')
  const [attack, setAttack] = useState('XSS')

  const steps = useMemo(() => {
    if (tab === 'Sessions') {
      return [
        { title: 'POST /login', caption: 'Envoi des identifiants via HTTPS', from: 'Navigateur', to: 'Serveur' },
        { title: 'Set-Cookie: sid', caption: 'Cookie HttpOnly, Secure, SameSite=Lax', from: 'Serveur', to: 'Navigateur' },
        { title: 'GET /profile', caption: 'Cookie auto‑envoyé, contrôle de session', from: 'Navigateur', to: 'Serveur' },
        { title: 'Anti‑CSRF', caption: 'Jeton synchronisé côté serveur', from: 'Navigateur', to: 'Serveur' },
      ] as FlowStep[]
    }
    if (tab === 'OAuth PKCE') {
      return [
        { title: 'Authorize + code_verifier', caption: 'PKCE protège contre interception de code', from: 'App', to: 'IdP' },
        { title: 'Redirect callback', caption: 'state/nonce vérifiés', from: 'IdP', to: 'App' },
        { title: 'Token Exchange', caption: 'Échange code + verifier → tokens', from: 'App', to: 'IdP' },
        { title: 'Scopes minimes', caption: 'Principe du moindre privilège', from: 'App', to: 'API' },
      ]
    }
    return [
      { title: 'JWT court (≤15 min)', caption: 'exp, aud, iss stricts', from: 'Client', to: 'API' },
      { title: 'Rotation refresh', caption: 'Une seule utilisation, révocation', from: 'Client', to: 'IdP' },
      { title: 'BFF / Cookie HttpOnly', caption: 'Évite stockage JS des tokens', from: 'Client', to: 'BFF' },
      { title: 'Vérif. signature', caption: 'JWKS kid, alg autorisés', from: 'API', to: 'IdP' },
    ]
  }, [tab])

  return (
    <div className="space-y-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm w-full overflow-hidden">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Pills items={[...tabs]} active={tab} onSelect={(v)=>setTab(v as Tab)} />
        <AttackSwitch onAttack={setAttack} />
      </div>
      <div className="grid md:grid-cols-3 gap-4 w-full">
        <div className="md:col-span-2 space-y-3 min-w-0">
          <FlowCards steps={steps} />
          <div className="text-xs text-slate-600 dark:text-slate-400">
            Menace sélectionnée: <span className="font-medium text-slate-800 dark:text-slate-200">{attack}</span> —
            défenses proposées adaptées au scénario « {tab} ».
          </div>
        </div>
        <div className="space-y-2 min-w-0">
          <MiniCanvas variant={tab==='Sessions'?'session':tab==='OAuth PKCE'?'oauth':'api'} />
          <ul className="text-sm list-disc pl-5 text-slate-700 dark:text-slate-300">
            {tab==='Sessions' && (
              <>
                <li>Cookies: HttpOnly, Secure, SameSite=Lax</li>
                <li>Jeton CSRF synchronisé</li>
                <li>Régénération d’ID au login</li>
                <li>TTL court, invalidation au logout</li>
              </>
            )}
            {tab==='OAuth PKCE' && (
              <>
                <li>PKCE (S256), pas d’implicite</li>
                <li>state/nonce vérifiés</li>
                <li>Allowlist redirect stricte</li>
                <li>Scopes minimaux</li>
              </>
            )}
            {tab==='APIs & JWT' && (
              <>
                <li>Tokens courts, rotation refresh</li>
                <li>aud/iss/alg stricts (JWKS)</li>
                <li>BFF / pas de stockage persistant</li>
                <li>Révocation et logs</li>
              </>
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}
