import { tm } from '../i18n'

export interface Term {
  term: string
  def: string
  example?: string
}

export interface TermGroup {
  label: string
  note: string
  terms: Term[]
}

export const glossary = () => tm<TermGroup[]>('glossary')
