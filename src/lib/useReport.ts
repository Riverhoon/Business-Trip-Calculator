import { useEffect, useRef, useState } from 'react'
import { api } from './api'
import { initialReport, limit, makeTraveler } from './report'
import type { Common, Report, Traveler } from './report'
export type SaveState = 'loading' | 'ready' | 'saving' | 'saved' | 'error' | 'restore-error'
function getKey() {
  const slot = 'expense-report-key-v1'
  try {
    const existing = localStorage.getItem(slot)
    if (existing && /^[\da-f-]{36}$/i.test(existing)) return existing
    const key = crypto.randomUUID()
    localStorage.setItem(slot, key)
    return key
  } catch {
    return null
  }
}
export function useReport() {
  const [key] = useState(getKey)
  const [report, setReport] = useState(initialReport)
  const [status, setStatus] = useState<SaveState>('loading')
  const [loaded, setLoaded] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const [revision, setRevision] = useState(0)
  const [retryRestore, setRetryRestore] = useState(0)
  const latest = useRef(0)
  const queue = useRef(Promise.resolve())
  useEffect(() => {
    const controller = new AbortController()
    if (!key) {
      setStatus('error')
      setLoaded(true)
      return
    }
    async function restore() {
      setStatus('loading')
      try {
        const response = await api(`report/${key}`, { signal: controller.signal, cache: 'no-store' })
        if (!response.ok) throw new Error('restore')
        const snapshot: Report | null = await response.json()
        if (controller.signal.aborted) return
        if (snapshot) setReport(snapshot)
        setLoaded(true)
        setStatus(snapshot ? 'saved' : 'ready')
      } catch {
        if (!controller.signal.aborted) setStatus('restore-error')
      }
    }
    const timer = window.setTimeout(restore, 0)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [key, retryRestore])
  useEffect(() => {
    if (!loaded || !key || revision === 0) return
    const timer = window.setTimeout(() => {
      queue.current = queue.current.then(async () => {
        if (revision !== latest.current) return
        try {
          const response = await api(`report/${key}`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(report),
          })
          if (!response.ok) throw new Error('save')
          if (revision === latest.current) setStatus('saved')
        } catch {
          if (revision === latest.current) setStatus('error')
        }
      })
    }, 350)
    return () => window.clearTimeout(timer)
  }, [key, loaded, report, revision, retryCount])
  function change(update: (current: Report) => Report) {
    if (!loaded) return
    latest.current += 1
    setRevision(latest.current)
    setStatus(key ? 'saving' : 'error')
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
  function retry() {
    if (status === 'restore-error') setRetryRestore(value => value + 1)
    else if (key && revision) {
      setStatus('saving')
      setRetryCount(value => value + 1)
    }
  }
  return { report, status, loaded, changeCommon, changeTraveler, add, remove, retry, canRetry: Boolean(key) }
}
