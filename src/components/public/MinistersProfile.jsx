import { useEffect, useRef } from "react";
import { motion } from "framer-motion"; 
import { useTranslation } from "react-i18next";
import Minister1 from "../../assets/Minister1.png";
import Minister2 from "../../assets/Minister2.jpeg";
// import Minister3 from "../../assets/Minister3.png";
import Minister3 from "../../assets/Minister3.JPEG";
import Minister4 from "../../assets/Minister4.Jpeg";
import Minister5 from "../../assets/Minister5.png";
import Minister6 from "../../assets/Minister6.png";
import Minister7 from "../../assets/Minister7.png";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};

const ministers = [
  { img: Minister1, nameKey: "Home_MinisterName1", postKey: "Home_MinisterPost1" },
  { img: Minister2, nameKey: "Home_MinisterName2", postKey: "Home_MinisterPost2" },
  { img: Minister3, nameKey: "Home_MinisterName3", postKey: "Home_MinisterPost3" },
  { img: Minister4, nameKey: "Home_MinisterName4", postKey: "Home_MinisterPost4" },
  { img: Minister5, nameKey: "Home_MinisterName5", postKey: "Home_MinisterPost5" },
  { img: Minister6, nameKey: "Home_MinisterName6", postKey: "Home_MinisterPost6" },
  { img: Minister7, nameKey: "Home_MinisterName7", postKey: "Home_MinisterPost7" },
];

export default function () { 
  const { t } = useTranslation();

  return (
    <section className="bg-white py-3 px-2">
      <div className="max-w-[1400px] mx-auto">
        <div className="text-center mb-3">
          <span className="text-[10px] font-black tracking-[0.2em] text-slate-400 uppercase block mb-2">
            {/* {t("Leadership_Perspectives")} */}
          </span>
        </div>

        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-y-10 gap-x-2"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {ministers.map((leader, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="flex flex-col items-center text-center"
            >
              {/* 
                FIX: Standardized width/height and added object-top.
                The 'aspect-square' and 'object-top' ensure the head is 
                positioned correctly regardless of the original image height.
              */}
              <div className="relative w-24 h-24 lg:w-28 lg:h-28 mb-4 group">
                <div className="absolute inset-0 border border-slate-100 rounded-full scale-105" />
                <div className="relative w-full h-full rounded-full overflow-hidden shadow-md border-[3px] border-white ring-1 ring-slate-200 bg-slate-50">
                  <img
                    src={leader.img}
                    alt={t(leader.nameKey)}
                    /* 
                      Key Fixes:
                      1. object-cover: ensures the image fills the circle.
                      2. object-top: prevents cutting off the top of heads (important for Minister1 style).
                      3. aspect-square: forces a 1:1 ratio.
                    */
                    className="w-full h-full aspect-square object-cover object-top transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
              </div>

              <div className="max-w-[130px]">
                <h3 className="text-[12px] font-bold text-slate-900 leading-tight mb-1 min-h-[32px] flex items-center justify-center">
                  {t(leader.nameKey)} 
                </h3>
                <p className="text-[8px] font-bold text-blue-600 uppercase tracking-wider leading-tight">
                  {t(leader.postKey)}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}