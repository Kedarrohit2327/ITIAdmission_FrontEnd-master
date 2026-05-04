import React, { useState, useRef } from 'react';
import { Search, Save, ListChecks, MapPin, Building2, RotateCcw, School, PlusCircle, Trash2, CheckCircle, GripVertical, Printer, Eye, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const INSTITUTE_TYPES = ["Government", "Private", "Tribal", "Minority"];
const DISTRICTS = ["Aurangabad", "Mumbai"];

const DATA_MAP = {
  "Aurangabad": {
    talukas: ["Aurangabad"],
    institutions: {
      "Aurangabad": ["GOVERNMENT INDUSTRIAL TRAINING INSTITUTE, AURANGABAD, TAL: AURANGABAD, DIST: AURANGABAD"]
    }
  },
  "Mumbai": {
    talukas: ["Mumbai"],
    institutions: {
      "Mumbai": ["GOVERNMENT INDUSTRIAL TRAINING INSTITUTE, MUMBAI-11, TAL: MUMBAI, DIST: MUMBAI SHAHAR"]
    }
  }
};

const STATIC_TRADES = [
  { id: 1, name: "Mason (Building Constructor)", code: "BC001" },
  { id: 2, name: "Plumber", code: "PL002" },
  { id: 3, name: "Sheet Metal Worker", code: "SMW03" },
  { id: 4, name: "Wireman", code: "WM004" }
];

const stepVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
};

const SidebarItem = ({ number, title, subtitle, active, onClick, showCount, count, completed }) => (
  <div 
    onClick={onClick}
    className={`p-3 rounded-lg transition cursor-pointer ${active ? 'bg-blue-50 border-l-4 border-blue-500' : 'hover:bg-gray-50'}`}
  >
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {completed && !active ? <CheckCircle size={14} className="text-green-500" /> : null}
        <div>
          <p className={`text-sm font-medium ${active ? 'text-blue-700' : 'text-gray-600'}`}>Step {number}: {title}</p>
          <p className="text-xs text-gray-400">{subtitle}</p>
        </div>
      </div>
      {showCount && count > 0 && (
        <div className={`px-2 py-0.5 rounded-full text-xs font-bold ${active ? 'bg-blue-600 text-white' : 'bg-orange-500 text-white'}`}>
          {count}
        </div>
      )}
    </div>
  </div>
);

const OptionSelectionForm = () => {
  const [activeStep, setActiveStep] = useState(1);
  const [preferenceList, setPreferenceList] = useState([]);
  const [draggedItem, setDraggedItem] = useState(null);
  const [formData, setFormData] = useState({
    searchType: 'institute',
    instituteType: 'Government',
    district: '',
    taluka: '',
    institution: ''
  });
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);

  // Print Logic
  const handlePrint = () => {
    window.print();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (formData.district && formData.taluka) {
      const results = STATIC_TRADES.map(trade => ({
        id: Date.now() + Math.random(),
        institution: formData.institution || (formData.district === 'Aurangabad' 
          ? "GOVERNMENT INDUSTRIAL TRAINING INSTITUTE, AURANGABAD, TAL: AURANGABAD, DIST: AURANGABAD"
          : "GOVERNMENT INDUSTRIAL TRAINING INSTITUTE, MUMBAI-11, TAL: MUMBAI, DIST: MUMBAI SHAHAR"),
        trade: trade.name,
        type: formData.instituteType
      }));
      setSearchResults(results);
      setShowResults(true);
    } else {
      alert("Please fill in District and Taluka!");
    }
  };

  const handleAddToPreference = (result) => {
    if (preferenceList.length >= 10) {
      alert("Maximum 10 preferences allowed.");
      return;
    }
    const newPreference = {
      ...result,
      id: Date.now() + Math.random(),
      priority: preferenceList.length + 1
    };
    setPreferenceList([...preferenceList, newPreference]);
  };

  const handleRemovePreference = (id) => {
    const filtered = preferenceList.filter(item => item.id !== id);
    setPreferenceList(filtered.map((item, idx) => ({ ...item, priority: idx + 1 })));
  };

  // Drag and Drop Logic
  const handleDragStart = (e, index) => { setDraggedItem(index); e.dataTransfer.effectAllowed = "move"; };
  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedItem === null || draggedItem === index) return;
    const newList = [...preferenceList];
    const item = newList.splice(draggedItem, 1)[0];
    newList.splice(index, 0, item);
    setPreferenceList(newList.map((it, idx) => ({ ...it, priority: idx + 1 })));
    setDraggedItem(index);
  };

  return (
    <div className="min-h-screen bg-gray-50 print:bg-white">
      {/* Header - Hidden on Print */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm print:hidden">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center text-white font-bold">ITI</div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Centralized Online ITI Admission Process 2026</h1>
              <p className="text-xs text-blue-600 font-medium">Directorate of Vocational Education and Training, Maharashtra State</p>
            </div>
          </div>
          {preferenceList.length > 0 && (
             <button 
                onClick={() => setActiveStep(3)}
                className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600 transition"
              >
                <Eye size={16} /> PREVIEW & PRINT
              </button>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 print:p-0 print:max-w-none">
        <div className="flex gap-8 flex-col md:flex-row">
          
          {/* Sidebar - Hidden on Print */}
          <div className="md:w-64 flex-shrink-0 print:hidden">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sticky top-8">
              <div className="space-y-2">
                <SidebarItem number={1} title="Option Selection" subtitle="विकल्प निवडा" active={activeStep === 1} completed={searchResults.length > 0} onClick={() => setActiveStep(1)} />
                <SidebarItem number={2} title="Set Preference" subtitle="प्राधान्य क्रम" active={activeStep === 2} completed={preferenceList.length > 0} showCount={true} count={preferenceList.length} onClick={() => setActiveStep(2)} />
                <SidebarItem number={3} title="Preview & Print" subtitle="पूर्वावलोकन" active={activeStep === 3} onClick={() => setActiveStep(3)} />
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              {activeStep === 1 && (
                <motion.div key="step1" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                  <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
                    <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><Search size={20}/> Search Institutes</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <select className="border p-2 rounded" value={formData.district} onChange={(e) => setFormData({...formData, district: e.target.value, taluka: ''})}>
                            <option value="">Select District</option>
                            {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <select className="border p-2 rounded" disabled={!formData.district} value={formData.taluka} onChange={(e) => setFormData({...formData, taluka: e.target.value})}>
                            <option value="">Select Taluka</option>
                            {formData.district && DATA_MAP[formData.district].talukas.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <button onClick={handleSearch} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition">Search Available Trades</button>
                  </div>

                  {showResults && (
                    <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-800 text-white">
                          <tr>
                            <th className="p-3 text-left">Sr.</th>
                            <th className="p-3 text-left">ITI Name & Trade</th>
                            <th className="p-3 text-center">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {searchResults.map((r, i) => (
                            <tr key={i} className="border-b">
                              <td className="p-3">{i+1}</td>
                              <td className="p-3">
                                <p className="font-semibold text-xs">{r.institution}</p>
                                <p className="text-blue-600">{r.trade}</p>
                              </td>
                              <td className="p-3 text-center">
                                <button onClick={() => handleAddToPreference(r)} className="bg-green-500 text-white p-1 rounded hover:bg-green-600"><PlusCircle size={18}/></button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </motion.div>
              )}

              {activeStep === 2 && (
                <motion.div key="step2" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                    <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                        <div className="p-4 bg-blue-50 border-b flex justify-between items-center">
                            <h2 className="font-bold">My Preferences (Drag to Reorder)</h2>
                            <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded">{preferenceList.length} Selected</span>
                        </div>
                        {preferenceList.length === 0 ? (
                            <div className="p-10 text-center text-gray-400">No preferences added yet.</div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-100 border-b">
                                        <th className="p-3 w-10">Order</th>
                                        <th className="p-3">Details</th>
                                        <th className="p-3 w-20">Remove</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {preferenceList.map((item, index) => (
                                        <tr 
                                            key={item.id} 
                                            draggable 
                                            onDragStart={(e) => handleDragStart(e, index)}
                                            onDragOver={(e) => handleDragOver(e, index)}
                                            className="border-b hover:bg-yellow-50 cursor-move bg-white"
                                        >
                                            <td className="p-3 text-center font-bold text-blue-600"><GripVertical size={14} className="inline mr-2 text-gray-300"/>{item.priority}</td>
                                            <td className="p-3">
                                                <p className="font-bold text-[11px]">{item.institution}</p>
                                                <p className="text-gray-600">{item.trade}</p>
                                            </td>
                                            <td className="p-3 text-center">
                                                <button onClick={() => handleRemovePreference(item.id)} className="text-red-500 hover:bg-red-50 p-2 rounded"><Trash2 size={16}/></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                        <div className="p-4 border-t flex justify-end gap-3">
                            <button onClick={() => setActiveStep(1)} className="px-4 py-2 border rounded">Add More</button>
                            <button onClick={() => setActiveStep(3)} className="px-4 py-2 bg-blue-600 text-white rounded">Proceed to Preview</button>
                        </div>
                    </div>
                </motion.div>
              )}

              {activeStep === 3 && (
                <motion.div key="step3" variants={stepVariants} initial="initial" animate="animate" exit="exit" className="print:m-0">
                  {/* Action Buttons - Hidden on Print */}
                  <div className="mb-6 flex justify-between items-center print:hidden">
                    <button onClick={() => setActiveStep(2)} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
                        <ArrowLeft size={18}/> Back to Reorder
                    </button>
                    <button onClick={handlePrint} className="bg-amber-500 text-white px-6 py-2 rounded-lg flex items-center gap-2 font-bold shadow-lg hover:bg-amber-600">
                        <Printer size={18}/> PRINT APPLICATION FORM
                    </button>
                  </div>

                  {/* FORM PREVIEW (Matches Image Style) */}
                  <div className="bg-white p-4 md:p-8 border-2 border-gray-800 shadow-2xl print:shadow-none print:border-none mx-auto max-w-[800px]">
                    
                    {/* Header Logos & Title */}
                    <div className="flex justify-between items-center border-b-2 border-black pb-4 mb-4">
                        <div className="w-16 h-16 border border-gray-300 flex items-center justify-center font-bold text-xs text-center">LOGO</div>
                        <div className="text-center flex-1">
                            <h2 className="text-lg font-bold uppercase">Directorate of Vocational Education and Training,</h2>
                            <h2 className="text-lg font-bold uppercase">Maharashtra State</h2>
                        </div>
                        <div className="w-16 h-16 bg-orange-500 flex items-center justify-center text-white font-black text-2xl italic">ITI</div>
                    </div>

                    <div className="border-2 border-black text-center py-1 font-bold bg-gray-50 mb-4 text-sm">
                        APPLICATION FORM : OPTIONS FORM - FIRST ROUND ONWARDS
                    </div>

                    {/* Candidate Details */}
                    <div className="mb-4">
                        <div className="bg-gray-100 border border-black p-1 text-center text-xs font-bold uppercase tracking-wider">Candidate Profile Details</div>
                        <table className="w-full border-collapse border border-black text-[11px]">
                            <tbody>
                                <tr>
                                    <td className="border border-black p-2 font-bold w-1/4 uppercase">Registration Number</td>
                                    <td className="border border-black p-2 w-3/4">20267A000082</td>
                                </tr>
                                <tr>
                                    <td className="border border-black p-2 font-bold uppercase">First Name</td>
                                    <td className="border border-black p-2 uppercase">NANDAKUMAR</td>
                                    <td className="border border-black p-2 font-bold uppercase">Last Name</td>
                                    <td className="border border-black p-2 uppercase">NAGARAJAN</td>
                                </tr>
                                <tr>
                                    <td className="border border-black p-2 font-bold uppercase">Father Name</td>
                                    <td className="border border-black p-2 uppercase">---</td>
                                    <td className="border border-black p-2 font-bold uppercase">Mother Name</td>
                                    <td className="border border-black p-2 uppercase">---</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="bg-gray-50 border border-black p-2 text-center text-xs font-bold uppercase mb-4">
                        Round for which options are to be considered - First Round
                    </div>

                    {/* Preferences Table */}
                    <table className="w-full border-collapse border border-black text-[10px] mb-6">
                        <thead>
                            <tr className="bg-gray-50 uppercase">
                                <th className="border border-black p-2">Preference</th>
                                <th className="border border-black p-2">Name of ITI</th>
                                <th className="border border-black p-2">Type</th>
                                <th className="border border-black p-2">Trade</th>
                            </tr>
                        </thead>
                        <tbody>
                            {preferenceList.map((pref) => (
                                <tr key={pref.id}>
                                    <td className="border border-black p-2 text-center font-bold">{pref.priority}</td>
                                    <td className="border border-black p-2 uppercase">{pref.institution}</td>
                                    <td className="border border-black p-2 text-center uppercase">{pref.type}</td>
                                    <td className="border border-black p-2 uppercase">{pref.trade}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Instructions Section */}
                    <div className="border border-black">
                         <div className="bg-gray-50 border-b border-black p-1 text-center font-bold text-xs uppercase">Important Instructions to Candidate</div>
                         <div className="p-4 space-y-3 text-[10px] leading-tight">
                            <p>1. Dear 20267A000082 NANDAKUMAR NAGARAJAN you have submitted your options along with preference for the forthcoming Admission Round.</p>
                            <p className="font-bold text-gray-600">प्रिय 20267A000082 NANDAKUMAR NAGARAJAN आपण आयटीआय प्रवेशासाठी वर नमूद केलेल्या प्रवेश फेरीसाठी विकल्प व प्राधान्य सादर केलेले आहेत.</p>
                            <p>2. Read Information Brochure and Admission Schedule carefully. Check Admission Portal regularly.</p>
                            <p>3. Login to your account as per Admission Schedule to check Allocation.</p>
                            <p>4. All Admission related Information shall be sent through SMS on "PRIMARY MOBILE NUMBER".</p>
                            <p>5. The Admission Competent Authority will not make any correspondence with candidate regarding admission. It is candidate's entire responsibility to see the notices on the website www.admission.dvet.gov.in</p>
                         </div>
                    </div>

                    <div className="mt-8 flex justify-between items-end print:mt-12">
                        <div className="text-[10px]">
                            <p>Date: {new Date().toLocaleDateString()}</p>
                            <p>Place: Mumbai</p>
                        </div>
                        <div className="text-center border-t border-black pt-2 w-40 text-[10px]">
                            Candidate Signature
                        </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OptionSelectionForm;