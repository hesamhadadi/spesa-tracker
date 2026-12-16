type PlannedCost = {
  amount: number
  frequency: 'monthly' | 'weekly' | 'biweekly' | 'oneTime'
}

type Entry = { type: 'expense' | 'income'; amount: number }

export const monthlyAmount = (item: PlannedCost) => {
  if (item.frequency === 'weekly') return item.amount * 4
  if (item.frequency === 'biweekly') return item.amount * 2
  if (item.frequency === 'oneTime') return 0
  return item.amount
}

export const periodAmount = (item: PlannedCost, months: number) =>
  item.frequency === 'oneTime' ? item.amount : monthlyAmount(item) * months

export function calculateBalance(
  totalCash: number,
  months: number,
  recurring: PlannedCost[],
  transactions: Entry[],
) {
  const planned = recurring.reduce((sum, item) => sum + periodAmount(item, months), 0)
  const actualExpenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0)
  const actualIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0)
  const totalAvailable = totalCash + actualIncome
  const afterPlan = totalAvailable - planned
  const live = totalAvailable - planned - actualExpenses
  return { planned, actualExpenses, actualIncome, totalAvailable, afterPlan, live }
}
