import { useEffect, useRef, useState } from 'react'
import { initialReport, limit, makeTraveler } from './report'
import type { Common, Report, Traveler } from './report'
export type SaveState = 'loading' | 'ready' | 'saving' | 'saved' | 'error' | 'restore-error'

const STORAGE_KEY = 'expense-report-v2'

/** 저장된 값이 올바른 형태인지 가볍게 검사 (깨져 있으면 기본값 사용) */
function isReport(value: unknown): value is Report {
  const r = value as Report
  return Boolean(r && typeof r === 'object' && r.common && Array.isArray(r.travelers)
    && r.travelers.length <= limit
    && r.travelers.every(t => t && typeof t.id === 'string'))
}
/** 브라우저(localStorage)에서 불러오기. 실패하거나 값이 없으면 기본값으로 조용히 시작 */
function loadReport(): { report: Report; restored: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (isReport(parsed)) {
        const base = initialReport()
        return { report: { ...parsed, common: { ...base.common, ...parsed.common } }, restored: true }
      }
    }
  } catch { /* 저장소 사용 불가 → 기본값 */ }
  return { report: initialReport(), restored: false }
}

export function useReport() {
  const [initial] = useState(loadReport)
  const [report, setReport] = useState<Report>(initial.report)
  const [status, setStatus] = useState<SaveState>(initial.restored ? 'saved' : 'ready')
  const [revision, setRevision] = useState(0)
  const firstRun = useRef(true)

  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return }
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(report))
        setStatus('saved')
      } catch {
        // 저장이 막힌 환경(시크릿 모드 등)에서도 입력/다운로드는 정상 동작
        setStatus('ready')
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [report, revision])

  function change(update: (current: Report) => Report) {
    setStatus('saving')
    setRevision(value => value + 1)
    setReport(update)
  }
  function changeCommon(field: keyof Common, value: string) {
    change(current => ({ ...current, common: { ...current.common, [field]: value } }))
  }
  function changeTraveler(id: string, field: keyof Traveler, value: string) {
    change(current => ({
      ...current,
      travelers: current.travelers.map(traveler => traveler.id === id ? { ...traveler, [field]: value } : traveler),
    }))
  }
  function add() {
    if (report.travelers.length >= limit) return
    const traveler = makeTraveler()
    change(current => ({ ...current, travelers: [...current.travelers, traveler] }))
  }
  function remove(id: string) {
    change(current => ({ ...current, travelers: current.travelers.filter(traveler => traveler.id !== id) }))
  }
  function retry() { /* 서버 저장이 없으므로 재시도 불필요 */ }
  return { report, status, loaded: true, changeCommon, changeTraveler, add, remove, retry, canRetry: false }
}
