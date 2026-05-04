/**
 * Usage:
 *   import QRCodeGenerator from './QRCodeGenerator';
 *   <QRCodeGenerator value="2026F00020" size={96} />

 * Props:
 *   value     {string}  - text to encode (shown below QR as well)
 *   size      {number}  - pixel size of the SVG square (default 96)
 *   label     {string}  - caption below the QR (default "Scan to Verify")
 *   showLabel {boolean} - show label line (default true)
 *   showValue {boolean} - show value text below label (default true)
 *   style     {object}  - extra style on the wrapper div
 */

import { useState, useEffect, useRef } from 'react';

// ── CDN loader ────────────────────────────────────────────────────────────────
let _lib = null;          // resolved qrcode function
let _pending = null;      // single shared Promise while loading

function ensureLib() {
    if (_lib) return Promise.resolve(_lib);
    if (_pending) return _pending;

    _pending = new Promise((resolve, reject) => {
        // Already in window (e.g. loaded by another component)
        if (typeof window.qrcode === 'function') {
            _lib = window.qrcode;
            return resolve(_lib);
        }
        const s = document.createElement('script');
        s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
        s.async = true;
        s.onload = () => {
            _lib = window.qrcode;
            resolve(_lib);
        };
        s.onerror = () => reject(new Error('QR lib failed to load'));
        document.head.appendChild(s);
    });

    return _pending;
}

// ── SVG path builder ──────────────────────────────────────────────────────────
function buildPath(qr, size) {
    const n = qr.getModuleCount();
    const cell = size / n;
    const parts = [];
    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            if (qr.isDark(r, c)) {
                const x = (c * cell).toFixed(3);
                const y = (r * cell).toFixed(3);
                const w = cell.toFixed(3);
                parts.push(`M${x},${y}h${w}v${w}H${x}z`);
            }
        }
    }
    return parts.join(' ');
}

// ── Placeholder (shown while loading or on error) ─────────────────────────────
const Placeholder = ({ size }) => (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
        xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
        <rect width={size} height={size} fill="#f5f5f5" />
        <rect x={0} y={0} width={size} height={size} fill="none" stroke="#ddd" strokeWidth={1} />
        {/* Mini finder squares for visual hint */}
        {[[4, 4], [size - 18, 4], [4, size - 18]].map(([x, y], i) => (
            <g key={i}>
                <rect x={x} y={y} width={14} height={14} fill="none" stroke="#ccc" strokeWidth={2} />
                <rect x={x + 4} y={y + 4} width={6} height={6} fill="#ccc" />
            </g>
        ))}
    </svg>
);

// ── Main component ────────────────────────────────────────────────────────────
const QRCodeGenerator = ({
    value = '',
    size = 96,
    label = 'Scan to Verify',
    showLabel = true,
    showValue = true,
    style = {},
}) => {
    const [path, setPath] = useState(null);
    const mounted = useRef(true);

    useEffect(() => {
        mounted.current = true;
        setPath(null);

        if (!value) return;

        ensureLib()
            .then(qrcode => {
                if (!mounted.current) return;
                // typeNumber 0 = auto-detect; error correction M
                const qr = qrcode(0, 'M');
                qr.addData(value);
                qr.make();
                setPath(buildPath(qr, size));
            })
            .catch(err => {
                console.error('[QRCodeGenerator]', err);
                // Leave path as null → Placeholder renders
            });

        return () => { mounted.current = false; };
    }, [value, size]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, ...style }}>

            {/* QR SVG — or placeholder while loading */}
            {path ? (
                <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
                    xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
                    <rect width={size} height={size} fill="#fff" />
                    <path d={path} fill="#1a1a1a" />
                </svg>
            ) : (
                <Placeholder size={size} />
            )}

            {/* Caption */}
            {showLabel && label && (
                <div style={{
                    fontSize: 8.5, color: '#666',
                    textTransform: 'uppercase', letterSpacing: '0.8px',
                    textAlign: 'center',
                }}>
                    {label}
                </div>
            )}

            {/* Value */}
            {showValue && value && (
                <div style={{
                    fontSize: 8, color: '#444', fontFamily: 'monospace',
                    textAlign: 'center', wordBreak: 'break-all',
                    maxWidth: size + 20,
                }}>
                    {value}
                </div>
            )}
        </div>
    );
};

export default QRCodeGenerator;