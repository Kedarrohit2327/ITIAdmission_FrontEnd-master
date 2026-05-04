import { useCallback } from 'react';
import { User, Users, GraduationCap, MapPin, Shield, FileText, CreditCard } from 'lucide-react';
import { Fld, G2, G3, Sub } from '../base/SummaryPrimitives';
import { useUI } from '../../hooks/UIProvider';

export const SECTION_IDS = [
    'personal',
    'address',
    'parent',
    'reservation',
    'otherReservation',
    'qualificationIti',
    'previousItiTraining',
    'homeDistrict',
    'documents',
    'feePayments',
];

const CLR = {
    violet: { grad: 'from-violet-600 to-purple-700', dot: 'bg-violet-500' },
    emerald: { grad: 'from-emerald-600 to-green-700', dot: 'bg-emerald-500' },
    blue: { grad: 'from-blue-600 to-indigo-700', dot: 'bg-blue-500' },
    purple: { grad: 'from-purple-600 to-violet-800', dot: 'bg-purple-500' },
    red: { grad: 'from-rose-600 to-red-700', dot: 'bg-rose-500' },
    cyan: { grad: 'from-cyan-600 to-blue-700', dot: 'bg-cyan-500' },
    amber: { grad: 'from-amber-500 to-orange-600', dot: 'bg-amber-500' },
    teal: { grad: 'from-teal-600 to-emerald-700', dot: 'bg-teal-500' },
    slate: { grad: 'from-slate-600 to-gray-800', dot: 'bg-slate-500' },
};

const SECTION_META = {
    personal: { labelKey: 'ApplicationSummary_Section_Personal', icon: User, color: 'slate' },
    address: { labelKey: 'ApplicationSummary_Section_Address', icon: MapPin, color: 'slate' },
    parent: { labelKey: 'ApplicationSummary_Section_Parent', icon: Users, color: 'slate' },
    reservation: { labelKey: 'ApplicationSummary_Section_Reservation', icon: Shield, color: 'slate' },
    otherReservation: { labelKey: 'ApplicationSummary_Section_OtherReservation', icon: Shield, color: 'slate' },
    qualificationIti: { labelKey: 'ApplicationSummary_Section_QualificationIti', icon: GraduationCap, color: 'slate' },
    previousItiTraining: { labelKey: 'ApplicationSummary_Section_PreviousItiTraining', icon: FileText, color: 'slate' },
    homeDistrict: { labelKey: 'ApplicationSummary_Section_HomeDistrict', icon: FileText, color: 'slate' },
    documents: { labelKey: 'ApplicationSummary_Section_Document', icon: CreditCard, color: 'slate' },
    feePayments: { labelKey: 'ApplicationSummary_Section_FeePayments', icon: CreditCard, color: 'slate' },
};

const PersonalContent = ({ data }) => {
    const { t } = useUI();
    return (
        <>
            <G3>
                <Fld label={t('ApplicationSummary_Personal_FullName')} value={data.candidateName} fullRow />
                <Fld label={t('ApplicationSummary_Personal_Dob')} value={data.dob} />
                <Fld label={t('ApplicationSummary_Personal_Gender')} value={data.gender} />
                <Fld label={t('ApplicationSummary_Personal_AadhaarNo')} value={data.aadhaarNo} />
                <Fld label={t('ApplicationSummary_Personal_ApaarId')} value={data.apaarId} />
                <Fld label={t('ApplicationSummary_Personal_AnnualFamilyIncome')} value={data.annualFamilyIncome} />
                <Fld label={t('ApplicationSummary_Personal_BloodGroup')} value={data.bloodGroup} />
                <Fld label={t('ApplicationSummary_Personal_MobileNo')} value={data.mobileNo + (data.altMobileNo?.length > 0 ? ', ' + data.altMobileNo : '')} />
                <Fld label={t('ApplicationSummary_Personal_EmailId')} value={data.emailId} />
                <Fld label={t('ApplicationSummary_Personal_WhatsAppNo')} value={data.whatsappNo} />
            </G3>
        </>
    );
};

const AddressContent = ({ data }) => {
    const { t } = useUI();
    const currentAddress = [
        data.cAddressLine1, data.cAddressLine2, data.cCity,
        data.cTaluka, data.cDistrict, data.cState, data.cPincode, data.cCountry,
    ].filter(Boolean).join(', ');
    const permanentAddress = [
        data.pAddressLine1, data.pAddressLine2, data.pCity,
        data.pTaluka, data.pDistrict, data.pState, data.pPincode, data.pCountry,
    ].filter(Boolean).join(', ');

    return (
        <>
            <div className="px-3 py-2.5 bg-emerald-50 border border-emerald-200 rounded-[10px] mb-2">
                <p className="text-[12px] md:text-[14px] font-black text-emerald-600 mb-1">
                    {t('ApplicationSummary_Address_Correspondence')}
                </p>
                <p className="text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 leading-relaxed whitespace-pre-line">
                    {currentAddress || <span className="italic text-slate-400">{t('ApplicationSummary_Address_NotFilled')}</span>}
                </p>
            </div>
            <div className="px-3 py-2.5 bg-sky-50 border border-sky-200 rounded-[10px]">
                <p className="text-[12px] md:text-[14px] font-black text-sky-600 mb-1">
                    {t('ApplicationSummary_Address_Permanent')}
                </p>
                <p className="text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 leading-relaxed whitespace-pre-line">
                    {permanentAddress || <span className="italic text-slate-400">{t('ApplicationSummary_Address_NotFilled')}</span>}
                </p>
            </div>
        </>
    );
};

const ParentContent = ({ data }) => {
    const { t } = useUI();
    const isOrphanYes = data.isOrphan?.toLowerCase() === 'yes';

    return (
        <>
            <Sub isFirst>{t('ApplicationSummary_Parent_Sub_Orphan')}</Sub>
            <G3>
                <Fld label={t('ApplicationSummary_Parent_IsOrphan')} value={data.isOrphan} />
                {isOrphanYes && (
                    <>
                        <Fld label={t('ApplicationSummary_Parent_OrphanType')} value={data.orphanType} />
                        <Fld label={t('ApplicationSummary_Parent_OrphanageName')} value={data.orphanageName} />
                        <Fld label={t('ApplicationSummary_Parent_OrphanageState')} value={data.orphanageState} />
                        <Fld label={t('ApplicationSummary_Parent_OrphanageDistrict')} value={data.orphanageDistrict} />
                        <Fld label={t('ApplicationSummary_Parent_OrphanageTaluka')} value={data.orphanageTaluka} />
                    </>
                )}
            </G3>

            {data.fatherName?.trim().length > 0 && (
                <>
                    <Sub>{t('ApplicationSummary_Parent_Sub_Father')}</Sub>
                    <G3>
                        <Fld label={t('ApplicationSummary_Parent_FatherName')} value={data.fatherName} />
                        <Fld label={t('ApplicationSummary_Parent_Occupation')} value={data.fatherOccupation} />
                        <Fld label={t('ApplicationSummary_Parent_AnnualIncome')} value={data.fatherAnnualIncome} />
                        {data.fatherPostedState?.toUpperCase() !== 'NA' && (
                            <>
                                <Fld label={t('ApplicationSummary_Parent_PostedState')} value={data.fatherPostedState} />
                                <Fld label={t('ApplicationSummary_Parent_PostedDistrict')} value={data.fatherPostedDistrict} />
                                <Fld label={t('ApplicationSummary_Parent_PostedTaluka')} value={data.fatherPostedTaluka} />
                            </>
                        )}
                        <Fld label={t('ApplicationSummary_Parent_DomiciledState')} value={data.fatherDomiciledState} />
                        <Fld label={t('ApplicationSummary_Parent_DomiciledDistrict')} value={data.fatherDomiciledDistrict} />
                        <Fld label={t('ApplicationSummary_Parent_DomiciledTaluka')} value={data.fatherDomiciledTaluka} />
                    </G3>
                </>
            )}

            {data.motherName?.trim().length > 0 && (
                <>
                    <Sub>{t('ApplicationSummary_Parent_Sub_Mother')}</Sub>
                    <G3>
                        <Fld label={t('ApplicationSummary_Parent_MotherName')} value={data.motherName} />
                        <Fld label={t('ApplicationSummary_Parent_Occupation')} value={data.motherOccupation} />
                        <Fld label={t('ApplicationSummary_Parent_AnnualIncome')} value={data.motherAnnualIncome} />
                        {data.motherPostedState?.toUpperCase() !== 'NA' && (
                            <>
                                <Fld label={t('ApplicationSummary_Parent_PostedState')} value={data.motherPostedState} />
                                <Fld label={t('ApplicationSummary_Parent_PostedDistrict')} value={data.motherPostedDistrict} />
                                <Fld label={t('ApplicationSummary_Parent_PostedTaluka')} value={data.motherPostedTaluka} />
                            </>
                        )}
                        <Fld label={t('ApplicationSummary_Parent_DomiciledState')} value={data.motherDomiciledState} />
                        <Fld label={t('ApplicationSummary_Parent_DomiciledDistrict')} value={data.motherDomiciledDistrict} />
                        <Fld label={t('ApplicationSummary_Parent_DomiciledTaluka')} value={data.motherDomiciledTaluka} />
                    </G3>
                </>
            )}
        </>
    );
};

const ReservationContent = ({ data }) => {
    const { t } = useUI();

    return (
        <>
            <G3>
                <Fld label={t('ApplicationSummary_Reservation_Nationality')} value={data.nationality} />
                <Fld label={t('ApplicationSummary_Reservation_MhDomiciled')} value={data.isMhDomiciled} />
                {data.domiciledDistrict.toUpperCase() !== 'NA' && (
                    <Fld label={t('ApplicationSummary_Reservation_DomiciledDistrict')} value={data.domiciledDistrict} />
                )}
                <Fld label={t('ApplicationSummary_Reservation_Category')} value={data.category} />
                <Fld label={t('ApplicationSummary_Reservation_Caste')} value={data.caste} />
                <Fld label={t('ApplicationSummary_Reservation_Ncl')} value={data.isBelongToNcl} />
                <Fld label={t('ApplicationSummary_Reservation_Religion')} value={data.religion} />
                <Fld label={t('ApplicationSummary_Reservation_MotherTongue')} value={data.motherTongue} />
            </G3>
        </>
    );
};

const OtherReservationContent = ({ data }) => {
    const { t } = useUI();

    return (
        <>
            <Sub isFirst>{t('ApplicationSummary_OtherReservation_Sub_Disability')}</Sub>
            <G3>
                <Fld label={t('ApplicationSummary_OtherReservation_DisabilityCategory')} value={data.isBelongToDisabilityCategory} />
                {data.isBelongToDisabilityCategory?.toLowerCase() === 'yes' && (
                    <>
                        <Fld label={t('ApplicationSummary_OtherReservation_DisabilityCategoryName')} value={data.disabilityCategory} fullRow />
                        <Fld label={t('ApplicationSummary_OtherReservation_SubDisabilityCategory')} value={data.subDisabilityCategory} />
                        <Fld label={t('ApplicationSummary_OtherReservation_DisabilityPercentage')} value={data.disabilityPercentage} />
                        <Fld label={t('ApplicationSummary_OtherReservation_UniqueDisabilityIdNo')} value={data.uniqueDisabilityIdNo} />
                    </>
                )}
            </G3>

            <Sub>{t('ApplicationSummary_OtherReservation_Sub_Defence')}</Sub>
            <G3>
                <Fld label={t('ApplicationSummary_OtherReservation_DefenceCategory')} value={data.isBelongToDefenceCategory} />
                {data.isBelongToDefenceCategory?.toLowerCase() === 'yes' && (
                    <Fld label={t('ApplicationSummary_OtherReservation_DefenceCategoryName')} value={data.defenceCategory} fullRow />
                )}
            </G3>

            <Sub>{t('ApplicationSummary_OtherReservation_Sub_Sports')}</Sub>
            <G3>
                <Fld label={t('ApplicationSummary_OtherReservation_SportsCategory')} value={data.isBelongToSportsCategory} fullRow />
                {data.isBelongToSportsCategory?.toLowerCase() === 'yes' && (
                    <>
                        <Fld label={t('ApplicationSummary_OtherReservation_SportsName')} value={data.sportsName} />
                        <Fld label={t('ApplicationSummary_OtherReservation_SportsLevel')} value={data.sportsLevel} />
                        <Fld label={t('ApplicationSummary_OtherReservation_SportsRank')} value={data.sportsRank} />
                    </>
                )}
            </G3>

            <Sub>{t('ApplicationSummary_OtherReservation_Sub_Bolster')}</Sub>
            <G3>
                <Fld label={t('ApplicationSummary_OtherReservation_BolsterSchool')} value={data.isPassedSscFromBolsterSchoolFromMh} fullRow />
                {data.isPassedSscFromBolsterSchoolFromMh?.toLowerCase() === 'yes' && (
                    <>
                        <Fld label={t('ApplicationSummary_OtherReservation_BolsterSchoolDistrict')} value={data.bolsterSchoolDistrict} />
                        <Fld label={t('ApplicationSummary_OtherReservation_BolsterSchoolTaluka')} value={data.bolsterSchoolTaluka} />
                    </>
                )}
            </G3>

            <Sub>{t('ApplicationSummary_OtherReservation_Sub_Other')}</Sub>
            <G3>
                <Fld label={t('ApplicationSummary_OtherReservation_IntermediateDrawing')} value={data.isPassedIntermediateDrawing} />
            </G3>
        </>
    );
};

const QualificationItiContent = ({ data }) => {
    const { t } = useUI();
    const showHsc = data.isPassedHsc === true || data.isPassedHsc === 'Yes';

    return (
        <>
            <Sub isFirst={true}>{t('ApplicationSummary_QualificationIti_Section_Ssc')}</Sub>
            <G3>
                <Fld label={t('ApplicationSummary_QualificationIti_Field_SscBoard_Label')} value={data.sscBoard} fullRow />
                <Fld label={t('ApplicationSummary_QualificationIti_Field_SscRollNo_Label')} value={data.sscRollNo} />
                <Fld label={t('ApplicationSummary_QualificationIti_Field_SscPassingMonthYear_Label')} value={data.sscPassingMonth + ', ' + data.sscPassingYear} />
                <Fld label={t('ApplicationSummary_QualificationIti_Field_SscSchoolLocation_Label')} value={data.sscSchoolLocation} />
                {data.sscSchoolDistrict != "NA" && <Fld label={t('ApplicationSummary_QualificationIti_Field_SscSchoolDistrict_Label')} value={data.sscSchoolDistrict} />}
                {data.sscSchoolTaluka != "NA" && <Fld label={t('ApplicationSummary_QualificationIti_Field_SscSchoolTaluka_Label')} value={data.sscSchoolTaluka} />}
                {data.sscSchoolCity != "NA" && <Fld label={t('ApplicationSummary_QualificationIti_Field_SscSchoolCity_Label')} value={data.sscSchoolCity} />}
            </G3>
            <G2 className="mt-5">
                <Fld label={t('ApplicationSummary_QualificationIti_Field_IsPassedSsc_Label')} value={data.isPassedSsc} />
                <Fld label={t('ApplicationSummary_QualificationIti_Field_IsHandicappedSchool_Label')} value={data.isBelongToHandicappedSchool} />
                <Fld label={t('ApplicationSummary_QualificationIti_Field_IsPassedSscWithMath_Label')} value={data.isPassedSscWithMath} />
                <Fld label={t('ApplicationSummary_QualificationIti_Field_IsPassedSscWithScience_Label')} value={data.isPassedSscWithScience} />
                <Fld label={t('ApplicationSummary_QualificationIti_Field_HasTechnicalSubject_Label')} value={data.hasTechnicalSubjectInSsc} />
            </G2>

            <Sub>{t('ApplicationSummary_QualificationIti_Section_SscMarks')}</Sub>
            <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                            {[
                                t('ApplicationSummary_QualificationIti_Table_Col_Subject'),
                                t('ApplicationSummary_QualificationIti_Table_Col_ObtainedMarks'),
                                t('ApplicationSummary_QualificationIti_Table_Col_OutOfMarks'),
                            ].map(h => (
                                <th key={h} className="text-center px-3 py-2 text-[12px] md:text-[14px] font-semibold text-slate-500 tracking-wide whitespace-nowrap">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {[
                            { subject: t('ApplicationSummary_QualificationIti_Subject_FirstLanguage'), obtained: data.sscFirstLanguageMarksObtained, outOf: data.sscFirstLanguageMarksOutOf },
                            { subject: t('ApplicationSummary_QualificationIti_Subject_SecondLanguage'), obtained: data.sscSecondLanguageMarksObtained, outOf: data.sscSecondLanguageMarksOutOf },
                            { subject: t('ApplicationSummary_QualificationIti_Subject_ThirdLanguage'), obtained: data.sscThirdLanguageMarksObtained, outOf: data.sscThirdLanguageMarksOutOf },
                            { subject: t('ApplicationSummary_QualificationIti_Subject_Mathematics'), obtained: data.sscMathematicsMarksObtained, outOf: data.sscMathematicsMarksOutOf },
                            { subject: t('ApplicationSummary_QualificationIti_Subject_Science'), obtained: data.sscScienceMarksObtained, outOf: data.sscScienceMarksOutOf },
                            { subject: t('ApplicationSummary_QualificationIti_Subject_SocialScience'), obtained: data.sscSocialScienceMarksObtained, outOf: data.sscSocialScienceMarksOutOf },
                        ].filter(row => row.obtained != null).map((row, i) => (
                            <tr key={i} className="hover:bg-gray-50">
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-medium uppercase text-slate-700 whitespace-nowrap">{row.subject}</td>
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 text-center">{row.obtained}</td>
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 text-center">{row.outOf}</td>
                            </tr>
                        ))}
                        {data.sscTechnicalSubjectMarksObtained != null && (
                            <tr className="hover:bg-gray-50">
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-medium uppercase text-slate-700 whitespace-nowrap">{t('ApplicationSummary_QualificationIti_Subject_TechnicalSubject')}</td>
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 text-center">{data.sscTechnicalSubjectMarksObtained}</td>
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 text-center">{data.sscTechnicalSubjectMarksOutOf}</td>
                            </tr>
                        )}
                        <tr className="bg-blue-50">
                            <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 whitespace-nowrap">{t('ApplicationSummary_QualificationIti_Subject_TotalSsc')}</td>
                            <td className="px-3 py-2 text-[14px] md:text-[16px] font-bold uppercase text-slate-700 text-center">{data.sscMarksObtained}</td>
                            <td className="px-3 py-2 text-[14px] md:text-[16px] font-bold uppercase text-slate-700 text-center">{data.sscMarksOutOf}</td>
                        </tr>
                        <tr className="bg-blue-100 font-semibold">
                            <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 whitespace-nowrap">{t('ApplicationSummary_QualificationIti_Subject_TotalSsc500')}</td>
                            <td className="px-3 py-2 text-[14px] md:text-[16px] font-bold uppercase text-slate-700 text-center">{data.sscMarksObtainedOutOf500}</td>
                            <td className="px-3 py-2 text-[14px] md:text-[16px] font-bold uppercase text-slate-700 text-center">500</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <Sub>{t('ApplicationSummary_QualificationIti_Section_AdditionalWeightage')}</Sub>
            <div className="overflow-x-auto rounded-lg border border-gray-200 mb-2">
                <table className="w-full text-sm">
                    <tbody className="divide-y divide-gray-100">
                        {[
                            { label: t('ApplicationSummary_QualificationIti_Weightage_IntermediateDrawing'), value: data.intermediateDrawingMarks },
                            { label: t('ApplicationSummary_QualificationIti_Weightage_TechnicalSubject'), value: data.technicalSubjectMarks },
                            { label: t('ApplicationSummary_QualificationIti_Weightage_Defence'), value: data.defenceCategoryMarks },
                            { label: t('ApplicationSummary_QualificationIti_Weightage_Sports'), value: data.sportsMarks },
                            { label: t('ApplicationSummary_QualificationIti_Weightage_Bolster'), value: data.sscFromBolsterSchoolMarks },
                        ].map(({ label, value }) => (
                            <tr key={label} className="hover:bg-gray-50">
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-medium uppercase text-slate-700 w-[70%]">{label}</td>
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold text-slate-700 text-center">{value}</td>
                            </tr>
                        ))}
                        <tr className="bg-amber-50">
                            <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700">{t('ApplicationSummary_QualificationIti_Weightage_Total')}</td>
                            <td className="px-3 py-2 text-[14px] md:text-[16px] font-bold uppercase text-slate-700 text-center">{data.additionalWeightage}</td>
                        </tr>
                        <tr className="bg-amber-100">
                            <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700">{t('ApplicationSummary_QualificationIti_Weightage_Applicable')}</td>
                            <td className="px-3 py-2 text-[14px] md:text-[16px] font-bold uppercase text-slate-700 text-center">{data.finalAdditionalWeightage}</td>
                        </tr>
                        <tr className="bg-amber-200/70">
                            <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700">{t('ApplicationSummary_QualificationIti_Weightage_TotalWithWeightage')}</td>
                            <td className="px-3 py-2 text-[14px] md:text-[16px] font-bold uppercase text-slate-700 text-center">{data.finalMeritMarks}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <Sub>{t('ApplicationSummary_QualificationIti_Section_MeritList')}</Sub>
            <G3>
                <Fld label={t('ApplicationSummary_QualificationIti_Merit_TotalMarksWeightage')} value={`${data.finalMeritMarks} / 500`} />
                <Fld label={t('ApplicationSummary_QualificationIti_Merit_TotalPercentage')} value={`${data.finalMeritPercentage}%`} />
            </G3>

            <Sub>{t('ApplicationSummary_QualificationIti_Section_Hsc')}</Sub>
            <G3>
                <Fld label={t('ApplicationSummary_QualificationIti_Field_IsPassedHsc_Label')} value={data.isPassedHsc} />
                {showHsc && (
                    <>
                        <Fld label={t('ApplicationSummary_QualificationIti_Field_HscStream_Label')} value={data.hscStream} />
                        <Fld label={t('ApplicationSummary_QualificationIti_Field_HscPassingYear_Label')} value={data.hscPassingYear} />
                        <Fld label={t('ApplicationSummary_QualificationIti_Field_HscMarksObtained_Label')} value={data.hscMarksObtained} />
                        <Fld label={t('ApplicationSummary_QualificationIti_Field_HscMarksOutOf_Label')} value={data.hscMarksOutOf} />
                        <Fld label={t('ApplicationSummary_QualificationIti_Field_HscPercentage_Label')} value={data.hscPercentage} />
                    </>
                )}
            </G3>

            <Sub>{t('ApplicationSummary_QualificationIti_Section_HighestQualification')}</Sub>
            <G2>
                <Fld label={t('ApplicationSummary_QualificationIti_Field_HighestQualLevel_Label')} value={data.highestQualification} />
                <Fld label={t('ApplicationSummary_QualificationIti_Field_HighestQualDegree_Label')} value={data.highestQualificationDegree} />
            </G2>
        </>
    );
};

const PreviousItiTrainingContent = ({ data }) => {
    const { t } = useUI();

    return (
        <>
            {data.previousItiName?.length > 0 ? (
                <G2>
                    <Fld label={t('ApplicationSummary_PreviousItiTraining_PreviousItiName')} value={data.previousItiName} />
                    <Fld label={t('ApplicationSummary_PreviousItiTraining_PreviousItiTradeName')} value={data.previousItiTradeName} />
                    <Fld label={t('ApplicationSummary_PreviousItiTraining_PreviousItiAdmissionYear')} value={data.previousItiAdmissionYear} />
                    <Fld label={t('ApplicationSummary_PreviousItiTraining_PreviousItiPassingYear')} value={data.previousItiPassingYear} />
                </G2>
            ) : (
                <p className="text-xs italic text-slate-400">{t('ApplicationSummary_PreviousItiTraining_Empty')}</p>
            )}
        </>
    );
};

const HomeDistrictContent = ({ data }) => {
    const { t } = useUI();

    return (
        <>
            <G2>
                <Fld label={t('ApplicationSummary_HomeDistrict_HomeDistrict')} value={data.homeDistrict} />
                <Fld label={t('ApplicationSummary_HomeDistrict_CandidatureType')} value={data.candidatureType} />
            </G2>
        </>
    );
};

const DocumentContent = ({ documents }) => {
    const { t } = useUI();

    return (
        <>
            <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                            {[
                                t('ApplicationSummary_Document_TableHead_SrNo'),
                                t('ApplicationSummary_Document_TableHead_DocumentName'),
                            ].map(h => (
                                <th key={h} className="text-center px-3 py-2 text-[12px] md:text-[14px] font-semibold text-slate-500 tracking-wide whitespace-nowrap">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {documents.map((doc, i) => (
                            <tr key={i} className="hover:bg-gray-50">
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-medium uppercase text-slate-700 w-[10%'] text-center">{i + 1}.</td>
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 w-[90%']">{doc.documentName}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
};

const FeePaymentContent = ({ feePayments }) => {
    const { t } = useUI();

    return (
        <>
            <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                            <th className="text-center px-3 py-2 text-[12px] md:text-[14px] font-semibold text-slate-500 tracking-wide whitespace-nowrap">
                                Transaction ID
                            </th>
                            <th className="text-center px-3 py-2 text-[12px] md:text-[14px] font-semibold text-slate-500 tracking-wide whitespace-nowrap">
                                Fee Amount
                            </th>
                            <th className="text-center px-3 py-2 text-[12px] md:text-[14px] font-semibold text-slate-500 tracking-wide whitespace-nowrap">
                                Transaction Date
                            </th>
                            <th className="text-center px-3 py-2 text-[12px] md:text-[14px] font-semibold text-slate-500 tracking-wide whitespace-nowrap">
                                Bank Ref. No.
                            </th>
                            <th className="text-center px-3 py-2 text-[12px] md:text-[14px] font-semibold text-slate-500 tracking-wide whitespace-nowrap">
                                Purpose
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {(feePayments ?? []).map((row, i) => (
                            <tr key={i} className="hover:bg-gray-50">
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 text-center">{row.transactionId}</td>
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 text-center">{row.feeAmount}</td>
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 text-center">{row.transactionDate}</td>
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 text-center">{row.bankReferenceNo}</td>
                                <td className="px-3 py-2 text-[14px] md:text-[16px] font-semibold uppercase text-slate-700 text-center">{row.purpose}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
};

const SectionContent = ({ sectionId, data }) => {
    if (!data) return null;
    switch (sectionId) {
        case 'personal': return <PersonalContent data={data} />;
        case 'address': return <AddressContent data={data} />;
        case 'parent': return <ParentContent data={data} />;
        case 'reservation': return <ReservationContent data={data} />;
        case 'otherReservation': return <OtherReservationContent data={data} />;
        case 'qualificationIti': return <QualificationItiContent data={data} />;
        case 'previousItiTraining': return <PreviousItiTrainingContent data={data} />;
        case 'homeDistrict': return <HomeDistrictContent data={data} />;
        case 'documents': return <DocumentContent documents={data.documents ?? []} />;
        case 'feePayments': return <FeePaymentContent feePayments={data.feePayments ?? []} />;
        default: return null;
    }
};

export const buildSectionData = (sectionId, profileSummary, documents, feePayments) => {
    if (!profileSummary) return null;

    if (sectionId === 'documents') {
        return { documents: Array.isArray(documents) ? documents : [] };
    }

    if (sectionId === 'feePayments') {
        return { feePayments: Array.isArray(feePayments) ? feePayments : [] };
    }

    switch (sectionId) {
        case 'personal':
            return {
                candidateName: profileSummary.candidateName,
                dob: profileSummary.dob,
                gender: profileSummary.gender,
                aadhaarNo: profileSummary.aadhaarNo,
                apaarId: profileSummary.apaarId,
                annualFamilyIncome: profileSummary.annualFamilyIncome,
                bloodGroup: profileSummary.bloodGroup,
                mobileNo: profileSummary.mobileNo,
                altMobileNo: profileSummary.altMobileNo,
                emailId: profileSummary.emailId,
                whatsappNo: profileSummary.whatsappNo,
            };
        case 'address':
            return {
                cAddressLine1: profileSummary.cAddressLine1,
                cAddressLine2: profileSummary.cAddressLine2,
                cCity: profileSummary.cCity,
                cTaluka: profileSummary.cTaluka,
                cDistrict: profileSummary.cDistrict,
                cState: profileSummary.cState,
                cPincode: profileSummary.cPincode,
                cCountry: profileSummary.cCountry,
                pAddressLine1: profileSummary.pAddressLine1,
                pAddressLine2: profileSummary.pAddressLine2,
                pCity: profileSummary.pCity,
                pTaluka: profileSummary.pTaluka,
                pDistrict: profileSummary.pDistrict,
                pState: profileSummary.pState,
                pPincode: profileSummary.pPincode,
                pCountry: profileSummary.pCountry,
            };
        case 'parent':
            return {
                isOrphan: profileSummary.isOrphan,
                orphanType: profileSummary.orphanType,
                orphanageName: profileSummary.orphanageName,
                orphanageState: profileSummary.orphanageState,
                orphanageDistrict: profileSummary.orphanageDistrict,
                orphanageTaluka: profileSummary.orphanageTaluka,
                isParentDetailsKnown: profileSummary.isParentDetailsKnown,
                isFatherDetailsKnown: profileSummary.isFatherDetailsKnown,
                fatherName: profileSummary.fatherName,
                fatherOccupation: profileSummary.fatherOccupation,
                fatherAnnualIncome: profileSummary.fatherAnnualIncome,
                fatherPostedState: profileSummary.fatherPostedState,
                fatherPostedDistrict: profileSummary.fatherPostedDistrict,
                fatherPostedTaluka: profileSummary.fatherPostedTaluka,
                fatherDomiciledState: profileSummary.fatherDomiciledState,
                fatherDomiciledDistrict: profileSummary.fatherDomiciledDistrict,
                fatherDomiciledTaluka: profileSummary.fatherDomiciledTaluka,
                isMotherDetailsKnown: profileSummary.isMotherDetailsKnown,
                motherName: profileSummary.motherName,
                motherOccupation: profileSummary.motherOccupation,
                motherAnnualIncome: profileSummary.motherAnnualIncome,
                motherPostedState: profileSummary.motherPostedState,
                motherPostedDistrict: profileSummary.motherPostedDistrict,
                motherPostedTaluka: profileSummary.motherPostedTaluka,
                motherDomiciledState: profileSummary.motherDomiciledState,
                motherDomiciledDistrict: profileSummary.motherDomiciledDistrict,
                motherDomiciledTaluka: profileSummary.motherDomiciledTaluka,
            };
        case 'reservation':
            return {
                nationality: profileSummary.nationality,
                isMhDomiciled: profileSummary.isMhDomiciled,
                domiciledDistrict: profileSummary.domiciledDistrict,
                category: profileSummary.category,
                caste: profileSummary.caste,
                isBelongToNcl: profileSummary.isBelongToNcl,
                religion: profileSummary.religion,
                motherTongue: profileSummary.motherTongue,
            };
        case 'otherReservation':
            return {
                isBelongToDisabilityCategory: profileSummary.isBelongToDisabilityCategory,
                disabilityCategory: profileSummary.disabilityCategory,
                subDisabilityCategory: profileSummary.subDisabilityCategory,
                disabilityPercentage: profileSummary.disabilityPercentage,
                uniqueDisabilityIdNo: profileSummary.uniqueDisabilityIdNo,
                isBelongToDefenceCategory: profileSummary.isBelongToDefenceCategory,
                defenceCategory: profileSummary.defenceCategory,
                isBelongToSportsCategory: profileSummary.isBelongToSportsCategory,
                sportsName: profileSummary.sportsName,
                sportsLevel: profileSummary.sportsLevel,
                sportsRank: profileSummary.sportsRank,
                isPassedSscFromBolsterSchoolFromMh: profileSummary.isPassedSscFromBolsterSchoolFromMh,
                bolsterSchoolDistrict: profileSummary.bolsterSchoolDistrict,
                bolsterSchoolTaluka: profileSummary.bolsterSchoolTaluka,
                isPassedIntermediateDrawing: profileSummary.isPassedIntermediateDrawing,
            };
        case 'qualificationIti':
            return {
                sscBoard: profileSummary.sscBoard,
                sscRollNo: profileSummary.sscRollNo,
                sscPassingYear: profileSummary.sscPassingYear,
                sscPassingMonth: profileSummary.sscPassingMonth,
                sscSchoolLocation: profileSummary.sscSchoolLocation,
                sscSchoolDistrict: profileSummary.sscSchoolDistrict,
                sscSchoolTaluka: profileSummary.sscSchoolTaluka,
                sscSchoolCity: profileSummary.sscSchoolCity,
                isPassedSsc: profileSummary.isPassedSsc,
                hasTechnicalSubjectInSsc: profileSummary.hasTechnicalSubjectInSsc,
                isBelongToHandicappedSchool: profileSummary.isBelongToHandicappedSchool,
                isPassedSscWithMath: profileSummary.isPassedSscWithMath,
                isPassedSscWithScience: profileSummary.isPassedSscWithScience,
                sscFirstLanguageMarksObtained: profileSummary.sscFirstLanguageMarksObtained,
                sscFirstLanguageMarksOutOf: profileSummary.sscFirstLanguageMarksOutOf,
                sscSecondLanguageMarksObtained: profileSummary.sscSecondLanguageMarksObtained,
                sscSecondLanguageMarksOutOf: profileSummary.sscSecondLanguageMarksOutOf,
                sscThirdLanguageMarksObtained: profileSummary.sscThirdLanguageMarksObtained,
                sscThirdLanguageMarksOutOf: profileSummary.sscThirdLanguageMarksOutOf,
                sscMathematicsMarksObtained: profileSummary.sscMathematicsMarksObtained,
                sscMathematicsMarksOutOf: profileSummary.sscMathematicsMarksOutOf,
                sscScienceMarksObtained: profileSummary.sscScienceMarksObtained,
                sscScienceMarksOutOf: profileSummary.sscScienceMarksOutOf,
                sscSocialScienceMarksObtained: profileSummary.sscSocialScienceMarksObtained,
                sscSocialScienceMarksOutOf: profileSummary.sscSocialScienceMarksOutOf,
                sscTechnicalSubjectMarksObtained: profileSummary.sscTechnicalSubjectMarksObtained,
                sscTechnicalSubjectMarksOutOf: profileSummary.sscTechnicalSubjectMarksOutOf,
                sscMarksObtained: profileSummary.sscMarksObtained,
                sscMarksOutOf: profileSummary.sscMarksOutOf,
                isPassedHsc: profileSummary.isPassedHsc,
                hscStream: profileSummary.hscStream,
                hscPassingYear: profileSummary.hscPassingYear,
                hscMarksObtained: profileSummary.hscMarksObtained,
                hscMarksOutOf: profileSummary.hscMarksOutOf,
                hscPercentage: profileSummary.hscPercentage,
                highestQualification: profileSummary.highestQualification,
                highestQualificationDegree: profileSummary.highestQualificationDegree,
                intermediateDrawingMarks: profileSummary.intermediateDrawingMarks,
                sscFromBolsterSchoolMarks: profileSummary.sscFromBolsterSchoolMarks,
                defenceCategoryMarks: profileSummary.defenceCategoryMarks,
                technicalSubjectMarks: profileSummary.technicalSubjectMarks,
                sportsMarks: profileSummary.sportsMarks,
                sscMarksObtainedOutOf500: profileSummary.sscMarksObtainedOutOf500,
                additionalWeightage: profileSummary.additionalWeightage,
                finalAdditionalWeightage: profileSummary.finalAdditionalWeightage,
                finalMeritMarks: profileSummary.finalMeritMarks,
                finalMeritPercentage: profileSummary.finalMeritPercentage,
            };
        case 'previousItiTraining':
            return {
                previousItiAdmissionYear: profileSummary.previousItiAdmissionYear,
                previousItiPassingYear: profileSummary.previousItiPassingYear,
                previousItiName: profileSummary.previousItiName,
                previousItiTradeName: profileSummary.previousItiTradeName,
            };
        case 'homeDistrict':
            return {
                homeDistrict: profileSummary.homeDistrict,
                candidatureType: profileSummary.candidatureType,
            };
        case 'documents':
            return {
                documents: documents?.map((document) => ({
                    documentId: document.documentId,
                    documentName: document.documentName,
                    isDocumentCompulsory: document.isDocumentCompulsory,
                    isDocumentUploaded: document.isDocumentUploaded,
                    documentUploadedUrl: document.documentUploadedUrl,
                    isDocumentVerified: document.isDocumentVerified,
                    documentVerificationComments: document.documentVerificationComments,
                })) ?? [],
            };
        case 'feePayments':
            return {
                feePayments: feePayments?.map((payment) => ({
                    transactionId: payment.transactionId,
                    feeAmount: payment.feeAmount,
                    transactionDate: payment.transactionDate,
                    paymentDate: payment.paymentDate,
                    bankReferenceNo: payment.bankReferenceNo,
                    purpose: payment.purpose,
                    paidStatus: payment.paidStatus,
                })) ?? [],
            };
        default:
            return null;
    }
};

const ApplicationSummaryCard = ({ sectionId, data, isOpen = true, onToggle }) => {
    const { t } = useUI();
    const meta = SECTION_META[sectionId];
    if (!meta) return null;

    const Icon = meta.icon;
    const { grad } = CLR[meta.color] ?? CLR.slate;
    const label = t(meta.labelKey);
    const handleToggle = useCallback(() => onToggle?.(), [onToggle]);

    return (
        <div className="bg-white border border-slate-200 rounded-md shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200">
            <div
                role="button"
                tabIndex={0}
                aria-expanded={isOpen}
                onClick={handleToggle}
                onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && handleToggle()}
                className={`bg-linear-to-r ${grad} flex items-center gap-3 px-3 py-2 cursor-pointer select-none`}
            >
                <div className="w-7 md:w-9 h-7 md:h-9 rounded-[10px] bg-white/20 border border-white/30 flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 md:w-4.5 h-3.5 md:h-4.5 text-white" />
                </div>
                <p className="flex-1 text-[13px] md:text-[16px] font-black text-white leading-tight min-w-0 truncate">
                    {label}
                </p>
            </div>

            {isOpen && (
                <div className="px-4 py-3 border-t border-slate-100">
                    <SectionContent sectionId={sectionId} data={data} />
                </div>
            )}
        </div>
    );
};

export { SECTION_META, CLR };
export default ApplicationSummaryCard;