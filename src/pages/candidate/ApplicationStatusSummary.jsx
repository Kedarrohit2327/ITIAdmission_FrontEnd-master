import { motion } from "framer-motion";
import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, User } from 'lucide-react';
import { useEntity } from '../../hooks/EntityProvider';
import EntityGuard from '../../components/base/EntityGuard';
import FormCard from '../../components/base/FormCard';
import SectionHeader from '../../components/base/SectionHeader';
import { Fld, G2, G3, G4, Div, Sub, WarnStrip, YNBadge, Pill } from '../../components/base/SummaryPrimitives';

export default function ApplicationStatusSummary() {
    const { activeApplicationId, activeApplicationIdDisplay } = useEntity();



    return (
        <div>
            <EntityGuard requiredEntityType="candidate">
                <FormCard
                    title={`Application Status - ${activeApplicationIdDisplay ?? 'N/A'}`}
                    icon={ClipboardList}
                    showFooter={false}
                    className="m-1"
                >
                    <div className="px-3 py-3 md:py-4 space-y-5">
                        <SectionHeader icon={User} title="Profile Summary" color="amber" />
                        <div className="px-4 py-3">
                            <G2>
                                <Fld label="Full Name" value="" fullRow />
                                <Fld label="Date of Birth" value="" />
                                <Fld label="Gender" value="" />
                            </G2>
                        </div>

                        <SectionHeader icon={User} title="Application Status" color="rose" />
                        <div className="px-4 py-3">

                        </div>
                    </div>

                    <div className="shrink-0 border-t-[3px] border-[#3730a3] bg-gray-100 flex flex-row items-center justify-center gap-2 md:gap-3 px-3 md:px-4 py-2.5 md:py-2.75">
                        <motion.button
                            whileHover={{ scale: 1.03, boxShadow: "0 16px 36px rgba(13,11,43,0.22)" }}
                            whileTap={{ scale: 0.97 }}
                            // onClick={handleProceed}
                            className="relative inline-flex items-center gap-3 px-5 md:px-7 py-2 md:py-3 rounded-xl overflow-hidden text-white text-xs md:text-sm font-black tracking-wide shadow-lg transition-all duration-300 group"
                            style={{ background: "linear-gradient(120deg, #1d4ed8 0%, #3730a3 50%, #4f46e5 100%)" }}
                        >
                            <span className="relative z-10">sdsd</span>
                        </motion.button>
                    </div>
                </FormCard>
            </EntityGuard>
        </div>
    );
}