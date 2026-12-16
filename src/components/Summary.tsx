import { amount, calculate, won } from '../lib/report'
import type { Report } from '../lib/report'
import { Icon } from './Icon'
import './summary.css'
function getRows({ common, travelers }: Report) {
  return travelers.map((traveler, index) => ({
    name: traveler.name.trim() || `출장자 ${index + 1}`,
    id: traveler.id,
    ...calculate(common, traveler),
  }))
}
export function Summary({ report }: { report: Report }) {
  const rows = getRows(report)
  const total = rows.reduce((sum, row) => sum + row.total, 0)
  const transport = rows.reduce((sum, row) => sum + row.transport, 0)
  const daily = rows.reduce((sum, row) => sum + row.daily, 0)
  return (
    <aside className="summary-rail" aria-labelledby="summary-title">
      <section className="summary">
        <header className="summary-heading">
          <span className="summary-icon"><Icon name="calculator" size={21} /></span>
          <h2 id="summary-title">실시간 계산</h2>
          <span className="live-chip"><i /> 실시간</span>
        </header>
        <div className="total-panel">
          <div className="total-label"><Icon name="table" size={15} /> 전체 출장여비</div>
          <div className="total-figure">{won(total)} <small>원</small></div>
          <div className="total-caption">출장자 {rows.length}명의 개인여비 합계</div>
        </div>
        <dl className="quick-totals">
          <div><dt><Icon name="car" size={17} /> 교통비 총액</dt><dd>{won(transport)} 원</dd></div>
          <div><dt><Icon name="calendar" size={17} /> 일비 총액</dt><dd>{won(daily)} 원</dd></div>
        </dl>
        <div className="short-breakdown">
          <h3>출장자별 합계</h3>
          {rows.length === 0 ? <p className="empty-summary">출장자를 추가하면 합계가 표시됩니다.</p> : (
            <ul>{rows.slice(0, 4).map((row, index) => (
              <li key={row.id}>
                <span className="row-badge">{String(index + 1).padStart(2, '0')}</span>
                <span className="row-name">{row.name}</span><strong>{won(row.total)} 원</strong>
              </li>
            ))}</ul>
          )}
          {rows.length > 4 && <p className="empty-summary">외 {rows.length - 4}명</p>}
        </div>
        <a className="summary-link" href="#details">상세 합계 보기 <Icon name="arrow" size={16} /></a>
      </section>
      <div className="formula-note">
        <Icon name="info" size={18} />
        <div><strong>교통비 계산 기준</strong><p>(주행거리 ÷ 연비) × 유가를 계산한 뒤<br/>10원 미만을 버립니다.</p></div>
      </div>
    </aside>
  )
}
const columns = [
  '기차비 (가는 편)', '기차비 (오는 편)', '과제카드 주차', '차량임대', '숙박비', '식비', '일비', '교통비',
  '통행료', '택시', '주차장', '합계',
]
export function DetailTable({ report }: { report: Report }) {
  const rows = getRows(report)
  const values = report.travelers.map((t, index) => [
    amount(t.outbound), amount(t.returnFare), amount(t.cardParking), amount(t.rental), amount(t.lodging),
    amount(t.meals), rows[index].daily, rows[index].transport, amount(report.common.toll), amount(t.taxi),
    amount(t.parking), rows[index].total,
  ])
  return (
    <section className="detail-section" id="details" aria-labelledby="details-title">
      <header className="detail-heading">
        <div className="section-heading-text">
          <span className="section-number">03</span>
          <div><h2 id="details-title">상세 계산 내역</h2><p>입력한 비용과 출장자별 합계를 확인하세요.</p></div>
        </div>
        <span className="unit-tag">단위: 원</span>
      </header>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="출장비 열별 합계">
        <table>
          <thead><tr><th scope="col">출장자</th>{columns.map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
          <tbody>{rows.length ? rows.map((row, index) => (
            <tr key={row.id}>
              <th scope="row">{row.name}</th>
              {values[index].map((value, column) => <td key={column}>{won(value)}</td>)}
            </tr>
          )) : <tr><td className="table-empty" colSpan={columns.length + 1}>출장자를 추가해 주세요.</td></tr>}</tbody>
          <tfoot><tr><th scope="row">총계</th>{columns.map((label, column) => (
            <td key={label}>{won(values.reduce((sum, row) => sum + row[column], 0))}</td>
          ))}</tr></tfoot>
        </table>
      </div>
      <p className="detail-note"><Icon name="info" size={15} /> 기차비, 과제카드 주차비, 차량임대는 개인여비 합계에 포함하지 않습니다.</p>
    </section>
  )
}
