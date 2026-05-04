const DEFAULT_TOKENS = {
    selBorder: 'border-blue-500',
    selBg: 'bg-blue-50',
    selText: 'text-blue-600',
    selDot: 'bg-blue-500',
    selBar: 'bg-blue-500',
    selChip: 'bg-blue-50 text-blue-600 border-blue-200',
};

const PaymentProviderCard = ({ provider = {}, selected, onSelect, disabled = false }) => {
    const isSel = selected === provider.id;

    const tokens = {
        selBorder: provider.selBorder ?? DEFAULT_TOKENS.selBorder,
        selBg: provider.selBg ?? DEFAULT_TOKENS.selBg,
        selText: provider.selText ?? DEFAULT_TOKENS.selText,
        selDot: provider.selDot ?? DEFAULT_TOKENS.selDot,
        selBar: provider.selBar ?? DEFAULT_TOKENS.selBar,
        selChip: provider.selChip ?? DEFAULT_TOKENS.selChip,
    };

    const handleClick = () => {
        if (!disabled) onSelect?.(provider.id);
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={disabled}
            aria-pressed={isSel}
            className={[
                'relative w-full text-left rounded-xl border-2 p-5',
                'transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                isSel
                    ? `${tokens.selBorder} ${tokens.selBg} shadow-sm`
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm',
                disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer',
            ].join(' ')}
        >
            {/* Coloured top accent bar on selection */}
            {isSel && (
                <span
                    className={`absolute top-0 left-0 right-0 h-1 rounded-t-[10px] ${tokens.selBar}`}
                />
            )}

            <div className="flex items-start justify-between mb-3">

                {/* Logo / initial + name */}
                <div className="flex items-center gap-2.5">
                    {/* Logo node or auto-generated initial */}
                    {provider.logo ? (
                        <span className="shrink-0 w-9 h-9 flex items-center justify-center">
                            {provider.logo}
                        </span>
                    ) : (
                        <span
                            className={[
                                'inline-flex items-center justify-center w-9 h-9 rounded-lg',
                                'text-sm font-black shrink-0',
                                isSel ? `${tokens.selDot} text-white` : 'bg-gray-100 text-gray-500',
                            ].join(' ')}
                        >
                            {String(provider.name ?? provider.id ?? '?').slice(0, 1).toUpperCase()}
                        </span>
                    )}

                    <div className="flex flex-col gap-0.5">
                        <p className={`text-sm font-bold leading-none ${isSel ? tokens.selText : 'text-gray-800'}`}>
                            {provider.name}
                        </p>

                        {/* Optional badge (e.g. "Recommended") */}
                        {provider.badge && (
                            <span
                                className={[
                                    'text-[10px] font-semibold px-1.5 py-px rounded self-start border',
                                    isSel
                                        ? tokens.selChip
                                        : 'bg-gray-50 text-gray-500 border-gray-200',
                                ].join(' ')}
                            >
                                {provider.badge}
                            </span>
                        )}
                    </div>
                </div>

                {/* Radio indicator */}
                <span
                    className={[
                        'mt-0.5 shrink-0 rounded-full border-2',
                        'flex items-center justify-center transition-colors',
                        isSel ? tokens.selBorder : 'border-gray-300',
                    ].join(' ')}
                    style={{ width: 18, height: 18, minWidth: 18 }}
                >
                    {isSel && (
                        <span
                            className={`block rounded-full ${tokens.selDot}`}
                            style={{ width: 10, height: 10 }}
                        />
                    )}
                </span>
            </div>

            {/* Accepted payment method chips */}
            {(provider.methods ?? []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {provider.methods.map((m) => (
                        <span
                            key={m}
                            className={[
                                'text-[10.5px] font-semibold px-2 py-0.5 rounded border',
                                isSel
                                    ? tokens.selChip
                                    : 'bg-gray-50 text-gray-500 border-gray-200',
                            ].join(' ')}
                        >
                            {m}
                        </span>
                    ))}
                </div>
            )}
        </button>
    );
};

export default PaymentProviderCard;