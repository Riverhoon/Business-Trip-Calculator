import { useRef, useState } from 'react'
import { CommonForm, Travelers } from './components/Forms'
import { HeroArt } from './components/HeroArt'
import { Icon } from './components/Icon'
import { DetailTable, Summary } from './components/Summary'
import { exportIssue, limit } from './lib/report'
import { useReport } from './lib/useReport'
import type { SaveState } from './lib/useReport'
import './index.css'

document.title = '출장여비 계산서'
const stateLabels: Record<SaveState, string> = {
  loading: '불러오는 중', ready: '자동 저장', saving: '저장 중', saved: '저장 완료',
  error: '저장 실패', 'restore-error': '불러오기 실패',
}
export default function App() {
  const { report, status, loaded, changeCommon, changeTraveler, add, remove, retry, canRetry } = useReport()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const feedbackRef = useRef<HTMLParagraphElement>(null)
  const isError = status === 'error' || status === 'restore-error'
  async function download() {
    if (!loaded || busy) return
    const issue = exportIssue(report)
    if (issue) {
      setMessage(issue)
      requestAnimationFrame(() => feedbackRef.current?.focus())
      return
    }
    setMessage('')
    setBusy(true)
    try {
      const { createWorkbook, workbookFilename } = await import('./lib/workbook')
      const workbook = await createWorkbook(report)
      const buffer = await workbook.xlsx.writeBuffer()
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = workbookFilename(report)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(link.href), 2000)
    } catch {
      setMessage('엑셀 파일을 만들지 못했어요. 잠시 후 다시 시도해 주세요.')
      requestAnimationFrame(() => feedbackRef.current?.focus())
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <header className="topbar">
        <div className="shell topbar-inner">
          <a href="#top" className="brand" aria-label="출장여비 계산기 처음으로">
            <span className="brand-mark"><Icon name="briefcase" size={21} /></span>
            <span>출장여비 계산기</span>
          </a>
          <nav className="top-nav" aria-label="입력 영역">
            <a href="#common-info">공통 정보</a>
            <a href="#travelers">출장자</a>
          </nav>
          <div className="top-actions">
            <span className={`save-state ${isError ? 'is-error' : ''}`} role="status">
              <i /> {stateLabels[status]}
            </span>
            <button className="download-button" type="button" onClick={download} disabled={busy || !loaded}>
              <Icon name="download" size={17} /> <span>{busy ? '파일 생성 중…' : '엑셀 다운로드'}</span>
            </button>
          </div>
        </div>
      </header>
      <main className="shell" id="top">
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <div className="hero-tag"><Icon name="file" size={15} /> 업무 정산 도구</div>
            <h1 id="page-title">출장여비 계산서</h1>
            <p>출장 정보와 경비를 입력하면 여비가 자동으로 계산됩니다.<br />완성된 계산서를 엑셀 파일로 내려받으세요.</p>
          </div>
          <HeroArt />
        </section>
        <div className="workspace-caption"><span>계산서 작성</span><span className="caption-rule" /></div>
        {isError && (
          <div className="feedback" role="alert">
            <Icon name="info" size={18} />
            <span>{status === 'restore-error' ? '저장된 계산서를 불러오지 못했어요.' : '입력 내용이 저장되지 않았어요.'}</span>
            {canRetry && <button type="button" onClick={retry}>다시 시도</button>}
          </div>
        )}
        {message && <p className="feedback" role="alert" tabIndex={-1} ref={feedbackRef}>
          <Icon name="info" size={18} /> {message}
        </p>}
        {!loaded ? status === 'loading' && <p className="loading-panel" role="status">계산서를 불러오고 있어요…</p> : (
          <>
            <div className="work-grid">
              <div className="inputs-column">
                <div id="common-info" className="common-anchor">
                  <CommonForm common={report.common} onChange={(field, value) => {
                    setMessage('')
                    changeCommon(field, value)
                  }} />
                </div>
                <div id="travelers" className="travelers-anchor">
                  <Travelers common={report.common} travelers={report.travelers} onChange={(id, field, value) => {
                    setMessage('')
                    changeTraveler(id, field, value)
                  }} onAdd={() => {
                    setMessage(report.travelers.length >= limit ? `출장자는 최대 ${limit}명까지 추가할 수 있어요.` : '')
                    add()
                  }} onRemove={id => { setMessage(''); remove(id) }} />
                </div>
              </div>
              <Summary report={report} />
            </div>
            <DetailTable report={report} />
          </>
        )}
      </main>
      <footer className="shell footer"><Icon name="briefcase" size={15} /> 출장여비 계산기</footer>
    </>
  )
}
