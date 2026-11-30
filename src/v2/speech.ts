/*
 * 현지어 카드용 말하기 · 듣기 · 번역
 * - 말하기: Claude 목소리(tts) → 안 되면 폰 기본 음성(speechSynthesis, ja-JP)
 * - 듣기: Claude 받아쓰기(dictation) → 안 되면 브라우저 음성 인식(ja-JP)
 * - 번역: Claude에게 묻기(sample). 안 되면 null을 돌려줘 화면이 안내 문구를 보여줌
 * 모두 Claude 안(claude.ai 아티팩트)에서 열었을 때 가장 잘 동작한다.
 */
import { useEffect, useRef, useState } from 'react'

type Use = (name: string) => Promise<unknown>
const claudeUse = (name: string): Promise<unknown> => {
  const c = (window as unknown as { claude?: { use?: Use } }).claude
  return c?.use ? c.use(name).catch(() => null) : Promise.resolve(null)
}

type TTS = { speak: (t: string, o?: { language?: string }) => Promise<void>; stop: () => void; onState: (f: (s: { state: string }) => void) => void }
type Dict = { start: () => Promise<void>; stop: () => Promise<void>; onPartial: (f: (e: { text: string }) => void) => void; onFinal: (f: (e: { text: string }) => void) => void; onState: (f: (s: { state: string }) => void) => void }
type Sample = ((input: string, opts?: { modelTier?: string }) => Promise<{ text: string }>) | null

/** 일본어 문장을 읽어 준다. speaking: 지금 읽는 중인 문장 */
export function useSpeak() {
  const tts = useRef<TTS | null>(null)
  const [speaking, setSpeaking] = useState<string | null>(null)
  useEffect(() => {
    claudeUse('tts').then((t) => {
      tts.current = (t as TTS) ?? null
      tts.current?.onState(({ state }) => state === 'idle' && setSpeaking(null))
    })
    return () => {
      tts.current?.stop()
      window.speechSynthesis?.cancel()
    }
  }, [])
  const speak = (text: string) => {
    if (speaking === text) {
      tts.current?.stop()
      window.speechSynthesis?.cancel()
      setSpeaking(null)
      return
    }
    setSpeaking(text)
    if (tts.current) {
      tts.current.speak(text, { language: 'ja' }).catch(() => fallback(text))
      return
    }
    fallback(text)
  }
  const fallback = (text: string) => {
    const ss = window.speechSynthesis
    if (!ss) return setSpeaking(null)
    ss.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'ja-JP'
    u.rate = 0.9
    u.onend = u.onerror = () => setSpeaking(null)
    ss.speak(u)
  }
  return { speak, speaking }
}

type SR = { lang: string; interimResults: boolean; continuous: boolean; start: () => void; stop: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void; onend: () => void; onerror: () => void }

/** 일본어로 하는 말을 받아 적는다 */
export function useListen(onDone: (text: string) => void, demo = false) {
  const dict = useRef<Dict | null>(null)
  const sr = useRef<SR | null>(null)
  const [listening, setListening] = useState(demo)
  const [partial, setPartial] = useState(demo ? '2階の奥に…' : '')
  const [can, setCan] = useState(() => demo || (typeof window !== 'undefined' && !!((window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition || (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition)))
  const acc = useRef('')
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    claudeUse('dictation').then((d) => {
      if (!d) return
      dict.current = d as Dict
      setCan(true)
      dict.current.onPartial(({ text }) => setPartial(acc.current + text))
      dict.current.onFinal(({ text }) => {
        acc.current += text
        setPartial(acc.current)
      })
      dict.current.onState(({ state }) => {
        if (state === 'idle') finish()
      })
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const finish = () => {
    setListening(false)
    const t = acc.current.trim()
    acc.current = ''
    setPartial('')
    if (t) done.current(t)
  }
  const start = () => {
    acc.current = ''
    setPartial('')
    setListening(true)
    if (dict.current) {
      dict.current.start().catch(() => setListening(false))
      return
    }
    const C = (window as unknown as { webkitSpeechRecognition?: new () => SR; SpeechRecognition?: new () => SR }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition
    if (!C) return setListening(false)
    const r = new C()
    r.lang = 'ja-JP'
    r.interimResults = true
    r.continuous = false
    r.onresult = (e) => {
      let t = ''
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript
      acc.current = t
      setPartial(t)
    }
    r.onend = finish
    r.onerror = () => setListening(false)
    sr.current = r
    r.start()
  }
  const stop = () => {
    if (dict.current) dict.current.stop().catch(() => {})
    else sr.current?.stop()
  }
  return { can, listening, partial, start, stop }
}

let sampleP: Promise<Sample> | null = null
/** ko→ja 또는 ja→ko 번역. 번역 기능이 없는 곳이면 null */
export async function translate(text: string, to: 'ja' | 'ko', context?: string): Promise<string | null> {
  sampleP ??= claudeUse('sample') as Promise<Sample>
  const sample = await sampleP
  if (!sample) return null
  const prompt =
    to === 'ja'
      ? `일본 매장에서 한국인 여행자가 점원에게 보여줄 문장이에요. 아래 한국어를 공손하고 짧은 일본어(です・ます체) 한 문장으로 옮겨 주세요. 번역문만 답하세요.${context ? `\n상황: ${context}` : ''}\n\n${text}`
      : `일본 매장 점원이 한국인 여행자에게 한 말이에요. 아래 일본어를 자연스러운 한국어로 옮겨 주세요. 번역문만 답하세요.${context ? `\n상황: ${context}` : ''}\n\n${text}`
  const r = await sample(prompt, { modelTier: 'quick' })
  return r.text.trim()
}
