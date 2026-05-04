import { Search, Loader2, AlertCircle, CheckCircle2, Download, FileText } from 'lucide-react';
import { GOVT_C } from '../base/PrintFormPrimitives';
import PdfDownloadButton from '../base/PdfDownloadButton';
import ApplicationPrintPdf from '../candidate/ApplicationPrintPdf';
import ConfirmationSlipPdf from './ConfirmationSlipPdf';

const C = {
    primary: '#0284c7',   // sky-600
    primaryDk: '#0369a1',   // sky-700
    primaryLt: '#e0f2fe',   // sky-100
    success: '#16a34a',   // green-600
    successLt: '#dcfce7',   // green-100
    border: '#cbd5e1',   // slate-300
    borderDk: '#94a3b8',   // slate-400
    label: '#374151',   // gray-700
    muted: '#6b7280',   // gray-500
    headerBg: GOVT_C.hdrBg ?? '#1a3c6e',
    rowAlt: '#f8fafc',
    danger: '#dc2626',
    dangerLt: '#fef2f2',
};

const val = (v) => (v && String(v).trim() !== '' ? v : '—');

const InfoRow = ({ label, value, highlight = false }) => (
    <tr style={{ borderBottom: `1px solid ${C.border}` }}>
        <td style={{
            padding: '9px 14px',
            fontWeight: 500,
            fontSize: 14,
            color: C.label,
            background: '#f1f5f9',
            width: '38%',
            verticalAlign: 'top',
            borderRight: `1px solid ${C.border}`,
        }}>
            {label}
        </td>
        <td style={{
            padding: '9px 14px',
            fontSize: 15,
            color: highlight ? C.primary : '#111827',
            fontWeight: 700,
            textTransform: 'uppercase',
        }}
            colSpan={3}
        >
            {val(value)}
        </td>
    </tr>
);

const InfoRow2 = ({ left, right }) => (
    <tr style={{ borderBottom: `1px solid ${C.border}` }}>
        <td style={{
            padding: '9px 14px',
            fontWeight: 500,
            fontSize: 14,
            color: C.label,
            background: '#f1f5f9',
            width: '19%',
            borderRight: `1px solid ${C.border}`,
            verticalAlign: 'top',
        }}>
            {left.label}
        </td>
        <td style={{
            padding: '9px 14px',
            fontWeight: 700,
            fontSize: 15,
            color: '#111827',
            width: '31%',
            borderRight: `1px solid ${C.border}`,
            textTransform: 'uppercase',
        }}>
            {val(left.value)}
        </td>
        <td style={{
            padding: '9px 14px',
            fontWeight: 500,
            fontSize: 14,
            color: C.label,
            background: '#f1f5f9',
            width: '19%',
            borderRight: `1px solid ${C.border}`,
            verticalAlign: 'top',
        }}>
            {right.label}
        </td>
        <td style={{
            padding: '9px 14px',
            fontWeight: 700,
            fontSize: 15,
            color: '#111827',
            width: '31%',
            textTransform: 'uppercase',
        }}>
            {val(right.value)}
        </td>
    </tr>
);

const TableSectionHead = ({ title }) => (
    <tr>
        <td colSpan={4} style={{
            background: C.headerBg,
            color: '#fff',
            fontWeight: 700,
            fontSize: 15,
            padding: '9px 14px',
            letterSpacing: '0.8px',
            textTransform: 'uppercase',
        }}>
            {title}
        </td>
    </tr>
);

const RadioOpt = ({ name, value, checked, onChange, label, disabled }) => (
    <label style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        cursor: disabled ? 'default' : 'pointer',
        marginRight: 20,
        opacity: disabled ? 0.5 : 1,
        fontSize: 17,
        color: C.label,
        userSelect: 'none',
        fontWeight: 800,
    }}>
        <input
            type="radio"
            name={name}
            value={value}
            checked={checked}
            onChange={() => !disabled && onChange(value)}
            disabled={disabled}
            style={{ accentColor: C.primary, width: 26, height: 26, cursor: disabled ? 'default' : 'pointer' }}
        />
        {label}
    </label>
);

const VerifyQuestion = ({ label, name, value, onChange, disabled }) => (
    <tr style={{ borderBottom: `1px solid ${C.border}` }}>
        <td style={{
            padding: '11px 14px',
            fontWeight: 500,
            fontSize: 14,
            color: C.label,
            background: '#f1f5f9',
            borderRight: `1px solid ${C.border}`,
        }} colSpan={2}>
            {label}
        </td>
        <td style={{ padding: '11px 14px' }} colSpan={2}>
            <RadioOpt name={name} value="Y" checked={value === "Y"} onChange={onChange} label="Yes" disabled={disabled} />
            <RadioOpt name={name} value="N" checked={value === "N"} onChange={onChange} label="No" disabled={disabled} />
        </td>
    </tr>
);

const VerifyApplicationForm = ({
    isEligible,
    isVerificationAllowed,
    isCancellationAllowed,

    applicationIdDisplay,
    onApplicationIdChange,
    onSearch,
    isSearching,
    searchError,

    formData,
    applicationData,
    dataVisible,

    docsVerified,
    onDocsVerifiedChange,
    feePaid,
    onFeePaidChange,
    canCheckAllVerified,
    allVerified,
    onAllVerifiedChange,

    onConfirm,
    isConfirming,
    canConfirm,

    onCancel,
    isCancelling,
    canCancel,
}) => {
    const { profileSummary, feePayments, isConfirmed } = applicationData ?? {};


    const pdfAppFilename = `ApplicationForm_${profileSummary?.applicationIdDisplay ?? ''}.pdf`;
    const pdfSlipFilename = `ConfirmationSlip_${profileSummary?.applicationIdDisplay ?? ''}.pdf`;


    const renderSearchRow = () => (
        <div style={{ padding: '20px 20px 4px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <label style={{ fontWeight: 600, fontSize: 15, color: C.label, whiteSpace: 'nowrap' }}>
                    Application ID :
                </label>
                <input
                    type="text"
                    value={applicationIdDisplay}
                    onChange={e => onApplicationIdChange(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && onSearch()}
                    placeholder="e.g. 202601C000001/01"
                    maxLength={20}
                    disabled={isSearching}
                    style={{
                        width: 300,
                        height: 40,
                        padding: '0 10px',
                        border: `1.5px solid ${searchError ? C.danger : C.border}`,
                        borderRadius: 6,
                        fontSize: 15,
                        outline: 'none',
                        boxSizing: 'border-box',
                        color: '#111',
                        background: '#fff',
                        transition: 'border-color 0.15s',
                    }}
                    onFocus={e => { e.target.style.borderColor = C.primary; }}
                    onBlur={e => { e.target.style.borderColor = searchError ? C.danger : C.border; }}
                />
                <button
                    type="button"
                    onClick={onSearch}
                    disabled={isSearching || applicationIdDisplay.trim().length < 16}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '0 16px',
                        height: 40,
                        borderRadius: 6,
                        border: 'none',
                        cursor: isSearching || applicationIdDisplay.trim().length < 16 ? 'not-allowed' : 'pointer',
                        background: isSearching || applicationIdDisplay.trim().length < 16 ? '#e2e8f0' : C.primary,
                        color: isSearching || applicationIdDisplay.trim().length < 16 ? '#94a3b8' : '#fff',
                        fontWeight: 700,
                        fontSize: 15,
                        transition: 'background 0.15s',
                        whiteSpace: 'nowrap',
                    }}
                    onMouseEnter={e => { if (!isSearching && applicationIdDisplay.trim()) e.currentTarget.style.background = C.primaryDk; }}
                    onMouseLeave={e => { if (!isSearching && applicationIdDisplay.trim()) e.currentTarget.style.background = C.primary; }}
                >
                    {isSearching
                        ? <><Loader2 size={14} className="animate-spin" /> Searching…</>
                        : <><Search size={14} /> Search</>
                    }
                </button>
            </div>
            {searchError && (
                <p style={{ margin: '5px 0 0', fontSize: 12, color: C.danger, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <AlertCircle size={13} /> {searchError}
                </p>
            )}
        </div>
    );

    const renderInfoTable = () => {
        if (!profileSummary) return null;
        return (
            <div style={{ margin: '18px 20px 0', border: `1px solid ${C.border}`, borderRadius: 6, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                    <colgroup>
                        <col style={{ width: '25%' }} />
                        <col style={{ width: '25%' }} />
                        <col style={{ width: '25%' }} />
                        <col style={{ width: '25%' }} />
                    </colgroup>
                    <tbody>
                        <TableSectionHead title="Personal Details" />
                        <InfoRow2
                            left={{ label: 'First Name', value: profileSummary.candidateFirstName }}
                            right={{ label: 'Last Name / Surname', value: profileSummary.candidateLastName }}
                        />
                        <InfoRow2
                            left={{ label: 'Gender', value: profileSummary.gender }}
                            right={{ label: 'Date of Birth', value: profileSummary.dob }}
                        />
                        <InfoRow2
                            left={{ label: 'Father Name', value: profileSummary.fatherName }}
                            right={{ label: 'Mother Name', value: profileSummary.motherName }}
                        />
                        <InfoRow2
                            left={{ label: 'Mother Tongue', value: profileSummary.motherTongue }}
                            right={{ label: 'Religion', value: profileSummary.religion }}
                        />
                        <InfoRow2
                            left={{ label: 'Caste Category', value: profileSummary.category }}
                            right={{ label: 'Caste', value: profileSummary.caste }}
                        />
                        <InfoRow2
                            left={{ label: 'Belong to Non-Creamy Layer', value: profileSummary.isBelongToNcl }}
                            right={{ label: 'Primary - Mobile Number', value: profileSummary.mobileNo }}
                        />
                        <InfoRow2
                            left={{ label: 'Secondary - Mobile Number', value: profileSummary.altMobileNo }}
                            right={{ label: 'Email-ID', value: profileSummary.emailId }}
                        />

                        <TableSectionHead title="Application Confirmation Details" />
                        <InfoRow
                            label="Name of ITI Confirmed Application"
                            value={profileSummary.verifiedByItiName ? profileSummary.verifiedByItiName : '—'}
                        />
                        <InfoRow
                            label="ITI Incharge Confirmed Application"
                            value={profileSummary.verifiedBy ? profileSummary.verifiedByUserName + ' (' + profileSummary.verifiedBy + ')' : '—'}
                        />
                        <InfoRow2
                            left={{ label: 'Date of Confirmation', value: profileSummary.verifiedOn }}
                            right={{ label: 'IP Address', value: profileSummary.verifiedByIpAddress }}
                        />
                        <InfoRow highlight
                            label="Applicable Application Fees"
                            value={profileSummary.feeToBePaid ? `₹${profileSummary.feeToBePaid}` : '—'}
                        />

                        <VerifyQuestion
                            label="Documents verified and found to be correct"
                            name="docsVerified"
                            value={docsVerified}
                            onChange={onDocsVerifiedChange}
                            disabled={isConfirmed}
                        />
                        <VerifyQuestion
                            label="Application Fee Paid by Candidate?"
                            name="feePaid"
                            value={feePaid}
                            onChange={onFeePaidChange}
                            disabled={isConfirmed}
                        />

                        <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                            <td style={{
                                padding: '11px 14px',
                                fontWeight: 500,
                                fontSize: 14,
                                color: C.label,
                                background: '#f1f5f9',
                                borderRight: `1px solid ${C.border}`,
                            }} colSpan={2}>
                                We have verified all the details of the candidate against the submitted document.
                            </td>
                            <td style={{ padding: '11px 14px' }} colSpan={2}>
                                <label style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    cursor: (canCheckAllVerified && !isConfirmed) ? 'pointer' : 'default',
                                    opacity: (canCheckAllVerified || isConfirmed) ? 1 : 0.4,
                                    fontSize: 17,
                                    color: C.label,
                                    userSelect: 'none',
                                    fontWeight: 800,
                                }}>
                                    <input
                                        type="checkbox"
                                        checked={allVerified}
                                        onChange={e => onAllVerifiedChange(e.target.checked)}
                                        disabled={!canCheckAllVerified || isConfirmed}
                                        style={{
                                            accentColor: C.primary,
                                            width: 26,
                                            height: 26,
                                            cursor: (canCheckAllVerified && !isConfirmed) ? 'pointer' : 'default',
                                            flexShrink: 0,
                                        }}
                                    />
                                    Yes
                                </label>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        );
    };

    const renderFooter = () => {
        const btnBase = {
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '0 20px',
            height: 38,
            borderRadius: 6,
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
            border: 'none',
            transition: 'background 0.15s, opacity 0.15s',
            fontFamily: 'inherit',
        };

        return (
            <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: 10,
                padding: '14px 20px',
                borderTop: `1px solid ${C.border}`,
                marginTop: 18,
                flexWrap: 'wrap',
            }}>
                <PdfDownloadButton
                    document={<ApplicationPrintPdf formData={formData} />}
                    fileName={pdfAppFilename}
                    label="Review Application Form (PDF)"
                    style={{
                        background: '#1a3c6e',
                        color: '#fff',
                        height: 38,
                        borderRadius: 6,
                        fontWeight: 700,
                        fontSize: 14,
                        gap: 7,
                        padding: '0 18px',
                    }}
                />

                {isConfirmed && (
                    <PdfDownloadButton
                        document={<ConfirmationSlipPdf formData={formData} />}
                        fileName={pdfSlipFilename}
                        label="Download Confirmation Slip"
                        style={{
                            background: '#16a34a',
                            color: '#fff',
                            height: 38,
                            borderRadius: 6,
                            fontWeight: 700,
                            fontSize: 14,
                            gap: 7,
                            padding: '0 18px',
                        }}
                    />
                )}

                {isConfirmed && isCancellationAllowed && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={!canCancel}
                        style={{
                            ...btnBase,
                            background: canCancel ? C.danger : '#e2e8f0',
                            color: canCancel ? '#fff' : '#94a3b8',
                            cursor: canCancel ? 'pointer' : 'not-allowed',
                        }}
                        onMouseEnter={e => { if (canCancel) e.currentTarget.style.background = C.dangerDk; }}
                        onMouseLeave={e => { if (canCancel) e.currentTarget.style.background = C.danger; }}
                    >
                        {isCancelling
                            ? <><Loader2 size={15} className="animate-spin" /> Cancelling…</>
                            : <><CheckCircle2 size={15} /> Cancel Confirmed Application</>
                        }
                    </button>
                )}

                {!isConfirmed && isVerificationAllowed && (
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={!canConfirm}
                        style={{
                            ...btnBase,
                            background: canConfirm ? C.success : '#e2e8f0',
                            color: canConfirm ? '#fff' : '#94a3b8',
                            cursor: canConfirm ? 'pointer' : 'not-allowed',
                        }}
                        onMouseEnter={e => { if (canConfirm) e.currentTarget.style.background = C.successDk; }}
                        onMouseLeave={e => { if (canConfirm) e.currentTarget.style.background = C.success; }}
                    >
                        {isConfirming
                            ? <><Loader2 size={15} className="animate-spin" /> Confirming…</>
                            : <><CheckCircle2 size={15} /> Confirm Application Correctness and Fee Payment</>
                        }
                    </button>
                )}
            </div>
        );
    };

    const renderConfirmedBanner = () => (
        <div style={{
            margin: '14px 20px 0',
            padding: '10px 16px',
            background: C.successLt,
            border: `1px solid #86efac`,
            borderRadius: 6,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13.5,
            color: C.success,
            fontWeight: 600,
        }}>
            <CheckCircle2 size={18} />
            This application is confirmed. Showing in read-only mode.
        </div>
    );

    return (
        <div>
            {renderSearchRow()}

            {dataVisible && applicationData && (
                <>
                    {isConfirmed && renderConfirmedBanner()}
                    {renderInfoTable()}
                    {renderFooter()}
                </>
            )}
        </div>
    );
};

export default VerifyApplicationForm;