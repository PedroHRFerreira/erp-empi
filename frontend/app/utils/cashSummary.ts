import type { ICashEntry } from '../../server/contracts/types'

const businessDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export function cashBusinessDate(now = new Date()) {
  return businessDate.format(now)
}

export function calculateCashSummary(entries: ICashEntry[]) {
  const totals = { cash: 0, pix: 0, debit_card: 0, credit_card: 0 }
  let incomeCents = 0
  let expenseCents = 0

  for (const entry of entries) {
    if (Object.hasOwn(totals, entry.paymentMethod)) {
      totals[entry.paymentMethod] += entry.amountCents
    }
    incomeCents += Math.max(0, entry.amountCents)
    expenseCents += Math.max(0, -entry.amountCents)
  }

  return { totals, incomeCents, expenseCents, resultCents: incomeCents - expenseCents }
}
