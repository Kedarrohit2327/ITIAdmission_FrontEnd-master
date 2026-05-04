/**
 * GovFormPrimitives.jsx
 *
 * Reusable government-style form atoms.
 * Import from this file wherever you need grey/white official-form UI.
 *
 * Exports:
 *   GOVT_C          - design token object (colours, borders)
 *   SecBar          - dark-grey section header (spans full width)
 *   SubBar          - medium-grey sub-section bar (div-based)
 *   DC              - labelled data cell  <td> wrapper
 *   YNRow           - Yes / No tick-box row
 *   YNCols          - two-column grid of YNRow items
 *   GovTH           - table <th> cell
 *   GovTD           - table <td> cell
 *   GovTable        - full table with optional head + body rows
 *   DataRow         - one <tr> of DC cells
 *   InfoBox         - highlighted info/notice box
 *   EmptyNote       - italic "nothing found" note
 *   SignRow         - declaration signature row (3 columns)
 *   DeclBlock       - full declaration paragraph block with SignRow
 *   FormFooter      - paper footer strip
 */

// --- Design tokens ------------------------------------------------------------
export const GOVT_C = {
    hdrBg: '#4a4a4a',   // dark-grey section header bars
    subBg: '#6e6e6e',   // medium-grey sub-section bars
    border: '#aaa',      // normal cell borders
    bdDark: '#555',      // outer / accent borders
    lbl: '#555',      // label text colour
    val: '#111',      // value text colour
    altRow: '#f6f6f6',   // alternate table row background
    thBg: '#ebebeb',   // table header background
    pageBg: '#c8c8c8',   // page chrome background
};

// --- SecBar -------------------------------------------------------------------
/**
 * Dark grey section header spanning table columns.
 * Renders as a <tr><td colSpan={cols}>.
 *
 * @param {string}  title   - main heading text (auto-uppercased)
 * @param {string}  [sub]   - optional Marathi / subtitle
 * @param {number}  [cols=4] - colSpan
 */
export const SecBar = ({ title, sub, cols = 4 }) => (
    <tr>
        <td
            colSpan={cols}
            style={{
                background: GOVT_C.hdrBg,
                color: '#fff',
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: '0.8px',
                textTransform: 'uppercase',
                padding: '5px 8px',
                border: `1px solid ${GOVT_C.bdDark}`,
            }}
        >
            {title}
            {sub && (
                <span style={{ fontWeight: 400, fontSize: 9, color: '#ccc', marginLeft: 8 }}>
                    {sub}
                </span>
            )}
        </td>
    </tr>
);

// --- SubBar -------------------------------------------------------------------
/**
 * Medium grey sub-section bar (div, not a table row).
 *
 * @param {string}  title
 * @param {string}  [sub]
 * @param {object}  [style]  - additional inline styles
 */
export const SubBar = ({ title, sub, style = {} }) => (
    <div
        style={{
            // background: GOVT_C.subBg,
            // color: '#fff',
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: '0.7px',
            textTransform: 'uppercase',
            padding: '4px 8px',
            borderTop: `1px solid ${GOVT_C.bdDark}`,
            borderBottom: `1px solid ${GOVT_C.bdDark}`,
            ...style,
        }}
    >
        {title}
        {sub && (
            <span style={{ fontWeight: 400, fontSize: 8.5, color: '#ddd', marginLeft: 8 }}>
                {sub}
            </span>
        )}
    </div>
);

// --- DC -----------------------------------------------------------------------
/**
 * Labelled data cell - renders as a <td>.
 * Always place inside a <tr> inside a <table style={{borderCollapse:'collapse'}}>.
 *
 * @param {string}         label
 * @param {string|node}    [value]
 * @param {number}         [colSpan=1]
 * @param {object}         [style]    - extra style on <td>
 */
export const DC = ({ label, value, colSpan = 1, style = {} }) => (
    <td
        colSpan={colSpan}
        style={{
            border: `1px solid ${GOVT_C.border}`,
            padding: 0,
            verticalAlign: 'top',
            ...style,
        }}
    >
        <div style={{ padding: '3px 7px 4px' }}>
            <div style={{
                fontSize: 12,
                fontWeight: 500,
                color: GOVT_C.lbl,
                letterSpacing: '0.3px',
                lineHeight: 1.3,
                marginBottom: 1,
            }}>
                {label}
            </div>
            <div style={{
                fontSize: 13,
                fontWeight: 700,
                color: GOVT_C.val,
                minHeight: 18,
                lineHeight: 1.4,
                textTransform: 'uppercase',
            }}>
                {value || '-'}
            </div>
        </div>
    </td>
);

// --- YNRow --------------------------------------------------------------------
/**
 * Yes / No row with classic tick-box style.
 * Tick (✓) appears in the selected box; the other box is empty.
 *
 * @param {string}         label    - question text
 * @param {any}            value    - truthy = Yes
 * @param {boolean}        [shade]  - alternate row background
 */
export const YNRow = ({ label, value, shade = false }) => {
    const yes =
        value === true || value === 1 ||
        value === 'Y' || value === 'Yes' ||
        value === 'YES' || value === 'yes' ||
        value === '1' || value === 'true';

    const Box = ({ active }) => (
        <span style={{
            width: 14,
            height: 14,
            border: `1.5px solid ${GOVT_C.bdDark}`,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            fontSize: 10,
            fontWeight: 900,
            color: '#111',
        }}>
            {active ? '✓' : ''}
        </span>
    );

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '5px 10px',
            borderBottom: `1px solid ${GOVT_C.border}`,
            background: shade ? GOVT_C.altRow : '#fff',
            gap: 8,
        }}>
            <div style={{ fontSize: 11.5, color: '#111', lineHeight: 1.35, flex: 1 }}>
                {label}
            </div>
            <div style={{ display: 'flex', gap: 10, flexShrink: 0, alignItems: 'center' }}>
                {[
                    { opt: 'Yes', active: yes },
                    { opt: 'No', active: !yes },
                ].map(({ opt, active }) => (
                    <span
                        key={opt}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 11.5,
                            fontWeight: active ? 700 : 400,
                            color: '#111',
                        }}
                    >
                        <Box active={active} /> {opt}
                    </span>
                ))}
            </div>
        </div>
    );
};

// --- YNCols -------------------------------------------------------------------
/**
 * Splits an array of {label, value} items into two equal columns of YNRow.
 *
 * @param {{ label: string, value: any }[]} items
 */
export const YNCols = ({ items = [] }) => {
    const half = Math.ceil(items.length / 2);
    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            borderTop: `1px solid ${GOVT_C.border}`,
        }}>
            <div style={{ borderRight: `1px solid ${GOVT_C.border}` }}>
                {items.slice(0, half).map((item, i) => (
                    <YNRow key={i} label={item.label} value={item.value} shade={i % 2 === 1} />
                ))}
            </div>
            <div>
                {items.slice(half).map((item, i) => (
                    <YNRow key={i} label={item.label} value={item.value} shade={i % 2 === 1} />
                ))}
            </div>
        </div>
    );
};

// --- GovTH --------------------------------------------------------------------
/**
 * Government-style table header cell.
 */
export const GovTH = ({ children, style = {} }) => (
    <th style={{
        background: GOVT_C.thBg,
        fontSize: 13,
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.4px',
        padding: '5px 8px',
        textAlign: 'center',
        border: `1px solid ${GOVT_C.border}`,
        color: '#333',
        ...style,                          // ← caller overrides land here
    }}>
        {children}
    </th>
);

// --- GovTD --------------------------------------------------------------------
/**
 * Government-style table data cell.
 *
 * @param {boolean} [mono]  - monospace font
 * @param {boolean} [bold]  - bold value
 */
export const GovTD = ({ children, mono = false, bold = false, style = {} }) => (
    <td style={{
        padding: '5px 8px',
        fontSize: 13,
        fontFamily: mono ? 'monospace' : 'inherit',
        fontWeight: bold ? 700 : 400,
        border: `1px solid ${GOVT_C.border}`,
        color: '#111',
        textAlign: 'center',
        ...style,                          // ← caller overrides land here
    }}>
        {children ?? '-'}
    </td>
);

// --- GovTable -----------------------------------------------------------------
/**
 * Full government-style table.
 *
 * @param {string[]}      headers   - column header labels
 * @param {node[][]}      rows      - array of cell content arrays per row
 * @param {boolean}       [mono]    - apply monospace to data cells
 * @param {object}        [style]   - extra style on <table>
 */
export const GovTable = ({
    headers = [],
    rows = [],
    mono = false,
    style = {},
    thStyle = {},
    tdStyle = {},
    colStyles = [],
    rowStyles = [],
    firstColStyle = {},
    lastRowStyle = {},
}) => (
    <table style={{ width: '100%', borderCollapse: 'collapse', ...style }}>
        {headers.length > 0 && (
            <thead>
                <tr>
                    {headers.map((h, i) => (
                        <GovTH
                            key={i}
                            style={{
                                ...thStyle,
                                ...(colStyles[i] || {}),
                                ...(i === 0 ? firstColStyle : {}),
                            }}
                        >
                            {h}
                        </GovTH>
                    ))}
                </tr>
            </thead>
        )}
        <tbody>
            {rows.map((cells, ri) => {
                const isLastRow = ri === rows.length - 1;
                return (
                    <tr key={ri} style={{ background: '#fff', ...(rowStyles[ri] || {}), ...(isLastRow ? lastRowStyle : {}) }}>
                        {cells.map((cell, ci) => (
                            <GovTD
                                key={ci}
                                mono={mono && ci === 0}
                                bold={ci !== 0}
                                style={{
                                    ...tdStyle,
                                    ...(colStyles[ci] || {}),
                                    ...(ci === 0 ? firstColStyle : {}),
                                    ...(isLastRow ? lastRowStyle : {}),
                                    ...(rowStyles[ri] || {}),
                                }}
                            >
                                {cell ?? '-'}
                            </GovTD>
                        ))}
                    </tr>
                );
            })}
            {rows.length === 0 && (
                <tr>
                    <td colSpan={headers.length || 1} style={{ padding: '8px 10px', fontSize: 12, color: '#888', fontStyle: 'italic', border: `1px solid ${GOVT_C.border}` }}>
                        No records found.
                    </td>
                </tr>
            )}
        </tbody>
    </table>
);

// --- DataRow ------------------------------------------------------------------
/**
 * One <tr> containing DC cells.
 * Pass an array of {label, value, colSpan?} objects.
 *
 * @param {{ label: string, value: any, colSpan?: number }[]} fields
 */
export const DataRow = ({ fields = [] }) => (
    <tr>
        {fields.map((f, i) => (
            <DC key={i} label={f.label} value={f.value} colSpan={f.colSpan} />
        ))}
    </tr>
);

// --- InfoBox ------------------------------------------------------------------
/**
 * Highlighted info notice box inside form content.
 *
 * @param {string}  text
 * @param {'info'|'warn'|'ok'} [type='info']
 */
export const InfoBox = ({ text, type = 'info' }) => {
    const map = {
        info: { bg: '#f0f4ff', border: '#b0bfee', color: '#334' },
        warn: { bg: '#fff8ec', border: '#e5cc7a', color: '#553' },
        ok: { bg: '#edfbf1', border: '#8dd9a8', color: '#234' },
    };
    const t = map[type] || map.info;
    return (
        <div style={{
            background: t.bg,
            border: `1px solid ${t.border}`,
            borderRadius: 4,
            padding: '6px 10px',
            fontSize: 11.5,
            color: t.color,
            lineHeight: 1.7,
            margin: '6px 0',
        }}>
            {text}
        </div>
    );
};

// --- EmptyNote ----------------------------------------------------------------
/**
 * Italic "no records" note.
 */
export const EmptyNote = ({ text = 'No records found.' }) => (
    <div style={{ padding: '8px 10px', fontSize: 12, color: '#888', fontStyle: 'italic' }}>
        {text}
    </div>
);

export const SignRow = ({
    labels = [
        'Date (दिनांक)',
        'Place (ठिकाण)',
        'Signature of Candidate (उमेदवार स्वाक्षरी)',
    ],
}) => (
    <div style={{ display: 'flex', }}>
        {labels.map((lbl, i) => (
            <div
                key={i}
                style={{
                    flex: 1,
                    padding: '6px 10px',
                    borderRight: i < labels.length - 1 ? `1px solid ${GOVT_C.border}` : 'none',
                    fontSize: 9.5,
                    color: '#555',
                    height: 75,
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                }}
            >
                {lbl} :
            </div>
        ))}
    </div>
);

export const DeclBlock = ({ title, titleSub, children, marathi, signLabels }) => (
    <>
        <SubBar title={title} sub={titleSub} />
        <div style={{ borderBottom: `1px solid ${GOVT_C.border}`, padding: '10px 12px 8px' }}>
            <p style={{ fontSize: 11.5, color: '#111', lineHeight: 1.78, textAlign: "justify" }}>{children}</p>
            {marathi && (
                <p style={{ fontSize: 11, color: '#666', lineHeight: 1.78, marginTop: 5 }}>{marathi}</p>
            )}
        </div>
        <SignRow labels={signLabels} />
    </>
);

export const FormFooter = ({ left = '', center = '', right = '' }) => (
    <div style={{
        borderTop: `1px solid ${GOVT_C.bdDark}`,
        borderBottom: `1px solid ${GOVT_C.bdDark}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '5px 12px',
    }}>
        {[left, center, right].map((txt, i) => (
            <span key={i} style={{
                fontSize: 9.5,
                color: '#555',
                fontWeight: i === 1 ? 700 : 400,
                textAlign: i === 0 ? 'left' : i === 1 ? 'center' : 'right',  // ✅
                flex: i === 1 ? 2 : 1,  // ✅ needed so right span has room to push right
            }}>
                {txt}
            </span>
        ))}

        <span className="print-page-number" style={{ fontSize: 9.5, color: '#555' }} />
    </div>
);