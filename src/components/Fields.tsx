import type { InputHTMLAttributes } from 'react'
import { validNumber } from '../lib/report'
interface BaseFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  placeholder?: string
  unit?: string
  helper?: string
  error?: string
  required?: boolean
  type?: InputHTMLAttributes<HTMLInputElement>['type']
  inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode']
  align?: 'left' | 'right'
  className?: string
  min?: string
  step?: string
}
export function FormField({
  id,
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  unit,
  helper,
  error,
  required,
  type = 'text',
  inputMode,
  align = 'left',
  className = '',
  min,
  step,
}: BaseFieldProps) {
  const hintId = error || helper ? `${id}-hint` : undefined
  const isRight = align === 'right'
  return (
    <div className={`fld ${error ? 'fld--error' : ''} ${className}`.trim()}>
      <label className="fld-label" htmlFor={id}>
        <span>{label}</span>
        {required && (
          <span className="fld-req" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className={`fld-control ${unit ? 'fld-control--unit' : ''}`}>
        <input
          id={id}
          type={type}
          inputMode={inputMode}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          maxLength={256}
          min={min}
          step={step}
          aria-invalid={Boolean(error)}
          aria-describedby={hintId}
          className={`fld-input ${isRight ? 'fld-input--right' : ''} ${unit ? 'fld-input--with-unit' : ''}`}
        />
        {unit && (
          <span className="fld-unit" aria-hidden="true">
            {unit}
          </span>
        )}
      </div>
      {error ? (
        <p id={hintId} className="fld-msg fld-msg--error" role="alert">
          {error}
        </p>
      ) : helper ? (
        <p id={hintId} className="fld-msg fld-msg--helper">
          {helper}
        </p>
      ) : null}
    </div>
  )
}
interface MoneyFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  unit?: string
  helper?: string
  error?: string
  className?: string
}
export function NumericField({
  id,
  label,
  value,
  onChange,
  placeholder = '0',
  unit = '원',
  helper,
  error,
  className = '',
}: MoneyFieldProps) {
  return (
    <FormField
      id={id}
      label={label}
      value={value}
      onChange={(next) => {
        onChange(next.replace(/,/g, ''))
      }}
      placeholder={placeholder}
      unit={unit}
      helper={helper}
      error={error || (!validNumber(value) ? '0 이상 100억 이하의 숫자로 입력해 주세요.' : undefined)}
      type="text"
      inputMode="decimal"
      align="right"
      className={className}
    />
  )
}
