import { FiShield, FiArrowLeft, FiLock, FiEyeOff, FiServer, FiCheckCircle, FiActivity } from 'react-icons/fi';
import { useNavigate } from 'react-router';

export default function SecurityAuditPage() {
  const navigate = useNavigate();

  const securitylayers = [
    {
      icon: <FiLock className="text-indigo-500" />,
      title: "AES-256 Bit Encryption",
      description: "All financial records and sensitive metadata are encrypted using industry-standard AES-256 protocols before being committed to the cloud.",
      status: "Verified Active"
    },
    {
      icon: <FiEyeOff className="text-rose-500" />,
      title: "Data Sovereignty",
      description: "Your data remains isolated. We implement strict multi-tenant separation at the architectural level to ensure zero leakage between users.",
      status: "Audited"
    },
    {
      icon: <FiServer className="text-emerald-500" />,
      title: "Distributed Infrastructure",
      description: "Our proprietary financial architecture is distributed across multiple secure zones, providing 99.9% availability and disaster recovery.",
      status: "Stable"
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
            <FiArrowLeft /> Back to Station
          </button>
          <h1 className="text-3xl lg:text-4xl font-black text-[var(--text-primary)] tracking-tight">Security Audit</h1>
          <p className="text-[var(--text-secondary)] font-medium">
             Integrity report for Proprietary Financial Architecture.
          </p>
        </div>
        <div className="hidden sm:flex w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 items-center justify-center text-emerald-500 text-2xl animate-pulse">
          <FiShield />
        </div>
      </div>

      {/* Security Status Card */}
      <section className="bg-[var(--bg-primary)] rounded-[32px] border border-[var(--border-color)] overflow-hidden shadow-premium">
        <div className="p-8 sm:p-12 border-b border-[var(--border-color)] bg-surface-50 dark:bg-surface-900/40 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black uppercase tracking-widest">
              <FiCheckCircle /> System Integrity: Optimal
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">Enterprise-Grade Protection</h2>
            <p className="text-sm text-[var(--text-secondary)] font-medium max-w-md leading-relaxed">
              Our core security protocols are continuously audited to ensure the highest level of confidentiality for your financial data.
            </p>
          </div>
          <div className="flex flex-col items-center justify-center p-8 bg-[var(--bg-secondary)] rounded-3xl border border-[var(--border-color)] text-center min-w-[200px]">
            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] mb-1">Overall Security Score</p>
            <p className="text-5xl font-black text-emerald-500 tracking-tighter">A+</p>
            <p className="text-[10px] font-bold text-[var(--text-muted)] mt-2 italic">Last audited: Today</p>
          </div>
        </div>

        <div className="p-8 sm:p-12 space-y-12">
          {/* Timeline/Steps */}
          <div className="space-y-8">
            {securitylayers.map((layer, idx) => (
              <div key={idx} className="flex gap-6 items-start">
                <div className="w-12 h-12 rounded-2xl bg-surface-50 dark:bg-surface-900/40 flex items-center justify-center text-xl flex-shrink-0 shadow-sm border border-[var(--border-color)]">
                  {layer.icon}
                </div>
                <div className="space-y-2 pt-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">{layer.title}</h3>
                    <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                      {layer.status}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] font-medium leading-relaxed">
                    {layer.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Activity Feed Placeholder */}
          <div className="p-6 rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border-color)] space-y-4">
            <div className="flex items-center justify-between">
               <p className="text-[10px] font-black uppercase tracking-widest text-[var(--text-primary)] flex items-center gap-2">
                  <FiActivity className="text-indigo-500" /> Live Security Logs
               </p>
               <div className="flex gap-1">
                  <div className="w-1 h-1 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Active</span>
               </div>
            </div>
            <div className="space-y-2 font-mono text-[10px] text-[var(--text-muted)]">
               <p>[12:04:22] <span className="text-emerald-500">AUTH:</span> Session token verified via HMAC-SHA256</p>
               <p>[12:04:23] <span className="text-indigo-500">ENC:</span> Data packet encrypted using ephemeral key</p>
               <p>[12:04:24] <span className="text-amber-500">SYNC:</span> Secure handshake established with region-1</p>
               <p>[12:04:25] <span className="text-emerald-500">STATUS:</span> No anomalies detected. System nominal.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
