const SectionHeader = ({ icon: Icon, title, subtitle, color = 'blue' }) => {
    const colorMap = {
        blue: { wrap: 'bg-blue-50 text-blue-600', border: 'border-blue-200', text: 'text-blue-800', line: 'bg-blue-500' },
        violet: { wrap: 'bg-violet-50 text-violet-600', border: 'border-violet-200', text: 'text-violet-800', line: 'bg-violet-500' },
        emerald: { wrap: 'bg-emerald-50 text-emerald-600', border: 'border-emerald-200', text: 'text-emerald-800', line: 'bg-emerald-500' },
        amber: { wrap: 'bg-amber-50 text-amber-600', border: 'border-amber-200', text: 'text-amber-800', line: 'bg-amber-500' },
        rose: { wrap: 'bg-rose-50 text-rose-600', border: 'border-rose-200', text: 'text-rose-800', line: 'bg-rose-500' },
        cyan: { wrap: 'bg-cyan-50 text-cyan-600', border: 'border-cyan-200', text: 'text-cyan-800', line: 'bg-cyan-500' },
        slate: { wrap: 'bg-slate-50 text-slate-600', border: 'border-slate-200', text: 'text-slate-800', line: 'bg-slate-500' },
    };

    const c = colorMap[color] ?? colorMap.blue;

    return (
        <div className={`flex items-center gap-2 mb-4 pb-2 border-b ${c.border}`}>
            {Icon && (
                <div className={`w-6 h-6 md:w-8 md:h-8 rounded-md flex items-center justify-center shrink-0 ${c.wrap}`}>
                    <Icon className="w-4 h-4 md:w-5 md:h-5" />
                </div>
            )}
            <div className="flex flex-col">
                <span className={`text-sm md:text-base font-semibold ${c.text}`}>{title}</span>
                {subtitle && (
                    <span className="text-xs text-gray-400 font-normal">{subtitle}</span>
                )}
            </div>
            <div className={`flex-1 h-0.5 rounded-full ml-2 ${c.line} opacity-20`} />
        </div>
    );
};

export default SectionHeader;