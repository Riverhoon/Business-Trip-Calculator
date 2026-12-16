import { useState } from 'react'
import type { Common } from '../lib/report'
import { amount, transportCost, validTripDate, won } from '../lib/report'
import { FormField, NumericField } from './Fields'
import { Icon } from './Icon'
export interface CommonFormProps {
  common: Common
  onChange: (key: keyof Common, value: string) => void
}
export function CommonForm({ common, onChange }: CommonFormProps) {
  const [mobileCollapsed, setMobileCollapsed] = useState(false)
  const [titleTouched, setTitleTouched] = useState(false)
  const titleError = titleTouched && !common.title.trim()
    ? '출장 제목을 입력해 주세요.'
    : undefined
  const dateError = !validTripDate(common.date)
    ? '올바른 출장일(YYYY-MM-DD)을 선택해 주세요.'
    : undefined
  const efficiencyNum = amount(common.efficiency)
  const efficiencyError =
    !common.efficiency.trim() || efficiencyNum <= 0
      ? '연비는 0보다 큰 값(km/L)을 입력해야 교통비 계산 및 다운로드가 가능합니다.'
      : undefined
  const estimatedTransport = transportCost(common)
  const validDays = amount(common.days) >= 1 && Number.isInteger(amount(common.days))
  return (
    <section className={`fc-card fc-common${mobileCollapsed ? ' is-collapsed' : ''}`}
      aria-labelledby="common-form-heading">
      <div className="fc-card-head">
        <div className="fc-head-left">
          <span className="fc-step-badge" aria-hidden="true">
            01
          </span>
          <div className="fc-head-copy">
            <div className="fc-title-row">
              <h2 id="common-form-heading" className="fc-title">
                공통 정보
              </h2>
              <span className="fc-chip">
                <Icon name="car" size={13} />
                <span>예상 교통비 {won(estimatedTransport)}원</span>
              </span>
            </div>
            <p className="fc-desc">
              출장 기본 정보와 유류비·일비 산정 기준을 입력하면 모든 출장자에 즉시 반영됩니다.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="fc-collapse-btn"
          onClick={() => setMobileCollapsed((prev) => !prev)}
          aria-expanded={!mobileCollapsed}
          aria-controls="common-form-body"
        >
          <span>{mobileCollapsed ? '펼치기' : '접기'}</span>
          <span className={`fc-chevron ${mobileCollapsed ? 'is-collapsed' : ''}`}>
            <Icon name="chevron" size={16} />
          </span>
        </button>
      </div>
      {mobileCollapsed && (
        <div className="fc-collapsed-summary">
          <span>{common.title.trim() || '제목 미입력'}</span>
          <span className="fc-dot" aria-hidden="true">
            ·
          </span>
          <span>{common.date || '날짜 미지정'}</span>
          <span className="fc-dot" aria-hidden="true">
            ·
          </span>
          <span>
            {common.origin || '출발지'} → {common.destination || '목적지'}
          </span>
        </div>
      )}
      <div
        id="common-form-body"
        className={`fc-common-body ${mobileCollapsed ? 'is-mobile-collapsed' : ''}`}
      >
        <div className="fc-grid-2">
          <FormField
            id="common-title"
            label="출장 제목"
            value={common.title}
            onChange={(val) => onChange('title', val)}
            onBlur={() => setTitleTouched(true)}
            placeholder="예: 대구 현장 기술지원 출장"
            error={titleError}
            required
          />
          <FormField
            id="common-date"
            label="출장일"
            type="date"
            value={common.date}
            onChange={(val) => onChange('date', val)}
            error={dateError}
            required
          />
        </div>
        <div className="fc-grid-2">
          <FormField
            id="common-origin"
            label="출발지"
            value={common.origin}
            onChange={(val) => onChange('origin', val)}
            placeholder="예: 에이투엠"
          />
          <FormField
            id="common-destination"
            label="목적지"
            value={common.destination}
            onChange={(val) => onChange('destination', val)}
            placeholder="예: 대구성서산업단지관리공단"
          />
        </div>
        <div className="fc-divider" aria-hidden="true" />
        <div className="fc-grid-3">
          <NumericField
            id="common-distance"
            label="총 주행거리"
            value={common.distance}
            onChange={(val) => onChange('distance', val)}
            unit="km"
            placeholder="0"
          />
          <NumericField
            id="common-fuel"
            label="유가 (오피넷)"
            value={common.fuel}
            onChange={(val) => onChange('fuel', val)}
            unit="원/L"
            placeholder="1853.81"
          />
          <NumericField
            id="common-toll"
            label="통행료"
            value={common.toll}
            onChange={(val) => onChange('toll', val)}
            unit="원"
            placeholder="0"
          />
        </div>
        <div className="fc-grid-3">
          <NumericField
            id="common-allowance"
            label="일비 단가"
            value={common.allowance}
            onChange={(val) => onChange('allowance', val)}
            unit="원"
            placeholder="20000"
          />
          <NumericField
            id="common-days"
            label="출장 일수"
            value={common.days}
            onChange={(val) => onChange('days', val)}
            unit="일"
            placeholder="1"
            error={validDays ? undefined : '1 이상의 정수로 입력해 주세요.'}
          />
          <NumericField
            id="common-efficiency"
            label="차량 연비"
            value={common.efficiency}
            onChange={(val) => onChange('efficiency', val)}
            unit="km/L"
            placeholder="10"
            error={efficiencyError}
          />
        </div>
      </div>
    </section>
  )
}
