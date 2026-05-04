import { useState } from "react";
import Logo4 from "../../assets/Logo4.png";
import { useTranslation } from "react-i18next";

const convertToMarathiNumerals = (number) => {
    const marathiNumerals = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
    return number.toString().split('').map(digit => marathiNumerals[parseInt(digit)]).join('');
};

const PublicHeader = () => {
    const { i18n } = useTranslation();
    const currentYear = new Date().getFullYear();
    const marathiYear = convertToMarathiNumerals(currentYear);
    const [showHelplineModal, setShowHelplineModal] = useState(false);

    const isEnglish = i18n.language === 'en';

    const englishTitle = "Directorate of Vocational Education and Training, Maharashtra State";
    const marathiTitle = "व्यवसायिक शिक्षण व प्रशिक्षण संचालनालय, महाराष्ट्र राज्य";
    const englishSubtitle = `Centralized Online ITI Admission Process ${currentYear}`;
    const marathiSubtitle = `केद्रिभूत ऑनलाईन आय.टी.आय. प्रवेश प्रक्रिया ${marathiYear}`;

    const helplineData = [
        {
            srNo: 1,
            region: "Nagpur Region",
            marathiRegion: "नागपूर विभाग",
            districts: [
                { name: "Nagpur", marathiName: "नागपूर", number: "+91-9423679404" },
                { name: "Chandrapur", marathiName: "चंद्रपूर", number: "+91-9422907908" },
                { name: "Gadchiroli", marathiName: "गडचिरोली", number: "+91-7387506778" },
                { name: "Bhandara", marathiName: "भंडारा", number: "+91-9420077104" },
                { name: "Gondiya", marathiName: "गोंदिया", number: "+91-9767644821" },
                { name: "Wardha", marathiName: "वर्धा", number: "+91-9890588960" }
            ]
        },
        {
            srNo: 2,
            region: "Nashik Region",
            marathiRegion: "नाशिक विभाग",
            districts: [
                { name: "Nashik", marathiName: "नाशिक", number: "+91-9175669171" },
                { name: "Dhule", marathiName: "धुळे", number: "+91-9881102733" },
                { name: "Nandurbar", marathiName: "नंदुरबार", number: "+91-8879510934" },
                { name: "Jalgaon", marathiName: "जळगांव", number: "+91-8888991357" },
                { name: "Ahilyanagar", marathiName: "अहिल्यानगर", number: "+91-7350994546" }
            ]
        },
        {
            srNo: 3,
            region: "Chhatrapati Sambhaji Nagar Region",
            marathiRegion: "छत्रपती संभाजीनगर विभाग",
            districts: [
                { name: "Chhatrapati Sambhaji Nagar", marathiName: "छत्रपती संभाजीनगर", number: "+91-8999657026" },
                { name: "Jalana", marathiName: "जालना", number: "+91-9422218617" },
                { name: "Parbhani", marathiName: "परभणी", number: "+91-9423341086" },
                { name: "Hingoli", marathiName: "हिंगोली", number: "+91-9689516848" },
                { name: "Dharashiv", marathiName: "धाराशिव", number: "+91-8805973141" },
                { name: "Latur", marathiName: "लातूर", number: "+91-9096231305" },
                { name: "Nanded", marathiName: "नांदेड", number: "+91-9403000543" },
                { name: "Beed", marathiName: "बीड", number: "+91-8793821032" }
            ]
        },
        {
            srNo: 4,
            region: "Mumbai Region",
            marathiRegion: "मुंबई विभाग",
            districts: [
                { name: "Mumbai City", marathiName: "मुंबई शहर", number: "+91-8169626848" },
                { name: "Mumbai Suburban", marathiName: "मुंबई उपनगर", number: "+91-9867725952" },
                { name: "Thane", marathiName: "ठाणे", number: "+91-9920549949" },
                { name: "Raigad", marathiName: "रायगड", number: "+91-8149922734" },
                { name: "Palghar", marathiName: "पालघर", number: "+91-9987588307" },
                { name: "Ratnagiri", marathiName: "रत्नागिरी", number: "+91-7506062624" },
                { name: "Sindhudurg", marathiName: "सिंधुदुर्ग", number: "+91-8668323408" }
            ]
        },
        {
            srNo: 5,
            region: "Amravati Region",
            marathiRegion: "अमरावती विभाग",
            districts: [
                { name: "Amravati", marathiName: "अमरावती", number: "+91-9730011803" },
                { name: "Akola", marathiName: "अकोला", number: "+91-9325416260" },
                { name: "Yavatmal", marathiName: "यवतमाळ", number: "+91-9422186233" },
                { name: "Washim", marathiName: "वाशीम", number: "+91-9922315432" },
                { name: "Buldhana", marathiName: "बुलढाणा", number: "+91-7875997011" }
            ]
        },
        {
            srNo: 6,
            region: "Pune Region",
            marathiRegion: "पुणे विभाग",
            districts: [
                { name: "Pune", marathiName: "पुणे", number: "+91-9422368482" },
                { name: "Satara", marathiName: "सातारा", number: "+91-9890618151" },
                { name: "Sangli", marathiName: "सांगली", number: "+91-7276140139" },
                { name: "Solapur", marathiName: "सोलापूर", number: "+91-9420183845" },
                { name: "Kolhapur", marathiName: "कोल्हापूर", number: "+91-8055952927" }
            ]
        }
    ];

    const handleHelplineClick = () => setShowHelplineModal(true);
    const closeModal = () => setShowHelplineModal(false);

    return (
        <header className="w-full flex flex-col shadow-md bg-white">
            <div className="container mx-auto px-3 py-3">
                <div className="flex flex-col sm:flex-row items-center gap-3 sm:justify-between">
                    
                    {/* Left: Logo and Title */}
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <img 
                            src={Logo4} 
                            alt="DVET Logo" 
                            className="h-12 w-12 sm:h-16 sm:w-16 object-contain shrink-0" 
                        />
                        <div>
                            <h1 className="text-gray-900 text-xs sm:text-base lg:text-lg font-bold leading-tight">
                                {isEnglish ? englishTitle : marathiTitle}
                            </h1>
                            <p className="text-blue-600 text-[10px] sm:text-xs font-semibold mt-0.5 uppercase tracking-wide">
                                {isEnglish ? englishSubtitle : marathiSubtitle}
                            </p>
                        </div>
                    </div>

                    {/* Right: Helpline Toggle (Visible as a compact card on mobile) */}
                    <button 
                        onClick={handleHelplineClick}
                        className="w-full sm:w-auto flex flex-col items-center sm:items-end bg-blue-50 sm:bg-transparent p-2 sm:p-0 rounded-lg border border-blue-100 sm:border-0"
                    >
                        <span className="text-blue-700 font-bold text-[11px] sm:text-sm underline decoration-dotted">
                            {isEnglish ? "REGIONWISE HELPLINE" : "विभाग निहाय मदत कक्ष"}
                        </span>
                        <span className="text-gray-500 text-[9px] sm:text-xs">
                            {isEnglish ? "10:00 AM - 06:00 PM" : "सकाळी १० - सायंकाळी ६"}
                        </span>
                    </button>
                </div>
            </div>

            {/* Helpline Modal */}
            {showHelplineModal && (
                <div 
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-[100]"
                    onClick={closeModal}
                >
                    <div 
                        className="bg-white rounded-t-2xl sm:rounded-xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex justify-between items-center p-4 border-b bg-white sticky top-0 z-10">
                            <div>
                                <h2 className="text-sm sm:text-lg font-bold text-slate-800">
                                    {isEnglish ? "Helpline Numbers" : "मदत कक्ष क्रमांक"}
                                </h2>
                                <p className="text-[10px] sm:text-xs text-slate-500">
                                    {isEnglish ? "Click on a number to call directly" : "कॉल करण्यासाठी नंबरवर क्लिक करा"}
                                </p>
                            </div>
                            <button onClick={closeModal} className="p-2 text-slate-400 hover:text-red-500 text-2xl font-light">&times;</button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-6">
                            {/* MOBILE VIEW: Card List (Visible only on small screens) */}
                            <div className="block md:hidden space-y-4">
                                {helplineData.map((reg) => (
                                    <div key={reg.srNo} className="border rounded-lg overflow-hidden border-slate-200">
                                        <div className="bg-slate-100 px-3 py-2 font-bold text-xs text-slate-700 border-b">
                                            {reg.srNo}. {isEnglish ? reg.region : reg.marathiRegion}
                                        </div>
                                        <div className="divide-y">
                                            {reg.districts.map((dist, idx) => (
                                                <div key={idx} className="flex justify-between items-center px-3 py-3 bg-white">
                                                    <span className="text-xs text-slate-600 font-medium">
                                                        {isEnglish ? dist.name : dist.marathiName}
                                                    </span>
                                                    <a href={`tel:${dist.number}`} className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
                                                        {dist.number}
                                                    </a>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* DESKTOP VIEW: Table (Hidden on mobile) */}
                            <div className="hidden md:block">
                                <table className="w-full border-collapse">
                                    <thead className="bg-slate-800 text-white text-left">
                                        <tr>
                                            <th className="p-3 text-sm font-semibold border">#</th>
                                            <th className="p-3 text-sm font-semibold border">{isEnglish ? "Region" : "विभाग"}</th>
                                            <th className="p-3 text-sm font-semibold border">{isEnglish ? "District" : "जिल्हा"}</th>
                                            <th className="p-3 text-sm font-semibold border text-center">{isEnglish ? "Number" : "क्रमांक"}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {helplineData.map((reg) => (
                                            reg.districts.map((dist, idx) => (
                                                <tr key={`${reg.srNo}-${idx}`} className="hover:bg-slate-50 transition-colors">
                                                    {idx === 0 && (
                                                        <>
                                                            <td rowSpan={reg.districts.length} className="p-3 text-sm border align-top font-bold bg-slate-50/50">{reg.srNo}</td>
                                                            <td rowSpan={reg.districts.length} className="p-3 text-sm border align-top font-bold bg-slate-50/50">{isEnglish ? reg.region : reg.marathiRegion}</td>
                                                        </>
                                                    )}
                                                    <td className="p-3 text-sm border">{isEnglish ? dist.name : dist.marathiName}</td>
                                                    <td className="p-3 text-sm border text-center font-bold text-blue-700">
                                                        <a href={`tel:${dist.number}`} className="hover:underline">{dist.number}</a>
                                                    </td>
                                                </tr>
                                            ))
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Sticky Note */}
                            <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                                <p className="text-[10px] sm:text-xs text-amber-800 leading-relaxed">
                                    <strong>{isEnglish ? "Note:" : "टीप:"}</strong> {isEnglish 
                                        ? "For technical support, please contact the respective regional numbers between 10 AM and 6 PM."
                                        : "तांत्रिक अडचणींसाठी कृपया सकाळी १० ते संध्याकाळी ६ दरम्यान संबंधित विभागीय क्रमांकावर संपर्क साधा."}
                                </p>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t bg-slate-50 flex justify-end">
                            <button 
                                onClick={closeModal}
                                className="w-full sm:w-auto px-6 py-2.5 bg-slate-800 text-white rounded-lg font-bold text-sm"
                            >
                                {isEnglish ? "Close" : "बंद करा"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
};

export default PublicHeader;