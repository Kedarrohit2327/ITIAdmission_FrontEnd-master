import { XCircle } from 'lucide-react';

const PaymentFailure = ({
    title = 'Payment Failed',
    subtitle = 'No amount was deducted. If a deduction occurred, it will be refunded within 5–7 business days.',
    retryLabel = 'Try Again',
    backLabel = 'Go Back',
    errorCode,
    onRetry,
    onBack,
}) => (
    <div className="flex flex-col items-center justify-center py-4 px-4 text-center space-y-5">
        {/* Icon */}
        <div className="w-15 h-15 rounded-full bg-red-100 flex items-center justify-center">
            <XCircle className="w-8 h-8 text-red-500" strokeWidth={1.5} />
        </div>

        {/* Heading */}
        <div className="space-y-1">
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-500 max-w-xs mx-auto">{subtitle}</p>

            {/* Optional error code chip */}
            {errorCode && (
                <span className="inline-block mt-1 text-[11px] font-mono font-semibold px-2 py-0.5 bg-red-50 text-red-500 border border-red-200 rounded">
                    Code: {errorCode}
                </span>
            )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="px-8 py-3 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-xl text-sm transition-colors"
                >
                    {retryLabel}
                </button>
            )}

            {onBack && (
                <button
                    type="button"
                    onClick={onBack}
                    className="px-8 py-3 bg-white border border-gray-300 hover:border-gray-400 text-gray-700 font-semibold rounded-xl text-sm transition-colors"
                >
                    {backLabel}
                </button>
            )}
        </div>
    </div>
);

export default PaymentFailure;