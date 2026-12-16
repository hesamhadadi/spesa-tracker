import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateBalance } from './src/balance.ts'

test('four months of variable transactions against a reserved budget', () => {
  const costs = [
    { frequency: 'monthly', amount: 600 },
    { frequency: 'weekly', amount: 25 },
    { frequency: 'oneTime', amount: 200 },
  ]
  const entries = []
  for (const [income, expense, expected] of [
    [100, 80, 1020],
    [0, 150, 870],
    [250, 40, 1080],
    [50, 130, 1000],
  ]) {
    if (income) entries.push({ type: 'income', amount: income })
    entries.push({ type: 'expense', amount: expense })
    const result = calculateBalance(4000, 4, costs, entries)
    assert.equal(result.planned, 3000)
    assert.equal(result.live, expected)
  }
  const final = calculateBalance(4000, 4, costs, entries)
  assert.equal(final.actualIncome, 400)
  assert.equal(final.actualExpenses, 400)
  assert.equal(final.afterPlan, 1400)
})
