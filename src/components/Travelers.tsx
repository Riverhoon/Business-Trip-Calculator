import type { Common, Traveler } from '../lib/report'
import { amount, calculate, won } from '../lib/report'
import { FormField, NumericField } from './Fields'
import { Icon } from './Icon'
export interface TravelersProps {
  common: Common
  travelers: Traveler[]
  onChange: (id: string, key: keyof Traveler, value: string) => void
  onAdd: () => void
  onRemove: (id: string) => void
}
function fmtWon(value: number): string {
  return `${won(value)}원`
}
export function Travelers({
  common,
  travelers,
  onChange,
  onAdd,
  onRemove,
}: TravelersProps) {
  const originLabel = common.origin.trim() || '출발지'
  const destLabel = common.destination.trim() || '목적지'
  const efficiencyInvalid = amount(common.efficiency) <= 0
  const tollAmount = amount(common.toll)
  return (
    <section className="fc-section" aria-labelledby="travelers-section-heading">
      <div className="fc-section-head">
        <div className="fc-head-left">
          <span className="fc-step-badge" aria-hidden="true">
            02
          </span>
          <div className="fc-head-copy">
            <div className="fc-title-row">
              <h2 id="travelers-section-heading" className="fc-title">
                출장자별 여비
              </h2>
              <span className="fc-count-pill">
                <Icon name="users" size={13} />
                <span>{travelers.length}명</span>
              </span>
            </div>
            <p className="fc-desc">
              출장자별 경비를 입력하면 K열 교통비와 O열 개인여비 합계가 실시간으로 계산됩니다.
            </p>
          </div>
        </div>
      </div>
      {travelers.length === 0 ? (
        <div className="fc-card fc-empty">
          <div className="fc-empty-icon" aria-hidden="true">
            <Icon name="users" size={22} />
          </div>
          <p className="fc-empty-title">등록된 출장자가 없습니다</p>
          <p className="fc-empty-desc">
            엑셀 계산서를 생성하려면 최소 1명 이상의 출장자를 추가해 주세요.
          </p>
        </div>
      ) : (
        <div className="tr-list">
          {travelers.map((traveler, idx) => {
            const { daily, transport, total } = calculate(common, traveler)
            return (
              <article
                key={traveler.id}
                className="fc-card tr-card"
                aria-label={`${idx + 1}번 출장자 카드`}
              >
                <div className="tr-card-head">
                  <div className="tr-identity">
                    <span className="tr-avatar" aria-hidden="true">
                      {idx + 1}
                    </span>
                    <div className="tr-name-wrap">
                      <label className="sr-only" htmlFor={`tr-name-${traveler.id}`}>
                        {idx + 1}번 출장자 이름
                      </label>
                      <input
                        id={`tr-name-${traveler.id}`}
                        type="text"
                        value={traveler.name}
                        maxLength={128}
                        onChange={(e) => onChange(traveler.id, 'name', e.target.value)}
                        placeholder="출장자 이름을 입력하세요"
                        className="tr-name-input"
                      />
                    </div>
                  </div>
                  <div className="tr-head-metrics" aria-label="자동 반영 기준">
                    <span className="tr-auto-chip">
                      <span>일비</span>
                      <strong>{fmtWon(daily)}</strong>
                    </span>
                    <span className="tr-auto-chip">
                      <span>통행료</span>
                      <strong>{fmtWon(tollAmount)}</strong>
                    </span>
                  </div>
                </div>
                <div className="tr-groups">
                  <div className="tr-group">
                    <div className="tr-group-head">
                      <span className="tr-group-title">
                        <Icon name="briefcase" size={14} />
                        <span>개인여비 항목 (합계 포함)</span>
                      </span>
                      <span className="tr-group-badge tr-group-badge--included">
                        O열 합계 반영
                      </span>
                    </div>
                    <div className="tr-fields-4">
                      <NumericField
                        id={`tr-lodging-${traveler.id}`}
                        label="숙박비"
                        value={traveler.lodging}
                        onChange={(v) => onChange(traveler.id, 'lodging', v)}
                      />
                      <NumericField
                        id={`tr-meals-${traveler.id}`}
                        label="식비"
                        value={traveler.meals}
                        onChange={(v) => onChange(traveler.id, 'meals', v)}
                      />
                      <NumericField
                        id={`tr-taxi-${traveler.id}`}
                        label="현지교통 (택시)"
                        value={traveler.taxi}
                        onChange={(v) => onChange(traveler.id, 'taxi', v)}
                      />
                      <NumericField
                        id={`tr-parking-${traveler.id}`}
                        label="주차장"
                        value={traveler.parking}
                        onChange={(v) => onChange(traveler.id, 'parking', v)}
                      />
                    </div>
                  </div>
                  <div className="tr-group tr-group--subtle">
                    <div className="tr-group-head">
                      <span className="tr-group-title">
                        <Icon name="calculator" size={14} />
                        <span>법인카드 · 기타 교통 내역</span>
                      </span>
                      <span className="tr-group-badge">
                        열별 총계만 반영
                      </span>
                    </div>
                    <div className="tr-fields-4">
                      <NumericField
                        id={`tr-outbound-${traveler.id}`}
                        label="기차비 (가는 편)"
                        helper={`${originLabel} → ${destLabel}`}
                        value={traveler.outbound}
                        onChange={(v) => onChange(traveler.id, 'outbound', v)}
                      />
                      <NumericField
                        id={`tr-return-${traveler.id}`}
                        label="기차비 (오는 편)"
                        helper={`${destLabel} → ${originLabel}`}
                        value={traveler.returnFare}
                        onChange={(v) => onChange(traveler.id, 'returnFare', v)}
                      />
                      <NumericField
                        id={`tr-card-parking-${traveler.id}`}
                        label="주차비 (과제카드)"
                        value={traveler.cardParking}
                        onChange={(v) => onChange(traveler.id, 'cardParking', v)}
                      />
                      <NumericField
                        id={`tr-rental-${traveler.id}`}
                        label="차량임대 (현장)"
                        value={traveler.rental}
                        onChange={(v) => onChange(traveler.id, 'rental', v)}
                      />
                    </div>
                  </div>
                  <FormField
                    id={`tr-notes-${traveler.id}`}
                    label="비고"
                    value={traveler.notes}
                    onChange={(v) => onChange(traveler.id, 'notes', v)}
                    placeholder="참고 사항이나 정산 메모를 입력하세요"
                    className="tr-notes-field"
                  />
                </div>
                <div className="tr-card-foot">
                  <div className="tr-results">
                    <div className="tr-result-item">
                      <span className="tr-result-label">K열 교통비</span>
                      <strong
                        className={`tr-result-value ${efficiencyInvalid ? 'is-warn' : ''}`}
                      >
                        {efficiencyInvalid ? '연비 확인' : fmtWon(transport)}
                      </strong>
                    </div>
                    <div className="tr-result-sep" aria-hidden="true" />
                    <div className="tr-result-item tr-result-item--total">
                      <span className="tr-result-label">O열 개인여비 합계</span>
                      <strong className="tr-result-total">{fmtWon(total)}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="tr-remove-btn"
                    onClick={() => onRemove(traveler.id)}
                    aria-label={`${traveler.name.trim() || `${idx + 1}번 출장자`} 삭제`}
                  >
                    <Icon name="trash" size={14} />
                    <span>삭제</span>
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
      <div className="tr-actions-bar">
        <button type="button" className="tr-add-btn" onClick={onAdd}>
          <Icon name="plus" size={16} />
          <span>출장자 추가</span>
        </button>
      </div>
    </section>
  )
}
