import ExcelJS from 'exceljs'
import { amount, calculate } from './report'
import type { Report } from './report'
const moneyFormat = String.raw`_-* #,##0_-;\-* #,##0_-;_-* "-"_-;_-@_-`
const fuelFormat = '_-* #,##0.00_-;-* #,##0.00_-;_-* "-"_-;_-@_-'
const color = {
  gray: 'FFD9D9D9', yellow: 'FFFFFF00', green: 'FF92D050',
  orange: 'FFFDEADA', blue: 'FF00B0F0', white: 'FFFFFFFF', black: 'FF000000',
}
const fill = (argb: string): ExcelJS.Fill => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } })
const side = (style: 'thin' | 'medium'): Partial<ExcelJS.Border> => ({ style, color: { argb: color.black } })
const number = (value: string) => {
  const result = amount(value)
  return Number.isFinite(result) ? result : 0
}
const dateLabel = (value: string) => {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return match ? `${match[1].slice(2)}.${match[2]}.${match[3]}` : value
}
/** Creates the formatted workbook; the caller may download workbook.xlsx.writeBuffer(). */
export async function createWorkbook(report: Report): Promise<ExcelJS.Workbook> {
  const { common, travelers } = report
  if (travelers.length === 0) throw new Error('출장자를 한 명 이상 추가해 주세요.')
  if (number(common.efficiency) <= 0) throw new Error('연비는 0보다 커야 합니다.')
  const workbook = new ExcelJS.Workbook()
  workbook.creator = '출장여비 계산서'
  workbook.calcProperties.fullCalcOnLoad = true
  const sheet = workbook.addWorksheet('sheet1', {
    views: [{ state: 'normal', zoomScale: 70, zoomScaleNormal: 70 }],
    properties: { defaultRowHeight: 16.9 },
    pageSetup: {
      paperSize: 9, orientation: 'portrait', fitToPage: true,
      fitToWidth: 1, fitToHeight: 0, scale: 51,
      margins: { left: 0.079, right: 0.079, top: 0.748, bottom: 0.748, header: 0.315, footer: 0.315 },
    },
  })
  sheet.columns = [
    { width: 1.625 }, { width: 23 },
    ...Array.from({ length: 13 }, () => ({ width: 12.625 })),
    { width: 40.875 },
  ]
  for (const key of ['F', 'G', 'M', 'N']) sheet.getColumn(key).hidden = true
  sheet.getRow(6).height = 17.25
  sheet.getRow(7).height = 33.75
  const totalRow = 8 + travelers.length
  sheet.getRow(totalRow).height = 17.25
  const lastRow = totalRow + travelers.length * 2
  sheet.pageSetup.printArea = `B2:P${lastRow}`
  // Set the base font even on otherwise empty cells, so the printed range is consistent.
  for (let row = 1; row <= lastRow; row++) {
    for (let col = 1; col <= 16; col++) {
      const cell = sheet.getRow(row).getCell(col)
      cell.font = { name: '맑은 고딕', size: 11 }
      cell.alignment = { vertical: 'middle' }
    }
  }
  for (const [row, label, shade] of [[2, '개인여비', color.yellow], [3, '사업비카드', color.green], [4, '일반회계', color.orange]] as const) {
    sheet.getCell(`D${row}`).fill = fill(shade)
    sheet.getCell(`E${row}`).value = label
    sheet.getCell(`E${row}`).alignment = { vertical: 'middle' }
  }
  const displayedFuel = number(common.fuel).toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  sheet.getCell('D5').value = `오피넷 → '${dateLabel(common.date)}(${displayedFuel}원)`
  sheet.getCell('K5').value = '오피넷 평균'
  sheet.getCell('K5').alignment = { horizontal: 'center', vertical: 'middle' }
  sheet.getCell('L5').value = number(common.fuel)
  sheet.getCell('L5').numFmt = fuelFormat
  sheet.getCell('B6').value = common.title
  const route = `${common.origin}→${common.destination}→${common.origin}`
  sheet.getCell('D6').value = `${route}까지 총 ${common.distance || '0'}km (실 주행거리 적용)`
  const headers = [
    new Date(`${common.date}T00:00:00Z`), '기차\n(대전→00)', '기차\n(00→대전)',
    '주차비\n(과제카드)', '차량임대\n(현장)', '', '숙박비', '식비', '일비', '교통비', '통행료',
    '현지교통\n(택시)', '주차장', '합계', '비고',
  ]
  headers.forEach((text, index) => {
    const cell = sheet.getRow(7).getCell(index + 2)
    cell.value = text
    cell.fill = fill(color.gray)
    cell.font = { name: '맑은 고딕', size: 11, bold: true }
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
  })
  sheet.getCell('B7').numFmt = 'yyyy-mm-dd'
  sheet.getCell('J7').note = '임대차량 및 택시 이용하는 경우 일비의 2분의 1을 지급'
  const input = (row: number, col: string, value: string) => {
    const cell = sheet.getCell(`${col}${row}`)
    cell.value = number(value)
  }
  travelers.forEach((traveler, index) => {
    const row = index + 8
    const calculated = calculate(common, traveler)
    sheet.getCell(`B${row}`).value = traveler.name
    input(row, 'C', traveler.outbound)
    input(row, 'D', traveler.returnFare)
    input(row, 'E', traveler.cardParking)
    input(row, 'F', traveler.rental)
    input(row, 'H', traveler.lodging)
    input(row, 'I', traveler.meals)
    sheet.getCell(`J${row}`).value = { formula: `${number(common.allowance)}*${number(common.days)}`, result: calculated.daily }
    sheet.getCell(`K${row}`).value = { formula: `ROUNDDOWN(((${number(common.distance)}/${number(common.efficiency)})*$L$5),-1)`, result: calculated.transport }
    input(row, 'L', common.toll)
    input(row, 'M', traveler.taxi)
    input(row, 'N', traveler.parking)
    sheet.getCell(`O${row}`).value = { formula: `SUM(H${row}:N${row})`, result: calculated.total }
    sheet.getCell(`P${row}`).value = traveler.notes
    for (let col = 3; col <= 15; col++) {
      const cell = sheet.getRow(row).getCell(col)
      cell.numFmt = moneyFormat
      cell.alignment = { horizontal: 'right', vertical: 'middle' }
    }
    const nameCell = sheet.getCell(`B${row}`)
    nameCell.fill = fill(color.gray)
    nameCell.font = { name: '맑은 고딕', size: 11, bold: true }
    nameCell.alignment = { horizontal: 'center', vertical: 'middle' }
    const cardCell = sheet.getCell(`E${row}`)
    cardCell.fill = fill(color.green)
    cardCell.font = { name: '맑은 고딕', size: 11, bold: true }
    for (const col of ['H', 'I', 'J', 'K', 'L', 'M', 'N']) sheet.getCell(`${col}${row}`).fill = fill(color.yellow)
    for (const col of ['H', 'I']) {
      sheet.getCell(`${col}${row}`).font = { name: '맑은 고딕', size: 11, color: { argb: color.blue } }
    }
    for (const col of ['J', 'K', 'L']) sheet.getCell(`${col}${row}`).font = { name: '맑은 고딕', size: 11, bold: true }
    sheet.getCell(`O${row}`).font = { name: '맑은 고딕', size: 11, bold: true }
    sheet.getCell(`P${row}`).font = { name: '맑은 고딕', size: 10 }
    sheet.getCell(`P${row}`).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
  })
  sheet.getCell(`B${totalRow}`).value = '총계'
  sheet.getCell(`B${totalRow}`).alignment = { horizontal: 'center', vertical: 'middle' }
  const sumFields: Record<string, number> = { C: 0, D: 0, E: 0, F: 0, G: 0, H: 0, I: 0, J: 0, K: 0, L: 0, M: 0, N: 0, O: 0 }
  for (const traveler of travelers) {
    const calculated = calculate(common, traveler)
    sumFields.C += number(traveler.outbound); sumFields.D += number(traveler.returnFare)
    sumFields.E += number(traveler.cardParking); sumFields.F += number(traveler.rental)
    sumFields.H += number(traveler.lodging); sumFields.I += number(traveler.meals)
    sumFields.J += calculated.daily; sumFields.K += calculated.transport; sumFields.L += number(common.toll)
    sumFields.M += number(traveler.taxi); sumFields.N += number(traveler.parking); sumFields.O += calculated.total
  }
  for (const [col, result] of Object.entries(sumFields)) {
    const cell = sheet.getCell(`${col}${totalRow}`)
    cell.value = { formula: `SUM(${col}8:${col}${totalRow - 1})`, result }
    cell.numFmt = moneyFormat
    cell.alignment = { horizontal: 'right', vertical: 'middle' }
  }
  for (let col = 2; col <= 16; col++) {
    const cell = sheet.getRow(totalRow).getCell(col)
    if (col === 2) cell.fill = fill(color.gray)
    cell.font = { name: '맑은 고딕', size: col === 16 ? 10 : 11, bold: true }
  }
  for (let row = 7; row <= totalRow; row++) {
    for (let col = 2; col <= 16; col++) {
      sheet.getRow(row).getCell(col).border = {
        left: side(col === 8 || col === 15 ? 'medium' : 'thin'),
        right: side(col === 15 ? 'medium' : 'thin'),
        top: side(row === 7 && col >= 8 && col <= 15 ? 'medium' : 'thin'),
        bottom: side(row === totalRow && col >= 8 && col <= 15 ? 'medium' : 'thin'),
      }
    }
  }
  const displayFormula = `=ROUNDDOWN(((${number(common.distance)}/${number(common.efficiency)})*${displayedFuel}),-1)`
  travelers.forEach((traveler, index) => {
    const row = totalRow + 1 + index * 2
    sheet.getCell(`B${row}`).value = `※ 교통비 계산식 (${traveler.name.trim()})`
    const formulaNote = sheet.getCell(`B${row + 1}`)
    formulaNote.numFmt = '@'
    formulaNote.value = displayFormula
  })
  return workbook
}
export function workbookFilename(report: Report): string {
  const sanitized = report.common.title.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').trim()
  const title = Array.from(sanitized).slice(0, 70).join('') || '출장여비'
  const match = report.common.date.match(/^(\d{4})-(\d{2})-(\d{2})/)
  const date = match ? `${match[1].slice(2)}_${match[2]}_${match[3]}` : report.common.date.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_')
  return `출장여비_${title}_${date}.xlsx`
}
