import { describe, expect, it } from 'vitest'
import type { ICashEntry } from '../../server/contracts/types'
import { calculateCashSummary, cashBusinessDate } from './cashSummary'

function entry(paymentMethod: ICashEntry['paymentMethod'], amountCents: number): ICashEntry {
  return {
    id: `${paymentMethod}-${amountCents}`,
    kind: 'adjustment',
    direction: amountCents < 0 ? 'out' : 'in',
    paymentMethod,
    amountCents,
    description: '',
    reason: '',
    occurredAt: '2026-08-24T12:00:00Z',
  }
}

describe('cash summary', () => {
  it('shows zero before the first movement of the month', () => {
    expect(calculateCashSummary([])).toEqual({
      totals: { cash: 0, pix: 0, debit_card: 0, credit_card: 0 },
      incomeCents: 0,
      expenseCents: 0,
      resultCents: 0,
    })
  })

  it('calculates signed monthly totals separately from the daily result', () => {
    const today = [entry('cash', 4_500), entry('pix', -12_995)]
    const month = calculateCashSummary([entry('pix', 20_000), entry('debit_card', 5_000), ...today])

    expect(month.totals).toEqual({ cash: 4_500, pix: 7_005, debit_card: 5_000, credit_card: 0 })
    expect(month.incomeCents).toBe(29_500)
    expect(month.expenseCents).toBe(12_995)
    expect(month.resultCents).toBe(16_505)
    expect(calculateCashSummary(today).resultCents).toBe(-8_495)
  })

  it('changes months at midnight in São Paulo', () => {
    expect(cashBusinessDate(new Date('2026-12-01T02:59:59Z'))).toBe('2026-11-30')
    expect(cashBusinessDate(new Date('2026-12-01T03:00:00Z'))).toBe('2026-12-01')
  })
})
