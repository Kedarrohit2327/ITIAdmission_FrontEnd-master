import { useEffect, useRef, useState, useCallback } from 'react';
import { X, ZoomIn, ZoomOut, RotateCw, Sun, Check, Loader2 } from 'lucide-react';

// ---------------------------------------------------------------------------
// CropModal
//
// Layout: fixed HEADER + scrollable BODY (canvas + sliders) + fixed FOOTER
// On small screens the body scrolls; header/footer always stay visible.
//
// Props:
//   src        string   base64 / data-URL
//   aspect     number   W/H ratio  e.g. 3/4 | 3/1 | 1/1
//   title      string
//   onConfirm  fn       (croppedDataUrl) => void   called after upload animation
//   onClose    fn       () => void
// ---------------------------------------------------------------------------

const UPLOAD_STEPS = [
    { pct: 15, label: 'Connecting to server…' },
    { pct: 35, label: 'Uploading image data…' },
    { pct: 60, label: 'Processing on server…' },
    { pct: 85, label: 'Verifying upload…' },
    { pct: 100, label: 'Upload complete!' },
];

const CropModal = ({ src, aspect, title, onConfirm, onClose }) => {
    const canvasRef = useRef(null);
    const wrapRef = useRef(null);
    const imgRef = useRef(null);
    const dragRef = useRef(null);

    const [zoom, setZoom] = useState(1);
    const [angle, setAngle] = useState(0);
    const [bright, setBright] = useState(100);
    const [offsetX, setOffsetX] = useState(0);
    const [offsetY, setOffsetY] = useState(0);
    const [uploading, setUploading] = useState(false);
    const [uploadPct, setUploadPct] = useState(0);
    const [uploadLabel, setUploadLabel] = useState('');

    // ── Load image ────────────────────────────────────────────────────────
    useEffect(() => {
        const img = new Image();
        img.onload = () => {
            imgRef.current = img;
            const wrap = wrapRef.current;
            if (wrap) { setOffsetX(wrap.offsetWidth / 2); setOffsetY(wrap.offsetHeight / 2); }
        };
        img.src = src;
    }, [src]);

    // ── Crop rect ─────────────────────────────────────────────────────────
    const getCropRect = useCallback(() => {
        const c = canvasRef.current;
        if (!c) return { x: 0, y: 0, w: 0, h: 0 };
        const W = c.width, H = c.height;
        let w, h;
        if (W / H > aspect) { h = H * 0.82; w = h * aspect; }
        else { w = W * 0.82; h = w / aspect; }
        return { x: Math.round((W - w) / 2), y: Math.round((H - h) / 2), w: Math.round(w), h: Math.round(h) };
    }, [aspect]);

    // ── Draw ──────────────────────────────────────────────────────────────
    const draw = useCallback(() => {
        const canvas = canvasRef.current;
        const img = imgRef.current;
        const wrap = wrapRef.current;
        if (!canvas || !img || !wrap) return;

        if (canvas.width !== wrap.offsetWidth) canvas.width = wrap.offsetWidth;
        if (canvas.height !== wrap.offsetHeight) canvas.height = wrap.offsetHeight;

        const W = canvas.width, H = canvas.height;
        const ctx = canvas.getContext('2d');
        const rad = (angle * Math.PI) / 180;

        const paint = (ctx) => {
            ctx.save();
            ctx.translate(offsetX, offsetY);
            ctx.rotate(rad);
            ctx.scale(zoom, zoom);
            ctx.filter = `brightness(${bright}%)`;
            ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
            ctx.filter = 'none';
            ctx.restore();
        };

        ctx.clearRect(0, 0, W, H);

        // 1. Dim bg
        ctx.save(); ctx.globalAlpha = 0.35; paint(ctx); ctx.restore();

        // 2. Bright inside crop
        const { x, y, w, h } = getCropRect();
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); paint(ctx); ctx.restore();

        // 3. Border
        ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);

        // 4. Thirds grid
        ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1;
        for (let i = 1; i < 3; i++) {
            ctx.beginPath(); ctx.moveTo(x + w * i / 3, y); ctx.lineTo(x + w * i / 3, y + h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x, y + h * i / 3); ctx.lineTo(x + w, y + h * i / 3); ctx.stroke();
        }

        // 5. Corner handles
        const hs = 14;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
        [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(
            ([cx, cy, sx, sy]) => {
                ctx.beginPath();
                ctx.moveTo(cx + sx * hs, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + sy * hs);
                ctx.stroke();
            }
        );
    }, [zoom, angle, bright, offsetX, offsetY, getCropRect]);

    useEffect(() => { draw(); }, [draw]);

    // ── Mouse pan ─────────────────────────────────────────────────────────
    const onMouseDown = (e) => {
        const r = canvasRef.current?.getBoundingClientRect();
        if (!r) return;
        dragRef.current = { x: e.clientX - r.left, y: e.clientY - r.top, ox: offsetX, oy: offsetY };
        e.preventDefault();
    };
    const onMouseMove = useCallback((e) => {
        if (!dragRef.current) return;
        const r = canvasRef.current?.getBoundingClientRect();
        if (!r) return;
        setOffsetX(dragRef.current.ox + (e.clientX - r.left) - dragRef.current.x);
        setOffsetY(dragRef.current.oy + (e.clientY - r.top) - dragRef.current.y);
    }, []);
    const stopDrag = () => { dragRef.current = null; };

    // ── Touch pan ─────────────────────────────────────────────────────────
    const onTouchStart = (e) => {
        const t = e.touches[0]; const r = canvasRef.current?.getBoundingClientRect();
        if (!r) return;
        dragRef.current = { x: t.clientX - r.left, y: t.clientY - r.top, ox: offsetX, oy: offsetY };
        e.preventDefault();
    };
    const onTouchMove = useCallback((e) => {
        if (!dragRef.current) return;
        const t = e.touches[0]; const r = canvasRef.current?.getBoundingClientRect();
        if (!r) return;
        setOffsetX(dragRef.current.ox + (t.clientX - r.left) - dragRef.current.x);
        setOffsetY(dragRef.current.oy + (t.clientY - r.top) - dragRef.current.y);
        e.preventDefault();
    }, []);

    // ── Extract cropped dataURL ───────────────────────────────────────────
    const extractCrop = useCallback(() => {
        const img = imgRef.current;
        if (!img) return null;
        const SCALE = 2;
        const { x, y, w, h } = getCropRect();
        const rad = (angle * Math.PI) / 180;
        const canvas = canvasRef.current;

        const off = document.createElement('canvas');
        off.width = canvas.width * SCALE;
        off.height = canvas.height * SCALE;
        const c = off.getContext('2d');
        c.scale(SCALE, SCALE);
        c.translate(offsetX, offsetY);
        c.rotate(rad);
        c.scale(zoom, zoom);
        c.filter = `brightness(${bright}%)`;
        c.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
        c.filter = 'none';

        const out = document.createElement('canvas');
        out.width = Math.round(w * SCALE);
        out.height = Math.round(h * SCALE);
        out.getContext('2d').drawImage(off, x * SCALE, y * SCALE, w * SCALE, h * SCALE, 0, 0, out.width, out.height);
        return out.toDataURL('image/jpeg', 0.93);
    }, [zoom, angle, bright, offsetX, offsetY, getCropRect]);

    // ── Simulated upload progress ─────────────────────────────────────────
    const runUpload = useCallback((dataUrl) => {
        setUploading(true); setUploadPct(0); setUploadLabel(UPLOAD_STEPS[0].label);
        let i = 0;
        const next = () => {
            i++;
            if (i >= UPLOAD_STEPS.length) { setTimeout(() => { setUploading(false); onConfirm(dataUrl); }, 350); return; }
            setUploadPct(UPLOAD_STEPS[i].pct); setUploadLabel(UPLOAD_STEPS[i].label);
            setTimeout(next, i === UPLOAD_STEPS.length - 1 ? 500 : 280 + Math.random() * 220);
        };
        setTimeout(next, 300);
    }, [onConfirm]);

    const handleConfirm = useCallback(() => {
        const d = extractCrop(); if (d) runUpload(d);
    }, [extractCrop, runUpload]);

    // ── ESC ───────────────────────────────────────────────────────────────
    useEffect(() => {
        const h = (e) => { if (e.key === 'Escape' && !uploading) onClose(); };
        document.addEventListener('keydown', h);
        return () => document.removeEventListener('keydown', h);
    }, [onClose, uploading]);

    // Canvas height varies by aspect ratio
    const canvasH =
        aspect >= 2.5 ? 'h-36 sm:h-44'
            : aspect >= 0.9 ? 'h-64 sm:h-72'
                : 'h-72 sm:h-80';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/70 backdrop-blur-sm">
            {/* max-height capped so modal never taller than viewport */}
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden"
                style={{ maxHeight: 'min(94vh, 720px)' }}>

                {/* ══ HEADER — always visible ══ */}
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 shrink-0 bg-white">
                    <h3 className="text-sm font-bold text-slate-800">{title}</h3>
                    {!uploading && (
                        <button type="button" onClick={onClose}
                            className="w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>

                {/* ══ BODY — scrollable ══ */}
                <div className="flex-1 overflow-y-auto min-h-0">

                    {/* Canvas */}
                    <div ref={wrapRef}
                        className={`relative bg-[#0d1117] w-full ${canvasH} cursor-crosshair select-none`}
                        onMouseMove={onMouseMove} onMouseUp={stopDrag} onMouseLeave={stopDrag}>
                        <canvas ref={canvasRef} className="block w-full h-full"
                            onMouseDown={onMouseDown}
                            onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={stopDrag} />
                        <p className="absolute bottom-2 inset-x-0 text-center text-[11px] text-white/30 pointer-events-none">
                            Drag to reposition
                        </p>
                    </div>

                    {/* Upload progress OR sliders */}
                    {uploading ? (
                        <div className="px-5 py-4 bg-slate-50 space-y-2.5">
                            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                                <span className="flex items-center gap-1.5">
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                                    {uploadLabel}
                                </span>
                                <span className="tabular-nums text-blue-600">{uploadPct}%</span>
                            </div>
                            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full rounded-full transition-all duration-300 ease-out"
                                    style={{
                                        width: `${uploadPct}%`,
                                        background: uploadPct === 100
                                            ? 'linear-gradient(90deg,#10b981,#059669)'
                                            : 'linear-gradient(90deg,#3b82f6,#6366f1)',
                                    }} />
                            </div>
                            <p className="text-[11px] text-slate-400">Please wait while your file is being processed…</p>
                        </div>
                    ) : (
                        <div className="px-5 py-3 bg-slate-50/80 space-y-2.5">
                            {[
                                { label: 'Zoom', L: <ZoomOut className="w-4 h-4" />, R: <ZoomIn className="w-4 h-4" />, min: 0.1, max: 3, step: 0.02, val: zoom, set: setZoom, fmt: v => `${(+v).toFixed(1)}×` },
                                { label: 'Rotate', L: <RotateCw className="w-4 h-4" />, min: -180, max: 180, step: 1, val: angle, set: setAngle, fmt: v => `${v}°` },
                                { label: 'Bright', L: <Sun className="w-4 h-4" />, min: 50, max: 150, step: 1, val: bright, set: setBright, fmt: v => `${v}` },
                            ].map(({ label, L, R, min, max, step, val, set, fmt }) => (
                                <div key={label} className="flex items-center gap-3">
                                    <span className="text-slate-400 shrink-0">{L}</span>
                                    <input type="range" min={min} max={max} step={step} value={val}
                                        onChange={e => set(parseFloat(e.target.value))}
                                        className="flex-1 h-1.5 accent-blue-600 cursor-pointer" />
                                    {R && <span className="text-slate-400 shrink-0">{R}</span>}
                                    <span className="text-xs text-slate-500 w-10 text-right tabular-nums shrink-0">{fmt(val)}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* ══ FOOTER — always visible ══ */}
                {!uploading && (
                    <div className="flex gap-3 px-5 py-4 border-t border-slate-100 shrink-0 bg-white">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
                            Cancel
                        </button>
                        <button type="button" onClick={handleConfirm}
                            className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                            <Check className="w-4 h-4" /> Crop &amp; Upload
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CropModal;