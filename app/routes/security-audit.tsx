import { FiShield, FiArrowLeft, FiLock, FiEyeOff, FiKey } from 'react-icons/fi';
import { useNavigate } from 'react-router';

export default function SecurityAuditPage() {
  const navigate = useNavigate();

  const securitylayers = [
    {
      icon: <FiKey className="text-indigo-500" />,
      title: "You sign in with Google",
      description: "Money Trackr never asks for or stores a password. Signing in goes through Google, so your password stays with Google and never reaches us.",
    },
    {
      icon: <FiLock className="text-emerald-500" />,
      title: "Sessions expire on their own",
      description: "Your session is held by a token that expires after 15 minutes and is renewed quietly in the background. If someone got hold of it, it stops working shortly after.",
    },
    {
      icon: <FiEyeOff className="text-rose-500" />,
      title: "Your data is yours alone",
      description: "Every request is checked against your account, so your income, expenses, and lending records are only ever returned to you.",
    },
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
          <h1 className="text-3xl lg:text-4xl font-black text-[var(--text-primary)] tracking-tight">Security</h1>
          <p className="text-[var(--text-secondary)] font-medium">
            How your data is protected.
          </p>
        </div>
        <div className="hidden sm:flex w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 items-center justify-center text-emerald-500 text-2xl">
          <FiShield />
        </div>
      </div>

      <section className="bg-[var(--bg-primary)] rounded-[32px] border border-[var(--border-color)] overflow-hidden shadow-premium">
        <div className="p-8 sm:p-12 border-b border-[var(--border-color)] bg-surface-50 dark:bg-surface-900/40 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">Three things worth knowing</h2>
          <p className="text-sm text-[var(--text-secondary)] font-medium max-w-md leading-relaxed">
            Money Trackr holds your financial records, so here is plainly what protects them.
          </p>
        </div>

        <div className="p-8 sm:p-12 space-y-12">
          <div className="space-y-8">
            {securitylayers.map((layer, idx) => (
              <div key={idx} className="flex gap-6 items-start">
                <div className="w-12 h-12 rounded-2xl bg-surface-50 dark:bg-surface-900/40 flex items-center justify-center text-xl flex-shrink-0 shadow-sm border border-[var(--border-color)]">
                  {layer.icon}
                </div>
                <div className="space-y-2 pt-1">
                  <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">{layer.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] font-medium leading-relaxed">
                    {layer.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border-color)]">
            <p className="text-sm text-[var(--text-secondary)] font-medium leading-relaxed">
              Signing out on this device clears your session immediately. If you think something is wrong with your account, sign out and get in touch.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
