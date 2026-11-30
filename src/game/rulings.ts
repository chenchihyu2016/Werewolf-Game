import { tm } from '../i18n'

export interface Ruling {
  title: string
  body: string
}

export interface RulingGroup {
  label: string
  items: Ruling[]
}

export const rulings = () => tm<RulingGroup[]>('rulings')
