import { SelectHTMLAttributes } from 'react';
import { FiChevronDown } from 'react-icons/fi';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: React.ReactNode;
  labelClass?: string;
  containerClass?: string;
  iconClass?: string;
  wrapperClass?: string;
}

export function Select({
  label,
  labelClass = "text-[10px] font-black uppercase text-[var(--text-muted)] tracking-widest pl-1 mb-1.5 block",
  containerClass = "space-y-1.5",
  wrapperClass = "relative",
  iconClass = "absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none",
  className,
  children,
  ...props
}: SelectProps) {
  // Base classes that are almost always needed for the custom chevron to work
  const baseClasses = "appearance-none cursor-pointer";
  
  // Default look if no className is provided (matches TransactionForm/Settings style)
  const defaultLook = "w-full px-4 py-3.5 rounded-2xl border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-bold text-sm focus:outline-none focus:border-indigo-500 transition-all pr-10";

  return (
    <div className={containerClass}>
      {label && <label className={labelClass}>{label}</label>}
      <div className={wrapperClass}>
        <select
          className={`${baseClasses} ${className || defaultLook}`}
          {...props}
        >
          {children}
        </select>
        <FiChevronDown className={iconClass} />
      </div>
    </div>
  );
}
