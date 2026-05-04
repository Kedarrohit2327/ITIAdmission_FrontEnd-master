import { GOVT_C, SubBar, DataRow, FormFooter, EmptyNote } from '../base/PrintFormPrimitives';
import Logo4 from '../../assets/DVETLogo.png';
import Logo5 from '../../assets/ITILogo.png';

const FormHeader = ({ formTitle, applicationId }) => (
    <>
        <div style={{ display: 'flex', alignItems: 'stretch', borderBottom: `2px solid ${GOVT_C.bdDark}` }}>
            <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
                <img src={Logo4} alt="Logo 4" style={{ height: 80, width: 'auto' }} />
            </div>

            <div style={{ flex: 1, textAlign: 'center', padding: '14px 20px 12px' }}>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#111', margin: '4px 0 2px' }}>
                    Directorate of Vocational Education and Training, Maharashtra State
                </div>
                <div>
                    <span style={{
                        display: 'inline-block', marginTop: 10,
                        border: `1.5px solid ${GOVT_C.bdDark}`, padding: '2px 12px',
                        fontSize: 12, fontWeight: 900, color: '#222',
                        letterSpacing: '1.5px', textTransform: 'uppercase',
                    }}>
                        {formTitle}
                    </span>
                </div>
            </div>

            <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
                <img src={Logo5} alt="Logo 5" style={{ height: 64, width: 'auto' }} />
            </div>
        </div>

        <div style={{
            // background: GOVT_C.hdrBg, color: '#fff', 
            textAlign: 'center',
            padding: '7px 16px', fontSize: 15, fontWeight: 900,
            letterSpacing: '0.5px', borderBottom: `1px solid ${GOVT_C.bdDark}`,
        }}>
            Application ID : {applicationId}
        </div>
    </>
);

const PersonalSection = ({ data }) => (
    <div>
        <SubBar title="Personal Details" />
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
            <colgroup>
                <col style={{ width: '50%' }} />
                <col style={{ width: '50%' }} />
            </colgroup>
            <tbody>
                <DataRow fields={[{ label: 'Full Name', value: data.candidateName, colSpan: 2 }]} />
                <DataRow fields={[
                    { label: 'Date of Birth', value: data.dob },
                    { label: 'Gender', value: data.gender },
                ]} />
                <DataRow fields={[
                    { label: "Father's Name", value: data.fatherName },
                    { label: "Mother's Name", value: data.motherName },
                ]} />
            </tbody>
        </table>
    </div>
);

const OptionsSection = ({ options = [] }) => (
    <div>
        <SubBar title="Preferenced Options List" />
        {options.length === 0
            ? <EmptyNote text="No options filled." />
            : (
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                    <colgroup>
                        <col style={{ width: '5%' }} />
                        <col style={{ width: '45%' }} />
                        <col style={{ width: '10%' }} />
                        <col style={{ width: '25%' }} />
                        <col style={{ width: '15%' }} />
                    </colgroup>
                    <thead>
                        <tr>
                            {['Pref. No.', 'Institute Name', 'Institute Type', 'Trade', 'District'].map((h, i) => (
                                <th key={i} style={{
                                    // background: GOVT_C.thBg, color: GOVT_C.val,
                                    fontSize: 14, fontWeight: 800,
                                    // textTransform: 'uppercase',
                                    letterSpacing: '0.4px',
                                    padding: '5px 8px', textAlign: 'center',
                                    border: `1px solid ${GOVT_C.border}`,
                                }}>
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {options.map((opt, ri) => (
                            <tr key={ri}>
                                {[
                                    opt.preferenceNo,
                                    opt.instituteName,
                                    opt.instituteType,
                                    opt.trade + opt.imcNote || '',
                                    opt.district,
                                ].map((cell, ci) => (
                                    <td key={ci} style={{
                                        padding: '5px 8px',
                                        fontSize: ci === 0 ? 14 : 13,
                                        fontWeight: ci === 0 ? 900 : 500,
                                        color: GOVT_C.val,
                                        border: `1px solid ${GOVT_C.border}`,
                                        textAlign: ci === 0 ? 'center' : 'left',
                                        textTransform: 'uppercase',
                                        wordBreak: 'break-word',
                                    }}>
                                        {cell ?? '-'}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            )
        }
    </div>
);

const StatusSection = ({ data }) => (
    <div>
        <SubBar title="Option Form Confirmation Details" />
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
            <colgroup>
                <col style={{ width: '33.33%' }} />
                <col style={{ width: '33.33%' }} />
                <col style={{ width: '33.34%' }} />
            </colgroup>
            <tbody>
                <DataRow fields={[
                    { label: 'Confirmed On', value: data.confirmedOn },
                    { label: 'Confirmed By', value: data.confirmedBy },
                    { label: 'IP Address', value: data.confirmedByIpAddress },
                ]} />
            </tbody>
        </table>
    </div>
);

const InstructionsSection = ({ candidateName, applicationId }) => {
    const instructions = [
        { text: `Dear ${applicationId} ${candidateName}, you have submitted your options along with preference for the forthcoming Admission Round.` },
        { text: 'Read Information Brochure and Admission Schedule carefully. Check Admission Portal regularly.' },
        { text: 'Login to your account as per Admission Schedule to check Allocation.' },
        { text: 'All Admission related Information and also information after Admission to ITI/ Examination, etc shall be sent through SMS on “PRIMARY MOBILE NUMBER” and hence “PRIMARY MOBILE NUMBER” should be active throughout the Admission Process and thereafter. Hence Permanent Mobile Number should be entered as “PRIMARY MOBILE NUMBER”' },
        { text: 'The Admission Competent Authority or its representative will not make any correspondence with candidate regarding admission. It is candidate’s entire responsibility to see the notices on the website www.admission.dvet.gov.in and notice boards of the concerned Institute.' },
        { text: 'Since Training in ITI is practical oriented, the candidates belonging to Person with Disability (PWD) Category should get the Eligibility Certificate from the Competent Medical Officer stating that the Candidate shall not face limitation for undergo Training in specific Trade and then only submit the Option Form. This Eligibility Certificate has to be produced in the selected ITI during Admission Confirmation.' },
        { text: 'All the Candidates should study the Trade wise Eligibility list provided under Download Section carefully before submitting Option Form.' },
    ];

    return (
        <div>
            <center><SubBar title="Important Instructions to Candidate" /></center>
            <div style={{ padding: '10px 12px' }}>
                {instructions.map((inst, i) => (
                    <div key={i} style={{ marginBottom: 6 }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                            <span style={{ fontSize: 12, color: '#111', fontWeight: 700, flexShrink: 0, minWidth: 18 }}>
                                {i + 1}.
                            </span>
                            <span style={{ fontSize: 13, color: '#111', lineHeight: 1.50, textAlign: 'justify' }}>
                                {inst.text}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const OptionFormPrintForm = ({ formData, captureId = 'option-form-content' }) => {
    const { personalDetails, optionFormStatus, preferencedOptions } = formData;

    const formTitle = `OPTION FORM : ITI ADMISSION ${import.meta.env.VITE_ACADEMIC_YEAR}`;
    const applicationId = personalDetails?.applicationIdDisplay ?? personalDetails?.applicationId ?? '-';
    const candidateName = personalDetails?.candidateName ?? 'Candidate';
    const printedOn = optionFormStatus?.printedOn ?? new Date().toLocaleDateString('en-IN');

    const personalData = {
        candidateName: personalDetails?.candidateName,
        dob: personalDetails?.dob,
        gender: personalDetails?.gender,
        applicationIdDisplay: personalDetails?.applicationIdDisplay,
        fatherName: personalDetails?.fatherName,
        motherName: personalDetails?.motherName,
        formStatus: optionFormStatus?.formStatus,
    };

    const statusData = {
        formStatus: optionFormStatus?.formStatus,
        isOptionsFilled: optionFormStatus?.isOptionsFilled,
        isEligible: optionFormStatus?.isEligible,
        confirmedOn: optionFormStatus?.confirmedOn,
        confirmedBy: optionFormStatus?.confirmedBy,
        printedOn: optionFormStatus?.printedOn,
        lastModifiedOn: optionFormStatus?.lastModifiedOn,
        lastModifiedBy: optionFormStatus?.lastModifiedBy,
        versionNo: optionFormStatus?.versionNo,
        errMsg: optionFormStatus?.errMsg,
    };

    return (
        <div id={captureId} style={{ background: '#fff' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <tfoot>
                    <tr>
                        <td style={{ padding: 0 }}>
                            <FormFooter
                                left={`Application ID : ${applicationId}`}
                                center={`Maharashtra ITI Admissions ${import.meta.env.VITE_ACADEMIC_YEAR}`}
                                right={`Printed : ${printedOn ?? '-'}`}
                            />
                        </td>
                    </tr>
                </tfoot>

                <tbody>
                    <tr>
                        <td style={{ padding: 0 }}>
                            <FormHeader formTitle={formTitle} applicationId={applicationId} />
                            <PersonalSection data={personalData} />
                            <OptionsSection options={preferencedOptions} />
                            <StatusSection data={statusData} />
                            <InstructionsSection candidateName={candidateName} applicationId={applicationId} />
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    );
};

export default OptionFormPrintForm;