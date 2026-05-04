import { CheckCircle2 } from 'lucide-react';

const fmt = (amount, currency, locale) =>
    `${currency}${Number(amount).toLocaleString(locale, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const PaymentSuccess = ({
    title = 'Payment Successful!',
    subtitle = 'Your payment has been received and recorded.',
    amount,
    currency = '₹',
    locale = 'en-IN',
    transactionId,
    orderId,
    paymentId,
    extraFields = [],
}) => (
    <div className="flex flex-col items-center justify-center py-4 px-4 text-center space-y-5">
        {/* Icon */}
        <div className="w-15 h-15 rounded-full bg-emerald-100 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" strokeWidth={1.5} />
        </div>

        {/* Heading */}
        <div>
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
        </div>

        {/* Receipt card */}
        <div className="w-full max-w-sm bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3 text-sm">
            {amount != null && (
                <div className="flex justify-between">
                    <span className="text-gray-500">Amount Paid</span>
                    <span className="font-bold text-gray-900 break-all text-right">{fmt(amount, currency, locale)}</span>
                </div>
            )}

            {transactionId && (
                <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Transaction ID</span>
                    <span className="font-bold text-gray-900 break-all text-right">
                        {transactionId}
                    </span>
                </div>
            )}

            {orderId && (
                <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Order ID</span>
                    <span className="font-bold text-gray-900 break-all text-right">
                        {orderId}
                    </span>
                </div>
            )}

            {paymentId && (
                <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Payment ID</span>
                    <span className="font-bold text-gray-900 break-all text-right">
                        {paymentId}
                    </span>
                </div>
            )}

            {/* Caller-supplied extra rows */}
            {extraFields.map(({ label, value, mono }) => (
                <div key={label} className="flex justify-between gap-4">
                    <span className="text-gray-500 shrink-0">{label}</span>
                    <span
                        className={[
                            'text-right break-all',
                            mono ? 'font-mono text-xs text-gray-700' : 'font-bold text-gray-900',
                        ].join(' ')}
                    >
                        {value}
                    </span>
                </div>
            ))}

            <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span className="font-bold text-emerald-600 break-all text-right">Confirmed</span>
            </div>
        </div>
    </div>
);

export default PaymentSuccess;