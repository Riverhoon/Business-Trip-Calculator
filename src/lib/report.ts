export type Common = {
  title: string; date: string; origin: string; destination: string; distance: string
  fuel: string; toll: string; allowance: string; days: string; efficiency: string
}
export type Traveler = {
  id: string; name: string; outbound: string; returnFare: string; cardParking: string
  rental: string; lodging: string; meals: string; taxi: string; parking: string; notes: string
}
export type Report = { common: Common; travelers: Traveler[] }
export const limit = 100
export function makeTraveler(): Traveler {
  return {
    id: crypto.randomUUID(), name: '', outbound: '', returnFare: '', cardParking: '',
    rental: '', lodging: '', meals: '', taxi: '', parking: '', notes: '',
  }
}
export function initialReport(): Report {
  return {
    common: {
      title: '4차년도 대구', date: '2026-11-26', origin: '에이투엠', destination: '대구성서산업단지관리공단',
      distance: '324', fuel: '1853.81', toll: '16800', allowance: '20000', days: '1', efficiency: '10',
    },
    travelers: [{ ...makeTraveler(), name: '최강훈' }],
  }
}
export const amount = (value: string) => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0
export const won = (value: number) => value.toLocaleString('ko-KR', { maximumFractionDigits: 2 })
export function transportCost(common: Common) {
  const efficiency = amount(common.efficiency)
  const raw = efficiency ? (amount(common.distance) / efficiency) * amount(common.fuel) : 0
  return Number.isFinite(raw) ? Math.trunc(Number(raw.toPrecision(15)) / 10) * 10 : 0
}
export function calculate(common: Common, traveler: Traveler) {
  const transport = transportCost(common)
  const daily = amount(common.allowance) * amount(common.days)
  const total = amount(traveler.lodging) + amount(traveler.meals) + daily + transport
    + amount(common.toll) + amount(traveler.taxi) + amount(traveler.parking)
  return { daily, transport, total }
}
const numericCommon: (keyof Common)[] = ['distance', 'fuel', 'toll', 'allowance', 'days', 'efficiency']
const numericTraveler: (keyof Traveler)[] = [
  'outbound', 'returnFare', 'cardParking', 'rental', 'lodging', 'meals', 'taxi', 'parking',
]
export const validNumber = (value: string) => Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 1e10
export function validTripDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`)
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(date.valueOf())
    && date.toISOString().slice(0, 10) === value
}
export function exportIssue({ common, travelers }: Report) {
  if (!common.title.trim()) return '계산서 제목을 입력해 주세요.'
  if (!validTripDate(common.date)) return '유효한 출장일을 입력해 주세요.'
  if (!travelers.length) return '출장자를 한 명 이상 추가해 주세요.'
  if (amount(common.efficiency) <= 0) return '연비는 0보다 큰 값으로 입력해 주세요.'
  if (amount(common.days) < 1 || !Number.isInteger(amount(common.days))) return '출장 일수는 1 이상의 정수로 입력해 주세요.'
  if (numericCommon.some(key => !validNumber(common[key]))
    || travelers.some(t => numericTraveler.some(key => !validNumber(t[key])))) {
    return '거리와 비용은 0 이상 100억 이하의 숫자로 입력해 주세요.'
  }
  if (!Number.isFinite(amount(common.distance) / amount(common.efficiency) * amount(common.fuel))) {
    return '연비를 확인해 주세요. 교통비를 계산할 수 없는 범위입니다.'
  }
  return ''
}
