import { useEffect } from 'react';
import { Eye, FileText, X } from 'lucide-react';

function getExt(url = '') {
    return url.split('?')[0].split('.').pop().toLowerCase();
}

function pdfSrc(url) {
    const base = url.split('#')[0];
    return `${base}#toolbar=0&navpanes=0&scrollbar=0`;
}

export default function ViewDocument({ url, name, onClose }) {
    const ext = getExt(url);
    const isImage = ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext);
    const isPdf = ext === 'pdf';

    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = prev; };
    }, []);

    return (
        <div
            className="fixed inset-0 flex flex-col bg-black/85 backdrop-blur-sm"
            style={{ zIndex: 9999 }}
            role="dialog"
            aria-modal="true"
            aria-label={`Viewing ${name}`}
        >
            {/* Toolbar */}
            <div className="flex items-center gap-3 px-4 py-3 bg-white/8 border-b border-white/10 shrink-0">
                <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-semibold truncate">{name}</p>
                    <p className="text-white/40 text-xs uppercase tracking-widest">{ext}</p>
                </div>

                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
                     bg-white/10 text-white border border-white/20 hover:bg-white/20 transition-colors"
                >
                    <Eye className="w-3.5 h-3.5" />
                    Open in tab
                </a>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close viewer"
                    className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center
                     text-white hover:bg-white/20 transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Content */}
            <div className={`flex-1 flex ${isPdf ? '' : 'overflow-auto items-center justify-center p-4'}`}>
                {isImage ? (
                    <img
                        src={url}
                        alt={name}
                        className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
                    />
                ) : isPdf ? (
                    <iframe
                        src={pdfSrc(url)}
                        title={name}
                        className="flex-1 w-full h-full"
                        style={{ border: 'none', display: 'block' }}
                    />
                ) : (
                    /* Unsupported format fallback */
                    <div className="flex flex-col items-center gap-4 text-white/60 p-4">
                        <FileText className="w-16 h-16" />
                        <p className="text-sm">Preview not available for .{ext} files.</p>
                        <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500
                         text-white text-sm font-semibold hover:bg-blue-600 transition-colors"
                        >
                            <Eye className="w-4 h-4" />
                            Open file
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
}