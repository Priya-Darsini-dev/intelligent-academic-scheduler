import React, { ReactNode } from 'react';

interface DataInputCardProps {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  accentColor?: 'teal' | 'sky' | 'violet' | 'amber';
}

const colorStyles = {
  teal: {
    borderTop: 'border-t-4 border-t-teal-600',
    iconColor: 'text-teal-600 bg-teal-50 border border-teal-100/80',
    headerBg: 'bg-teal-50/10'
  },
  sky: {
    borderTop: 'border-t-4 border-t-sky-500',
    iconColor: 'text-sky-600 bg-sky-50 border border-sky-100/80',
    headerBg: 'bg-sky-50/10'
  },
  violet: {
    borderTop: 'border-t-4 border-t-violet-600',
    iconColor: 'text-violet-600 bg-violet-50 border border-violet-100/80',
    headerBg: 'bg-violet-50/10'
  },
  amber: {
    borderTop: 'border-t-4 border-t-amber-500',
    iconColor: 'text-amber-600 bg-amber-50 border border-amber-100/80',
    headerBg: 'bg-amber-50/10'
  }
};

const DataInputCard: React.FC<DataInputCardProps> = ({ title, icon, children, footer, accentColor }) => {
  const styles = accentColor ? colorStyles[accentColor] : null;

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-premium hover:shadow-hover-premium transition-all duration-300 flex flex-col h-[34rem] overflow-hidden group ${styles ? styles.borderTop : ''}`}>
      {/* Card Header with border and subtle hover colors */}
      <div className={`px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 ${styles ? styles.headerBg : 'bg-slate-50/50'}`}>
        <div className="flex items-center space-x-2.5">
          {icon && (
            <div className={`p-1.5 rounded-lg flex items-center justify-center shrink-0 ${styles ? styles.iconColor : 'text-primary'}`}>
              {icon}
            </div>
          )}
          <h3 className="text-sm font-extrabold text-slate-950 tracking-tight">{title}</h3>
        </div>
      </div>
      
      {/* Scrollable contents area */}
      <div className="flex-grow p-6 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
        {children}
      </div>

      {/* Optional Card Footer */}
      {footer && (
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0">
          {footer}
        </div>
      )}
    </div>
  );
};

export default DataInputCard;
