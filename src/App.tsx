import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  BadgeEuro,
  Banknote,
  CalendarClock,
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronRight,
  CircleGauge,
  CreditCard,
  Flame,
  Landmark,
  LockKeyhole,
  LogOut,
  PiggyBank,
  Plus,
  ReceiptText,
  Save,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingDown,
  UserPlus,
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

type Category = 'housing' | 'food' | 'transport' | 'study' | 'health' | 'fun' | 'saving'
type Frequency = 'monthly' | 'weekly' | 'biweekly' | 'oneTime'
type TransactionType = 'expense' | 'income'

type User = {
  id: string
  name: string
  email: string
}

type Profile = {
  appName: string
  city: string
  totalCash: number
  planMonths: number
  monthlyIncome: number
  rent: number
  contractEnd: string
  transportCoveredUntil: string
  emergencyTarget: number
  dailyMoodLimit: number
}

type Wallet = {
  id: string
  name: string
  balance: number
  color: string
}

type Recurring = {
  id: string
  title: string
  amount: number
  category: Category
  frequency: Frequency
  priority: 1 | 2 | 3
  note: string
}

type Transaction = {
  id: string
  title: string
  amount: number
  category: Category
  type: TransactionType
  date: string
  walletId: string
}

type Goal = {
  id: string
  title: string
  target: number
  saved: number
  deadline: string
}

type Plan = {
  profile: Profile
  wallets: Wallet[]
  recurring: Recurring[]
  expenses: Transaction[]
  goals: Goal[]
}

const today = new Date().toISOString().slice(0, 10)

const euro = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2,
})

const categories: Record<Category, { label: string; color: string }> = {
  housing: { label: 'خانه', color: '#1f8a70' },
  food: { label: 'خوراک', color: '#f2a541' },
  transport: { label: 'رفت و آمد', color: '#4d96ff' },
  study: { label: 'دانشگاه', color: '#7657ff' },
  health: { label: 'سلامت', color: '#00a6a6' },
  fun: { label: 'دلخوشی', color: '#ef476f' },
  saving: { label: 'پس انداز', color: '#13201d' },
}

const starterPlan: Plan = {
  profile: {
    appName: 'Budgetino',
    city: 'Torino',
    totalCash: 4000,
    planMonths: 4,
    monthlyIncome: 0,
    rent: 400,
    contractEnd: '2026-09-30',
    transportCoveredUntil: '2027-02-01',
    emergencyTarget: 600,
    dailyMoodLimit: 15,
  },
  wallets: [
    { id: crypto.randomUUID(), name: 'حساب اصلی', balance: 4000, color: '#1f8a70' },
    { id: crypto.randomUUID(), name: 'نقدی', balance: 0, color: '#f2a541' },
  ],
  recurring: [
    { id: crypto.randomUUID(), title: 'اجاره خانه', amount: 400, category: 'housing', frequency: 'monthly', priority: 1, note: 'تا آخر سپتامبر' },
    { id: crypto.randomUUID(), title: 'اینترنت و سیم کارت', amount: 9, category: 'transport', frequency: 'monthly', priority: 1, note: 'ماهیانه' },
    { id: crypto.randomUUID(), title: 'آب معدنی', amount: 1.3, category: 'food', frequency: 'weekly', priority: 2, note: 'هفته ای یک باکس' },
    { id: crypto.randomUUID(), title: 'تخم مرغ', amount: 4, category: 'food', frequency: 'biweekly', priority: 2, note: 'هر دو هفته' },
    { id: crypto.randomUUID(), title: 'مرغ و گوشت', amount: 10, category: 'food', frequency: 'monthly', priority: 2, note: 'قابل فریز' },
    { id: crypto.randomUUID(), title: 'کنسروجات', amount: 10, category: 'food', frequency: 'monthly', priority: 2, note: 'خرید عمده اول ماه' },
    { id: crypto.randomUUID(), title: 'نون', amount: 10, category: 'food', frequency: 'monthly', priority: 2, note: 'ماهانه' },
    { id: crypto.randomUUID(), title: 'روغن', amount: 2, category: 'food', frequency: 'monthly', priority: 2, note: 'ماهانه' },
    { id: crypto.randomUUID(), title: 'کره', amount: 5, category: 'food', frequency: 'monthly', priority: 2, note: 'ماهانه' },
    { id: crypto.randomUUID(), title: 'پنیر', amount: 4, category: 'food', frequency: 'monthly', priority: 2, note: 'ماهانه' },
    { id: crypto.randomUUID(), title: 'قهوه', amount: 6, category: 'food', frequency: 'monthly', priority: 2, note: 'اول ماه' },
    { id: crypto.randomUUID(), title: 'آبجو', amount: 5, category: 'fun', frequency: 'monthly', priority: 3, note: 'بودجه دلخوشی' },
    { id: crypto.randomUUID(), title: 'برنج', amount: 7, category: 'food', frequency: 'oneTime', priority: 2, note: 'یک بسته 5 کیلویی' },
    { id: crypto.randomUUID(), title: 'میوه', amount: 10, category: 'food', frequency: 'monthly', priority: 2, note: 'تازه بخر' },
    { id: crypto.randomUUID(), title: 'منسا دانشگاه', amount: 30, category: 'study', frequency: 'monthly', priority: 2, note: '10 وعده 3 یورویی' },
  ],
  expenses: [],
  goals: [
    { id: crypto.randomUUID(), title: 'صندوق اضطراری', target: 600, saved: 0, deadline: '2026-09-30' },
    { id: crypto.randomUUID(), title: 'ریمینی / سفر', target: 250, saved: 0, deadline: '2026-08-31' },
  ],
}

const monthlyAmount = (item: Recurring) => {
  if (item.frequency === 'weekly') return item.amount * 4
  if (item.frequency === 'biweekly') return item.amount * 2
  if (item.frequency === 'oneTime') return 0
  return item.amount
}

const periodAmount = (item: Recurring, months: number) =>
  item.frequency === 'oneTime' ? item.amount : monthlyAmount(item) * months

const authHeaders = (token: string) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
})

const readApiJson = async <T,>(response: Response): Promise<T> => {
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error('API روی سرور درست deploy نشده یا env دیتابیس تنظیم نیست.')
  }

  const payload = await response.json()
  if (!response.ok) {
    throw new Error(payload.error || 'درخواست ناموفق بود')
  }
  return payload as T
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('budgetino-token') || '')
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('budgetino-user')
    return saved ? (JSON.parse(saved) as User) : null
  })
  const [plan, setPlan] = useState<Plan>(() => {
    const saved = localStorage.getItem('budgetino-plan')
    return saved ? (JSON.parse(saved) as Plan) : starterPlan
  })
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register')
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' })
  const [authError, setAuthError] = useState('')
  const [syncState, setSyncState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [activePanel, setActivePanel] = useState<'overview' | 'profile' | 'budget' | 'transactions' | 'goals'>('overview')
  const [recurringDraft, setRecurringDraft] = useState({
    title: '',
    amount: '',
    category: 'food' as Category,
    frequency: 'monthly' as Frequency,
    priority: 2 as 1 | 2 | 3,
    note: '',
  })
  const [transactionDraft, setTransactionDraft] = useState({
    title: '',
    amount: '',
    category: 'food' as Category,
    type: 'expense' as TransactionType,
    walletId: plan.wallets[0]?.id || '',
  })
  const [goalDraft, setGoalDraft] = useState({ title: '', target: '', deadline: '2026-09-30' })

  useEffect(() => {
    if (!token) return

    fetch('/api/plan', { headers: authHeaders(token) })
      .then((response) => (response.ok ? readApiJson<{ plan?: Plan }>(response) : null))
      .then((payload: { plan?: Plan } | null) => {
        if (!payload?.plan) return
        setPlan(payload.plan)
        localStorage.setItem('budgetino-plan', JSON.stringify(payload.plan))
      })
      .catch(() => setSyncState('error'))
  }, [token])

  const totals = useMemo(() => {
    const months = Math.max(plan.profile.planMonths, 1)
    const planned = plan.recurring.reduce((sum, item) => sum + periodAmount(item, months), 0)
    const actualExpenses = plan.expenses
      .filter((item) => item.type === 'expense')
      .reduce((sum, item) => sum + item.amount, 0)
    const actualIncome = plan.expenses
      .filter((item) => item.type === 'income')
      .reduce((sum, item) => sum + item.amount, 0)
    const goalRemaining = plan.goals.reduce((sum, goal) => sum + Math.max(goal.target - goal.saved, 0), 0)
    const totalAvailable = plan.profile.totalCash + actualIncome
    const afterPlan = totalAvailable - planned
    const live = totalAvailable - planned - actualExpenses
    const dailySafe = live / (months * 30)
    const monthlyBurn = planned / months
    const runway = monthlyBurn > 0 ? totalAvailable / monthlyBurn : 0
    const emergencyProgress = Math.min(
      (plan.goals.find((goal) => goal.title.includes('اضطراری'))?.saved || 0) /
        Math.max(plan.profile.emergencyTarget, 1),
      1,
    )

    return {
      months,
      planned,
      actualExpenses,
      actualIncome,
      goalRemaining,
      totalAvailable,
      afterPlan,
      live,
      dailySafe,
      monthlyBurn,
      runway,
      emergencyProgress,
      healthScore: Math.max(
        0,
        Math.min(100, Math.round((live / Math.max(totalAvailable, 1)) * 65 + emergencyProgress * 35)),
      ),
    }
  }, [plan])

  const categoryData = useMemo(
    () =>
      Object.entries(categories).map(([key, meta]) => ({
        name: meta.label,
        color: meta.color,
        planned: plan.recurring
          .filter((item) => item.category === key)
          .reduce((sum, item) => sum + periodAmount(item, totals.months), 0),
        spent: plan.expenses
          .filter((item) => item.category === key && item.type === 'expense')
          .reduce((sum, item) => sum + item.amount, 0),
      })),
    [plan.expenses, plan.recurring, totals.months],
  )

  const projection = useMemo(() => {
    return Array.from({ length: totals.months }).reduce<{ month: string; cost: number; balance: number }[]>((rows, _, index) => {
      const previousBalance =
        rows[index - 1]?.balance ?? plan.profile.totalCash + totals.actualIncome
      const monthCost = plan.recurring.reduce((sum, item) => {
        if (item.frequency === 'oneTime') return index === totals.months - 1 ? sum + item.amount : sum
        return sum + monthlyAmount(item)
      }, 0)
      rows.push({
        month: `ماه ${index + 1}`,
        cost: Number(monthCost.toFixed(2)),
        balance: Number((previousBalance - monthCost).toFixed(2)),
      })
      return rows
    }, [])
  }, [plan.profile.totalCash, plan.recurring, totals.actualIncome, totals.months])

  const insights = useMemo(() => {
    const notes = []
    if (totals.dailySafe < plan.profile.dailyMoodLimit) {
      notes.push(`خرج امن روزانه از سقف دلخواهت کمتر شده؛ فعلا خرج های fun را محدود کن.`)
    } else {
      notes.push(`خرج امن روزانه بالای سقف دلخواه توست؛ هنوز فضای مانور داری.`)
    }
    if (totals.afterPlan > 1500) {
      notes.push(`بعد از هزینه های ضروری هنوز بالای ${euro.format(1500)} آزاد داری؛ بخشی را صندوق اضطراری کن.`)
    }
    if (totals.runway < totals.months) {
      notes.push(`runway از بازه برنامه کمتر است؛ یا درآمد اضافه کن یا هزینه تکراری کم کن.`)
    }
    if (plan.recurring.some((item) => item.frequency === 'oneTime')) {
      notes.push(`هزینه های یکباره را جدا نگه داشتم تا ماهانه را الکی باد نکند.`)
    }
    return notes
  }, [plan.profile.dailyMoodLimit, plan.recurring, totals.afterPlan, totals.dailySafe, totals.months, totals.runway])

  const persistPlan = (next: Plan) => {
    setPlan(next)
    localStorage.setItem('budgetino-plan', JSON.stringify(next))
  }

  const authenticate = async () => {
    setAuthError('')
    const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login'
    const body =
      authMode === 'register'
        ? authForm
        : { email: authForm.email, password: authForm.password }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const payload = await readApiJson<{ user: User; token: string }>(response)
      setToken(payload.token)
      setUser(payload.user)
      localStorage.setItem('budgetino-token', payload.token)
      localStorage.setItem('budgetino-user', JSON.stringify(payload.user))
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'مشکل در ورود')
    }
  }

  const savePlan = async () => {
    if (!token) return
    setSyncState('saving')
    try {
      const response = await fetch('/api/plan', {
        method: 'PUT',
        headers: authHeaders(token),
        body: JSON.stringify(plan),
      })
      await readApiJson<{ plan: Plan }>(response)
      setSyncState('saved')
    } catch {
      setSyncState('error')
    }
  }

  const logout = () => {
    setToken('')
    setUser(null)
    localStorage.removeItem('budgetino-token')
    localStorage.removeItem('budgetino-user')
  }

  const addRecurring = () => {
    const amount = Number(recurringDraft.amount)
    if (!recurringDraft.title.trim() || Number.isNaN(amount)) return
    persistPlan({
      ...plan,
      recurring: [
        ...plan.recurring,
        { ...recurringDraft, id: crypto.randomUUID(), amount, title: recurringDraft.title.trim() },
      ],
    })
    setRecurringDraft({ title: '', amount: '', category: 'food', frequency: 'monthly', priority: 2, note: '' })
  }

  const addTransaction = () => {
    const amount = Number(transactionDraft.amount)
    if (!transactionDraft.title.trim() || Number.isNaN(amount)) return
    persistPlan({
      ...plan,
      expenses: [
        {
          ...transactionDraft,
          id: crypto.randomUUID(),
          amount,
          title: transactionDraft.title.trim(),
          date: today,
          walletId: transactionDraft.walletId || plan.wallets[0]?.id || '',
        },
        ...plan.expenses,
      ],
    })
    setTransactionDraft({ title: '', amount: '', category: 'food', type: 'expense', walletId: plan.wallets[0]?.id || '' })
  }

  const addGoal = () => {
    const target = Number(goalDraft.target)
    if (!goalDraft.title.trim() || Number.isNaN(target)) return
    persistPlan({
      ...plan,
      goals: [...plan.goals, { id: crypto.randomUUID(), title: goalDraft.title.trim(), target, saved: 0, deadline: goalDraft.deadline }],
    })
    setGoalDraft({ title: '', target: '', deadline: '2026-09-30' })
  }

  if (!user) {
    return (
      <main className="auth-screen" dir="rtl">
        <motion.section className="auth-card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
          <div className="brand-lock">
            <PiggyBank />
            <span>Budgetino</span>
          </div>
          <h1>اپ مدیریت پول دانشجویی، نه فقط جدول خرج</h1>
          <p>ثبت نام کن، اطلاعات بورسیه و خرج ها را بده، Budgetino خودش runway، خرج امن، برنامه خرید، هدف ها و چارت ها را حساب می کند.</p>
          <div className="auth-tabs">
            <button className={authMode === 'register' ? 'active' : ''} onClick={() => setAuthMode('register')} type="button">
              <UserPlus size={18} />
              ثبت نام
            </button>
            <button className={authMode === 'login' ? 'active' : ''} onClick={() => setAuthMode('login')} type="button">
              <LockKeyhole size={18} />
              ورود
            </button>
          </div>
          <div className="form-grid">
            {authMode === 'register' && (
              <input placeholder="نام" value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} />
            )}
            <input placeholder="ایمیل" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} />
            <input type="password" placeholder="رمز عبور حداقل 6 کاراکتر" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} />
            {authError && <div className="error-box">{authError}</div>}
            <button type="button" onClick={authenticate}>
              <ShieldCheck size={18} />
              {authMode === 'register' ? 'ساخت حساب' : 'ورود به داشبورد'}
            </button>
          </div>
        </motion.section>
      </main>
    )
  }

  return (
    <main className="app-shell" dir="rtl">
      <section className="topbar">
        <div>
          <span className="eyebrow">Budgetino</span>
          <h1>داشبورد نقدینگی {user.name}</h1>
        </div>
        <div className="topbar-actions">
          <button type="button" onClick={savePlan}>
            <Save size={18} />
            {syncState === 'saving' ? 'در حال ذخیره' : syncState === 'saved' ? 'ذخیره شد' : 'ذخیره'}
          </button>
          <button type="button" className="ghost" onClick={logout}>
            <LogOut size={18} />
            خروج
          </button>
        </div>
      </section>

      <nav className="tabs">
        {[
          ['overview', 'نمای کلی'],
          ['profile', 'اطلاعات مالی'],
          ['budget', 'بودجه ها'],
          ['transactions', 'تراکنش ها'],
          ['goals', 'هدف ها'],
        ].map(([key, label]) => (
          <button key={key} className={activePanel === key ? 'active' : ''} onClick={() => setActivePanel(key as typeof activePanel)} type="button">
            {label}
          </button>
        ))}
      </nav>

      <section className="hero-board">
        <div className="hero-copy">
          <span className="eyebrow">Runway score: {totals.healthScore}/100</span>
          <h2>{plan.profile.totalCash >= totals.planned ? 'بورسیه کنترل شده است' : 'برنامه نیاز به اصلاح دارد'}</h2>
          <p>برای {totals.months} ماه آینده، هزینه برنامه ریزی شده {euro.format(totals.planned)} است و بعد از خرج های واقعی {euro.format(totals.live)} فضای نقدینگی داری.</p>
        </div>
        <div className="hero-number">
          <span>خرج امن روزانه</span>
          <strong>{euro.format(totals.dailySafe)}</strong>
          <small>Runway تقریبی: {totals.runway.toFixed(1)} ماه</small>
        </div>
      </section>

      <section className="metric-grid">
        <Metric icon={<Banknote />} label="پول قابل برنامه ریزی" value={euro.format(totals.totalAvailable)} accent="#1f8a70" />
        <Metric icon={<TrendingDown />} label="هزینه ماهانه" value={euro.format(totals.monthlyBurn)} accent="#ef476f" />
        <Metric icon={<CircleGauge />} label="باقی مانده بعد پلن" value={euro.format(totals.afterPlan)} accent="#4d96ff" />
        <Metric icon={<Target />} label="مانده هدف ها" value={euro.format(totals.goalRemaining)} accent="#f2a541" />
      </section>

      {activePanel === 'overview' && (
        <section className="content-grid">
          <Panel title="نمودار نقدینگی" icon={<ChartNoAxesCombined />}>
            <ResponsiveContainer width="100%" height={285}>
              <AreaChart data={projection}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dde4ea" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={48} />
                <Tooltip formatter={(value) => euro.format(Number(value))} />
                <Area dataKey="balance" name="مانده" stroke="#1f8a70" fill="#1f8a7033" />
                <Area dataKey="cost" name="خرج ماه" stroke="#ef476f" fill="#ef476f22" />
              </AreaChart>
            </ResponsiveContainer>
          </Panel>
          <Panel title="تقسیم هزینه ها" icon={<Landmark />}>
            <ResponsiveContainer width="100%" height={285}>
              <PieChart>
                <Pie data={categoryData} dataKey="planned" innerRadius={68} outerRadius={96}>
                  {categoryData.map((row) => <Cell key={row.name} fill={row.color} />)}
                </Pie>
                <Tooltip formatter={(value) => euro.format(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
            <div className="legend-list">
              {categoryData.filter((row) => row.planned > 0).map((row) => (
                <span key={row.name}><i style={{ background: row.color }} />{row.name}<b>{euro.format(row.planned)}</b></span>
              ))}
            </div>
          </Panel>
          <Panel title="Budgetino Insights" icon={<Sparkles />} wide>
            <div className="insight-grid">
              {insights.map((insight) => (
                <div key={insight} className="insight-card">
                  <CheckCircle2 size={18} />
                  {insight}
                </div>
              ))}
            </div>
          </Panel>
        </section>
      )}

      {activePanel === 'profile' && (
        <Panel title="اطلاعات مالی پایه" icon={<BadgeEuro />} wide>
          <div className="form-grid profile-grid">
            <Field label="شهر" value={plan.profile.city} onChange={(value) => persistPlan({ ...plan, profile: { ...plan.profile, city: value } })} />
            <NumberField label="کل پول فعلی" value={plan.profile.totalCash} onChange={(value) => persistPlan({ ...plan, profile: { ...plan.profile, totalCash: value } })} />
            <NumberField label="تعداد ماه برنامه" value={plan.profile.planMonths} onChange={(value) => persistPlan({ ...plan, profile: { ...plan.profile, planMonths: value } })} />
            <NumberField label="درآمد ماهانه احتمالی" value={plan.profile.monthlyIncome} onChange={(value) => persistPlan({ ...plan, profile: { ...plan.profile, monthlyIncome: value } })} />
            <NumberField label="اجاره ماهانه" value={plan.profile.rent} onChange={(value) => persistPlan({ ...plan, profile: { ...plan.profile, rent: value } })} />
            <Field label="پایان قرارداد" value={plan.profile.contractEnd} onChange={(value) => persistPlan({ ...plan, profile: { ...plan.profile, contractEnd: value } })} />
            <Field label="اعتبار حمل و نقل تا" value={plan.profile.transportCoveredUntil} onChange={(value) => persistPlan({ ...plan, profile: { ...plan.profile, transportCoveredUntil: value } })} />
            <NumberField label="هدف صندوق اضطراری" value={plan.profile.emergencyTarget} onChange={(value) => persistPlan({ ...plan, profile: { ...plan.profile, emergencyTarget: value } })} />
          </div>
        </Panel>
      )}

      {activePanel === 'budget' && (
        <section className="content-grid">
          <Panel title="هزینه های تکرارشونده" icon={<ReceiptText />} wide>
            <div className="table-wrap">
              <table>
                <thead><tr><th>عنوان</th><th>مبلغ</th><th>فرکانس</th><th>دسته</th><th>کل دوره</th><th>اولویت</th><th /></tr></thead>
                <tbody>
                  {plan.recurring.map((item) => (
                    <tr key={item.id}>
                      <td>{item.title}</td>
                      <td>{euro.format(item.amount)}</td>
                      <td>{frequencyLabel(item.frequency)}</td>
                      <td><span className="pill" style={{ ['--pill' as string]: categories[item.category].color }}>{categories[item.category].label}</span></td>
                      <td>{euro.format(periodAmount(item, totals.months))}</td>
                      <td>P{item.priority}</td>
                      <td><button className="icon-button danger" onClick={() => persistPlan({ ...plan, recurring: plan.recurring.filter((row) => row.id !== item.id) })}><Trash2 size={15} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
          <Panel title="افزودن بودجه" icon={<Plus />}>
            <BudgetForm draft={recurringDraft} setDraft={setRecurringDraft} onSubmit={addRecurring} />
          </Panel>
        </section>
      )}

      {activePanel === 'transactions' && (
        <section className="content-grid">
          <Panel title="ثبت تراکنش" icon={<CreditCard />}>
            <div className="form-grid">
              <input placeholder="عنوان خرج یا درآمد" value={transactionDraft.title} onChange={(event) => setTransactionDraft({ ...transactionDraft, title: event.target.value })} />
              <input type="number" placeholder="مبلغ" value={transactionDraft.amount} onChange={(event) => setTransactionDraft({ ...transactionDraft, amount: event.target.value })} />
              <select value={transactionDraft.type} onChange={(event) => setTransactionDraft({ ...transactionDraft, type: event.target.value as TransactionType })}>
                <option value="expense">خرج</option>
                <option value="income">درآمد</option>
              </select>
              <CategorySelect value={transactionDraft.category} onChange={(category) => setTransactionDraft({ ...transactionDraft, category })} />
              <button onClick={addTransaction} type="button"><Plus size={18} />ثبت تراکنش</button>
            </div>
          </Panel>
          <Panel title="آخرین تراکنش ها" icon={<WalletCards />} wide>
            <div className="transaction-list">
              {plan.expenses.map((item) => (
                <div key={item.id}>
                  <span><b>{item.title}</b><small>{item.date} / {categories[item.category].label}</small></span>
                  <strong className={item.type === 'income' ? 'income' : 'expense'}>{item.type === 'income' ? '+' : '-'}{euro.format(item.amount)}</strong>
                  <button className="icon-button danger" onClick={() => persistPlan({ ...plan, expenses: plan.expenses.filter((row) => row.id !== item.id) })}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="خرج واقعی در برابر برنامه" icon={<Flame />} wide>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dde4ea" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={48} />
                <Tooltip formatter={(value) => euro.format(Number(value))} />
                <Bar dataKey="planned" name="برنامه" fill="#1f8a70" radius={[8, 8, 0, 0]} />
                <Bar dataKey="spent" name="واقعی" fill="#ef476f" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Panel>
        </section>
      )}

      {activePanel === 'goals' && (
        <section className="content-grid">
          <Panel title="هدف های مالی" icon={<Target />} wide>
            <div className="goal-grid">
              {plan.goals.map((goal) => (
                <div className="goal-card" key={goal.id}>
                  <div>
                    <h3>{goal.title}</h3>
                    <span>{goal.deadline}</span>
                  </div>
                  <strong>{euro.format(goal.saved)} / {euro.format(goal.target)}</strong>
                  <input type="range" min={0} max={goal.target} value={goal.saved} onChange={(event) => persistPlan({ ...plan, goals: plan.goals.map((row) => row.id === goal.id ? { ...row, saved: Number(event.target.value) } : row) })} />
                  <button className="icon-button danger" onClick={() => persistPlan({ ...plan, goals: plan.goals.filter((row) => row.id !== goal.id) })}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="هدف جدید" icon={<CalendarClock />}>
            <div className="form-grid">
              <input placeholder="مثلا مک بوک، سفر، اضطراری" value={goalDraft.title} onChange={(event) => setGoalDraft({ ...goalDraft, title: event.target.value })} />
              <input type="number" placeholder="مبلغ هدف" value={goalDraft.target} onChange={(event) => setGoalDraft({ ...goalDraft, target: event.target.value })} />
              <input type="date" value={goalDraft.deadline} onChange={(event) => setGoalDraft({ ...goalDraft, deadline: event.target.value })} />
              <button onClick={addGoal} type="button"><Plus size={18} />ساخت هدف</button>
            </div>
          </Panel>
        </section>
      )}
    </main>
  )
}

function Metric({ icon, label, value, accent }: { icon: ReactNode; label: string; value: string; accent: string }) {
  return (
    <motion.div className="metric-card" style={{ ['--accent' as string]: accent }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <span>{icon}</span>
      <small>{label}</small>
      <strong>{value}</strong>
    </motion.div>
  )
}

function Panel({ title, icon, children, wide = false }: { title: string; icon: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <section className={wide ? 'panel wide-panel' : 'panel'}>
      <div className="panel-heading">
        <div>{icon}<h2>{title}</h2></div>
        <ChevronRight size={18} />
      </div>
      {children}
    </section>
  )
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label>{label}<input value={value} onChange={(event) => onChange(event.target.value)} /></label>
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <label>{label}<input type="number" value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>
}

function CategorySelect({ value, onChange }: { value: Category; onChange: (value: Category) => void }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value as Category)}>
      {Object.entries(categories).map(([key, meta]) => <option key={key} value={key}>{meta.label}</option>)}
    </select>
  )
}

function BudgetForm({ draft, setDraft, onSubmit }: { draft: { title: string; amount: string; category: Category; frequency: Frequency; priority: 1 | 2 | 3; note: string }; setDraft: (draft: { title: string; amount: string; category: Category; frequency: Frequency; priority: 1 | 2 | 3; note: string }) => void; onSubmit: () => void }) {
  return (
    <div className="form-grid">
      <input placeholder="عنوان هزینه" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
      <input type="number" placeholder="مبلغ" value={draft.amount} onChange={(event) => setDraft({ ...draft, amount: event.target.value })} />
      <CategorySelect value={draft.category} onChange={(category) => setDraft({ ...draft, category })} />
      <select value={draft.frequency} onChange={(event) => setDraft({ ...draft, frequency: event.target.value as Frequency })}>
        <option value="monthly">ماهانه</option>
        <option value="weekly">هفتگی</option>
        <option value="biweekly">دو هفته یکبار</option>
        <option value="oneTime">یکباره</option>
      </select>
      <select value={draft.priority} onChange={(event) => setDraft({ ...draft, priority: Number(event.target.value) as 1 | 2 | 3 })}>
        <option value={1}>ضروری</option>
        <option value={2}>مهم</option>
        <option value={3}>اختیاری</option>
      </select>
      <input placeholder="توضیح" value={draft.note} onChange={(event) => setDraft({ ...draft, note: event.target.value })} />
      <button type="button" onClick={onSubmit}><Plus size={18} />افزودن</button>
    </div>
  )
}

function frequencyLabel(value: Frequency) {
  return {
    monthly: 'ماهانه',
    weekly: 'هفتگی',
    biweekly: 'دو هفته یکبار',
    oneTime: 'یکباره',
  }[value]
}

export default App
