import { ref, watch } from 'vue'
import type { Msg } from '../game/types'
import zh from './zh-TW.js'
import en from './en.js'

export type Locale = 'zh-TW' | 'en'

const DICTS: Record<Locale, object> = { 'zh-TW': zh, en }
const KEY = 'werewolf-judge:locale'

function initial(): Locale {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'zh-TW' || saved === 'en') return saved
  } catch {}
  return typeof navigator !== 'undefined' && !/^zh/i.test(navigator.language) ? 'en' : 'zh-TW'
}

export const locale = ref<Locale>(initial())

const lookup = (lang: Locale, key: string): unknown =>
  key
    .split('.')
    .reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], DICTS[lang])

export function tm<T = unknown>(key: string, lang: Locale = locale.value): T {
  return (lookup(lang, key) ?? lookup('zh-TW', key)) as T
}

function param(lang: Locale, v: unknown): string {
  if (Array.isArray(v)) return v.map((x) => param(lang, x)).join(tm('list', lang))
  if (v && typeof v === 'object') return translate(lang, v as Msg)
  return String(v ?? '')
}

export function translate(lang: Locale, m: Msg, p?: Record<string, unknown>): string {
  if (Array.isArray(m)) {
    return m
      .map((x) => translate(lang, x))
      .filter(Boolean)
      .join(tm('sep', lang))
  }
  if (typeof m !== 'string') return translate(lang, m.k, m.p)
  const s = tm(m, lang)
  if (typeof s !== 'string') return m
  return s.replace(/\{(\w+)\}/g, (_, k: string) => param(lang, p?.[k]))
}

export const t = (m: Msg, p?: Record<string, unknown>): string => translate(locale.value, m, p)

export const toggleLocale = () => (locale.value = locale.value === 'en' ? 'zh-TW' : 'en')

watch(
  locale,
  (v) => {
    try {
      localStorage.setItem(KEY, v)
    } catch {}
    if (typeof document === 'undefined') return
    document.documentElement.lang = v
    document.title = translate(v, 'app.title')
  },
  { immediate: true },
)

declare module 'vue' {
  interface ComponentCustomProperties {
    $t: typeof t
  }
}
