import { useState, useEffect } from 'react';
import { Printer, ClipboardCheckIcon } from 'lucide-react';
import useApplicationSummary from '../../api/hooks/candidate/useApplicationSummary';
import ApplicationPrintForm from '../../components/candidate/ApplicationPrintForm';
import FormCard from '../../components/base/FormCard';
import EntityGuard from '../../components/base/EntityGuard';
import { GOVT_C } from '../../components/base/PrintFormPrimitives';
import { useAuth } from '../../hooks/AuthProvider';
import { useEntity } from '../../hooks/EntityProvider';
import ApplicationPrintPdf from '../../components/candidate/ApplicationPrintPdf';
import PdfDownloadButton from '../../components/base/PdfDownloadButton';

const ApplicationPrint = () => {
    const { activeEntityId, activeApplicationId } = useEntity();
    const { userInfo } = useAuth();
    const userLoginId = userInfo ? userInfo.UserLoginId : null;
    const { isLoading, pageError, profileSummary, documents, feePayments } = useApplicationSummary({ candidateId: activeEntityId, applicationId: activeApplicationId, userLoginId });
    const formData = { profileSummary, documents, feePayments };

    useEffect(() => {
        document.documentElement.style.setProperty(
            '--print-website-url',
            `"${window.location.href}"`
        );
    }, []);

    const pdfFilename = `ApplicationForm_${profileSummary?.applicationIdDisplay || ''}.pdf`;

    return (
        <EntityGuard requiredEntityType="candidate">
            <FormCard
                title="Application Form"
                icon={ClipboardCheckIcon}
                isLoading={isLoading}
                loadingText="Loading application data…"
                error={pageError}
                showFooter={false}
            >
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
                    gap: 18, padding: '16px 16px 0',
                }}>
                    {/* Print button */}
                    <button
                        type="button"
                        onClick={() => window.print()}
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: 6,
                            padding: '7px 16px', fontSize: 14, fontWeight: 700,
                            borderRadius: 4, cursor: 'pointer', fontFamily: 'inherit',
                            border: 'none', background: '#16a34a', color: '#fff',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#15803d'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#16a34a'; }}
                    >
                        <Printer size={15} /> Print Application Form
                    </button>

                    <PdfDownloadButton
                        document={<ApplicationPrintPdf formData={formData} />}
                        fileName={pdfFilename}
                        label="Download Application Form"
                        variant="solid"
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
                </div>

                <style>{`
                    @media print {
                        .print-outer-border {
                            border: 2px solid #1a1a2e !important;
                            -webkit-print-color-adjust: exact;
                            print-color-adjust: exact;
                        }
                        * {
                            -webkit-print-color-adjust: exact;
                            print-color-adjust: exact;
                        }
                    }
                `}</style>

                <div style={{ padding: '16px' }}>
                    <div className="print-area">
                        <div
                            className="print-outer-border"
                            style={{
                                background: '#fff',
                                border: `2px solid ${GOVT_C.bdDark}`,
                                boxSizing: 'border-box',
                            }}>
                            <ApplicationPrintForm
                                formData={formData}
                                captureId="iti-form-content"
                            />
                        </div>
                    </div>
                </div>

            </FormCard>
        </EntityGuard>
    );
};

export default ApplicationPrint;