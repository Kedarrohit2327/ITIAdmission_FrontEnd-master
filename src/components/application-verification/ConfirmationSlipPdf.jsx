import React from 'react';
import { Document, Page, View, Text, Image, StyleSheet, Font, Svg, Path, Line, Circle } from '@react-pdf/renderer';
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

const C = {
    hdrBg: '#4a4a4a', subBg: '#6e6e6e', border: '#aaaaaa', bdDark: '#555555',
    lbl: '#404040', val: '#111111', altRow: '#f6f6f6', thBg: '#ebebeb',
    white: '#ffffff', red: '#cc0000',
};

const s = StyleSheet.create({
    page: { fontFamily: 'Poppins', fontSize: 9, color: C.val, backgroundColor: C.white, paddingTop: 28.35, paddingLeft: 28.35, paddingRight: 28.35, paddingBottom: 56.7 },
    formBorder: { borderWidth: 1, borderColor: C.bdDark, borderStyle: 'solid', backgroundColor: C.white },
    // ── Header ──
    headerRow: { flexDirection: 'row', borderBottomWidth: 1.5, borderBottomColor: C.bdDark, borderBottomStyle: 'solid', minHeight: 72 },
    headerEmblem: { width: 80, alignItems: 'center', justifyContent: 'center', padding: 9 },
    headerCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 15, paddingVertical: 10 },
    headerIti: { width: 80, alignItems: 'center', justifyContent: 'center', padding: 9 },
    govtTitle: { fontSize: 12, fontWeight: 700, color: '#000', textAlign: 'center' },
    statusBar: { backgroundColor: C.hdrBg, paddingVertical: 5, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: C.bdDark, borderBottomStyle: 'solid' },
    statusBarText: { fontSize: 10, fontWeight: 700, color: C.white, textAlign: 'center', letterSpacing: 0.5 },
    // ── Sections ──
    secBar: { backgroundColor: C.hdrBg, paddingVertical: 3, paddingHorizontal: 6, borderTopWidth: 1, borderTopColor: C.bdDark, borderTopStyle: 'solid' },
    secBarText: { fontSize: 7.5, fontWeight: 700, color: C.white, letterSpacing: 0.5, textTransform: 'uppercase' },
    subBar: { backgroundColor: C.subBg, paddingVertical: 3, paddingHorizontal: 6, borderTopWidth: 1, borderTopColor: C.bdDark, borderTopStyle: 'solid' },
    subBarText: { fontSize: 10, fontWeight: 700, color: C.white, letterSpacing: 0.4, textTransform: 'uppercase' },
    // ── Data rows ──
    dataRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' },
    dataCell: { flex: 1, borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid', paddingHorizontal: 5, paddingVertical: 3 },
    cellLabel: { fontSize: 8, color: C.lbl, marginBottom: 1 },
    cellValue: { fontSize: 9, fontWeight: 700, color: C.val, minHeight: 11, textTransform: 'uppercase' },
    // ── Tables ──
    tableWrap: { borderTopWidth: 1, borderTopColor: C.border, borderTopStyle: 'solid' },
    tableHeadRow: { flexDirection: 'row', backgroundColor: C.thBg, borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' },
    tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' },
    tableRowAlt: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' },
    thCell: { flex: 1, paddingHorizontal: 5, paddingVertical: 4, borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid', fontSize: 6.5, fontWeight: 700, color: '#333', letterSpacing: 0.3, justifyContent: 'center' },
    tdCell: { flex: 1, paddingHorizontal: 5, paddingVertical: 4, borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid', fontSize: 8, color: '#111', justifyContent: 'center', textTransform: 'uppercase' },
    tdCellBold: { flex: 1, paddingHorizontal: 5, paddingVertical: 4, borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid', fontSize: 8, fontWeight: 700, color: '#111', justifyContent: 'center' },
    emptyNote: { paddingHorizontal: 8, paddingVertical: 6, fontSize: 8, color: '#888', fontStyle: 'italic' },
    // ── Footer (unchanged) ──
    footer: { backgroundColor: '#ebebeb', borderWidth: 1, borderColor: C.bdDark, borderStyle: 'solid', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10, paddingVertical: 4 },
    footerText: { fontSize: 7, color: '#555' },
    footerCenter: { fontSize: 7, fontWeight: 700, color: '#555' },
    footer2: { backgroundColor: '#ebebeb', borderLeftWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderTopWidth: 1, borderTopColor: C.bdDark, borderTopStyle: 'solid', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10, paddingVertical: 3 },
    footer2Text: { fontSize: 6.5, color: '#777' },
});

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

const GovTable = ({ headers = [], rows = [], colWidths, colAligns, emptyNote }) => (
    <View style={s.tableWrap}>
        {headers.length > 0 && (
            <View wrap={false} minPresenceAhead={30} style={s.tableHeadRow}>
                {headers.map((h, i) => (
                    <View key={i} style={[
                        s.thCell,
                        colWidths?.[i] && (typeof colWidths[i] === 'string' ? { width: colWidths[i], flex: undefined } : { flex: colWidths[i] }),
                        i === headers.length - 1 && { borderRightWidth: 0 },
                    ]}>
                        <Text style={{ fontSize: 8, fontFamily: 'Poppins', fontWeight: 700, color: '#333', letterSpacing: 0.3, textAlign: 'center' }}>{h}</Text>
                    </View>
                ))}
            </View>
        )}
        {rows.length === 0
            ? <View style={s.tableRow}><View style={[s.tdCell, { borderRightWidth: 0 }]}><Text style={{ fontSize: 8, color: '#888', textAlign: 'center' }}>{emptyNote}</Text></View></View>
            : rows.map((cells, ri) => (
                <View key={ri} wrap={false} style={ri % 2 === 1 ? s.tableRowAlt : s.tableRow}>
                    {cells.map((cell, ci) => (
                        <View key={ci} style={[
                            ci === 0 ? s.tdCellBold : s.tdCell,
                            colWidths?.[ci] && (typeof colWidths[ci] === 'string' ? { width: colWidths[ci], flex: undefined } : { flex: colWidths[ci] }),
                            ci === cells.length - 1 && { borderRightWidth: 0 },
                        ]}>
                            <Text style={{ fontSize: 9, textTransform: 'uppercase', fontFamily: ci === 0 ? 'Poppins' : undefined, fontWeight: ci === 0 ? 700 : 400, color: '#111', textAlign: colAligns?.[ci] ?? 'center' }}>{cell ?? '-'}</Text>
                        </View>
                    ))}
                </View>
            ))
        }
    </View>
);

const PdfWatermark = () => (
    <View fixed style={{ position: 'absolute', top: '38%', left: '15%', width: 380, height: 380, opacity: 0.07 }}>
        <Image src={Logo2} style={{ width: 380, height: 380, objectFit: 'contain' }} />
    </View>
);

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

const FormHeader = ({ applicationId }) => (
    <>
        {/* Logo row */}
        <View style={s.headerRow}>
            <View style={s.headerEmblem}>
                <Image src={Logo4} style={{ height: 56, objectFit: 'contain' }} />
            </View>
            <View style={s.headerCenter}>
                <Text style={s.govtTitle}>Directorate of Vocational Education and Training, Maharashtra State</Text>
                <View style={{ marginTop: 8, borderWidth: 1.5, borderColor: C.bdDark, borderStyle: 'solid', paddingHorizontal: 10, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 9, fontWeight: 700, color: '#222', letterSpacing: 1, textTransform: 'uppercase' }}>{`CONFIRMED APPLICATION FORM : ITI ADMISSION ${import.meta.env.VITE_ACADEMIC_YEAR}`}</Text>
                </View>
            </View>
            <View style={s.headerIti}>
                <Image src={Logo5} style={{ height: 36, objectFit: 'contain' }} />
            </View>
        </View>
        {/* Status bar */}
        <View style={s.statusBar}>
            <Text style={s.statusBarText}>Application ID : {applicationId}</Text>
        </View>
    </>
);

const joinAddress = (...parts) => parts.filter(p => p && p !== 'undefined' && p !== 'null').join(', ');

const PersonalSection = ({ data }) => (
    <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
        <SubBar title="Personal Details" noTopBorder />
        <DataRow fields={[{ label: 'Full Name', value: data.candidateName, flex: 3 }]} />
        <DataRow fields={[
            { label: 'Date of Birth', value: data.dob },
            { label: 'Gender', value: data.gender },
            { label: 'Blood Group', value: data.bloodGroup },
        ]} />
        <DataRow fields={[
            { label: 'Aadhaar No.', value: data.aadhaarNo },
            { label: 'APAAR ID', value: data.apaarId },
            { label: 'Annual Family Income', value: data.annualFamilyIncome },
        ]} />
        <DataRow last fields={[
            { label: 'Mobile No.', value: data.mobileNo + (data.altMobileNo?.length > 0 ? ', ' + data.altMobileNo : '') },
            { label: 'E-Mail', value: data.emailId },
            { label: 'WhatsApp No.', value: data.whatsappNo },
        ]} />
    </View>
);

const AddressSection = ({ data }) => {
    const currentAddress = joinAddress(
        data.cAddressLine1, data.cAddressLine2,
        data.cCity ? 'City : ' + data.cCity : '',
        data.cTaluka ? 'Taluka : ' + data.cTaluka : '',
        data.cDistrict ? 'District : ' + data.cDistrict : '',
        data.cState ? 'State : ' + data.cState : '',
        data.cCountry ? 'Country : ' + data.cCountry : '',
        data.cPincode ? 'Pincode : ' + data.cPincode : '',
    );
    const permanentAddress = joinAddress(
        data.pAddressLine1, data.pAddressLine2,
        data.pCity ? 'City : ' + data.pCity : '',
        data.pTaluka ? 'Taluka : ' + data.pTaluka : '',
        data.pDistrict ? 'District : ' + data.pDistrict : '',
        data.pState ? 'State : ' + data.pState : '',
        data.pCountry ? 'Country : ' + data.pCountry : '',
        data.pPincode ? 'Pincode : ' + data.pPincode : '',
    );
    return (
        <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
            <SubBar title="Address Details" />
            <DataRow fields={[{ label: 'Correspondence Address', value: currentAddress, flex: 3 }]} />
            <DataRow last fields={[{ label: 'Permanent Address', value: permanentAddress, flex: 3 }]} />
        </View>
    );
};

const ParentSection = ({ data }) => {
    const isOrphan = data.isOrphan?.toLowerCase() === 'yes';
    return (
        <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
            <SubBar title="Parent / Guardian Details" />
            <DataRow fields={[{ label: 'Orphan Candidate', value: data.isOrphan, flex: 3 }]} />
            {isOrphan && (
                <>
                    <DataRow fields={[
                        { label: 'Orphan Type', value: data.orphanType },
                        { label: 'Orphanage Name', value: data.orphanageName, flex: 2 },
                    ]} />
                    <DataRow fields={[
                        { label: 'Orphanage State', value: data.orphanageState },
                        { label: 'Orphanage District', value: data.orphanageDistrict },
                        { label: 'Orphanage Taluka', value: data.orphanageTaluka },
                    ]} />
                </>
            )}

            {/* Father / Mother comparison table */}
            <View style={s.tableWrap}>
                <View wrap={false} minPresenceAhead={30} style={s.tableHeadRow}>
                    {['Particulars', 'Father', 'Mother'].map((h, i) => (
                        <View key={i} style={[
                            s.thCell,
                            i === 0 ? { width: '24%', flex: undefined } : { width: '38%', flex: 1 },
                            i === 2 && { borderRightWidth: 0 },
                        ]}>
                            <Text style={{ fontSize: 8, fontWeight: 700, color: '#333', textAlign: 'center' }}>{h}</Text>
                        </View>
                    ))}
                </View>
                {[
                    ['Full Name', data.fatherName?.length > 2 ? data.fatherName : 'NA', data.motherName?.length > 2 ? data.motherName : 'NA'],
                    ['Occupation', data.fatherOccupation, data.motherOccupation],
                    ['Annual Income', data.fatherAnnualIncome, data.motherAnnualIncome],
                    ['Posted State', data.fatherPostedState, data.motherPostedState],
                    ['Posted District', data.fatherPostedDistrict, data.motherPostedDistrict],
                    ['Posted Taluka', data.fatherPostedTaluka, data.motherPostedTaluka],
                    ['Domiciled State', data.fatherDomiciledState, data.motherDomiciledState],
                    ['Domiciled District', data.fatherDomiciledDistrict, data.motherDomiciledDistrict],
                    ['Domiciled Taluka', data.fatherDomiciledTaluka, data.motherDomiciledTaluka],
                ].map(([particular, father, mother], ri) => (
                    <View key={ri} wrap={false} style={[s.tableRow, ri === 8 && { borderBottomWidth: 0 }]}>
                        <View style={[s.tdCellBold, { width: '25%', flex: undefined, textAlign: 'right' }]}>
                            <Text style={{ fontSize: 8, fontWeight: 700, color: C.lbl, textAlign: 'right' }}>{particular}</Text>
                        </View>
                        <View style={[s.tdCell, { flex: 1 }]}>
                            <Text style={{ fontSize: 9, fontWeight: 700, color: C.val, textTransform: 'uppercase' }}>{father || '-'}</Text>
                        </View>
                        <View style={[s.tdCell, { flex: 1, borderRightWidth: 0 }]}>
                            <Text style={{ fontSize: 9, fontWeight: 700, color: C.val, textTransform: 'uppercase' }}>{mother || '-'}</Text>
                        </View>
                    </View>
                ))}
            </View>
        </View>
    );
};

const ReservationSection = ({ data }) => (
    <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
        <SubBar title="Reservation Details" />
        <DataRow fields={[
            { label: 'Nationality', value: data.nationality },
            { label: 'MH Domicile', value: data.isMhDomiciled },
            { label: 'Category', value: data.category },
        ]} />
        <DataRow fields={[
            { label: 'Caste', value: data.caste },
            { label: 'Non-Creamy Layer (NCL)?', value: data.isBelongToNcl },
            { label: 'Religion', value: data.religion },
        ]} />
        <DataRow last fields={[{ label: 'Mother Tongue', value: data.motherTongue, flex: 3 }]} />
    </View>
);

const OtherReservationSection = ({ data }) => {
    const hasDisability = data.isBelongToDisabilityCategory?.toLowerCase() === 'yes';
    const hasDefence = data.isBelongToDefenceCategory?.toLowerCase() === 'yes';
    const hasSports = data.isBelongToSportsCategory?.toLowerCase() === 'yes';
    const hasBolster = data.isPassedSscFromBolsterSchoolFromMh?.toLowerCase() === 'yes';

    return (
        <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
            <SubBar title="Disability Details" />
            <DataRow fields={[{ label: 'Belongs to Disability Category', value: data.isBelongToDisabilityCategory, flex: 3 }]} />
            {hasDisability && (
                <>
                    <DataRow fields={[{ label: 'Disability Category', value: data.disabilityCategory, flex: 3 }]} />
                    <DataRow fields={[
                        { label: 'Sub-Disability Category', value: data.subDisabilityCategory },
                        { label: 'Disability Percentage', value: data.disabilityPercentage },
                        { label: 'Unique Disability ID No.', value: data.uniqueDisabilityIdNo },
                    ]} />
                </>
            )}

            <SubBar title="Defence Details" />
            <DataRow fields={[{ label: 'Belongs to Defence Category', value: data.isBelongToDefenceCategory }]} />
            {hasDefence && (
                <DataRow fields={[{ label: 'Defence Category', value: data.defenceCategory, flex: 3 }]} />
            )}

            <SubBar title="Sports Details" />
            <DataRow fields={[{ label: 'Belongs to Sports Category', value: data.isBelongToSportsCategory, flex: 3 }]} />
            {hasSports && (
                <DataRow fields={[
                    { label: 'Sports Name', value: data.sportsName },
                    { label: 'Sports Level', value: data.sportsLevel },
                    { label: 'Sports Rank', value: data.sportsRank },
                ]} />
            )}

            <SubBar title="Bolster School Details" />
            <DataRow fields={[{ label: 'Passed SSC from Bolster School (MH)', value: data.isPassedSscFromBolsterSchoolFromMh, flex: 2 }]} />
            {hasBolster && (
                <DataRow fields={[
                    { label: 'Bolster School District', value: data.bolsterSchoolDistrict },
                    { label: 'Bolster School Taluka', value: data.bolsterSchoolTaluka },
                ]} />
            )}

            <SubBar title="Other Details" />
            <DataRow last fields={[{ label: 'Passed Intermediate Drawing', value: data.isPassedIntermediateDrawing }]} />
        </View>
    );
};

// Shared th-cell style for SSC/weightage inline tables
const thStyle = { fontSize: 7, fontWeight: 700, color: '#333', backgroundColor: C.thBg, borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid', paddingHorizontal: 4, paddingVertical: 4, textAlign: 'center', letterSpacing: 0.3 };
const tdLblStyle = { fontSize: 7, fontWeight: 500, color: C.lbl, borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid', paddingHorizontal: 4, paddingVertical: 3, textAlign: 'right', textTransform: 'none' };
const tdValStyle = { fontSize: 8, fontWeight: 700, color: C.val, borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid', paddingHorizontal: 4, paddingVertical: 3, textAlign: 'center' };
const thSumStyle = { fontSize: 7, fontWeight: 700, color: '#333', backgroundColor: C.thBg, borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid', paddingHorizontal: 4, paddingVertical: 4, textAlign: 'right' };

const QualificationItiSection = ({ data }) => {
    const showHsc = data.isPassedHsc === true || data.isPassedHsc === 'Yes';
    const sscSubjects = [
        { label: 'Marathi / First Language', obtained: data.sscFirstLanguageMarksObtained, outOf: data.sscFirstLanguageMarksOutOf },
        { label: 'Hindi / Second Language', obtained: data.sscSecondLanguageMarksObtained, outOf: data.sscSecondLanguageMarksOutOf },
        { label: 'English / Third Language', obtained: data.sscThirdLanguageMarksObtained, outOf: data.sscThirdLanguageMarksOutOf },
        { label: 'Mathematics', obtained: data.sscMathematicsMarksObtained, outOf: data.sscMathematicsMarksOutOf },
        { label: 'Science', obtained: data.sscScienceMarksObtained, outOf: data.sscScienceMarksOutOf },
        { label: 'Social Science', obtained: data.sscSocialScienceMarksObtained, outOf: data.sscSocialScienceMarksOutOf },
        { label: 'Technical Subject', obtained: data.sscTechnicalSubjectMarksObtained, outOf: data.sscTechnicalSubjectMarksOutOf },
        { label: 'Total', obtained: data.sscMarksObtained, outOf: data.sscMarksOutOf },
    ];

    const weightageCategories = [
        { label: 'Intermediate Drawing', marks: data.intermediateDrawingMarks },
        { label: 'Technical Subject', marks: data.technicalSubjectMarks },
        { label: 'Defence Category', marks: data.defenceCategoryMarks },
        { label: 'Sports', marks: data.sportsMarks },
        { label: 'Bolster School', marks: data.sscFromBolsterSchoolMarks },
        { label: 'Total Additional Weightage', marks: data.additionalWeightage },
    ];

    return (
        <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
            {/* SSC Details */}
            <SubBar title="SSC Details" />
            <DataRow fields={[{ label: 'SSC Board', value: data.sscBoard, flex: 3 }]} />
            <DataRow fields={[
                { label: 'Roll No.', value: data.sscRollNo },
                { label: 'Passing Month & Year', value: `${data.sscPassingMonth || ''}, ${data.sscPassingYear || ''}` },
                { label: 'School Location', value: data.sscSchoolLocation },
            ]} />
            {data.sscSchoolDistrict !== 'NA' && (
                <DataRow fields={[
                    { label: 'School District', value: data.sscSchoolDistrict },
                    { label: 'School Taluka', value: data.sscSchoolTaluka },
                    { label: 'School City', value: data.sscSchoolCity },
                ]} />
            )}
            <DataRow fields={[
                { label: 'Passed SSC', value: data.isPassedSsc },
                { label: 'Handicapped School', value: data.isBelongToHandicappedSchool },
            ]} />
            <DataRow fields={[
                { label: 'Technical Subject in SSC', value: data.hasTechnicalSubjectInSsc },
                { label: 'Passed SSC with Math & Science', value: data.isPassedSscWithMathAndScience },
            ]} />

            {/* SSC Subject-Wise Marks */}
            <SubBar title="SSC Subject-Wise Marks Details" />
            <View wrap={false}>
                {/* Header */}
                <View style={[s.tableHeadRow, { borderTopWidth: 1, borderTopColor: C.border, borderTopStyle: 'solid' }]}>
                    <View style={[{ flex: undefined, width: '11%' }, { ...thStyle, borderRightWidth: 1 }]}>
                        <Text style={{ fontSize: 7, fontWeight: 700, color: '#333', textAlign: 'center' }}>Subject</Text>
                    </View>
                    {sscSubjects.map((sub, i) => (
                        <View key={i} style={[{ flex: 1 }, { ...thStyle, borderRightWidth: i === sscSubjects.length - 1 ? 0 : 1 }]}>
                            <Text style={{ fontSize: 7, fontWeight: 700, color: '#333', textAlign: 'center' }}>{sub.label}</Text>
                        </View>
                    ))}
                </View>
                {/* Obtained row */}
                <View style={s.tableRow}>
                    <View style={[{ flex: undefined, width: '11%' }, { ...tdLblStyle }]}>
                        <Text style={{ fontSize: 7, fontWeight: 500, color: C.lbl, textAlign: 'right' }}>Obtained</Text>
                    </View>
                    {sscSubjects.map((sub, i) => (
                        <View key={i} style={[{ flex: 1 }, { ...tdValStyle, borderRightWidth: i === sscSubjects.length - 1 ? 0 : 1 }]}>
                            <Text style={{ fontSize: 8, fontWeight: 700, color: C.val, textAlign: 'center' }}>{sub.obtained ?? '-'}</Text>
                        </View>
                    ))}
                </View>
                {/* Out Of row */}
                <View style={s.tableRow}>
                    <View style={[{ flex: undefined, width: '11%' }, { ...tdLblStyle }]}>
                        <Text style={{ fontSize: 7, fontWeight: 500, color: C.lbl, textAlign: 'right' }}>Out Of</Text>
                    </View>
                    {sscSubjects.map((sub, i) => (
                        <View key={i} style={[{ flex: 1 }, { ...tdValStyle, borderRightWidth: i === sscSubjects.length - 1 ? 0 : 1 }]}>
                            <Text style={{ fontSize: 8, fontWeight: 700, color: C.val, textAlign: 'center' }}>{sub.outOf ?? '-'}</Text>
                        </View>
                    ))}
                </View>
                {/* Summary row */}
                <View style={[s.tableRow, { borderBottomWidth: 0 }]}>
                    <View style={[{ flex: 7 }, { ...thSumStyle, borderRightWidth: 1 }]}>
                        <Text style={{ fontSize: 7, fontWeight: 700, color: '#333', textAlign: 'right' }}>Total Marks at 10th Standard computed in proportion to 500 Marks</Text>
                    </View>
                    <View style={[{ flex: 1 }, { ...thStyle, borderRightWidth: 0, justifyContent: 'center' }]}>
                        <Text style={{ fontSize: 11, fontWeight: 900, color: '#333', textAlign: 'center' }}>{data.sscMarksObtainedOutOf500}</Text>
                    </View>
                </View>
            </View>

            {/* Additional Weightage */}
            <SubBar title="Additional Weightage Details" />
            <View wrap={false}>
                <View style={[s.tableHeadRow, { borderTopWidth: 1, borderTopColor: C.border, borderTopStyle: 'solid' }]}>
                    <View style={[{ flex: undefined, width: '10%' }, { ...thStyle, borderRightWidth: 1 }]}>
                        <Text style={{ fontSize: 7, fontWeight: 700, color: '#333', textAlign: 'center' }}>Category</Text>
                    </View>
                    {weightageCategories.map((cat, i) => (
                        <View key={i} style={[{ flex: 1 }, { ...thStyle, borderRightWidth: i === weightageCategories.length - 1 ? 0 : 1 }]}>
                            <Text style={{ fontSize: 7, fontWeight: 700, color: '#333', textAlign: 'center' }}>{cat.label}</Text>
                        </View>
                    ))}
                </View>
                {/* Marks row */}
                <View style={s.tableRow}>
                    <View style={[{ flex: undefined, width: '10%' }, { ...tdLblStyle }]}>
                        <Text style={{ fontSize: 7, fontWeight: 500, color: C.lbl, textAlign: 'right' }}>Marks</Text>
                    </View>
                    {weightageCategories.map((cat, i) => (
                        <View key={i} style={[{ flex: 1 }, { ...tdValStyle, borderRightWidth: i === weightageCategories.length - 1 ? 0 : 1 }]}>
                            <Text style={{ fontSize: 8, fontWeight: 700, color: C.val, textAlign: 'center' }}>{cat.marks ?? '-'}</Text>
                        </View>
                    ))}
                </View>
                {/* Applicable ceiling row */}
                <View style={s.tableRow}>
                    <View style={[{ flex: 5 }, { ...thSumStyle, borderRightWidth: 1 }]}>
                        <Text style={{ fontSize: 7, fontWeight: 700, color: '#333', textAlign: 'right' }}>Applicable Additional Weightage (Maximum Ceiling = 50 Marks)</Text>
                    </View>
                    <View style={[{ flex: 1 }, { ...thStyle, borderRightWidth: 0, justifyContent: 'center' }]}>
                        <Text style={{ fontSize: 9, fontWeight: 900, color: '#333', textAlign: 'center' }}>{data.finalAdditionalWeightage}</Text>
                    </View>
                </View>
                {/* Total with weightage */}
                <View style={[s.tableRow, { borderBottomWidth: 0 }]}>
                    <View style={[{ flex: 5 }, { ...thSumStyle, borderRightWidth: 1 }]}>
                        <Text style={{ fontSize: 7, fontWeight: 700, color: '#333', textAlign: 'right' }}>Total Marks with Weightage</Text>
                    </View>
                    <View style={[{ flex: 1 }, { ...thStyle, borderRightWidth: 0, justifyContent: 'center' }]}>
                        <Text style={{ fontSize: 11, fontWeight: 900, color: '#333', textAlign: 'center' }}>{data.finalMeritMarks}</Text>
                    </View>
                </View>
            </View>

            {/* Merit Percentage */}
            <SubBar title="Total Marks for ITI Admission Merit List" />
            <View wrap={false} style={[s.tableRow, { borderTopWidth: 1, borderTopColor: C.border, borderTopStyle: 'solid', borderBottomWidth: 0 }]}>
                <View style={[{ flex: 5 }, { ...thSumStyle, borderRightWidth: 1 }]}>
                    <Text style={{ fontSize: 7, fontWeight: 700, color: '#333', textAlign: 'right' }}>
                        Total Percentage{'\n'}
                        <Text style={{ fontSize: 6 }}>(MERIT LIST SHALL BE GENERATED ON BASIS OF TOTAL PERCENTAGE)</Text>
                    </Text>
                </View>
                <View style={[{ flex: 1 }, { ...thStyle, borderRightWidth: 0, justifyContent: 'center' }]}>
                    <Text style={{ fontSize: 13, fontWeight: 900, color: '#333', textAlign: 'center' }}>{data.finalMeritPercentage}</Text>
                </View>
            </View>

            {/* HSC Details */}
            <SubBar title="HSC Details" />
            <DataRow fields={[{ label: 'Passed HSC', value: data.isPassedHsc, flex: 3 }]} />
            {showHsc && (
                <DataRow fields={[
                    { label: 'Stream', value: data.hscStream },
                    { label: 'Passing Year', value: data.hscPassingYear },
                    { label: 'Marks', value: `${data.hscMarksObtained} / ${data.hscMarksOutOf}  (${data.hscPercentage}%)` },
                ]} />
            )}

            {/* Highest Qualification */}
            <SubBar title="Highest Qualification Details" />
            <DataRow last fields={[
                { label: 'Qualification Level', value: data.highestQualification },
                { label: 'Degree', value: data.highestQualificationDegree },
            ]} />
        </View>
    );
};

const PreviousItiTrainingSection = ({ data }) => (
    <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
        <SubBar title="Previous ITI Training Details" />
        {data.previousItiName?.length > 0
            ? (
                <>
                    <DataRow fields={[
                        { label: 'ITI Name', value: data.previousItiName },
                        { label: 'Trade Name', value: data.previousItiTradeName },
                    ]} />
                    <DataRow last fields={[
                        { label: 'Admission Year', value: data.previousItiAdmissionYear },
                        { label: 'Passing Year', value: data.previousItiPassingYear },
                    ]} />
                </>
            )
            : <Text style={s.emptyNote}>No previous ITI training - marked as Not Applicable.</Text>
        }
    </View>
);

const HomeDistrictSection = ({ data }) => (
    <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
        <SubBar title="Home District & Candidature Type Details" />
        <DataRow last fields={[
            { label: 'Home District', value: data.homeDistrict },
            { label: 'Candidature Type', value: data.candidatureType },
        ]} />
    </View>
);

const ConfirmationSection = ({ data }) => (
    <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
        <SubBar title="Application Confirmation Details" />
        <DataRow fields={[
            { label: 'Name of ITI Confirmed Application', value: data.verifiedByItiName },
        ]} />
        <DataRow fields={[
            { label: 'ITI Incharge Confirmed Application', value: data.verifiedByUserName + ' (' + data.verifiedBy + ')' },
        ]} />
        <DataRow last fields={[
            { label: 'Date of Confirmation', value: data.verifiedOn },
            { label: 'IP Address', value: data.verifiedByIpAddress },
        ]} />
    </View>
);

const FeeSection = ({ feePaymentData, payments = [] }) => (
    <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' }}>
        <SubBar title="Application Fee Payment Details" />
        <DataRow last fields={[
            { label: 'Applicable Fee (Rs.)', value: feePaymentData.feeToBePaid },
            { label: 'Paid Fee (Rs.)', value: feePaymentData.feeAlreadyPaid },
        ]} />
        {payments.length === 0
            ? <Text style={s.emptyNote}>No payment records found.</Text>
            : <GovTable
                headers={['Transaction ID', 'Amount', 'Date', 'Bank Reference No.']}
                colWidths={[1, 1, 1, 1]}
                colAligns={['center', 'center', 'center', 'center']}
                emptyNote="No payment records found."
                rows={payments.map(p => [
                    p.transactionId,
                    `Rs. ${p.feeAmount}/-`,
                    p.transactionDate || p.paymentDate,
                    p.bankReferenceNo || '-',
                ])}
            />
        }
    </View>
);

// ─── Confirmation Slip ────────────────────────────────────────────────────────

const slipStyles = StyleSheet.create({
    page: { fontFamily: 'Poppins', fontSize: 9, color: C.val, backgroundColor: C.white, paddingTop: 20, paddingLeft: 28.35, paddingRight: 28.35, paddingBottom: 42 },
    outerBorder: { borderWidth: 1.5, borderColor: C.bdDark, borderStyle: 'solid' },
    // Header
    slipHeaderRow: { flexDirection: 'row', borderBottomWidth: 1.5, borderBottomColor: C.bdDark, borderBottomStyle: 'solid', minHeight: 52 },
    slipHeaderCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 5 },
    slipTitle: { fontSize: 10, fontWeight: 700, color: '#000', textAlign: 'center' },
    slipSubTitle: { fontSize: 9, fontWeight: 700, color: '#000', textAlign: 'center', marginTop: 1 },
    slipBadgeBar: { backgroundColor: C.bdDark, paddingVertical: 3, paddingHorizontal: 10 },
    slipBadgeText: { fontSize: 8.5, fontWeight: 700, color: C.white, textAlign: 'center', letterSpacing: 0.6 },
    // Copy header
    copyHeaderRow: { backgroundColor: C.thBg, paddingVertical: 3, borderBottomWidth: 1, borderBottomColor: C.bdDark, borderBottomStyle: 'solid', borderTopWidth: 1, borderTopColor: C.bdDark, borderTopStyle: 'solid' },
    copyHeaderText: { fontSize: 9, fontWeight: 700, color: '#111', textAlign: 'center', letterSpacing: 0.4 },
    // Field rows
    slipTable: { borderLeftWidth: 1, borderRightWidth: 1, borderTopWidth: 1, borderColor: C.border, borderStyle: 'solid' },
    slipRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.border, borderBottomStyle: 'solid' },
    slipLabelCell: { width: '30%', paddingHorizontal: 5, paddingVertical: 3, borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid', justifyContent: 'center' },
    slipLabelText: { fontSize: 7.5, fontWeight: 700, color: C.lbl, letterSpacing: 0.2 },
    slipValueCell: { flex: 1, paddingHorizontal: 5, paddingVertical: 3, justifyContent: 'center' },
    slipValueText: { fontSize: 8.5, fontWeight: 700, textTransform: 'uppercase', color: C.val },
    // Half rows (two-column)
    slipHalfLabelCell: { width: '25%', paddingHorizontal: 5, paddingVertical: 3, borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid', justifyContent: 'center' },
    slipHalfValueCell: { flex: 1, paddingHorizontal: 5, paddingVertical: 3, borderRightWidth: 1, borderRightColor: C.border, borderRightStyle: 'solid', justifyContent: 'center' },
    slipHalfValueCellLast: { flex: 1, paddingHorizontal: 5, paddingVertical: 3, justifyContent: 'center' },
    // Sig row
    sigRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 8 },
    sigBlock: { alignItems: 'center' },
    sigLine: { borderTopWidth: 1, borderTopColor: C.bdDark, borderTopStyle: 'solid', width: 120, marginBottom: 3 },
    sigLabel: { fontSize: 7.5, color: '#555', fontWeight: 800 },
    // Instructions
    instrView: { paddingHorizontal: 10, paddingVertical: 5 },
    instrItem: { flexDirection: 'row', gap: 4, marginBottom: 3, alignItems: 'flex-start' },
    instrNum: { fontSize: 7.5, fontWeight: 700, width: 12, flexShrink: 0, color: '#111' },
    instrText: { fontSize: 7.5, color: '#111', lineHeight: 1.4, flex: 1 },
    // Divider
    dashedDivider: { borderTopWidth: 1, borderTopColor: '#aaa', borderTopStyle: 'dashed', marginVertical: 15 },
});

const SlipRow = ({ label, value, last = false }) => (
    <View style={[slipStyles.slipRow, last && { borderBottomWidth: 0 }]}>
        <View style={slipStyles.slipLabelCell}>
            <Text style={slipStyles.slipLabelText}>{label}</Text>
        </View>
        <View style={slipStyles.slipValueCell}>
            <Text style={slipStyles.slipValueText}>{value || '-'}</Text>
        </View>
    </View>
);

const SlipHalfRow = ({ leftLabel, leftValue, rightLabel, rightValue, last = false }) => (
    <View style={[slipStyles.slipRow, last && { borderBottomWidth: 0 }]}>
        <View style={slipStyles.slipHalfLabelCell}>
            <Text style={slipStyles.slipLabelText}>{leftLabel}</Text>
        </View>
        <View style={slipStyles.slipHalfValueCell}>
            <Text style={[slipStyles.slipValueText]}>{leftValue || '-'}</Text>
        </View>
        <View style={[slipStyles.slipHalfLabelCell, { borderLeftWidth: 1, borderLeftColor: C.border, borderLeftStyle: 'solid' }]}>
            <Text style={slipStyles.slipLabelText}>{rightLabel}</Text>
        </View>
        <View style={slipStyles.slipHalfValueCellLast}>
            <Text style={slipStyles.slipValueText}>{rightValue || '-'}</Text>
        </View>
    </View>
);

const SlipHeader = () => (
    <>
        <View style={slipStyles.slipHeaderRow}>
            <View style={{ width: 60, alignItems: 'center', justifyContent: 'center', padding: 6 }}>
                <Image src={Logo4} style={{ height: 40, objectFit: 'contain' }} />
            </View>
            <View style={slipStyles.slipHeaderCenter}>
                <Text style={slipStyles.slipTitle}>Directorate of Vocational Education and Training, Maharashtra State</Text>
                <View style={{ marginTop: 8, borderWidth: 1.5, borderColor: C.bdDark, borderStyle: 'solid', paddingHorizontal: 10, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 8, fontWeight: 700, color: '#222', letterSpacing: 1, textTransform: 'uppercase' }}>{`ITI ADMISSION ${import.meta.env.VITE_ACADEMIC_YEAR}: APPLICATION CONFIRMATION SLIP`}</Text>
                </View>
            </View>
            <View style={{ width: 60, alignItems: 'center', justifyContent: 'center', padding: 6 }}>
                <Image src={Logo5} style={{ height: 34, objectFit: 'contain' }} />
            </View>
        </View>
    </>
);

const SlipCopy = ({ copyType, data, showIpAddress = false }) => {
    const instructions = copyType === 'CANDIDATE'
        ? [
            'Your Application is confirmed.',
            'Read Information Brochure carefully. Check website regularly for admission process and refer Admission Schedule.',
            'Login to your account and select your preferences.',
            'Login to your account regularly.',
            'All Admission related Information and also information after Admission to ITI/ Examination, etc shall be sent through SMS on "PRIMARY MOBILE NUMBER" and hence "PRIMARY MOBILE NUMBER" should be active throughout Admission Process and thereafter. Hence "PERMANENT MOBILE NUMBER" should be entered as "PRIMARY MOBILE NUMBER".',
        ]
        : [
            'The Admission Incharge should sign and place Seal of ITI on both the copies. The "CANDIDATE COPY" is to be returned to the Candidate and "ITI COPY" should be kept in ITI Records',
        ];

    return (
        <View>
            <View style={slipStyles.slipBadgeBar}>
                <Text style={slipStyles.slipBadgeText}>{copyType} COPY</Text>
            </View>
            <View style={slipStyles.slipTable}>
                <SlipRow label="Registration Number" value={data.registrationNumber} />
                <SlipHalfRow leftLabel="First Name" leftValue={data.firstName} rightLabel="Last Name/Surname" rightValue={data.lastName} />
                <SlipHalfRow leftLabel="Gender" leftValue={data.gender} rightLabel="Date of Birth" rightValue={data.dob} />
                <SlipHalfRow leftLabel="Applicable Application Fees" leftValue={data.applicableFees} rightLabel="Date of Application Confirmed" rightValue={data.confirmationDate} />
                <SlipRow label="Name of ITI Confirmed Application" value={data.itiName} />
                <SlipRow label="ITI Incharge Confirmed Application" value={data.itiInchargeId} />
                {showIpAddress && (
                    <SlipRow label="IP Address" value={data.ipAddress || '-'} />
                )}
            </View>
            {/* Name and Post line */}
            <View style={{ paddingHorizontal: 10, paddingTop: 5, paddingBottom: 10, flexDirection: 'row', alignItems: 'flex-end' }}>
                <Text style={{ fontSize: 8, color: '#333' }}>Name and Post of Admission Incharge:</Text>
                <View style={{ flex: 1, borderBottomWidth: 1, borderBottomColor: '#444', borderBottomStyle: 'solid', marginLeft: 6, marginBottom: 1 }} />
            </View>
            {/* Sig row */}
            <View style={slipStyles.sigRow}>
                <View style={slipStyles.sigBlock}>
                    <Text style={[slipStyles.sigLabel, { marginBottom: 2 }]}>Signature</Text>
                </View>
                <View style={slipStyles.sigBlock}>
                    <Text style={[slipStyles.sigLabel, { marginBottom: 2 }]}>Seal of ITI</Text>
                </View>
            </View>
            {/* Instructions */}
            <View style={slipStyles.instrView}>
                {instructions.map((inst, i) => (
                    <View key={i} style={slipStyles.instrItem}>
                        <Text style={slipStyles.instrNum}>{i + 1}.</Text>
                        <Text style={slipStyles.instrText}>{inst}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
};

const ConfirmationSlipPage = ({ data, applicationId, printedOn, pageUrl }) => (
    <Page size="A4" style={slipStyles.page}>
        {/* Candidate Copy */}
        <View style={slipStyles.outerBorder}>
            <SlipHeader />
            <SlipCopy copyType="CANDIDATE" data={data} showIpAddress={false} />
        </View>

        {/* Dashed cut line */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 6 }}>
            <Svg width="12" height="12" viewBox="0 0 100 100">
                <Circle cx="25" cy="30" r="12" stroke="#888" strokeWidth="6" fill="none" />
                <Circle cx="25" cy="70" r="12" stroke="#888" strokeWidth="6" fill="none" />
                <Line x1="37" y1="38" x2="100" y2="65" stroke="#888" strokeWidth="6" />
                <Line x1="37" y1="62" x2="100" y2="35" stroke="#888" strokeWidth="6" />
            </Svg>
            <View style={{ flex: 1, borderTopWidth: 1, borderTopColor: '#aaa', borderTopStyle: 'dashed' }} />
            <Svg width="12" height="12" viewBox="0 0 100 100">
                <Circle cx="75" cy="30" r="12" stroke="#888" strokeWidth="6" fill="none" />
                <Circle cx="75" cy="70" r="12" stroke="#888" strokeWidth="6" fill="none" />
                <Line x1="63" y1="38" x2="0" y2="65" stroke="#888" strokeWidth="6" />
                <Line x1="63" y1="62" x2="0" y2="35" stroke="#888" strokeWidth="6" />
            </Svg>
        </View>

        {/* ITI Copy */}
        <View style={slipStyles.outerBorder}>
            <SlipHeader />
            <SlipCopy copyType="ITI" data={data} showIpAddress={true} />
        </View>
    </Page>
);

// ─── Root ─────────────────────────────────────────────────────────────────────

const ConfirmationSlipPdf = ({ formData }) => {
    const { profileSummary, feePayments } = formData;

    const applicationId = profileSummary?.applicationIdDisplay ?? profileSummary?.applicationId ?? '-';
    const candidateName = profileSummary?.candidateName ?? 'Candidate';
    const printedOn = profileSummary?.printedOn ?? new Date().toLocaleDateString('en-IN');
    const pageUrl = typeof window !== 'undefined' ? window.location.href : '';

    const personalData = {
        candidateName: profileSummary?.candidateName,
        dob: profileSummary?.dob,
        gender: profileSummary?.gender,
        bloodGroup: profileSummary?.bloodGroup,
        aadhaarNo: profileSummary?.aadhaarNo,
        apaarId: profileSummary?.apaarId,
        annualFamilyIncome: profileSummary?.annualFamilyIncome,
        mobileNo: profileSummary?.mobileNo,
        altMobileNo: profileSummary?.altMobileNo,
        emailId: profileSummary?.emailId,
        whatsappNo: profileSummary?.whatsappNo,
    };

    const addressData = {
        cAddressLine1: profileSummary?.cAddressLine1, cAddressLine2: profileSummary?.cAddressLine2,
        cCity: profileSummary?.cCity, cTaluka: profileSummary?.cTaluka,
        cDistrict: profileSummary?.cDistrict, cState: profileSummary?.cState,
        cPincode: profileSummary?.cPincode, cCountry: profileSummary?.cCountry,
        pAddressLine1: profileSummary?.pAddressLine1, pAddressLine2: profileSummary?.pAddressLine2,
        pCity: profileSummary?.pCity, pTaluka: profileSummary?.pTaluka,
        pDistrict: profileSummary?.pDistrict, pState: profileSummary?.pState,
        pPincode: profileSummary?.pPincode, pCountry: profileSummary?.pCountry,
    };

    const parentData = {
        isOrphan: profileSummary?.isOrphan, orphanType: profileSummary?.orphanType,
        orphanageName: profileSummary?.orphanageName, orphanageState: profileSummary?.orphanageState,
        orphanageDistrict: profileSummary?.orphanageDistrict, orphanageTaluka: profileSummary?.orphanageTaluka,
        fatherName: profileSummary?.fatherName, fatherOccupation: profileSummary?.fatherOccupation,
        fatherAnnualIncome: profileSummary?.fatherAnnualIncome,
        fatherPostedState: profileSummary?.fatherPostedState, fatherPostedDistrict: profileSummary?.fatherPostedDistrict,
        fatherPostedTaluka: profileSummary?.fatherPostedTaluka,
        fatherDomiciledState: profileSummary?.fatherDomiciledState, fatherDomiciledDistrict: profileSummary?.fatherDomiciledDistrict,
        fatherDomiciledTaluka: profileSummary?.fatherDomiciledTaluka,
        motherName: profileSummary?.motherName, motherOccupation: profileSummary?.motherOccupation,
        motherAnnualIncome: profileSummary?.motherAnnualIncome,
        motherPostedState: profileSummary?.motherPostedState, motherPostedDistrict: profileSummary?.motherPostedDistrict,
        motherPostedTaluka: profileSummary?.motherPostedTaluka,
        motherDomiciledState: profileSummary?.motherDomiciledState, motherDomiciledDistrict: profileSummary?.motherDomiciledDistrict,
        motherDomiciledTaluka: profileSummary?.motherDomiciledTaluka,
    };

    const reservationData = {
        nationality: profileSummary?.nationality, isMhDomiciled: profileSummary?.isMhDomiciled,
        category: profileSummary?.category, caste: profileSummary?.caste,
        isBelongToNcl: profileSummary?.isBelongToNcl, religion: profileSummary?.religion,
        motherTongue: profileSummary?.motherTongue,
    };

    const otherReservationData = {
        isBelongToDisabilityCategory: profileSummary?.isBelongToDisabilityCategory,
        disabilityCategory: profileSummary?.disabilityCategory,
        subDisabilityCategory: profileSummary?.subDisabilityCategory,
        disabilityPercentage: profileSummary?.disabilityPercentage,
        uniqueDisabilityIdNo: profileSummary?.uniqueDisabilityIdNo,
        isBelongToDefenceCategory: profileSummary?.isBelongToDefenceCategory,
        defenceCategory: profileSummary?.defenceCategory,
        isBelongToSportsCategory: profileSummary?.isBelongToSportsCategory,
        sportsName: profileSummary?.sportsName, sportsLevel: profileSummary?.sportsLevel,
        sportsRank: profileSummary?.sportsRank,
        isPassedSscFromBolsterSchoolFromMh: profileSummary?.isPassedSscFromBolsterSchoolFromMh,
        bolsterSchoolDistrict: profileSummary?.bolsterSchoolDistrict,
        bolsterSchoolTaluka: profileSummary?.bolsterSchoolTaluka,
        isPassedIntermediateDrawing: profileSummary?.isPassedIntermediateDrawing,
    };

    const qualificationData = {
        sscBoard: profileSummary?.sscBoard, sscRollNo: profileSummary?.sscRollNo,
        sscPassingYear: profileSummary?.sscPassingYear, sscPassingMonth: profileSummary?.sscPassingMonth,
        sscSchoolLocation: profileSummary?.sscSchoolLocation, sscSchoolDistrict: profileSummary?.sscSchoolDistrict,
        sscSchoolTaluka: profileSummary?.sscSchoolTaluka, sscSchoolCity: profileSummary?.sscSchoolCity,
        isPassedSsc: profileSummary?.isPassedSsc, hasTechnicalSubjectInSsc: profileSummary?.hasTechnicalSubjectInSsc,
        isBelongToHandicappedSchool: profileSummary?.isBelongToHandicappedSchool,
        isPassedSscWithMathAndScience: profileSummary?.isPassedSscWithMathAndScience,
        sscFirstLanguageMarksObtained: profileSummary?.sscFirstLanguageMarksObtained, sscFirstLanguageMarksOutOf: profileSummary?.sscFirstLanguageMarksOutOf,
        sscSecondLanguageMarksObtained: profileSummary?.sscSecondLanguageMarksObtained, sscSecondLanguageMarksOutOf: profileSummary?.sscSecondLanguageMarksOutOf,
        sscThirdLanguageMarksObtained: profileSummary?.sscThirdLanguageMarksObtained, sscThirdLanguageMarksOutOf: profileSummary?.sscThirdLanguageMarksOutOf,
        sscMathematicsMarksObtained: profileSummary?.sscMathematicsMarksObtained, sscMathematicsMarksOutOf: profileSummary?.sscMathematicsMarksOutOf,
        sscScienceMarksObtained: profileSummary?.sscScienceMarksObtained, sscScienceMarksOutOf: profileSummary?.sscScienceMarksOutOf,
        sscSocialScienceMarksObtained: profileSummary?.sscSocialScienceMarksObtained, sscSocialScienceMarksOutOf: profileSummary?.sscSocialScienceMarksOutOf,
        sscTechnicalSubjectMarksObtained: profileSummary?.sscTechnicalSubjectMarksObtained, sscTechnicalSubjectMarksOutOf: profileSummary?.sscTechnicalSubjectMarksOutOf,
        sscMarksObtained: profileSummary?.sscMarksObtained, sscMarksOutOf: profileSummary?.sscMarksOutOf,
        sscMarksObtainedOutOf500: profileSummary?.sscMarksObtainedOutOf500,
        intermediateDrawingMarks: profileSummary?.intermediateDrawingMarks,
        technicalSubjectMarks: profileSummary?.technicalSubjectMarks,
        defenceCategoryMarks: profileSummary?.defenceCategoryMarks,
        sportsMarks: profileSummary?.sportsMarks,
        sscFromBolsterSchoolMarks: profileSummary?.sscFromBolsterSchoolMarks,
        additionalWeightage: profileSummary?.additionalWeightage,
        finalAdditionalWeightage: profileSummary?.finalAdditionalWeightage,
        finalMeritMarks: profileSummary?.finalMeritMarks,
        finalMeritPercentage: profileSummary?.finalMeritPercentage,
        isPassedHsc: profileSummary?.isPassedHsc, hscStream: profileSummary?.hscStream,
        hscPassingYear: profileSummary?.hscPassingYear, hscMarksObtained: profileSummary?.hscMarksObtained,
        hscMarksOutOf: profileSummary?.hscMarksOutOf, hscPercentage: profileSummary?.hscPercentage,
        highestQualification: profileSummary?.highestQualification,
        highestQualificationDegree: profileSummary?.highestQualificationDegree,
    };

    const previousItiData = {
        previousItiAdmissionYear: profileSummary?.previousItiAdmissionYear,
        previousItiPassingYear: profileSummary?.previousItiPassingYear,
        previousItiName: profileSummary?.previousItiName,
        previousItiTradeName: profileSummary?.previousItiTradeName,
    };

    const homeDistrictData = {
        homeDistrict: profileSummary?.homeDistrict,
        candidatureType: profileSummary?.candidatureType,
    };

    const feePaymentData = {
        feeToBePaid: profileSummary?.feeToBePaid,
        feeAlreadyPaid: profileSummary?.feeAlreadyPaid,
    };

    const feePaymentsList = (feePayments ?? []).map(p => ({
        transactionId: p.transactionId,
        feeAmount: p.feeAmount,
        transactionDate: p.transactionDate,
        paymentDate: p.paymentDate,
        bankReferenceNo: p.bankReferenceNo,
        purpose: p.purpose,
        paidStatus: p.paidStatus,
    }));

    const confirmationData = {
        isApplicationVerified: profileSummary?.isApplicationVerified,
        verifiedOn: profileSummary?.verifiedOn,
        verifiedBy: profileSummary?.verifiedBy,
        verifiedByItiName: profileSummary?.verifiedByItiName,
        verifiedByUserName: profileSummary?.verifiedByUserName,
        verifiedByIpAddress: profileSummary?.verifiedByIpAddress,
    };

    const confirmationSlipData = {
        registrationNumber: profileSummary?.applicationIdDisplay,
        firstName: profileSummary?.candidateFirstName,
        lastName: profileSummary?.candidateLastName,
        gender: profileSummary?.gender,
        dob: profileSummary?.dob,
        applicableFees: profileSummary?.feeToBePaid ? `\u20B9${profileSummary.feeToBePaid}` : '-',
        confirmationDate: profileSummary?.verifiedOn,
        itiName: profileSummary?.verifiedByItiName,
        itiInchargeId: profileSummary?.verifiedByUserName + ' (' + profileSummary?.verifiedBy + ')',
        ipAddress: profileSummary?.verifiedByIpAddress,
    };

    return (
        <Document
            title={`ConfirmationSlip_${applicationId}`}
            author="Directorate of Vocational Education and Training, Maharashtra State"
            subject={`ITI Admission Application Form ${import.meta.env.VITE_ACADEMIC_YEAR}`}
        >
            <ConfirmationSlipPage
                data={confirmationSlipData}
                applicationId={applicationId}
                printedOn={printedOn}
                pageUrl={pageUrl}
            />
            <Page size="A4" style={s.page}>
                <View style={s.formBorder}>
                    <FormHeader applicationId={applicationId} />
                    <PersonalSection data={personalData} />
                    <AddressSection data={addressData} />
                    <ParentSection data={parentData} />
                    <ReservationSection data={reservationData} />
                    <OtherReservationSection data={otherReservationData} />
                    <QualificationItiSection data={qualificationData} />
                    <PreviousItiTrainingSection data={previousItiData} />
                    <HomeDistrictSection data={homeDistrictData} />
                    <FeeSection feePaymentData={feePaymentData} payments={feePaymentsList} />
                    <ConfirmationSection data={confirmationData} />
                </View>

                {/* <PdfWatermark /> */}

                <PdfFooter
                    applicationId={applicationId}
                    printedOn={printedOn}
                    pageUrl={pageUrl}
                />
            </Page>
        </Document>
    );
};

export default ConfirmationSlipPdf;