import React from 'react';
import { Document, Page, View, Text, Image, StyleSheet, Font } from '@react-pdf/renderer';
import Logo2 from '../../assets/MHGovtLogo.png';
import Logo4 from '../../assets/DVETLogo.png';
import Logo5 from '../../assets/ITILogo.png';
import PoppinsRegular from '../../assets/fonts/Poppins-Regular.ttf';
import PoppinsBold from '../../assets/fonts/Poppins-Bold.ttf';
import PoppinsItalic from '../../assets/fonts/Poppins-Italic.ttf';
import PoppinsBoldItalic from '../../assets/fonts/Poppins-BoldItalic.ttf';

Font.register({
    family: 'Poppins',
    fonts: [
        { src: PoppinsRegular, fontWeight: 400, fontStyle: 'normal' },
        { src: PoppinsBold, fontWeight: 700, fontStyle: 'normal' },
        { src: PoppinsItalic, fontWeight: 400, fontStyle: 'italic' },
        { src: PoppinsBoldItalic, fontWeight: 700, fontStyle: 'italic' },
    ],
});

Font.registerHyphenationCallback(word => [word]);

// Mirrors GOVT_C from PrintFormPrimitives
const C = {
    hdrBg: '#4a4a4a', subBg: '#6e6e6e', border: '#aaaaaa', bdDark: '#555555',
    lbl: '#404040', val: '#111111', altRow: '#f6f6f6', thBg: '#ebebeb',
    white: '#ffffff', red: '#cc0000',
};

const s = StyleSheet.create({
    page: {
        fontFamily: 'Poppins', fontSize: 9, color: C.val,
        backgroundColor: C.white,
        paddingTop: 28.35, paddingLeft: 28.35, paddingRight: 28.35, paddingBottom: 56.7,
    },
    formBorder: {
        borderWidth: 1, borderColor: C.bdDark, borderStyle: 'solid', backgroundColor: C.white,
    },

    // ── Header — matches FormHeader in PrintForm (no coloured statusBar bg) ──
    headerRow: {
        flexDirection: 'row',
        borderBottomWidth: 2, borderBottomColor: C.bdDark, borderBottomStyle: 'solid',
        minHeight: 72,
    },
    headerEmblem: { width: 80, alignItems: 'center', justifyContent: 'center', padding: 9 },
    headerCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 15, paddingVertical: 10 },
    headerIti: { width: 80, alignItems: 'center', justifyContent: 'center', padding: 9 },
    govtTitle: { fontSize: 12, fontWeight: 700, color: '#000', textAlign: 'center' },

    // Application ID bar — plain (no bg), matches PrintForm's plain div
    appIdBar: {
        paddingVertical: 7, paddingHorizontal: 16,
        borderBottomWidth: 1, borderBottomColor: C.bdDark, borderBottomStyle: 'solid',
    },
    appIdBarText: { fontSize: 11, fontWeight: 900, color: C.val, textAlign: 'center', letterSpacing: 0.5 },

    // ── SubBar — matches SubBar in PrintFormPrimitives ──
    subBar: {
        paddingVertical: 3, paddingHorizontal: 6,
        borderTopWidth: 1, borderTopColor: C.bdDark, borderTopStyle: 'solid',
        borderBottomWidth: 1, borderBottomColor: C.bdDark, borderBottomStyle: 'solid',
    },
    subBarText: { fontSize: 10, fontWeight: 700, color: C.val, letterSpacing: 0.4, textTransform: 'uppercase' },

    // ── Data rows ──
    dataRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' },
    dataCell: { flex: 1, borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid', paddingHorizontal: 5, paddingVertical: 3 },
    cellLabel: { fontSize: 8, color: C.lbl, marginBottom: 1 },
    cellValue: { fontSize: 9, fontWeight: 700, color: C.val, minHeight: 11, textTransform: 'uppercase' },

    // ── Options table ──
    tableWrap: { borderTopWidth: 1, borderTopColor: C.border, borderTopStyle: 'solid' },
    tableHeadRow: {
        flexDirection: 'row',
        borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid',
    },
    tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' },
    thCell: {
        paddingHorizontal: 5, paddingVertical: 4,
        borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid',
        fontSize: 8, fontWeight: 700, color: '#333', letterSpacing: 0.3,
        justifyContent: 'center',
    },
    tdCell: {
        paddingHorizontal: 5, paddingVertical: 4,
        borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid',
        fontSize: 8, color: C.val, justifyContent: 'center', textTransform: 'uppercase',
    },
    emptyNote: { paddingHorizontal: 8, paddingVertical: 6, fontSize: 8, color: '#888', fontStyle: 'italic' },

    // ── Footer ──
    footer: {
        backgroundColor: '#ebebeb',
        borderWidth: 1, borderTopColor: C.bdDark, borderTopStyle: 'solid',
        flexDirection: 'row', justifyContent: 'space-between',
        paddingHorizontal: 10, paddingVertical: 4,
    },
    footerText: { fontSize: 7, color: '#555' },
    footerCenter: { fontSize: 7, fontWeight: 700, color: '#555' },
    footer2: {
        backgroundColor: '#ebebeb',
        borderLeftWidth: 1, borderRightWidth: 1, borderBottomWidth: 1,
        borderTopColor: C.bdDark, borderTopStyle: 'solid',
        flexDirection: 'row', justifyContent: 'space-between',
        paddingHorizontal: 10, paddingVertical: 3,
    },
    footer2Text: { fontSize: 6.5, color: '#777' },
});

// ─── Primitives ───────────────────────────────────────────────────────────────

const DC = ({ label, value, flex = 1, last = false }) => (
    <View style={[s.dataCell, last && { borderRightWidth: 0 }, { flex }]}>
        <Text style={s.cellLabel}>{label}</Text>
        <Text style={s.cellValue}>{value || '-'}</Text>
    </View>
);

const DataRow = ({ fields = [], last = false }) => (
    <View wrap={false} style={[s.dataRow, last && { borderBottomWidth: 0 }]}>
        {fields.map((f, i) => (
            <DC key={i} label={f.label} value={f.value}
                flex={f.flex ?? 1} last={i === fields.length - 1} />
        ))}
    </View>
);

const SubBar = ({ title, noTopBorder = false, center = false }) => (
    <View wrap={false} minPresenceAhead={40} style={[s.subBar, noTopBorder && { borderTopWidth: 0 }]}>
        <Text style={[s.subBarText, center && { textAlign: 'center' }]}>{title}</Text>
    </View>
);

// ─── Footer ───────────────────────────────────────────────────────────────────

const PdfFooter = ({ applicationId, printedOn, pageUrl }) => (
    <View fixed style={{ position: 'absolute', bottom: 28.35, left: 28.35, right: 28.35 }}>
        <View style={s.footer}>
            <Text style={[s.footerText, { flex: 1, textAlign: 'left' }]}>Application ID : {applicationId || '-'}</Text>
            <Text style={[s.footerCenter, { flex: 2, textAlign: 'center' }]}>Maharashtra ITI Admissions {import.meta.env.VITE_ACADEMIC_YEAR}</Text>
            <Text style={[s.footerText, { flex: 1, textAlign: 'right' }]}>Printed : {printedOn}</Text>
        </View>
        <View style={s.footer2}>
            <Text style={s.footer2Text}>{pageUrl}</Text>
            <Text style={s.footer2Text} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
    </View>
);

// ─── Sections — all mirroring OptionFormPrintForm exactly ────────────────────

/**
 * FormHeader
 * Matches: plain white header, 2px border bottom, no dark statusBar bg.
 * Application ID bar is plain text — same as PrintForm's plain <div>.
 */
const FormHeader = ({ formTitle, applicationId }) => (
    <>
        <View style={s.headerRow}>
            <View style={s.headerEmblem}>
                <Image src={Logo4} style={{ height: 56, objectFit: 'contain' }} />
            </View>
            <View style={s.headerCenter}>
                <Text style={s.govtTitle}>
                    Directorate of Vocational Education and Training, Maharashtra State
                </Text>
                <View style={{
                    marginTop: 8,
                    borderWidth: 1.5, borderColor: C.bdDark, borderStyle: 'solid',
                    paddingHorizontal: 10, paddingVertical: 2,
                }}>
                    <Text style={{ fontSize: 9, fontWeight: 700, color: '#222', letterSpacing: 1, textTransform: 'uppercase' }}>
                        {formTitle}
                    </Text>
                </View>
            </View>
            <View style={s.headerIti}>
                <Image src={Logo5} style={{ height: 36, objectFit: 'contain' }} />
            </View>
        </View>

        {/* Plain Application ID bar — no coloured background, mirrors PrintForm */}
        <View style={s.appIdBar}>
            <Text style={s.appIdBarText}>Application ID : {applicationId}</Text>
        </View>
    </>
);

/**
 * PersonalSection
 * Matches PrintForm: Full Name (full width), DOB + Gender, Father + Mother.
 * No Application ID or Form Status columns.
 */
const PersonalSection = ({ data }) => (
    <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
        <SubBar title="Personal Details" />
        <DataRow fields={[{ label: 'Full Name', value: data.candidateName, flex: 2 }]} />
        <DataRow fields={[
            { label: 'Date of Birth', value: data.dob },
            { label: 'Gender', value: data.gender },
        ]} />
        <DataRow last fields={[
            { label: "Father's Name", value: data.fatherName },
            { label: "Mother's Name", value: data.motherName },
        ]} />
    </View>
);

/**
 * OptionsSection
 * Matches PrintForm: columns — Pref. No., Institute Name, Institute Type, Trade, District.
 * Trade cell concatenates trade + imcNote (same as PrintForm's `opt.trade + opt.imcNote || ''`).
 * No separate IMC Note column.
 */
const OptionsSection = ({ options = [] }) => {
    const colWidths = ['5%', '45%', '12%', '25%', '13%'];
    const colAligns = ['center', 'left', 'left', 'left', 'left'];
    const headers = ['Pref. No.', 'Institute Name', 'Institute Type', 'Trade', 'District'];

    return (
        <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
            <SubBar title="Preferenced Options List" />
            {options.length === 0
                ? <Text style={s.emptyNote}>No options filled.</Text>
                : (
                    <View style={s.tableWrap}>
                        {/* Header row */}
                        <View wrap={false} minPresenceAhead={30} style={s.tableHeadRow}>
                            {headers.map((h, i) => (
                                <View key={i} style={[
                                    s.thCell,
                                    { width: colWidths[i], flex: undefined },
                                    i === headers.length - 1 && { borderRightWidth: 0 },
                                ]}>
                                    <Text style={{ textAlign: 'center' }}>{h}</Text>
                                </View>
                            ))}
                        </View>

                        {/* Data rows */}
                        {options.map((opt, ri) => {
                            const cells = [
                                String(opt.preferenceNo),
                                opt.instituteName,
                                opt.instituteType,
                                (opt.trade + opt.imcNote) || opt.trade || '',
                                opt.district,
                            ];
                            return (
                                <View key={ri} wrap={false} style={s.tableRow}>
                                    {cells.map((cell, ci) => (
                                        <View key={ci} style={[
                                            s.tdCell,
                                            { width: colWidths[ci], flex: undefined },
                                            ci === 0 && { fontWeight: 700, fontSize: 9 },
                                            ci === cells.length - 1 && { borderRightWidth: 0 },
                                            { textAlign: colAligns[ci] },
                                        ]}>
                                            <Text style={{
                                                fontSize: ci === 0 ? 9 : 7.5,
                                                fontWeight: ci === 0 ? 700 : 400,
                                                textTransform: 'uppercase',
                                                color: C.val,
                                                textAlign: colAligns[ci],
                                                wordBreak: 'break-word',
                                            }}>
                                                {cell ?? '-'}
                                            </Text>
                                        </View>
                                    ))}
                                </View>
                            );
                        })}
                    </View>
                )
            }
        </View>
    );
};

/**
 * StatusSection
 * Matches PrintForm: "Option Form Confirmation Details" with
 * Confirmed On, Confirmed By, IP Address — 3 columns in one row.
 */
const StatusSection = ({ data }) => (
    <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
        <SubBar title="Option Form Confirmation Details" />
        <DataRow last fields={[
            { label: 'Confirmed On', value: data.confirmedOn },
            { label: 'Confirmed By', value: data.confirmedBy },
            { label: 'IP Address', value: data.confirmedByIpAddress },
        ]} />
    </View>
);

/**
 * InstructionsSection
 * Matches PrintForm exactly — same 7 instruction texts, same candidateName/applicationId greeting.
 */
const InstructionsSection = ({ candidateName, applicationId }) => {
    const instructions = [
        { text: `Dear ${applicationId} ${candidateName}, you have submitted your options along with preference for the forthcoming Admission Round.` },
        { text: 'Read Information Brochure and Admission Schedule carefully. Check Admission Portal regularly.' },
        { text: 'Login to your account as per Admission Schedule to check Allocation.' },
        { text: 'All Admission related Information and also information after Admission to ITI/ Examination, etc shall be sent through SMS on "PRIMARY MOBILE NUMBER" and hence "PRIMARY MOBILE NUMBER" should be active throughout the Admission Process and thereafter. Hence Permanent Mobile Number should be entered as "PRIMARY MOBILE NUMBER"' },
        { text: 'The Admission Competent Authority or its representative will not make any correspondence with candidate regarding admission. It is candidate\'s entire responsibility to see the notices on the website www.admission.dvet.gov.in and notice boards of the concerned Institute.' },
        { text: 'Since Training in ITI is practical oriented, the candidates belonging to Person with Disability (PWD) Category should get the Eligibility Certificate from the Competent Medical Officer stating that the Candidate shall not face limitation for undergo Training in specific Trade and then only submit the Option Form. This Eligibility Certificate has to be produced in the selected ITI during Admission Confirmation.' },
        { text: 'All the Candidates should study the Trade wise Eligibility list provided under Download Section carefully before submitting Option Form.' },
    ];

    return (
        <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
            <SubBar title="Important Instructions to Candidate" center />
            <View style={{ paddingHorizontal: 8, paddingVertical: 8 }}>
                {instructions.map((inst, i) => (
                    <View key={i} wrap={false} style={{ flexDirection: 'row', gap: 5, marginBottom: 5, alignItems: 'flex-start' }}>
                        <Text style={{ fontSize: 8, fontWeight: 700, color: '#111', width: 14, flexShrink: 0 }}>{i + 1}.</Text>
                        <Text style={{ fontSize: 8, color: '#111', lineHeight: 1.6, flex: 1, textAlign: 'justify' }}>{inst.text}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
};

// ─── Root ─────────────────────────────────────────────────────────────────────

const OptionFormPrintPdf = ({ formData }) => {
    const { personalDetails, optionFormStatus, preferencedOptions } = formData;

    const formTitle = `OPTION FORM : ITI ADMISSION ${import.meta.env.VITE_ACADEMIC_YEAR}`;
    const applicationId = personalDetails?.applicationIdDisplay ?? personalDetails?.applicationId ?? '-';
    const candidateName = personalDetails?.candidateName ?? 'Candidate';
    const printedOn = optionFormStatus?.printedOn ?? new Date().toLocaleDateString('en-IN');
    const pageUrl = typeof window !== 'undefined' ? window.location.href : '';

    const personalData = {
        candidateName: personalDetails?.candidateName,
        dob: personalDetails?.dob,
        gender: personalDetails?.gender,
        fatherName: personalDetails?.fatherName,
        motherName: personalDetails?.motherName,
    };

    const statusData = {
        confirmedOn: optionFormStatus?.confirmedOn,
        confirmedBy: optionFormStatus?.confirmedBy,
        confirmedByIpAddress: optionFormStatus?.confirmedByIpAddress,
    };

    return (
        <Document
            title={`OptionForm_${applicationId}`}
            author="Directorate of Vocational Education and Training, Maharashtra State"
            subject={`ITI Admission Option Form ${import.meta.env.VITE_ACADEMIC_YEAR}`}
        >
            <Page size="A4" style={s.page}>
                <View style={s.formBorder}>
                    <FormHeader formTitle={formTitle} applicationId={applicationId} />
                    <PersonalSection data={personalData} />
                    <OptionsSection options={preferencedOptions} />
                    <StatusSection data={statusData} />
                    <InstructionsSection candidateName={candidateName} applicationId={applicationId} />
                </View>

                <PdfFooter
                    applicationId={applicationId}
                    printedOn={printedOn}
                    pageUrl={pageUrl}
                />
            </Page>
        </Document>
    );
};

export default OptionFormPrintPdf;