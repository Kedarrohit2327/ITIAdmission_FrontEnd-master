import { GOVT_C, SubBar, DataRow, FormFooter, EmptyNote, } from '../base/PrintFormPrimitives';
import Logo4 from "../../assets/DVETLogo.png";
import Logo5 from "../../assets/ITILogo.png";

const joinAddress = (...parts) => parts.filter(Boolean).join(', ');

const FormHeader = ({ applicationFormHeader, applicationId }) => (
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
                    <span style={{ display: 'inline-block', marginTop: 10, border: `1.5px solid ${GOVT_C.bdDark}`, padding: '2px 12px', fontSize: 12, fontWeight: 900, color: '#222', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                        {applicationFormHeader}
                    </span>
                </div>
            </div>

            <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
                <img src={Logo5} alt="Logo 5" style={{ height: 64, width: 'auto' }} />
            </div>
        </div>

        <div style={{ textAlign: 'center', padding: '7px 16px', fontSize: 15, fontWeight: 900, letterSpacing: '0.5px', borderBottom: `1px solid ${GOVT_C.bdDark}` }}>
            Application ID : {applicationId}
        </div>
    </>
);

const PersonalSection = ({ data }) => (
    <div style={{ borderBottom: `1px solid ${GOVT_C.border}` }}>
        <SubBar title="Personal Details" style={{ borderTop: 'none' }} />
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
            <colgroup>
                <col style={{ width: '33.33%' }} />
                <col style={{ width: '33.33%' }} />
                <col style={{ width: '33.34%' }} />
            </colgroup>
            <tbody>
                <DataRow fields={[{ label: 'Full Name', value: data.candidateName, colSpan: 3 }]} />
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
                <DataRow fields={[
                    { label: 'Mobile No.', value: data.mobileNo + (data.altMobileNo?.length > 0 ? ', ' + data.altMobileNo : '') },
                    { label: 'E-Mail', value: data.emailId },
                    { label: 'WhatsApp No.', value: data.whatsappNo },
                ]} />
            </tbody>
        </table>
    </div>
);

const AddressSection = ({ data }) => {
    const currentAddress = joinAddress(
        data.cAddressLine1,
        data.cAddressLine2,
        'City : ' + data.cCity,
        'Taluka : ' + data.cTaluka,
        'District : ' + data.cDistrict,
        'State : ' + data.cState,
        'Country : ' + data.cCountry,
        'Pincode : ' + data.cPincode,
    );

    const permanentAddress = joinAddress(
        data.pAddressLine1,
        data.pAddressLine2,
        'City : ' + data.pCity,
        'Taluka : ' + data.pTaluka,
        'District : ' + data.pDistrict,
        'State : ' + data.pState,
        'Country : ' + data.pCountry,
        'Pincode : ' + data.pPincode,
    );

    return (
        <div style={{ borderBottom: `1px solid ${GOVT_C.border}` }}>
            <SubBar title="Address Details" />
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                    <DataRow fields={[{ label: 'Correspondence Address', value: currentAddress, colSpan: 3 }]} />
                    <DataRow fields={[{ label: 'Permanent Address', value: permanentAddress, colSpan: 3 }]} />
                </tbody>
            </table>
        </div>
    );
};

const ParentSection = ({ data }) => {
    const isOrphan = data.isOrphan?.toLowerCase() === 'yes';

    const rows = [
        ['Full Name', data.fatherName && data.fatherName.length > 2 ? data.fatherName : 'NA', data.motherName && data.motherName.length > 2 ? data.motherName : 'NA'],
        ['Occupation', data.fatherOccupation, data.motherOccupation],
        ['Annual Income', data.fatherAnnualIncome, data.motherAnnualIncome],
        ['Posted State', data.fatherPostedState, data.motherPostedState],
        ['Posted District', data.fatherPostedDistrict, data.motherPostedDistrict],
        ['Posted Taluka', data.fatherPostedTaluka, data.motherPostedTaluka],
        ['Domiciled State', data.fatherDomiciledState, data.motherDomiciledState],
        ['Domiciled District', data.fatherDomiciledDistrict, data.motherDomiciledDistrict],
        ['Domiciled Taluka', data.fatherDomiciledTaluka, data.motherDomiciledTaluka],
    ];

    return (
        <div style={{ borderBottom: `1px solid ${GOVT_C.border}` }}>
            <SubBar title="Parent / Guardian Details" />

            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <colgroup>
                    <col style={{ width: '33.33%' }} />
                    <col style={{ width: '33.33%' }} />
                    <col style={{ width: '33.34%' }} />
                </colgroup>
                <tbody>
                    <DataRow fields={[{ label: 'Orphan Candidate', value: data.isOrphan, colSpan: 3 }]} />
                    {isOrphan && (
                        <>
                            <DataRow fields={[
                                { label: 'Orphan Type', value: data.orphanType },
                                { label: 'Orphanage Name', value: data.orphanageName, colSpan: 2 },
                            ]} />
                            <DataRow fields={[
                                { label: 'Orphanage State', value: data.orphanageState },
                                { label: 'Orphanage District', value: data.orphanageDistrict },
                                { label: 'Orphanage Taluka', value: data.orphanageTaluka },
                            ]} />
                        </>
                    )}
                </tbody>
            </table>

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        {['Particulars', 'Father', 'Mother'].map((h, i) => (
                            <th key={i} style={{
                                fontSize: 13,
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.4px',
                                padding: '5px 8px',
                                textAlign: 'center',
                                border: `1px solid ${GOVT_C.border}`,
                                width: i === 0 ? '24%' : '38%',
                            }}>
                                {h}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(([particulars, father, mother], ri) => (
                        <tr key={ri}>
                            <td style={{
                                padding: '5px 8px',
                                fontSize: 12,
                                fontWeight: 500,
                                color: GOVT_C.lbl,
                                border: `1px solid ${GOVT_C.border}`,
                                letterSpacing: '0.3px',
                                textAlign: 'right',
                            }}>
                                {particulars}
                            </td>
                            <td style={{
                                padding: '5px 8px',
                                fontSize: 13,
                                fontWeight: 700,
                                color: GOVT_C.val,
                                border: `1px solid ${GOVT_C.border}`,
                                textTransform: 'uppercase',
                                textAlign: 'left',
                            }}>
                                {father || '-'}
                            </td>
                            <td style={{
                                padding: '5px 8px',
                                fontSize: 13,
                                fontWeight: 700,
                                color: GOVT_C.val,
                                border: `1px solid ${GOVT_C.border}`,
                                textTransform: 'uppercase',
                                textAlign: 'left',
                            }}>
                                {mother || '-'}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const ReservationSection = ({ data }) => (
    <div style={{ borderBottom: `1px solid ${GOVT_C.border}` }}>
        <SubBar title="Reservation Details" />
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
            <colgroup>
                <col style={{ width: '33.33%' }} />
                <col style={{ width: '33.33%' }} />
                <col style={{ width: '33.34%' }} />
            </colgroup>
            <tbody>
                <DataRow fields={[
                    { label: 'Nationality', value: data.nationality },
                    { label: 'MH Domicile', value: data.isMhDomiciled },
                    { label: 'Domiciled District', value: data.domiciledDistrict },
                ]} />
                <DataRow fields={[
                    { label: 'Category', value: data.category },
                    { label: 'Caste', value: data.caste },
                    { label: 'Non-Creamy Layer (NCL)', value: data.isBelongToNcl },
                ]} />
                <DataRow fields={[
                    { label: 'Religion', value: data.religion },
                    { label: 'Mother Tongue', value: data.motherTongue, colSpan: 2 }
                ]} />
            </tbody>
        </table>
    </div>
);

const OtherReservationSection = ({ data }) => {
    const hasDisability = data.isBelongToDisabilityCategory?.toLowerCase() === 'yes';
    const hasDefence = data.isBelongToDefenceCategory?.toLowerCase() === 'yes';
    const hasSports = data.isBelongToSportsCategory?.toLowerCase() === 'yes';
    const hasBolster = data.isPassedSscFromBolsterSchoolFromMh?.toLowerCase() === 'yes';

    return (
        <div style={{ borderBottom: `1px solid ${GOVT_C.border}` }}>
            <SubBar title="Disability Details" />
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <colgroup>
                    <col style={{ width: '33.33%' }} />
                    <col style={{ width: '33.33%' }} />
                    <col style={{ width: '33.34%' }} />
                </colgroup>
                <tbody>
                    <DataRow fields={[{ label: 'Belongs to Disability Category', value: data.isBelongToDisabilityCategory, colSpan: 3 }]} />
                    {hasDisability && (
                        <>
                            <DataRow fields={[{ label: 'Disability Category', value: data.disabilityCategory, colSpan: 3 }]} />
                            <DataRow fields={[
                                { label: 'Sub-Disability Category', value: data.subDisabilityCategory },
                                { label: 'Disability Percentage', value: data.disabilityPercentage },
                                { label: 'Unique Disability ID No.', value: data.uniqueDisabilityIdNo },
                            ]} />
                        </>
                    )}
                </tbody>
            </table>

            <SubBar title="Defence Details" />
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <tbody>
                    <DataRow fields={[{ label: 'Belongs to Defence Category', value: data.isBelongToDefenceCategory }]} />
                    {hasDefence && (
                        <>
                            <DataRow fields={[{ label: 'Defence Category', value: data.defenceCategory }]} />
                        </>
                    )}
                </tbody>
            </table>

            <SubBar title="Sports Details" />
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <colgroup>
                    <col style={{ width: '33.33%' }} />
                    <col style={{ width: '33.33%' }} />
                    <col style={{ width: '33.34%' }} />
                </colgroup>
                <tbody>
                    <DataRow fields={[{ label: 'Belongs to Sports Category', value: data.isBelongToSportsCategory, colSpan: 3 }]} />
                    {hasSports && (
                        <DataRow fields={[
                            { label: 'Sports Name', value: data.sportsName },
                            { label: 'Sports Level', value: data.sportsLevel },
                            { label: 'Sports Rank', value: data.sportsRank },
                        ]} />
                    )}
                </tbody>
            </table>

            <SubBar title="Bolster School Details" />
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <colgroup>
                    <col style={{ width: '50%' }} />
                    <col style={{ width: '50%' }} />
                </colgroup>
                <tbody>
                    <DataRow fields={[{ label: 'Passed SSC from Bolster School (MH)', value: data.isPassedSscFromBolsterSchoolFromMh, colSpan: 2 }]} />
                    {hasBolster && (
                        <DataRow fields={[
                            { label: 'Bolster School District', value: data.bolsterSchoolDistrict },
                            { label: 'Bolster School Taluka', value: data.bolsterSchoolTaluka },
                        ]} />
                    )}
                </tbody>
            </table>

            <SubBar title="Other Details" />
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <tbody>
                    <DataRow fields={[{ label: 'Passed Intermediate Drawing', value: data.isPassedIntermediateDrawing }]} />
                </tbody>
            </table>
        </div>
    );
};

const QualificationItiSection = ({ data }) => {
    const showHsc = data.isPassedHsc === true || data.isPassedHsc === 'Yes';

    return (
        <div style={{ borderBottom: `1px solid ${GOVT_C.border}` }}>
            <SubBar title="SSC Details" />
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <colgroup>
                    <col style={{ width: '33.33%' }} />
                    <col style={{ width: '33.33%' }} />
                    <col style={{ width: '33.34%' }} />
                </colgroup>
                <tbody>
                    <DataRow fields={[{ label: 'SSC Board', value: data.sscBoard, colSpan: 3 }]} />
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
                </tbody>
            </table>
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <colgroup>
                    <col style={{ width: '50%' }} />
                    <col style={{ width: '50%' }} />
                </colgroup>
                <tbody>
                    <DataRow fields={[
                        { label: 'Passed SSC', value: data.isPassedSsc },
                        { label: 'Handicapped School', value: data.isBelongToHandicappedSchool },
                    ]} />
                    <DataRow fields={[
                        { label: 'Passed SSC with Math', value: data.isPassedSscWithMath },
                        { label: 'Passed SSC with Science', value: data.isPassedSscWithScience },
                    ]} />
                    <DataRow fields={[
                        { label: 'Technical Subject in SSC', value: data.hasTechnicalSubjectInSsc, colSpan: 2 },
                    ]} />
                </tbody>
            </table>

            <SubBar title="SSC Subject-Wise Marks Details" />
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '11%' }}>
                            Subject
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '11%' }}>
                            Marathi / First Language
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '11%' }}>
                            Hindi / Second Language
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '11%' }}>
                            English / Third Language
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '12%' }}>
                            Mathematics
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '11%' }}>
                            Science
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '11%' }}>
                            Social Science
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '11%' }}>
                            Technical Subject
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '11%' }}>
                            Total
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style={{ padding: '5px 8px', fontSize: 12, fontWeight: 500, color: GOVT_C.lbl, border: `1px solid ${GOVT_C.border}`, letterSpacing: '0.3px', textAlign: 'right' }}>
                            Obtained
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscFirstLanguageMarksObtained}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscSecondLanguageMarksObtained}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscThirdLanguageMarksObtained}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscMathematicsMarksObtained}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscScienceMarksObtained}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscSocialScienceMarksObtained}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscTechnicalSubjectMarksObtained}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscMarksObtained}
                        </td>
                    </tr>
                    <tr>
                        <td style={{ padding: '5px 8px', fontSize: 12, fontWeight: 500, color: GOVT_C.lbl, border: `1px solid ${GOVT_C.border}`, letterSpacing: '0.3px', textAlign: 'right' }}>
                            Out Of
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscFirstLanguageMarksOutOf}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscSecondLanguageMarksOutOf}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscThirdLanguageMarksOutOf}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscMathematicsMarksOutOf}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscScienceMarksOutOf}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscSocialScienceMarksOutOf}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscTechnicalSubjectMarksOutOf}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscMarksOutOf}
                        </td>
                    </tr>
                    <tr>
                        <th colSpan="8" style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'right', border: `1px solid ${GOVT_C.border}` }}>
                            Total Marks at 10th Standard computed in proportion to 500 Marks
                        </th>
                        <th style={{ fontSize: 16, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}` }}>
                            {data.sscMarksObtainedOutOf500}
                        </th>
                    </tr>
                </tbody>
            </table>

            <SubBar title="Additional Weightage Details" />
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '10%' }}>
                            Category
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '15%' }}>
                            Intermediate Drawing
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '15%' }}>
                            Technical Subject
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '15%' }}>
                            Defence Category
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '15%' }}>
                            Sports
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '15%' }}>
                            Bolster School
                        </th>
                        <th style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '15%' }}>
                            Total Additional Weightage
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style={{ padding: '5px 8px', fontSize: 12, fontWeight: 500, color: GOVT_C.lbl, border: `1px solid ${GOVT_C.border}`, letterSpacing: '0.3px', textAlign: 'right' }}>
                            Marks
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.intermediateDrawingMarks}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.technicalSubjectMarks}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.defenceCategoryMarks}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sportsMarks}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.sscFromBolsterSchoolMarks}
                        </td>
                        <td style={{ padding: '5px 8px', fontSize: 13, fontWeight: 700, color: GOVT_C.val, border: `1px solid ${GOVT_C.border}`, textAlign: 'center' }}>
                            {data.additionalWeightage}
                        </td>
                    </tr>
                    <tr>
                        <th colSpan="6" style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'right', border: `1px solid ${GOVT_C.border}` }}>
                            Applicable Additional Weightage (Maximum Ceiling = 50 Marks)
                        </th>
                        <th style={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}` }}>
                            {data.finalAdditionalWeightage}
                        </th>
                    </tr>
                    <tr>
                        <th colSpan="6" style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'right', border: `1px solid ${GOVT_C.border}` }}>
                            Total Marks with Weightage
                        </th>
                        <th style={{ fontSize: 16, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}` }}>
                            {data.finalMeritMarks}
                        </th>
                    </tr>
                </tbody>
            </table>

            <SubBar title="Total Marks for ITI Admission Merit List" />
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                    <tr>
                        <th colSpan="6" style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'right', border: `1px solid ${GOVT_C.border}`, width: '85%' }}>
                            Total Percentage<br />
                            <span style={{ fontSize: 11 }}>(MERIT LIST SHALL BE GENERATED ON BASIS OF TOTAL PERCENTAGE)</span>
                        </th>
                        <th style={{ fontSize: 18, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.4px', padding: '5px 8px', textAlign: 'center', border: `1px solid ${GOVT_C.border}`, width: '15%' }}>
                            {data.finalMeritPercentage}
                        </th>
                    </tr>
                </tbody>
            </table>

            <SubBar title="HSC Details" />
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <colgroup>
                    <col style={{ width: '33.33%' }} />
                    <col style={{ width: '33.33%' }} />
                    <col style={{ width: '33.34%' }} />
                </colgroup>
                <tbody>
                    <DataRow fields={[{ label: 'Passed HSC', value: data.isPassedHsc, colSpan: 3 }]} />
                    {showHsc && (
                        <DataRow fields={[
                            { label: 'Stream', value: data.hscStream },
                            { label: 'Passing Year', value: data.hscPassingYear },
                            { label: 'Marks', value: `${data.hscMarksObtained} / ${data.hscMarksOutOf}  (${data.hscPercentage}%)` },
                        ]} />
                    )}
                </tbody>
            </table>

            <SubBar title="Highest Qualification Details" />
            <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <colgroup>
                    <col style={{ width: '50%' }} />
                    <col style={{ width: '50%' }} />
                </colgroup>
                <tbody>
                    <DataRow fields={[
                        { label: 'Qualification Level', value: data.highestQualification },
                        { label: 'Degree', value: data.highestQualificationDegree },
                    ]} />
                </tbody>
            </table>
        </div>
    );
};

const PreviousItiTrainingSection = ({ data }) => (
    <div style={{ borderBottom: `1px solid ${GOVT_C.border}` }}>
        <SubBar title="Previous ITI Training Details" />
        {data.previousItiName?.length > 0
            ? (
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                    <colgroup>
                        <col style={{ width: '50%' }} />
                        <col style={{ width: '50%' }} />
                    </colgroup>
                    <tbody>
                        <DataRow fields={[
                            { label: 'ITI Name', value: data.previousItiName },
                            { label: 'Trade Name', value: data.previousItiTradeName },
                        ]} />
                        <DataRow fields={[
                            { label: 'Admission Year', value: data.previousItiAdmissionYear },
                            { label: 'Passing Year', value: data.previousItiPassingYear },
                        ]} />
                    </tbody>
                </table>
            )
            : <EmptyNote text="No previous ITI training - marked as Not Applicable." />
        }
    </div>
);

const HomeDistrictSection = ({ data }) => (
    <div style={{ borderBottom: `1px solid ${GOVT_C.border}` }}>
        <SubBar title="Home District & Candidature Type Details" />
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
            <colgroup>
                <col style={{ width: '50%' }} />
                <col style={{ width: '50%' }} />
            </colgroup>
            <tbody>
                <DataRow fields={[
                    { label: 'Home District', value: data.homeDistrict },
                    { label: 'Candidature Type', value: data.candidatureType },
                ]} />
            </tbody>
        </table>
    </div>
);

const DocumentSection = ({ documents = [] }) => (
    <div style={{ borderBottom: `1px solid ${GOVT_C.border}` }}>
        <SubBar title="List of Documents required during Application Confirmation" />
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
            <colgroup>
                <col style={{ width: '10%' }} />
                <col style={{ width: '90%' }} />
            </colgroup>
            <thead>
                <tr>
                    {['Sr. No.', 'Document Name'].map((h, i) => (
                        <th key={i} style={{
                            fontSize: 13,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.4px',
                            padding: '5px 8px',
                            textAlign: 'center',
                            border: `1px solid ${GOVT_C.border}`,
                        }}>
                            {h}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {documents.map((p, ri) => (
                    <tr key={ri}>
                        <td style={{
                            padding: '5px 8px',
                            fontSize: 13,
                            fontWeight: 700,
                            color: GOVT_C.val,
                            border: `1px solid ${GOVT_C.border}`,
                            textAlign: 'center',
                            wordBreak: 'break-word',
                        }}>
                            {ri + 1}.
                        </td>
                        <td style={{
                            padding: '5px 8px',
                            fontSize: 13,
                            fontWeight: 700,
                            color: GOVT_C.val,
                            border: `1px solid ${GOVT_C.border}`,
                            wordBreak: 'break-word',
                        }}>
                            {p.documentName}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

const FeeSection = ({ feePaymentData, payments = [] }) => (
    <div style={{ borderBottom: `1px solid ${GOVT_C.border}` }}>
        <SubBar title="Application Fee Payment Details" />
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
            <colgroup>
                <col style={{ width: '50%' }} />
                <col style={{ width: '50%' }} />
            </colgroup>
            <tbody>
                <DataRow fields={[
                    { label: 'Applicable Fee (Rs.)', value: feePaymentData.feeToBePaid },
                    { label: 'Paid Fee (Rs.)', value: feePaymentData.feeAlreadyPaid },
                ]} />
            </tbody>
        </table>
        {payments.length === 0
            ? <EmptyNote text="No payment records found." />
            : (
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                    <colgroup>
                        <col style={{ width: '25%' }} />
                        <col style={{ width: '25%' }} />
                        <col style={{ width: '25%' }} />
                        <col style={{ width: '25%' }} />
                    </colgroup>
                    <thead>
                        <tr>
                            {['Transaction ID', 'Amount', 'Date', 'Bank Reference No.'].map((h, i) => (
                                <th key={i} style={{
                                    fontSize: 13,
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.4px',
                                    padding: '5px 8px',
                                    textAlign: 'center',
                                    border: `1px solid ${GOVT_C.border}`,
                                }}>
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {payments.map((p, ri) => (
                            <tr key={ri}>
                                {[
                                    p.transactionId,
                                    `Rs. ${p.feeAmount}/-`,
                                    p.transactionDate || p.paymentDate,
                                    p.bankReferenceNo || '-',
                                ].map((cell, ci) => (
                                    <td key={ci} style={{
                                        padding: '5px 8px',
                                        fontSize: 13,
                                        fontWeight: 700,
                                        color: GOVT_C.val,
                                        border: `1px solid ${GOVT_C.border}`,
                                        textAlign: 'center',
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

const UndertakingSection = ({ candidateName, applicationId }) => {
    const points = [
        'I have read all the rules of admission and on understanding these rules, I have filled this application.',
        'The information given by me in this application is true to the best of my knowledge and belief.',
        'At a later stage, if it is found that I have furnished wrong information or submitted false certificate, I am aware that my admission stands cancelled and fees paid by me will be fortified. I will be subject to legal and / or penal action as per provision of the law.',
    ];
    return (
        <div style={{ borderBottom: `1px solid ${GOVT_C.border}` }}>
            <center><SubBar title="Undertaking by Candidate" /></center>
            <div style={{ padding: '10px 12px' }}>
                {points.map((pt, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6, alignItems: 'flex-start' }}>
                        <span style={{ fontSize: 12, color: '#111', fontWeight: 700, flexShrink: 0, minWidth: 18 }}>
                            {i + 1}.
                        </span>
                        <span style={{ fontSize: 13, color: '#111', lineHeight: 1.75, textAlign: 'justify' }}>
                            {pt}
                        </span>
                    </div>
                ))}
                {/* Signature row */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 32, paddingRight: 8 }}>
                    <div style={{ fontSize: 13, color: '#555', textAlign: 'center' }}>
                        <div style={{ borderTop: `1px solid ${GOVT_C.bdDark}`, width: 200, marginBottom: 4 }} />
                        Signature of Candidate
                    </div>
                </div>
            </div>
        </div>
    );
};

const InstructionsSection = ({ candidateName, applicationId }) => {
    const instructions = [
        { text: `Dear ${applicationId} ${candidateName} you have completed the Application Form for ITI Admission and paid the Application Form Fees.` },
        { text: 'Candidate was not required to upload any documents during filling up application form.' },
        { text: 'After payment of application form fees, candidate has to visit nearest Government or Private ITI to confirm application form.' },
        { text: 'To confirm application, candidate has to provide all the original documents for verification of the information provided in the Application Form. The List of all required documents is provided on the Home Page of Admission Portal under Download Section and Information Brochure (Annexure-3).' },
        { text: 'Concern ITI shall verify the information and if require shall instruct the candidate to edit the information as per the documents provided by the candidate. ITI shall return original documents to the candidate after verification and confirmation of application.' },
        { text: 'Candidate should not submit any original document to any ITI for application confirmation process, since candidate shall be required to produce original document for admission confirmation at the allotted ITI.' },
        { text: 'Candidate is not required to pay any fees for Application Confirmation to any ITI.' },
        { text: 'Candidate should contact Helpline if ITI does not return original documents after application confirmation or demands any fees for application confirmation.' },
        { text: 'If Candidate wants to change any information in the Application Form, then such change can be done by Login to the account after Provision Merit List during the "Grievance Redressal Round". No changes can be done in the Application Form thereafter.' },
        { text: 'Candidate must provide all the documents for verification of the information provided in the Application Form during Admission Confirmation at the allotted ITI.' },
        { text: 'Candidate shall fill & submit only One Online Application form which shall be applicable for admission to any CTS Trade in all Government and Private ITI for the Seats available through CAP and institute level seats at Private ITI.' },
        { text: 'Candidates Filling/ Submitting more than One Application will be treated as Duplicate Forms and shall be rejected without any communication to the candidates and such candidates will be debarred from the CAP.' },
        { text: 'All Admission related Information and also information after Admission to ITI/ Examination, etc. shall be sent through SMS on "PRIMARY MOBILE NUMBER" and hence "PRIMARY MOBILE NUMBER" should be active throughout Admission Process and thereafter. Hence Permanent Mobile Number should be entered as "PRIMARY MOBILE NUMBER".' },
        { text: 'Candidates can submit Option Form (ITI wise and Trade wise Options and Preferences) for each Admission Rounds. Options Form for First Admission Round shall be available after confirmation of Application Form. Kindly refer Admission Schedule for submitting Round wise Option Form.' },
        { text: 'If any candidate does not fill up option form for the next Admission Round then the option form submitted (if submitted) for previous round shall be considered for next admission rounds.' },
        { text: 'All the admissions in Government and Private ITI in the State are done through Centralized Online Admission Process. It is mandatory to submit Online Application Form for admission against all seats available for Centralized Admission Process and Institute Level Seats. It is mandatory to submit Online Application Form for all admission against Institute Level Seats at Private ITI (Trade wise 20% Seats) and Vacant Seats available after 5th Round (Counselling Round) at Private ITI.' },
        { text: 'Candidates, Parents and All Industrial Training Institute should note that any admission done other than through Centralized Admission Process shall not be approved under any circumstances.' },
        { text: 'Candidate should not share their Admission Account Password with any one. Maintain complete confidentiality regarding Password.' },
    ];

    return (
        <div style={{ borderBottom: `1px solid ${GOVT_C.border}` }}>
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

// const DocumentInstructionsSection = () => {
//     const renderSubItem = (num, text) => (
//         <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 4, marginLeft: 20 }}>
//             <span style={{ fontSize: 12, color: '#111', fontWeight: 600, flexShrink: 0, minWidth: 32 }}>{num}</span>
//             <span style={{ fontSize: 13, color: '#111', lineHeight: 1.50, textAlign: 'justify' }}>{text}</span>
//         </div>
//     );

//     const renderSubSubItem = (num, text) => (
//         <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 4, marginLeft: 44 }}>
//             <span style={{ fontSize: 12, color: '#111', fontWeight: 600, flexShrink: 0, minWidth: 44 }}>{num}</span>
//             <span style={{ fontSize: 13, color: '#111', lineHeight: 1.50, textAlign: 'justify' }}>{text}</span>
//         </div>
//     );

//     const renderItem = (num, text) => (
//         <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 6 }}>
//             <span style={{ fontSize: 12, color: '#111', fontWeight: 700, flexShrink: 0, minWidth: 18 }}>{num}.</span>
//             <span style={{ fontSize: 13, color: '#111', lineHeight: 1.50, textAlign: 'justify' }}>{text}</span>
//         </div>
//     );

//     return (
//         <div style={{ borderBottom: `1px solid ${GOVT_C.border}` }}>
//             <center><SubBar title="List of Documents Required During Confirmation of Admission" /></center>
//             <div style={{ padding: '10px 12px' }}>
//                 {/* 1. Documents Mandatory for all Candidates */}
//                 {renderItem(1, 'Documents Mandatory for all Candidates:')}
//                 {renderSubItem('1.1.', 'Nationality Certificate as Aadhar Card/ School Leaving Certificate/ Indian Passport/ Birth Certificate.')}
//                 {renderSubItem('1.2.', 'Mark sheet of Secondary School Certificate (SSC) Examination.')}
//                 {renderSubItem('1.3.', 'Latest School/ College Leaving Certificate.')}

//                 {/* 2. Documents required for candidates claiming reservation */}
//                 {renderItem(2, 'Documents required for candidates claiming reservation:')}
//                 {renderSubItem('2.1.', 'Schedule Caste (SC)/ Schedule Tribe (ST): Certificate issued by Executive Magistrate of Maharashtra State certifying that the Candidate\'s Caste is recognized as Schedule Caste/ Schedule Tribe in Maharashtra State.')}
//                 {renderSubItem('2.2.', 'Vimukta Jati/ Denotified Tribes (A) (VJ/DT (NT-A)/ Nomadic Tribes – B/ C/ D (NT - B, C, D)/ Special Backward Caste (SBC)/ Other Backward Caste (OBC):')}
//                 {renderSubSubItem('2.2.1.', 'Certificate issued by Executive Magistrate of Maharashtra State certifying that the Candidate\'s Caste is recognized as respective Backward Caste in Maharashtra State.')}
//                 {renderSubSubItem('2.2.2.', `Non Creamy Layer Certificate issued by Sub Divisional Officer/ Deputy Collector/ Collector/ District Executive Magistrate valid till 31st March ${import.meta.env.VITE_ACADEMIC_YEAR}.`)}
//                 {renderSubItem('2.3.', 'Socially and Economically Backward Category:')}
//                 {renderSubSubItem('2.3.1.', 'Certificate issued by Executive Magistrate of Maharashtra State.')}
//                 {renderSubSubItem('2.3.2.', `Non Creamy Layer Certificate issued by Sub Divisional Officer/ Deputy Collector/ Collector/ District Executive Magistrate valid till 31st March ${import.meta.env.VITE_ACADEMIC_YEAR}.`)}
//                 {renderSubItem('2.4.', 'Economically Weaker Section Open Category:')}
//                 {renderSubSubItem('2.4.1.', 'Eligibility Certificate for Economically Weaker Section issued by Executive Magistrate of Maharashtra State.')}
//                 {renderSubSubItem('2.4.2.', `Non Creamy Layer Certificate issued by Sub Divisional Officer/ Deputy Collector/ Collector/ District Executive Magistrate valid till 31st March ${import.meta.env.VITE_ACADEMIC_YEAR}.`)}

//                 {/* 3 */}
//                 {renderItem(3, 'Type – B Candidate: Domicile of Maharashtra State Certificate of the Candidate or Mother or Father.')}

//                 {/* 4 */}
//                 {renderItem(4, 'Type – C Candidate: Certificate from the Head of the Organization mentioning that the Candidates Mother/ Father is an employee of Govt. of Indian/ Govt. of India Undertaking mentioning the posting District in Maharashtra.')}

//                 {/* 5 */}
//                 {renderItem(5, 'Type – D Candidate: Certificate from the Head of the Organization mentioning that the Candidates Mother/ Father is an employee of Govt. of Maharashtra/ Govt. of Maharashtra Undertaking mentioning the posting District.')}

//                 {/* 6 */}
//                 {renderItem(6, 'Ex-Serviceman:')}
//                 {renderSubItem('6.1.', 'Defence Service Certificate of the Candidate or his/ her Mother/ Father.')}
//                 {renderSubItem('6.2.', 'Domicile of Maharashtra State Certificate of the Candidate or Mother or Father.')}

//                 {/* 7 */}
//                 {renderItem(7, 'Non Domicile of Maharashtra State Defence Service Employees:')}
//                 {renderSubItem('7.1.', 'Defence Service Certificate.')}
//                 {renderSubItem('7.2.', 'Certificate from the Head of the Organization mentioning that the Candidates Mother/ Father is in Defence Service mentioning the posting District in Maharashtra.')}
//                 {renderSubItem('7.3.', 'Certificate from the Head of the Organization mentioning that the Candidates Mother/ Father are residing at the place of previous posting mentioning the previous posting District in Maharashtra.')}

//                 {/* 8 */}
//                 {renderItem(8, 'Person with Disability (PWD1/ PWD2/ PWD3/ PWD4/ PWD5): Certificate issued by Medical Board clearly mentioning the Type, Percentage and Permanent Nature of Disability.')}

//                 {/* 9 */}
//                 {renderItem(9, 'Minority Candidate:')}
//                 {renderSubItem('9.1.', 'Certificate as School Leaving Certificate or any other certificate mentioning the candidate belonging to Muslim, Buddhist, Christian, Sikh, Parsi or Jain religion.')}
//                 {renderSubItem('9.2.', 'Domicile of Maharashtra State Certificate of the Candidate or Mother or Father.')}

//                 {/* 10 */}
//                 {renderItem(10, 'Student with Technical Subject: Secondary School Certificate Mark sheet stating Technical Subject.')}

//                 {/* 11 */}
//                 {renderItem(11, 'Documents required for Additional Mark Weightage:')}
//                 {renderSubItem('11.1.', 'Intermediate Drawing Examination: Intermediate Drawing Grade Examination Passing Certificate.')}
//                 {renderSubItem('11.2.', 'Sports: Certificate issued by Competent Authority.')}
//                 {renderSubItem('11.3.', 'Bolster School Candidate: Certificate issued by Competent Authority.')}
//                 {renderSubItem('11.4.', 'Candidate belonging to Orphanage: Certificate issued by Competent Authority.')}
//             </div>
//         </div>
//     );
// };

const ApplicationPrintForm = ({ formData, captureId = 'iti-form-content' }) => {
    const { profileSummary, documents, feePayments } = formData;

    const applicationFormHeader = profileSummary?.applicationFormHeader ?? `PROVISIONAL APPLICATION FORM : ITI ADMISSION ${import.meta.env.VITE_ACADEMIC_YEAR}`;
    const applicationId = profileSummary?.applicationIdDisplay ?? profileSummary?.applicationId ?? '-';
    const candidateName = profileSummary?.candidateName ?? 'Candidate';
    const printedOn = profileSummary?.printedOn ?? new Date().toLocaleDateString('en-IN');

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
        domiciledDistrict: profileSummary?.domiciledDistrict,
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
        isPassedSscWithMath: profileSummary?.isPassedSscWithMath,
        isPassedSscWithScience: profileSummary?.isPassedSscWithScience,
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

    const documentsList = (documents ?? []).map(p => ({
        documentId: p.documentId,
        documentName: p.documentName,
        isDocumentCompulsory: p.isDocumentCompulsory,
        isDocumentUploaded: p.isDocumentUploaded,
        documentUploadedUrl: p.documentUploadedUrl,
        isDocumentVerified: p.isDocumentVerified,
        documentVerificationComments: p.documentVerificationComments,
    }));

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

    return (
        <div id={captureId} style={{ background: '#fff' }}        >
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
                            <FormHeader applicationFormHeader={applicationFormHeader} applicationId={applicationId} />
                            <PersonalSection data={personalData} />
                            <AddressSection data={addressData} />
                            <ParentSection data={parentData} />
                            <ReservationSection data={reservationData} />
                            <OtherReservationSection data={otherReservationData} />
                            <QualificationItiSection data={qualificationData} />
                            <PreviousItiTrainingSection data={previousItiData} />
                            <HomeDistrictSection data={homeDistrictData} />
                            <DocumentSection documents={documents} />
                            <FeeSection feePaymentData={feePaymentData} payments={feePaymentsList} />
                            <UndertakingSection candidateName={candidateName} applicationId={applicationId} />
                            <InstructionsSection candidateName={candidateName} applicationId={applicationId} />
                            {/* <DocumentInstructionsSection /> */}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    );
};

export default ApplicationPrintForm;