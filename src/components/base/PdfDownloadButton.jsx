/**
 * PdfDownloadButton.jsx
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * GENERIC reusable PDF download button — works with ANY @react-pdf/renderer
 * Document component.  Drop it anywhere in your app; pass the document as a
 * prop.  No html2canvas, no print dialog, no popups.
 *
 * Install once:
 *   npm install @react-pdf/renderer
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * USAGE
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *   // 1. Basic — pass a pre-built Document element
 *   import PdfDownloadButton from './PdfDownloadButton';
 *   import MyPdfDoc from './MyPdfDoc';
 *
 *   <PdfDownloadButton
 *     document={<MyPdfDoc data={data} />}
 *     fileName="my-report.pdf"
 *     label="Download Report"
 *   />
 *
 *   // 2. Custom render — full control over button appearance
 *   <PdfDownloadButton
 *     document={<MyPdfDoc data={data} />}
 *     fileName="my-report.pdf"
 *   >
 *     {({ loading, error }) => (
 *       <button disabled={loading}>
 *         {loading ? 'Generating…' : 'Save PDF'}
 *       </button>
 *     )}
 *   </PdfDownloadButton>
 *
 *   // 3. Programmatic blob (no button, e.g. auto-upload to server)
 *   import { generatePdfBlob } from './PdfDownloadButton';
 *   const blob = await generatePdfBlob(<MyPdfDoc data={data} />);
 *   await uploadToServer(blob);
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * PROPS
 * ─────────────────────────────────────────────────────────────────────────────
 *   document      {ReactElement}    @react-pdf Document element  [required]
 *   fileName      {string}          Downloaded file name          [required]
 *   label         {string}          Button label text             [default: 'Download PDF']
 *   disabled      {boolean}         Extra disabled state
 *   className     {string}          CSS class on the wrapper
 *   style         {object}          Inline style on the wrapper
 *   variant       {'solid'|'outline'|'none'}  Built-in visual preset
 *   onStart       {function}        Called when blob generation begins
 *   onReady       {function(url)}   Called when blob URL is ready
 *   onError       {function(err)}   Called on generation error
 *   children      {function}        Render prop: ({loading, error, url}) => node
 *                                   If provided, built-in button is NOT rendered.
 */

import { PDFDownloadLink } from '@react-pdf/renderer';

// Programmatic helper — returns a Blob (useful for server uploads, previews)
export async function generatePdfBlob(documentElement) {
    const { pdf } = await import('@react-pdf/renderer');
    return pdf(documentElement).toBlob();
}

const DownloadIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2.4" style={{ flexShrink: 0 }}>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
);

const SpinnerIcon = () => (
    <>
        <style dangerouslySetInnerHTML={{
            __html: `@keyframes _pdfSpin{to{transform:rotate(360deg)}}`
        }} />
        <span style={{
            width: 15, height: 15, borderRadius: '50%',
            border: '2px solid rgba(0,0,0,0.12)',
            borderTopColor: 'currentColor',
            display: 'inline-block',
            animation: '_pdfSpin .7s linear infinite',
            flexShrink: 0,
        }} />
    </>
);

const VARIANTS = {
    solid: {
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '7px 16px', fontSize: 14, fontWeight: 700,
        borderRadius: 3, cursor: 'pointer', fontFamily: 'inherit',
        border: '1.5px solid #555', background: '#e8e8e8', color: '#111',
        textDecoration: 'none', letterSpacing: '0.3px',
        userSelect: 'none',
    },
    outline: {
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '7px 16px', fontSize: 14, fontWeight: 700,
        borderRadius: 3, cursor: 'pointer', fontFamily: 'inherit',
        border: '1.5px solid #555', background: 'transparent', color: '#333',
        textDecoration: 'none', letterSpacing: '0.3px',
        userSelect: 'none',
    },
    none: {
        textDecoration: 'none',
    },
};

const PdfDownloadButton = ({
    document: docElement,
    fileName = 'document.pdf',
    label = 'Download PDF',
    disabled = false,
    className = '',
    style = {},
    variant = 'solid',
    onStart,
    onReady,
    onError,
    children,
}) => {
    const baseStyle = { ...VARIANTS[variant] ?? VARIANTS.solid, ...style };
    const disabledStyle = { ...baseStyle, opacity: 0.55, cursor: 'not-allowed', pointerEvents: 'none' };

    if (disabled) {
        return (
            <span className={className} style={disabledStyle}>
                <DownloadIcon />{label}
            </span>
        );
    }

    return (
        <PDFDownloadLink
            document={docElement}
            fileName={fileName}
            className={className}
            style={baseStyle}
            onClick={() => onStart?.()}
        >
            {({ loading, error, url }) => {
                // Fire callbacks on state changes
                if (url && onReady) onReady(url);
                if (error && onError) onError(error);

                // Custom render prop — full control
                if (typeof children === 'function') {
                    return children({ loading, error, url });
                }

                // Built-in button appearance
                return (
                    <>
                        {loading ? <SpinnerIcon /> : <DownloadIcon />}
                        {error
                            ? '⚠ Error'
                            : loading
                                ? 'Building PDF…'
                                : label}
                    </>
                );
            }}
        </PDFDownloadLink>
    );
};

export default PdfDownloadButton;