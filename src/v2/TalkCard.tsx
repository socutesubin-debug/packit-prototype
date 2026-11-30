/*
 * 현지어 카드(비교안) — 보여주기 + 🔊 읽어 주기 + 직접 쓰기(한→일) + 🎤 상대 말 듣기(일→한)
 * 카드 위쪽은 '내 말', 맨 아래 마이크는 '상대(점원·기사)의 차례'.
 * 제품 현지어 카드와 매장 주소 카드가 같이 쓴다.
 */
import { AnimatePresence, motion } from 'motion/react'
import { Loader2, Mic, PencilLine, Volume2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { translate, useListen, useSpeak } from './speech'
import { C, CenterCard, MOTION } from './ui'

/** say: 소리로 읽을 문장(없으면 ja). 주소처럼 화면엔 따로 크게 쓰고 읽을 땐 붙여 읽을 때 */
export type Line = { ko: string; ja: string; say?: string }

/** 스크린샷 확인용: ?langdemo=1 이면 점원 대답 예시를 미리 채움(실제 동작 아님) */
const DEMO = typeof location !== 'undefined' && new URLSearchParams(location.search).get('langdemo') === '1'
/** 스크린샷 확인용: ?langdemo=listen 이면 듣는 중 화면 */
const DEMO_LISTEN = typeof location !== 'undefined' && new URLSearchParams(location.search).get('langdemo') === 'listen'

export function TalkCard({ label, lines, context, children, onClose }: { label: string; lines: Line[]; context: string; children?: ReactNode; onClose: () => void }) {
  const [list, setList] = useState(lines)
  const [i, setI] = useState(0)
  const line = list[i]
  const { speak, speaking } = useSpeak()
  const [writing, setWriting] = useState(false)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [reply, setReply] = useState<{ ja: string; ko: string | null } | null>(DEMO ? { ja: '2階の奥にございます。ご案内しましょうか。', ko: '2층 안쪽에 있어요. 안내해 드릴까요?' } : null)
  const listen = useListen(async (ja) => {
    setReply({ ja, ko: null })
    const ko = await translate(ja, 'ko', context).catch(() => null)
    setReply({ ja, ko: ko ?? '' })
  }, DEMO_LISTEN)

  const write = async () => {
    const t = draft.trim()
    if (!t) return
    setBusy(true)
    setNote('')
    const ja = await translate(t, 'ja', context).catch(() => null)
    setBusy(false)
    if (!ja) return setNote('번역은 Claude 안에서 열었을 때 돼요')
    setList((l) => [...l, { ko: t, ja }])
    setI(list.length)
    setDraft('')
    setWriting(false)
    setReply(null)
  }

  return createPortal(
    <AnimatePresence>
      <CenterCard
        label={label}
        onClose={onClose}
        after={
          <div className="flex flex-wrap justify-center gap-2 rounded-3xl px-4 py-4" style={{ background: C.bg }}>
            {list.map((x, k) => (
              <button
                key={x.ko + k}
                onClick={() => {
                  setI(k)
                  setWriting(false)
                  setReply(null)
                }}
                aria-pressed={i === k && !writing}
                className="hit t-label h-9 rounded-full px-3"
                style={i === k && !writing ? { background: C.ink, color: '#fff' } : { background: C.line, color: C.ink }}
              >
                {x.ko}
              </button>
            ))}
            <button onClick={() => setWriting(true)} aria-pressed={writing} className="hit t-label flex h-9 items-center gap-1 rounded-full px-3 font-semibold" style={writing ? { background: C.ink, color: '#fff' } : { background: '#fff', color: C.ink, boxShadow: `inset 0 0 0 1px ${C.g4}` }}>
              <PencilLine className="size-4" strokeWidth={1.6} /> 직접 쓰기
            </button>
          </div>
        }
      >
        {writing ? (
          <div className="mt-2">
            <textarea autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="하고 싶은 말을 한국어로 써 주세요" rows={3} className="t-body-m w-full resize-none rounded-2xl bg-white p-4 outline-none" style={{ boxShadow: `inset 0 0 0 1px ${C.g4}` }} />
            {note && (
              <p className="t-cap mt-2" style={{ color: C.sub }}>
                {note}
              </p>
            )}
            <button onClick={write} disabled={!draft.trim() || busy} className="t-body-m mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full font-semibold text-white" style={{ background: draft.trim() ? C.btn : C.g3 }}>
              {busy && <Loader2 className="size-5 animate-spin" strokeWidth={1.6} />}
              일본어로 바꾸기
            </button>
          </div>
        ) : (
          <>
            <div className="mt-2 flex items-start gap-3">
              <p lang="ja" className="min-w-0 flex-1 text-[28px] leading-10 font-bold">
                {line.ja}
              </p>
              <SpeakBtn on={speaking === (line.say ?? line.ja)} onClick={() => speak(line.say ?? line.ja)} />
            </div>
            <p className="t-label mt-2" style={{ color: C.sub }}>
              {line.ko}
            </p>
            {children}
          </>
        )}

        {/* 상대의 대답 */}
        <AnimatePresence initial={false}>
          {(reply || listen.listening) && !writing && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={MOTION.standard} className="overflow-hidden">
              {listen.listening ? (
                /* 듣는 동안: 점원이 읽을 일본어를 크게 */
                <div className="mt-6 rounded-2xl bg-white p-4" style={{ boxShadow: `inset 0 0 0 2px ${C.ink}` }}>
                  <p lang="ja" className="text-[24px] leading-8 font-bold">
                    どうぞお話しください。
                  </p>
                  <p className="t-cap mt-1" style={{ color: C.ter }}>
                    말씀해 주세요 · 상대가 말하면 받아 적어요
                  </p>
                  {listen.partial && (
                    <p lang="ja" className="t-label mt-3" style={{ color: C.sub }}>
                      {listen.partial}
                    </p>
                  )}
                </div>
              ) : (
                <div className="mt-6 rounded-2xl bg-white p-4" style={{ boxShadow: `inset 0 0 0 1px ${C.line}` }}>
                  <p className="t-cap2" style={{ color: C.ter }}>
                    상대가 한 말
                  </p>
                  <p lang="ja" className="t-label mt-1" style={{ color: C.sub }}>
                    {reply?.ja}
                  </p>
                  {reply && (
                    <p className="t-body-m mt-2 font-semibold" aria-live="polite">
                      {reply.ko === null ? '번역 중…' : reply.ko || '번역은 Claude 안에서 열었을 때 돼요'}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 아래: 상대 말 듣기 — 누르는 사람은 사용자라 한국어만. 듣는 동안 위에 일본어 안내가 뜸 */}
        {listen.can && !writing && (
          <button onClick={listen.listening ? listen.stop : listen.start} className="t-body-l mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full font-semibold text-white" style={{ background: C.btn }}>
            {listen.listening ? (
              <>
                <motion.span className="size-2 rounded-full" style={{ background: C.pink }} animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />다 들었어요
              </>
            ) : (
              <>
                <Mic className="size-5" strokeWidth={1.6} /> 상대 말 듣기
              </>
            )}
          </button>
        )}
      </CenterCard>
    </AnimatePresence>,
    document.body,
  )
}

export function SpeakBtn({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-label={on ? '읽기 멈추기' : '소리로 듣기'} aria-pressed={on} className="grid size-11 shrink-0 place-items-center rounded-full" style={{ background: on ? C.btn : C.line, color: on ? '#fff' : C.ink }}>
      <Volume2 className="size-5" strokeWidth={1.6} />
    </button>
  )
}
