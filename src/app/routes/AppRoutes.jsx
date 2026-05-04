import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import PublicLayout from "../layouts/PublicLayout";
import ProtectedLayout from "../layouts/ProtectedLayout";

import ProtectedRoute from "./ProtectedRoute";
import PublicRoutes from "./PublicRoutes";
import SuperAdminRoutes from "./SuperAdminRoutes";
import CandidateRoutes from "./CandidateRoutes";
import Home from "../../pages/public/Home";
import AutoLogin from "../../pages/public/AutoLogin";
import Unauthorized from "../../pages/errors/Unauthorized";
import Forbidden from "../../pages/errors/Forbidden";
import SessionExpired from "../../pages/errors/SessionExpired";
import ServerError from "../../pages/errors/ServerError";
import PageNotFound from "../../pages/errors/PageNotFound";

import ManageNotifications from "../../pages/administration/ManageNotifications";
import ManageUsers from "../../pages/administration/ManageUsers";
import UnifiedNotificationsHub from "../../components/public/UnifiedNotificationsHub";
import OptionForm from "../../pages/Optionform/Option";
import StaffRoutes from "./StaffRoutes";

import InstituteRoutes from "./InstituteRoutes";
import CandidateOptionFormRoutes from "./CandidateOptionFormRoutes";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);

  return null;
};

const pageVariants = {
  initial: { opacity: 0, x: 80 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -80 },
};

const pageTransition = {
  duration: 0.5,
};

const AnimatedPage = ({ children }) => (
  <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}  >
    {children}
  </motion.div>
);

export default function AppRoutes() {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<AnimatedPage><Home /></AnimatedPage>} />
            <Route path="/public/*" element={<AnimatedPage><PublicRoutes /></AnimatedPage>} />
            <Route path="/auto-login" element={<AnimatedPage><AutoLogin /></AnimatedPage>} />

            <Route path="/unauthorized" element={<AnimatedPage><Unauthorized /></AnimatedPage>} />
            <Route path="/forbidden" element={<AnimatedPage><Forbidden /></AnimatedPage>} />
            <Route path="/session-expired" element={<AnimatedPage><SessionExpired /></AnimatedPage>} />
            <Route path="/500" element={<AnimatedPage><ServerError /></AnimatedPage>} />

            <Route path="/managenotifications" element={<ManageNotifications />} />
            <Route path="/ManageUsers" element={<ManageUsers />} />
            <Route path="/UnifiedNotificationsHub" element={<UnifiedNotificationsHub />} />
            <Route path="/option" element={<Option />} />
            <Route
              path="/UnifiedNotificationsHub"
              element={<UnifiedNotificationsHub />}
            />

            <Route
              path="/option"
              element={
                <AnimatedPage>
                  <OptionForm />
                </AnimatedPage>
              }
            />
          </Route>

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<ProtectedLayout />}>
              <Route path="superadmin/*" element={<AnimatedPage><SuperAdminRoutes /></AnimatedPage>} />
              <Route path="candidate/option-form/*" element={<AnimatedPage><CandidateOptionFormRoutes /></AnimatedPage>} />
              <Route path="candidate/*" element={<AnimatedPage><CandidateRoutes /></AnimatedPage>} />
              <Route path="staff/*" element={<AnimatedPage><StaffRoutes /></AnimatedPage>} />
              <Route path="institute/*" element={<AnimatedPage><InstituteRoutes /></AnimatedPage>} />
              <Route path="staff/*" element={<AnimatedPage><StaffRoutes /></AnimatedPage>} />
            </Route>
          </Route>

          <Route path="*" element={<AnimatedPage><PageNotFound /></AnimatedPage>} />
        </Routes>
      </AnimatePresence>
    </>
  );
}