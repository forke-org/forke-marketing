'use client'

/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import { AlertTriangle, Check, CircleCheck, Copy, FileJson, Inbox, Loader2, Plug, Plus, Server, Settings2 } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { Badge, Btn, Camera, Caret, DashSidebar, MiniCursor, Stage, Window, WIDE, at, show, typed, typingDone, useTimeline } from './kit'

/*
 * Screen recordings drawn in code, one per task the docs explain. Labels, buttons and events are the
 * dashboard's own, so what a reader watches here is what they'll click. Each loops while on screen.
 */

const W = 760

function Modal({ title, sub, on, children, className }: { title: string; sub?: string; on: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('absolute inset-0 z-20 flex items-start justify-center bg-black/55 pt-10 transition-opacity duration-300', on ? 'opacity-100' : 'pointer-events-none opacity-0')}>
      <div className={cn('w-[380px] rounded-xl border border-white/[0.1] bg-[#1a1918] p-4 shadow-2xl transition-transform duration-300', on ? 'translate-y-0' : 'translate-y-2', className)}>
        <p className="text-[13.5px] font-medium text-white">{title}</p>
        {sub && <p className="mt-0.5 text-[11px] leading-4 text-white/45">{sub}</p>}
        <div className="mt-3">{children}</div>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-2.5">
      <p className="mb-1 text-[10.5px] font-medium text-white/50">{label}</p>
      {children}
    </div>
  )
}

function Input({ children, focus, mono }: { children: React.ReactNode; focus?: boolean; mono?: boolean }) {
  return <div className={cn('flex h-7 items-center rounded-md border bg-white/[0.03] px-2 text-[11.5px] text-white/90', focus ? 'border-accent/60' : 'border-white/[0.1]', mono && 'font-mono text-[11px]')}>{children}</div>
}

function Segmented({ options, value }: { options: string[]; value: string }) {
  return (
    <div className="flex gap-1 rounded-md border border-white/[0.08] bg-black/20 p-0.5">
      {options.map((o) => (
        <span key={o} className={cn('flex h-6 flex-1 items-center justify-center rounded-[5px] text-[11px] transition-colors duration-300', o === value ? 'bg-white/[0.1] text-white' : 'text-white/45')}>
          {o}
        </span>
      ))}
    </div>
  )
}

function Dash({ url, active, children }: { url: string; active: string; children: React.ReactNode }) {
  return (
    <Window url={url} className="inset-x-6 top-5 bottom-5">
      <div className="relative flex h-full">
        <DashSidebar active={active} />
        <div className="relative min-w-0 flex-1 p-5">{children}</div>
      </div>
    </Window>
  )
}

function PageHead({ title, sub, action }: { title: string; sub: string; action: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-[16px] font-medium tracking-[-0.01em] text-white">{title}</p>
        <p className="mt-0.5 max-w-[360px] text-[11px] leading-4 text-white/45">{sub}</p>
      </div>
      {action}
    </div>
  )
}

// ---------------------------------------------------------------- API keys: create one, copy it once

export function ApiKeyDemo() {
  const [ref, t] = useTimeline(120)
  const modal = t >= 12 && t < 78
  const name = 'web-app production'
  const live = t >= 30
  const created = t >= 44
  const copied = t >= 60
  const added = t >= 80
  const cursor = at<[number, number]>([[0, [600, 330]], [6, [655, 62]], [14, [400, 128]], [26, [470, 178]], [32, [470, 224]], [38, [486, 284]], [52, [528, 190]], [64, [580, 246]], [74, [580, 246]]], t)
  return (
    <div ref={ref}>
      <Stage w={W} h={420} label="Creating a live API key in the Forke Mail dashboard and copying it, since it's shown only once">
        <Camera w={W} h={420} t={t} frames={[[0, WIDE], [46, { x: 420, y: 190, s: 1.55 }], [70, WIDE]]}>
          <Dash url="mail.forke.space/keys" active="API keys">
            <PageHead title="API keys" sub="Keys let your code send email and manage this project. Test keys never deliver." action={<Btn primary pressed={t >= 9 && t < 12}><Plus className="h-3 w-3" />Create API key</Btn>} />
            <div className="mt-4 overflow-hidden rounded-lg border border-white/[0.08] text-[11px]">
              <div className="grid grid-cols-[1.3fr_1fr_70px_100px] bg-white/[0.025] px-3 py-1.5 text-white/40"><span>Name</span><span>Key</span><span>Mode</span><span>Permission</span></div>
              {added && (
                <div className="grid animate-[docs-in_0.35s_ease-out] grid-cols-[1.3fr_1fr_70px_100px] items-center border-t border-white/[0.05] bg-accent/[0.05] px-3 py-2">
                  <span className="text-white/85">{name}</span><span className="font-mono text-white/45">fm_live_7Hq2…</span><span><Badge tone="green">Live</Badge></span><span className="text-white/55">Sending access</span>
                </div>
              )}
              <div className="grid grid-cols-[1.3fr_1fr_70px_100px] items-center border-t border-white/[0.05] px-3 py-2">
                <span className="text-white/85">web-app staging</span><span className="font-mono text-white/45">fm_test_3a1c…</span><span><Badge tone="neutral">Test</Badge></span><span className="text-white/55">Full access</span>
              </div>
            </div>
            <Modal title={created ? 'Your new API key' : 'Create API key'} on={modal}>
              {!created ? (
                <>
                  <Field label="Name">
                    <Input focus={t >= 14 && t < 26}>{typed(name, t, 15, 2) || <span className="text-white/25">{name}</span>}{t >= 14 && t < 26 && <Caret />}</Input>
                  </Field>
                  <Field label="Mode"><Segmented options={['Test', 'Live']} value={live ? 'Live' : 'Test'} /></Field>
                  <Field label="Permission"><Segmented options={['Full access', 'Sending access']} value={t >= 35 ? 'Sending access' : 'Full access'} /></Field>
                  <div className="mt-3 flex justify-end gap-1.5"><Btn>Cancel</Btn><Btn primary pressed={t >= 40 && t < 43}>Create API key</Btn></div>
                </>
              ) : (
                <>
                  <div className="mb-2 flex items-center gap-1.5 rounded-md border border-amber-400/25 bg-amber-400/[0.06] px-2 py-1.5 text-[10.5px] text-amber-100/90">
                    <AlertTriangle className="h-3 w-3" /> Copy it now. It won&apos;t be shown again.
                  </div>
                  <div className="flex gap-1.5">
                    <div className="flex h-8 flex-1 items-center rounded-md border border-accent/40 bg-black/30 px-2 font-mono text-[11px] text-white">fm_live_7Hq2pX9cLr4Nw8…</div>
                    <Btn pressed={t >= 58 && t < 61} className="h-8">{copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}{copied ? 'Copied' : 'Copy'}</Btn>
                  </div>
                  <p className="mt-2 text-[10.5px] text-white/45">Use it as <span className="font-mono text-white/70">FORKE_MAIL_API_KEY</span> in your server&apos;s environment.</p>
                  <div className="mt-3 flex justify-end"><Btn primary pressed={t >= 74 && t < 77}>Done</Btn></div>
                </>
              )}
            </Modal>
          </Dash>
          <MiniCursor x={cursor[0]} y={cursor[1]} press={(t >= 9 && t < 12) || (t >= 28 && t < 30) || (t >= 33 && t < 35) || (t >= 40 && t < 43) || (t >= 58 && t < 61) || (t >= 74 && t < 77)} show={t >= 4 && t < 84} />
        </Camera>
      </Stage>
    </div>
  )
}

// ---------------------------------------------------------------- webhooks: add an endpoint, keep the secret, see deliveries

const HOOK_EVENTS: [string, string[]][] = [
  ['Delivery', ['email.sent', 'email.delivered', 'email.bounced', 'email.complained']],
  ['Engagement', ['email.opened', 'email.clicked', 'email.unsubscribed']],
]
const TICKED: Record<string, number> = { 'email.delivered': 28, 'email.bounced': 31, 'email.complained': 34, 'email.opened': 37 }

export function WebhookDemo() {
  const [ref, t] = useTimeline(130)
  const url = 'https://acme.com/webhooks/email'
  const form = t >= 10 && t < 46
  const secret = t >= 46 && t < 74
  const listed = t >= 74
  const deliveries = [
    { at: 80, ev: 'email.delivered', code: 200 },
    { at: 88, ev: 'email.opened', code: 200 },
    { at: 96, ev: 'email.bounced', code: 200 },
  ]
  return (
    <div ref={ref}>
      <Stage w={W} h={430} label="Adding a webhook: choosing events, copying the signing secret, then watching signed deliveries arrive">
        <Camera w={W} h={430} t={t} frames={[[0, WIDE], [50, { x: 420, y: 160, s: 1.5 }], [72, WIDE], [82, { x: 470, y: 270, s: 1.35 }], [112, WIDE]]}>
          <Dash url="mail.forke.space/webhooks" active="Webhooks">
            <PageHead title="Webhooks" sub="Signed HTTPS callbacks for delivery events and contact changes, retried with backoff until they succeed." action={<Btn primary pressed={t >= 7 && t < 10}><Plus className="h-3 w-3" />Add webhook</Btn>} />
            <div className={show(listed, 'mt-4 rounded-lg border border-white/[0.08] p-3 text-[11px]')}>
              <div className="flex items-center gap-2">
                <span className="font-mono text-white/85">{url}</span>
                <span className="ml-auto flex flex-wrap gap-1">{['email.delivered', 'email.bounced', 'email.complained', 'email.opened'].map((e) => <span key={e} className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9.5px] text-white/55">{e}</span>)}</span>
              </div>
              <p className="mt-3 mb-1 text-[10px] font-medium text-white/40">Recent deliveries</p>
              {deliveries.map((d) =>
                t >= d.at ? (
                  <div key={d.ev} className="flex animate-[docs-in_0.3s_ease-out] items-center gap-2 border-t border-white/[0.05] py-1.5 font-mono text-[10.5px]">
                    <span className="text-sky-300/80">POST</span><span className="text-white/75">{d.ev}</span>
                    <span className="text-white/30">Webhook-Signature: v1=4f9c…</span>
                    <span className="ml-auto text-emerald-300/90">{d.code}</span>
                  </div>
                ) : null,
              )}
            </div>
            <Modal title="Add webhook" sub="We POST signed JSON to this URL whenever one of the chosen events happens." on={form} className="w-[420px]">
              <Field label="Endpoint URL">
                <Input focus={t >= 12 && t < 26} mono>{typed(url, t, 13, 3) || <span className="text-white/25">https://example.com/webhooks/email</span>}{t >= 12 && t < 26 && <Caret />}</Input>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                {HOOK_EVENTS.map(([group, evs]) => (
                  <div key={group}>
                    <p className="mb-1 text-[10px] font-medium text-white/40">{group}</p>
                    {evs.map((e) => {
                      const on = TICKED[e] != null && t >= TICKED[e]
                      return (
                        <p key={e} className="flex items-center gap-1.5 py-[2px] font-mono text-[10.5px] text-white/70">
                          <span className={cn('grid h-3 w-3 place-items-center rounded-[3px] border transition-colors duration-200', on ? 'border-accent bg-accent text-black' : 'border-white/25')}>{on && <Check className="h-2 w-2" />}</span>
                          {e}
                        </p>
                      )
                    })}
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-end gap-1.5"><Btn>Cancel</Btn><Btn primary pressed={t >= 42 && t < 45}>Add webhook</Btn></div>
            </Modal>
            <Modal title="Signing secret" on={secret}>
              <div className="mb-2 flex items-center gap-1.5 rounded-md border border-amber-400/25 bg-amber-400/[0.06] px-2 py-1.5 text-[10.5px] text-amber-100/90">
                <AlertTriangle className="h-3 w-3" /> Copy this secret now. It won&apos;t be shown again.
              </div>
              <div className="flex gap-1.5">
                <div className="flex h-8 flex-1 items-center rounded-md border border-accent/40 bg-black/30 px-2 font-mono text-[11px] text-white">4f9c27d1e8b35a0c9e17…</div>
                <Btn className="h-8" pressed={t >= 60 && t < 63}>{t >= 62 ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}{t >= 62 ? 'Copied' : 'Copy'}</Btn>
              </div>
              <p className="mt-2 text-[10.5px] leading-4 text-white/45">Requests are signed as <span className="font-mono text-white/70">v1=HMAC-SHA256(id.timestamp.body)</span> in the <span className="font-mono text-white/70">Webhook-Signature</span> header.</p>
              <div className="mt-3 flex justify-end"><Btn primary pressed={t >= 70 && t < 73}>Done</Btn></div>
            </Modal>
          </Dash>
          <MiniCursor
            x={at([[0, 600], [5, 655], [12, 470], [27, 430], [29, 430], [32, 430], [35, 430], [37, 560], [41, 610], [56, 610], [66, 600]], t)}
            y={at([[0, 330], [5, 62], [12, 150], [27, 205], [29, 220], [32, 235], [35, 250], [37, 205], [41, 316], [56, 190], [66, 262]], t)}
            press={(t >= 7 && t < 10) || [28, 31, 34, 37].some((k) => t >= k && t < k + 2) || (t >= 42 && t < 45) || (t >= 60 && t < 63) || (t >= 70 && t < 73)}
            show={t >= 3 && t < 76}
          />
        </Camera>
      </Stage>
    </div>
  )
}

// ---------------------------------------------------------------- templates: variables filled in the preview

export function TemplateDemo() {
  const [ref, t] = useTimeline(110)
  const subject = 'Your code is {{code}}'
  const filled = t >= 52
  const saved = t >= 82
  const v = (name: string, value: string) => (filled ? <mark className="rounded bg-accent/20 px-0.5 text-accent-text transition-colors">{value}</mark> : <span className="font-mono text-[10px] text-accent-text/80">{`{{${name}}}`}</span>)
  return (
    <div ref={ref}>
      <Stage w={W} h={430} label="Editing an email template with variables and watching the preview fill them in">
        <Camera w={W} h={430} t={t} frames={[[0, WIDE], [54, { x: 560, y: 230, s: 1.5 }], [78, WIDE]]}>
          <Dash url="mail.forke.space/templates/edit" active="Templates">
            <div className="flex items-center justify-between">
              <p className="text-[16px] font-medium text-white">Sign-in code</p>
              <span className="flex items-center gap-2">
                {saved && <span className="animate-[docs-in_0.3s_ease-out] text-[10.5px] text-emerald-300/90"><CircleCheck className="mr-1 inline h-3 w-3" />Saved</span>}
                <Btn primary pressed={t >= 79 && t < 82}>Save template</Btn>
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <Field label="Type"><Segmented options={['Transactional', 'Marketing']} value="Transactional" /></Field>
                <Field label="Subject">
                  <Input focus={t >= 6 && t < 20}>{typed(subject, t, 7, 2) || <span className="text-white/25">Subject</span>}{t >= 6 && t < 20 && <Caret />}</Input>
                </Field>
                <Field label="HTML">
                  <pre className="h-[150px] overflow-hidden rounded-md border border-white/[0.1] bg-black/30 p-2 font-mono text-[10px] leading-[1.6] text-white/60">
                    {typed('<p>Hi {{name}},</p>\n<p>Your sign-in code is:</p>\n<p style="font-size:26px">{{code}}</p>\n<p>It expires in 10 minutes.</p>', t, 20, 6)}
                    {t >= 20 && t < 46 && <Caret />}
                  </pre>
                </Field>
              </div>
              <div>
                <p className="mb-1 flex items-center justify-between text-[10.5px] font-medium text-white/50">
                  Preview <span className="font-mono text-[9.5px] text-white/35">{filled ? 'name: Ada · code: 482913' : 'sample data'}</span>
                </p>
                <div className="h-[205px] rounded-md bg-white p-3 text-[11px] leading-5 text-neutral-800">
                  <p className="text-[10px] text-neutral-500">Subject: {t >= 20 ? <>Your code is {v('code', '482913')}</> : null}</p>
                  {t >= 26 && <p className="mt-2">Hi {v('name', 'Ada')},</p>}
                  {t >= 32 && <p>Your sign-in code is:</p>}
                  {t >= 38 && <p className="text-[20px] font-semibold tracking-[0.2em]">{v('code', '482913')}</p>}
                  {t >= 44 && <p className="text-neutral-500">It expires in 10 minutes.</p>}
                </div>
              </div>
            </div>
          </Dash>
          <MiniCursor x={at([[0, 600], [74, 640]], t)} y={at([[0, 330], [74, 62]], t)} press={t >= 79 && t < 82} show={t >= 72 && t < 90} />
        </Camera>
      </Stage>
    </div>
  )
}

// ---------------------------------------------------------------- test mode and live mode, side by side

export function TestModeDemo() {
  const [ref, t] = useTimeline(100)
  const testDone = t >= 22
  const liveDone = t >= 48
  const inbox = t >= 58
  return (
    <div ref={ref}>
      <Stage w={W} h={400} label="The same send with a test key is stored and never delivered; with a live key it reaches the inbox">
        <Camera w={W} h={400} t={t} frames={[[0, WIDE], [20, { x: 200, y: 230, s: 1.4 }], [36, { x: 560, y: 230, s: 1.4 }], [64, WIDE]]}>
          {[
            { key: 'fm_test_3a1c…', left: 24, done: testDone, from: 6 },
            { key: 'fm_live_7Hq2…', left: 392, done: liveDone, from: 32 },
          ].map((c, i) => (
            <Window key={c.key} title={i === 0 ? 'Test key' : 'Live key'} dark className="top-8 h-[260px] w-[344px]" style={{ left: c.left }}>
              <div className="p-3.5 font-mono text-[10.5px] leading-[1.7]">
                <p className="text-white/40">POST /api/transactional</p>
                <p className="text-white/70">Authorization: Bearer <span className={i === 0 ? 'text-white' : 'text-accent-text'}>{c.key}</span></p>
                <p className="text-white/55">{'{ "to": "ada@example.com", "subject": "Hello" }'}</p>
                <div className={show(t >= c.from + 6, 'mt-3 rounded-md border border-white/[0.07] bg-white/[0.02] p-2.5')}>
                  {!c.done ? (
                    <p className="flex items-center gap-1.5 text-white/45"><Loader2 className="h-3 w-3 animate-spin" />sending…</p>
                  ) : i === 0 ? (
                    <>
                      <p className="text-emerald-300/90">202 Accepted</p>
                      <p className="text-white/70">{'"status": "test"'}</p>
                      <p className="mt-1.5 flex items-center gap-1.5 font-sans text-[11px]"><Badge tone="neutral">Test</Badge><span className="text-white/55">Stored, not delivered</span></p>
                    </>
                  ) : (
                    <>
                      <p className="text-emerald-300/90">202 Accepted</p>
                      <p className="text-white/70">{'"status": "queued"'}</p>
                      <p className="mt-1.5 flex items-center gap-1.5 font-sans text-[11px]"><Badge tone="green">Delivered</Badge><span className="text-white/55">to ada@example.com</span></p>
                    </>
                  )}
                </div>
              </div>
            </Window>
          ))}
          <div className={show(inbox, 'absolute right-6 bottom-6 flex w-[300px] items-center gap-2.5 rounded-xl border border-white/[0.1] bg-[#1c1b1a] p-3 shadow-2xl')}>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.06] text-white/70"><Inbox className="h-4 w-4" /></span>
            <span className="min-w-0 text-[11.5px]">
              <span className="block text-white/85">Acme · Hello</span>
              <span className="block truncate text-white/45">Only the live send reached the inbox.</span>
            </span>
          </div>
        </Camera>
      </Stage>
    </div>
  )
}

// ---------------------------------------------------------------- Claude Code: add the server, sign in, use it

const CC = [
  { at: 4, cps: 4, cmd: 'claude mcp add --transport http forke-mail https://mail.forke.space/mcp', out: [[2, 'Added HTTP MCP server forke-mail with URL: https://mail.forke.space/mcp to local config']] },
  { at: 34, cps: 2, cmd: 'claude', out: [] },
] as const

export function ClaudeCodeDemo() {
  const [ref, t] = useTimeline(130)
  const inApp = t >= 42
  const steps = [
    { at: 46, text: '> /mcp', tone: 'text-white/85' },
    { at: 52, text: '  forke-mail · needs sign-in → opening mail.forke.space…', tone: 'text-amber-200/80' },
    { at: 64, text: '  ✓ forke-mail connected · project Acme · 23 tools', tone: 'text-emerald-300/90' },
    { at: 74, text: '> Send me a test email from Acme', tone: 'text-white/85' },
    { at: 82, text: '  ⏺ forke-mail · send_email (to: ada@acme.com, test key)', tone: 'text-white/55' },
    { at: 92, text: '  ✓ Accepted · id 5f1c2e7a · status test (stored, not delivered)', tone: 'text-emerald-300/90' },
  ]
  return (
    <div ref={ref}>
      <Stage w={W} h={400} label="Adding Forke Mail to Claude Code with one command, signing in, then asking it to send a test email">
        <Camera w={W} h={400} t={t} frames={[[0, WIDE], [62, { x: 330, y: 300, s: 1.35 }], [100, WIDE]]}>
          <Window title="~/acme-app — zsh" dark className="inset-x-10 top-8 bottom-8">
            <div className="flex h-full flex-col justify-end overflow-hidden px-5 py-4 font-mono text-[11.5px] leading-[1.8]">
              {CC.map((c, i) => {
                if (t < c.at) return null
                const done = typingDone(c.cmd, c.at, c.cps)
                return (
                  <div key={i}>
                    <div className="text-white/90">
                      <span className="text-accent">❯</span> {typed(c.cmd, t, c.at, c.cps)}
                      {t < done ? <Caret /> : null}
                    </div>
                    {c.out.map(([d, line], k) => (t >= done + d ? <div key={k} className="animate-[docs-in_0.25s_ease-out] text-white/45">{line}</div> : null))}
                  </div>
                )
              })}
              {inApp && (
                <div className="mt-2 animate-[docs-in_0.3s_ease-out] rounded-lg border border-white/[0.08] px-3 py-2">
                  {steps.map((s) => (t >= s.at ? <div key={s.at} className={cn('animate-[docs-in_0.25s_ease-out] whitespace-pre', s.tone)}>{s.text}</div> : null))}
                </div>
              )}
            </div>
          </Window>
        </Camera>
      </Stage>
    </div>
  )
}

// ---------------------------------------------------------------- Cursor, VS Code and others: the settings file

export function EditorMcpDemo() {
  const [ref, t] = useTimeline(110)
  const json = '{\n  "mcpServers": {\n    "forke-mail": { "url": "https://mail.forke.space/mcp" }\n  }\n}'
  const saved = t >= 34
  const state = t < 40 ? 'off' : t < 58 ? 'login' : 'on'
  return (
    <div ref={ref}>
      <Stage w={W} h={410} label="Adding Forke Mail to an editor's MCP settings file, signing in, and seeing its tools turn on">
        <Camera w={W} h={410} t={t} frames={[[0, WIDE], [8, { x: 230, y: 170, s: 1.35 }], [36, WIDE], [56, { x: 560, y: 190, s: 1.45 }], [84, WIDE]]}>
          <Window title="acme-app" className="inset-x-6 top-5 bottom-5">
            <div className="flex h-full">
              <div className="w-[150px] shrink-0 border-r border-white/[0.06] p-2 text-[10.5px] text-white/50">
                <p className="mb-1 text-[9px] tracking-wide text-white/30 uppercase">Explorer</p>
                <p>▾ .cursor</p>
                <p className="flex items-center gap-1 rounded bg-white/[0.06] py-0.5 pl-3 text-white"><FileJson className="h-3 w-3 text-amber-200/80" />mcp.json</p>
                <p>▸ src</p>
                <p>.env</p>
                <p>package.json</p>
              </div>
              <div className="min-w-0 flex-1 border-r border-white/[0.06]">
                <div className="flex h-7 items-center gap-1.5 border-b border-white/[0.06] px-3 text-[10.5px] text-white/70">
                  <FileJson className="h-3 w-3 text-amber-200/80" />mcp.json {!saved && t > 6 && <span className="h-1.5 w-1.5 rounded-full bg-white/60" />}
                </div>
                <pre className="p-3 font-mono text-[11px] leading-[1.7] text-white/75">
                  {typed(json, t, 6, 4)}
                  {t >= 6 && t < 32 && <Caret />}
                </pre>
              </div>
              <div className="w-[230px] shrink-0 p-3">
                <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-white/85"><Settings2 className="h-3.5 w-3.5 text-white/50" />MCP servers</p>
                <div className={show(saved, 'mt-3 rounded-lg border border-white/[0.08] p-2.5')}>
                  <p className="flex items-center gap-2 text-[11.5px] text-white">
                    <span className={cn('h-2 w-2 rounded-full transition-colors duration-500', state === 'on' ? 'bg-emerald-400' : state === 'login' ? 'bg-amber-400' : 'bg-white/30')} />
                    forke-mail
                    <span className="ml-auto text-[10px] text-white/40">{state === 'on' ? '23 tools' : state === 'login' ? 'Needs sign-in' : 'Starting…'}</span>
                  </p>
                  {state === 'login' && <Btn primary pressed={t >= 52 && t < 55} className="mt-2 w-full">Sign in</Btn>}
                  {state === 'on' && (
                    <div className="mt-2 flex animate-[docs-in_0.3s_ease-out] flex-wrap gap-1">
                      {['get_account', 'send_email', 'create_api_key', 'list_domains', 'add_domain', '+18'].map((x) => (
                        <span key={x} className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9.5px] text-white/55">{x}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className={show(state === 'on' && t >= 66, 'mt-3 flex items-center gap-1.5 text-[10.5px] text-white/55')}>
                  <Plug className="h-3 w-3 text-accent-text" /> Ask your agent: &ldquo;Set up Forke Mail in this project.&rdquo;
                </div>
              </div>
            </div>
          </Window>
          <MiniCursor x={at([[0, 640], [46, 640]], t)} y={at([[0, 330], [46, 186]], t)} press={t >= 52 && t < 55} show={t >= 44 && t < 62} />
        </Camera>
      </Stage>
    </div>
  )
}

// ---------------------------------------------------------------- adding a DKIM record at a DNS provider

export function DnsProviderDemo() {
  const [ref, t] = useTimeline(120)
  const name = 'abc123._domainkey'
  const target = 'abc123.dkim.amazonses.com'
  const dnsOnly = t >= 44
  const saved = t >= 56
  return (
    <div ref={ref}>
      <Stage w={W} h={420} label="Adding a DKIM CNAME record at a DNS provider: only the name part, and proxying turned off">
        <Camera w={W} h={420} t={t} frames={[[0, WIDE], [10, { x: 300, y: 150, s: 1.45 }], [40, { x: 560, y: 150, s: 1.6 }], [54, WIDE], [70, { x: 380, y: 290, s: 1.35 }], [96, WIDE]]}>
          <Window url="your DNS provider · acme.com · DNS records" className="inset-x-6 top-5 bottom-5">
            <div className="h-full p-5">
              <div className="flex items-center justify-between">
                <p className="text-[15px] font-medium text-white">DNS records for acme.com</p>
                <Btn>Add record</Btn>
              </div>
              <div className="mt-3 rounded-lg border border-accent/30 bg-white/[0.02] p-3">
                <div className="grid grid-cols-[90px_1fr_1.4fr_120px] gap-2 text-[10px] font-medium text-white/45"><span>Type</span><span>Name</span><span>Target</span><span>Proxy</span></div>
                <div className="mt-1 grid grid-cols-[90px_1fr_1.4fr_120px] items-center gap-2">
                  <Input>CNAME</Input>
                  <Input focus={t >= 10 && t < 22} mono>{typed(name, t, 11, 2)}{t >= 10 && t < 22 && <Caret />}</Input>
                  <Input focus={t >= 24 && t < 38} mono>{typed(target, t, 25, 2.5)}{t >= 24 && t < 38 && <Caret />}</Input>
                  <span className="flex items-center gap-1.5 text-[10.5px] text-white/70">
                    <span className={cn('relative h-4 w-7 rounded-full transition-colors duration-300', dnsOnly ? 'bg-white/20' : 'bg-accent')}>
                      <span className={cn('absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all duration-300', dnsOnly ? 'left-0.5' : 'left-[14px]')} />
                    </span>
                    {dnsOnly ? 'DNS only' : 'Proxied'}
                  </span>
                </div>
                <p className={show(t >= 16 && t < 40, 'mt-2 text-[10.5px] text-amber-100/80')}>Enter only the part before your domain. The provider adds <span className="font-mono">.acme.com</span> for you.</p>
                <div className="mt-2.5 flex justify-end gap-1.5"><Btn>Cancel</Btn><Btn primary pressed={t >= 52 && t < 55}>Save</Btn></div>
              </div>
              <div className="mt-3 overflow-hidden rounded-lg border border-white/[0.08] text-[10.5px]">
                {[
                  ['TXT', '@', 'v=spf1 include:amazonses.com ~all'],
                  ['TXT', '_dmarc', 'v=DMARC1; p=none;'],
                ].map(([ty, n, v]) => (
                  <div key={n} className="grid grid-cols-[60px_150px_1fr] border-t border-white/[0.05] px-3 py-2 font-mono first:border-0"><span className="text-white/45">{ty}</span><span className="text-white/80">{n}</span><span className="truncate text-white/50">{v}</span></div>
                ))}
                {saved && (
                  <div className="grid animate-[docs-in_0.35s_ease-out] grid-cols-[60px_150px_1fr_auto] items-center border-t border-white/[0.05] bg-accent/[0.05] px-3 py-2 font-mono">
                    <span className="text-white/45">CNAME</span><span className="text-white/80">{name}</span><span className="truncate text-white/50">{target}</span><Badge tone="neutral">DNS only</Badge>
                  </div>
                )}
              </div>
              <div className={show(t >= 74, 'mt-3 flex items-center gap-2 text-[11px] text-white/55')}>
                <Server className="h-3.5 w-3.5 text-white/40" /> Back in Forke Mail, press <b className="font-medium text-white/80">Check now</b> on the domain to see it found.
              </div>
            </div>
          </Window>
          <MiniCursor x={at([[0, 600], [40, 620], [50, 668]], t)} y={at([[0, 330], [40, 132], [50, 172]], t)} press={(t >= 42 && t < 44) || (t >= 52 && t < 55)} show={t >= 38 && t < 60} />
        </Camera>
      </Stage>
    </div>
  )
}
