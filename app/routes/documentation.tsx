import { FiBook, FiArrowLeft, FiPieChart, FiDollarSign, FiShield, FiTrendingUp, FiCreditCard } from 'react-icons/fi';
import { useNavigate } from 'react-router';

export default function DocumentationPage() {
  const navigate = useNavigate();

  const sections = [
    {
      icon: <FiDollarSign className="text-emerald-500" />,
      title: "Income & Expense Tracking",
      description: "Log every transaction and put it in a category, so you can see where your money comes from and goes.",
      features: ["Syncs across your devices", "Custom categories", "Multiple currencies"]
    },
    {
      icon: <FiPieChart className="text-indigo-500" />,
      title: "Data & Analytics",
      description: "See your spending in charts and compare month to month.",
      features: ["Monthly summaries", "Spending by category", "Compare with past months"]
    },
    {
      icon: <FiCreditCard className="text-amber-500" />,
      title: "Lending & Debts",
      description: "Keep track of money you lent and money you owe, and mark it off when it comes back.",
      features: ["Due date reminders", "Repayment tracking", "Who owes what"]
    },
    {
      icon: <FiShield className="text-rose-500" />,
      title: "Budget",
      description: "Set a monthly budget and get a warning before you go over it.",
      features: ["80% spending warning", "Per-category budgets", "Savings goals"]
    }
  ];

  return (
    <div className="space-y-8 max-w-4xl w-full animate-fade-in pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-indigo-500 hover:text-indigo-600 transition-colors mb-2"
          >
            <FiArrowLeft /> Back to Settings
          </button>
          <h1 className="text-3xl lg:text-4xl font-black text-[var(--text-primary)] tracking-tight">Usage Guide</h1>
          <p className="text-[var(--text-secondary)] font-medium">
            How to use Money Trackr.
          </p>
        </div>
        <div className="hidden sm:flex w-16 h-16 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 items-center justify-center text-indigo-500 text-2xl">
          <FiBook />
        </div>
      </div>

      {/* Intro Card */}
      <section className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[32px] p-8 sm:p-12 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden">
        <div className="relative z-10 space-y-4 max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Know where your money goes.</h2>
          <p className="text-indigo-100 font-medium leading-relaxed">
            Money Trackr keeps your income, expenses, and lending in one place, so you can see what you earn, what you spend, and what you owe at a glance.
          </p>
        </div>
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <FiTrendingUp size={240} />
        </div>
      </section>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((section, idx) => (
          <div key={idx} className="bg-[var(--bg-primary)] rounded-[32px] border border-[var(--border-color)] p-8 shadow-premium hover:border-indigo-500/30 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-surface-50 dark:bg-surface-900/40 flex items-center justify-center text-xl mb-6 shadow-sm group-hover:scale-110 transition-transform">
              {section.icon}
            </div>
            <h3 className="text-lg font-black text-[var(--text-primary)] mb-3 tracking-tight">{section.title}</h3>
            <p className="text-sm text-[var(--text-secondary)] font-medium leading-relaxed mb-6">
              {section.description}
            </p>
            <ul className="space-y-2">
              {section.features.map((feature, fIdx) => (
                <li key={fIdx} className="flex items-center gap-2 text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wide">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Version note */}
      <div className="p-6 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
        <p className="text-xs font-bold text-[var(--text-muted)] leading-relaxed">
          You're on Money Trackr v1.0.4. Something not working the way you expect? Let us know.
        </p>
      </div>
    </div>
  );
}
