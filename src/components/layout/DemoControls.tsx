import { useState } from 'react'
import { Check, ChevronDown, FlaskConical, RotateCcw, X } from 'lucide-react'
import { ALL_ROLES, useDemoStore, type BillingState, type DataState, type Plan } from '../../stores/demoStore'
import { USER_TYPES, matchUserType } from '../../lib/access'

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset className="mb-4">
      <legend className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/60">{label}</legend>
      <div className="flex flex-wrap gap-1">
        {options.map((o) => (
          <button
            key={o.v}
            type="button"
            aria-pressed={value === o.v}
            onClick={() => onChange(o.v)}
            className={`rounded-md px-2.5 py-1 text-xs transition-colors ${value === o.v ? 'bg-sky font-semibold text-navy' : 'bg-white/10 text-white hover:bg-white/20'}`}
          >
            {o.l}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

/**
 * Review-only panel (VITE_DEMO_TOOLS=true) to test the app as different user types:
 * user type presets, individual roles, plan, billing, account status and data states.
 * Compiled out of the production build.
 */
export default function DemoControls() {
  const [open, setOpen] = useState(false)
  const [rolesOpen, setRolesOpen] = useState(false)
  const s = useDemoStore()
  const current = matchUserType(s.roles)
  const summary = `${current?.label ?? 'Custom roles'} · ${s.plan}`

  return (
    // Sits above the non-dismissible "account deactivated" dialog so reviewers can switch it off.
    <div className={`no-print fixed bottom-4 left-4 ${s.deactivated ? 'z-[60]' : 'z-[45]'}`}>
      {open ? (
        <div role="dialog" aria-label="Demo controls" className="flex max-h-[calc(100vh-2rem)] w-[19rem] flex-col rounded-xl bg-navy text-white shadow-2xl animate-slide-in">
          <div className="flex items-center justify-between px-4 pb-3 pt-4">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <FlaskConical className="size-4 text-sky" /> Demo controls <span className="font-normal text-white/60">(sample data)</span>
            </span>
            <button onClick={() => setOpen(false)} aria-label="Close demo controls" className="rounded p-1 hover:bg-white/10"><X className="size-4" /></button>
          </div>

          <div className="overflow-y-auto px-4 pb-4">
            <fieldset className="mb-4">
              <legend className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/60">Test as</legend>
              <div className="space-y-1">
                {USER_TYPES.map((t) => {
                  const active = current?.id === t.id
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => s.set({ roles: t.roles })}
                      className={`flex w-full items-start gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors ${active ? 'bg-sky text-navy' : 'bg-white/10 hover:bg-white/20'}`}
                    >
                      <span className={`mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-full border ${active ? 'border-navy bg-navy' : 'border-white/50'}`}>
                        {active && <Check className="size-2.5 text-sky" strokeWidth={4} />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold">{t.label}</span>
                        <span className={`block text-[11px] leading-snug ${active ? 'text-navy/75' : 'text-white/60'}`}>{t.description}</span>
                      </span>
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={() => setRolesOpen((o) => !o)}
                aria-expanded={rolesOpen}
                className="mt-2 flex items-center gap-1 text-[11px] text-white/70 hover:text-white"
              >
                <ChevronDown className={`size-3.5 transition-transform ${rolesOpen ? 'rotate-180' : ''}`} />
                {current ? 'Pick roles one by one' : 'Custom roles'}
              </button>
              {rolesOpen && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {ALL_ROLES.map((r) => {
                    const on = s.roles.includes(r)
                    return (
                      <button key={r} type="button" role="checkbox" aria-checked={on} onClick={() => s.toggleRole(r)} className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] transition-colors ${on ? 'bg-sky font-semibold text-navy' : 'bg-white/10 hover:bg-white/20'}`}>
                        {on && <Check className="size-3" strokeWidth={3} />} {r}
                      </button>
                    )
                  })}
                </div>
              )}
              {s.roles.length === 0 && <p className="mt-1.5 text-[11px] text-premium">No roles - the user can only see public pages.</p>}
            </fieldset>

            <Seg<Plan> label="Plan" value={s.plan} onChange={(plan) => s.set({ plan })} options={[{ v: 'Standard', l: 'Standard' }, { v: 'Premium', l: 'Premium' }]} />
            <Seg<BillingState>
              label="Billing"
              value={s.billingState}
              onChange={(billingState) => s.set({ billingState })}
              options={[{ v: 'paid', l: 'Paid' }, { v: 'open-invoice', l: 'Open invoice' }, { v: 'restricted', l: 'Access restricted' }]}
            />
            <Seg<'active' | 'deactivated'>
              label="Account"
              value={s.deactivated ? 'deactivated' : 'active'}
              onChange={(v) => s.set({ deactivated: v === 'deactivated' })}
              options={[{ v: 'active', l: 'Active' }, { v: 'deactivated', l: 'Deactivated' }]}
            />
            <Seg<DataState>
              label="Data"
              value={s.dataState}
              onChange={(dataState) => s.set({ dataState })}
              options={[{ v: 'normal', l: 'Normal' }, { v: 'slow', l: 'Slow' }, { v: 'empty', l: 'Empty' }, { v: 'error', l: 'Error' }]}
            />

            <button onClick={s.reset} className="flex items-center gap-1.5 text-xs text-white/70 hover:text-white"><RotateCcw className="size-3.5" /> Reset to defaults</button>
            <p className="mt-3 border-t border-white/10 pt-3 text-[11px] leading-snug text-white/50">Review builds only. Hidden when VITE_DEMO_TOOLS is not "true". Real roles will come from Decisions.</p>
          </div>
        </div>
      ) : (
        <button onClick={() => setOpen(true)} aria-label={`Demo controls: testing as ${summary}`} className="flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-xs font-medium text-white shadow-lg hover:bg-navy-700">
          <FlaskConical className="size-4 shrink-0 text-sky" />
          <span>Demo controls</span>
          <span className="hidden max-w-40 truncate border-l border-white/20 pl-2 font-normal text-white/70 sm:inline">{summary}</span>
        </button>
      )}
    </div>
  )
}
