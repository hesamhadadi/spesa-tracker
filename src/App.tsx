import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  Banknote,
  CalendarDays,
  Check,
  CircleDollarSign,
  Download,
  Flame,
  Landmark,
  LineChart,
  Minus,
  PiggyBank,
  Plus,
  ReceiptText,
  Save,
  ShoppingBasket,
  Sparkles,
  Target,
  Trash2,
  WalletCards,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

type BudgetItem = {
  id: string
  title: string
  monthly: number
  note: string
  category: 'fixed' | 'grocery' | 'fresh' | 'campus' | 'life'
  mode: 'monthly' | 'oneTime'
  done: boolean
}

type Expense = {
  id: string
  title: string
  amount: number
  category: string
  date: string
}

type AppData = {
  totalBudget: number
  months: number
  goal: string
  items: BudgetItem[]
  expenses: Expense[]
}

const currency = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2,
})

const today = new Date().toISOString().slice(0, 10)

const initialItems: BudgetItem[] = [
  {
    id: crypto.randomUUID(),
    title: 'اجاره خانه',
    monthly: 400,
    note: 'قرارداد تا آخر سپتامبر',
    category: 'fixed',
    mode: 'monthly',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'حمل و نقل شهری GTT',
    monthly: 0,
    note: 'تا اول فوریه اعتبار دارد',
    category: 'fixed',
    mode: 'monthly',
    done: true,
  },
  {
    id: crypto.randomUUID(),
    title: 'اینترنت و سیم کارت',
    monthly: 9,
    note: 'شارژ ماهانه',
    category: 'fixed',
    mode: 'monthly',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'آب معدنی',
    monthly: 5.2,
    note: 'هفته ای 1.3 یورو',
    category: 'fresh',
    mode: 'monthly',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'تخم مرغ',
    monthly: 8,
    note: 'هر دو هفته 4 یورو',
    category: 'fresh',
    mode: 'monthly',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'مرغ و گوشت',
    monthly: 10,
    note: 'قابل فریز کردن',
    category: 'grocery',
    mode: 'monthly',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'کنسروجات',
    monthly: 10,
    note: 'خرید عمده اول ماه',
    category: 'grocery',
    mode: 'monthly',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'نون',
    monthly: 10,
    note: 'یا مواد پخت خانگی',
    category: 'grocery',
    mode: 'monthly',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'روغن',
    monthly: 2,
    note: 'یک عدد در ماه',
    category: 'grocery',
    mode: 'monthly',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'کره',
    monthly: 5,
    note: 'مصرف آشپزی',
    category: 'fresh',
    mode: 'monthly',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'پنیر',
    monthly: 4,
    note: 'صبحانه و اسنک',
    category: 'fresh',
    mode: 'monthly',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'پودر قهوه',
    monthly: 6,
    note: 'اول ماه بخر',
    category: 'grocery',
    mode: 'monthly',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'آبجو',
    monthly: 5,
    note: 'بودجه دلخوشی',
    category: 'life',
    mode: 'monthly',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'برنج',
    monthly: 7,
    note: 'یک بسته 5 کیلویی برای دو ماه آخر',
    category: 'grocery',
    mode: 'oneTime',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'میوه',
    monthly: 10,
    note: 'خرید تازه هفتگی',
    category: 'fresh',
    mode: 'monthly',
    done: false,
  },
  {
    id: crypto.randomUUID(),
    title: 'منسا دانشگاه',
    monthly: 30,
    note: '10 وعده 3 یورویی',
    category: 'campus',
    mode: 'monthly',
    done: false,
  },
]

const initialData: AppData = {
  totalBudget: 4000,
  months: 4,
  goal: 'مدیریت بورس تا آخر سپتامبر بدون استرس',
  items: initialItems,
  expenses: [
    {
      id: crypto.randomUUID(),
      title: 'نمونه خرج کافه',
      amount: 2.5,
      category: 'life',
      date: today,
    },
  ],
}

const categoryMeta = {
  fixed: { label: 'ثابت', color: '#1f8a70' },
  grocery: { label: 'خرید عمده', color: '#f2a541' },
  fresh: { label: 'تازه', color: '#ef476f' },
  campus: { label: 'دانشگاه', color: '#4d96ff' },
  life: { label: 'دلخوشی', color: '#7c3aed' },
} satisfies Record<BudgetItem['category'], { label: string; color: string }>

const loadData = (): AppData => {
  const saved = localStorage.getItem('budgetino-data')
  if (!saved) return initialData

  try {
    return JSON.parse(saved) as AppData
  } catch {
    return initialData
  }
}

const costForPeriod = (item: BudgetItem, months: number) =>
  item.mode === 'oneTime' ? item.monthly : item.monthly * months

function App() {
  const [data, setData] = useState<AppData>(loadData)
  const [newExpense, setNewExpense] = useState({
    title: '',
    amount: '',
    category: 'life',
  })
  const [newItem, setNewItem] = useState({
    title: '',
    monthly: '',
    note: '',
    category: 'grocery' as BudgetItem['category'],
    mode: 'monthly' as BudgetItem['mode'],
  })
  const [syncState, setSyncState] = useState<'idle' | 'saving' | 'saved' | 'error'>(
    'idle',
  )

  useEffect(() => {
    let cancelled = false

    fetch('/api/plans/default')
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { plan?: AppData } | null) => {
        if (cancelled || !payload?.plan?.items?.length) return
        setData(payload.plan)
        localStorage.setItem('budgetino-data', JSON.stringify(payload.plan))
      })
      .catch(() => {
        setSyncState('error')
      })

    return () => {
      cancelled = true
    }
  }, [])

  const totals = useMemo(() => {
    const planned = data.items.reduce(
      (sum, item) => sum + costForPeriod(item, data.months),
      0,
    )
    const spent = data.expenses.reduce((sum, expense) => sum + expense.amount, 0)
    const remainingAfterPlan = data.totalBudget - planned
    const liveRemaining = data.totalBudget - planned - spent
    const monthlyPlan = planned / data.months
    const dailySafe = liveRemaining / Math.max(data.months * 30, 1)
    const bulkMonth = data.items
      .filter((item) => item.category === 'grocery')
      .reduce((sum, item) => sum + item.monthly, 0)
    const freshMonth = data.items
      .filter((item) => item.category === 'fresh')
      .reduce((sum, item) => sum + item.monthly, 0)

    return {
      planned,
      spent,
      remainingAfterPlan,
      liveRemaining,
      monthlyPlan,
      dailySafe,
      bulkMonth,
      freshMonth,
      progress: Math.min((planned + spent) / data.totalBudget, 1) * 100,
    }
  }, [data])

  const categoryRows = useMemo(
    () =>
      Object.entries(categoryMeta).map(([key, meta]) => {
        const value = data.items
          .filter((item) => item.category === key)
          .reduce((sum, item) => sum + costForPeriod(item, data.months), 0)
        return { name: meta.label, value, color: meta.color }
      }),
    [data.items, data.months],
  )

  const monthProjection = useMemo(
    () =>
      Array.from({ length: data.months }, (_, index) => {
        const monthPlanned = data.items.reduce((sum, item) => {
          if (item.mode === 'oneTime') {
            return index === data.months - 1 ? sum + item.monthly : sum
          }
          return sum + item.monthly
        }, 0)
        const spentShare = data.expenses.length ? totals.spent / data.months : 0
        return {
          name: `ماه ${index + 1}`,
          planned: Number(monthPlanned.toFixed(2)),
          left: Number((data.totalBudget / data.months - monthPlanned - spentShare).toFixed(2)),
        }
      }),
    [data.expenses.length, data.items, data.months, data.totalBudget, totals.spent],
  )

  const setAndPersist = (next: AppData) => {
    setData(next)
    localStorage.setItem('budgetino-data', JSON.stringify(next))
  }

  const addExpense = () => {
    const amount = Number(newExpense.amount)
    if (!newExpense.title.trim() || Number.isNaN(amount) || amount <= 0) return

    setAndPersist({
      ...data,
      expenses: [
        {
          id: crypto.randomUUID(),
          title: newExpense.title.trim(),
          amount,
          category: newExpense.category,
          date: today,
        },
        ...data.expenses,
      ],
    })
    setNewExpense({ title: '', amount: '', category: 'life' })
  }

  const addItem = () => {
    const monthly = Number(newItem.monthly)
    if (!newItem.title.trim() || Number.isNaN(monthly) || monthly < 0) return

    setAndPersist({
      ...data,
      items: [
        ...data.items,
        {
          id: crypto.randomUUID(),
          title: newItem.title.trim(),
          monthly,
          note: newItem.note.trim(),
          category: newItem.category,
          mode: newItem.mode,
          done: false,
        },
      ],
    })
    setNewItem({
      title: '',
      monthly: '',
      note: '',
      category: 'grocery',
      mode: 'monthly',
    })
  }

  const syncWithMongo = async () => {
    setSyncState('saving')
    try {
      const response = await fetch('/api/plans/default', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) throw new Error('Sync failed')
      setSyncState('saved')
    } catch {
      setSyncState('error')
    }
  }

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'budgetino-plan.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="app-shell" dir="rtl">
      <section className="hero-panel">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="brand-mark">
            <PiggyBank size={22} />
            <span>Budgetino</span>
          </div>
          <h1>مدیریت بورس و نقدینگی، دقیق و بی رحم</h1>
          <p>{data.goal}</p>
          <div className="hero-actions">
            <button type="button" onClick={syncWithMongo}>
              <Save size={18} />
              {syncState === 'saving'
                ? 'در حال ذخیره'
                : syncState === 'saved'
                  ? 'ذخیره شد'
                  : 'ذخیره MongoDB'}
            </button>
            <button type="button" className="ghost" onClick={exportJson}>
              <Download size={18} />
              خروجی JSON
            </button>
          </div>
        </motion.div>

        <motion.div
          className="vault-card"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.1 }}
        >
          <span>موجودی آماده برای خرج های دیگر</span>
          <strong>{currency.format(totals.liveRemaining)}</strong>
          <div className="progress-track">
            <div style={{ width: `${totals.progress}%` }} />
          </div>
          <small>
            {currency.format(totals.planned)} برنامه ریزی شده،{' '}
            {currency.format(totals.spent)} خرج ثبت شده
          </small>
        </motion.div>
      </section>

      <section className="metrics-grid">
        <Metric
          icon={<Banknote />}
          label="بودجه اولیه"
          value={currency.format(data.totalBudget)}
          accent="#1f8a70"
        />
        <Metric
          icon={<CalendarDays />}
          label="هزینه ماهانه پلن"
          value={currency.format(totals.monthlyPlan)}
          accent="#4d96ff"
        />
        <Metric
          icon={<Target />}
          label="باقی مانده بعد از پلن"
          value={currency.format(totals.remainingAfterPlan)}
          accent="#f2a541"
        />
        <Metric
          icon={<Flame />}
          label="خرج امن روزانه"
          value={currency.format(totals.dailySafe)}
          accent="#ef476f"
        />
      </section>

      <section className="control-strip">
        <label>
          بودجه
          <input
            type="number"
            value={data.totalBudget}
            onChange={(event) =>
              setAndPersist({ ...data, totalBudget: Number(event.target.value) })
            }
          />
        </label>
        <label>
          تعداد ماه
          <input
            type="number"
            min={1}
            value={data.months}
            onChange={(event) =>
              setAndPersist({ ...data, months: Number(event.target.value) })
            }
          />
        </label>
        <label className="wide">
          هدف مالی
          <input
            value={data.goal}
            onChange={(event) => setAndPersist({ ...data, goal: event.target.value })}
          />
        </label>
      </section>

      <section className="dashboard-grid">
        <div className="panel wide-panel">
          <div className="panel-heading">
            <div>
              <LineChart size={20} />
              <h2>مسیر نقدینگی</h2>
            </div>
            <span>پیش بینی ماهانه</span>
          </div>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={monthProjection}>
                <defs>
                  <linearGradient id="planned" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#4d96ff" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#4d96ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#dde4ea" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={44} />
                <Tooltip formatter={(value) => currency.format(Number(value))} />
                <Area
                  type="monotone"
                  dataKey="planned"
                  stroke="#4d96ff"
                  fill="url(#planned)"
                  name="هزینه"
                />
                <Area
                  type="monotone"
                  dataKey="left"
                  stroke="#1f8a70"
                  fill="#1f8a7025"
                  name="آزاد"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <CircleDollarSign size={20} />
              <h2>تقسیم بودجه</h2>
            </div>
          </div>
          <div className="chart-frame compact">
            <ResponsiveContainer width="100%" height={245}>
              <PieChart>
                <Pie data={categoryRows} dataKey="value" innerRadius={62} outerRadius={92}>
                  {categoryRows.map((row) => (
                    <Cell key={row.name} fill={row.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => currency.format(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="legend-list">
            {categoryRows.map((row) => (
              <span key={row.name}>
                <i style={{ background: row.color }} />
                {row.name} {currency.format(row.value)}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="panel wide-panel">
          <div className="panel-heading">
            <div>
              <ReceiptText size={20} />
              <h2>برنامه هزینه ها</h2>
            </div>
            <span>{data.items.length} ردیف</span>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>شرح هزینه</th>
                  <th>ماهانه</th>
                  <th>{data.months} ماهه</th>
                  <th>دسته</th>
                  <th>توضیحات</th>
                  <th>وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>{currency.format(item.monthly)}</td>
                    <td>{currency.format(costForPeriod(item, data.months))}</td>
                    <td>
                      <span
                        className="pill"
                        style={{ ['--pill' as string]: categoryMeta[item.category].color }}
                      >
                        {categoryMeta[item.category].label}
                      </span>
                    </td>
                    <td>{item.note}</td>
                    <td>
                      <button
                        type="button"
                        className={item.done ? 'icon-button done' : 'icon-button'}
                        onClick={() =>
                          setAndPersist({
                            ...data,
                            items: data.items.map((candidate) =>
                              candidate.id === item.id
                                ? { ...candidate, done: !candidate.done }
                                : candidate,
                            ),
                          })
                        }
                        title="تغییر وضعیت"
                      >
                        {item.done ? <Check size={16} /> : <Minus size={16} />}
                      </button>
                      <button
                        type="button"
                        className="icon-button danger"
                        onClick={() =>
                          setAndPersist({
                            ...data,
                            items: data.items.filter((candidate) => candidate.id !== item.id),
                          })
                        }
                        title="حذف"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel planner-card">
          <div className="panel-heading">
            <div>
              <ShoppingBasket size={20} />
              <h2>خرید اول ماه</h2>
            </div>
          </div>
          <div className="shopping-total">
            <span>خرید عمده پیشنهادی</span>
            <strong>{currency.format(totals.bulkMonth)}</strong>
          </div>
          <div className="shopping-total fresh">
            <span>خریدهای تازه ماهانه</span>
            <strong>{currency.format(totals.freshMonth)}</strong>
          </div>
          <ul className="smart-list">
            <li>کنسرو، برنج، قهوه، روغن و مواد خشک را اول ماه بخر.</li>
            <li>مرغ را اگر عمده می گیری همان روز بسته بندی و فریز کن.</li>
            <li>میوه، تخم مرغ، پنیر و کره را تازه و مرحله ای نگه دار.</li>
          </ul>
        </div>
      </section>

      <section className="dashboard-grid bottom-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <Plus size={20} />
              <h2>افزودن هزینه ثابت</h2>
            </div>
          </div>
          <div className="form-stack">
            <input
              placeholder="مثلا تنباکو یا قطار ریمینی"
              value={newItem.title}
              onChange={(event) => setNewItem({ ...newItem, title: event.target.value })}
            />
            <input
              type="number"
              placeholder="مبلغ"
              value={newItem.monthly}
              onChange={(event) => setNewItem({ ...newItem, monthly: event.target.value })}
            />
            <input
              placeholder="توضیح کوتاه"
              value={newItem.note}
              onChange={(event) => setNewItem({ ...newItem, note: event.target.value })}
            />
            <div className="split">
              <select
                value={newItem.category}
                onChange={(event) =>
                  setNewItem({
                    ...newItem,
                    category: event.target.value as BudgetItem['category'],
                  })
                }
              >
                {Object.entries(categoryMeta).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                  </option>
                ))}
              </select>
              <select
                value={newItem.mode}
                onChange={(event) =>
                  setNewItem({ ...newItem, mode: event.target.value as BudgetItem['mode'] })
                }
              >
                <option value="monthly">ماهانه</option>
                <option value="oneTime">یکباره</option>
              </select>
            </div>
            <button type="button" onClick={addItem}>
              <Plus size={18} />
              اضافه کن
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <WalletCards size={20} />
              <h2>ثبت خرج واقعی</h2>
            </div>
          </div>
          <div className="form-stack">
            <input
              placeholder="مثلا منسا یا خرید Lidl"
              value={newExpense.title}
              onChange={(event) =>
                setNewExpense({ ...newExpense, title: event.target.value })
              }
            />
            <input
              type="number"
              placeholder="مبلغ"
              value={newExpense.amount}
              onChange={(event) =>
                setNewExpense({ ...newExpense, amount: event.target.value })
              }
            />
            <select
              value={newExpense.category}
              onChange={(event) =>
                setNewExpense({ ...newExpense, category: event.target.value })
              }
            >
              {Object.entries(categoryMeta).map(([key, meta]) => (
                <option key={key} value={key}>
                  {meta.label}
                </option>
              ))}
            </select>
            <button type="button" onClick={addExpense}>
              <Plus size={18} />
              ثبت خرج
            </button>
          </div>
          <div className="expense-feed">
            {data.expenses.map((expense) => (
              <div key={expense.id}>
                <span>
                  {expense.title}
                  <small>{expense.date}</small>
                </span>
                <strong>{currency.format(expense.amount)}</strong>
                <button
                  type="button"
                  className="icon-button danger"
                  onClick={() =>
                    setAndPersist({
                      ...data,
                      expenses: data.expenses.filter((row) => row.id !== expense.id),
                    })
                  }
                  title="حذف خرج"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <Landmark size={20} />
              <h2>تحلیل سریع</h2>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={categoryRows}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dde4ea" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} width={44} />
              <Tooltip formatter={(value) => currency.format(Number(value))} />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {categoryRows.map((row) => (
                  <Cell key={row.name} fill={row.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="insight">
            <Sparkles size={18} />
            {totals.liveRemaining > 1500
              ? 'پلن فعلی فضای زیادی برای ریمینی، پاد، پروژه ها و صندوق اضطراری می گذارد.'
              : 'بودجه آزاد کم شده؛ بهتر است قبل از خرج جدید سقف روزانه را پایین بیاوری.'}
          </div>
        </div>
      </section>
    </main>
  )
}

function Metric({
  icon,
  label,
  value,
  accent,
}: {
  icon: ReactNode
  label: string
  value: string
  accent: string
}) {
  return (
    <motion.div
      className="metric-card"
      style={{ ['--accent' as string]: accent }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <span>{icon}</span>
      <small>{label}</small>
      <strong>{value}</strong>
    </motion.div>
  )
}

export default App
