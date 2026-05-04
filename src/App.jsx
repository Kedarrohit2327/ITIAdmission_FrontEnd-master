import { useRef, useEffect } from "react";
import { BrowserRouter, useNavigate, useLocation } from "react-router-dom";
import { AuthProvider } from "./hooks/AuthProvider";
import { EntityProvider } from './hooks/EntityProvider';
import { UIProvider } from "./hooks/UIProvider";
import { LoadingProvider } from "./hooks/LoadingProvider";
import LoaderWrapper from "./components/base/LoaderWrapper";
import AppContent from "./app/layouts/AppContent";
import { NotificationProvider } from "./hooks/NotificationProvider";
import ErrorBoundaryWrapper from "./components/base/ErrorBoundaryWrapper";
import SessionWarning from "./components/base/SessionWarning";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from './api/axios/queryClient';
import { setNavigator } from "./api/axios/navigatorSingleton";

function NavigatorRegistrar() {
  const navigate = useNavigate();
  useEffect(() => {
    setNavigator(navigate);
  }, [navigate]);
  return null;
}

function BackButtonBlocker() {
  const location = useLocation();

  useEffect(() => {
    window.history.pushState(null, '', window.location.href);

    const handlePopState = () => {
      window.history.go(1);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [location.pathname]);

  return null;
}

function App() {
  const entityLogoutRef = useRef(null);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <NavigatorRegistrar />
        <BackButtonBlocker />
        <AuthProvider onLogout={() => entityLogoutRef.current?.()}>
          <EntityProvider onRegisterLogout={(fn) => { entityLogoutRef.current = fn; }}>
            <NotificationProvider>
              <ErrorBoundaryWrapper>
                <UIProvider>
                  <LoadingProvider>
                    <LoaderWrapper />
                    <AppContent />
                    <SessionWarning />
                  </LoadingProvider>
                </UIProvider>
              </ErrorBoundaryWrapper>
            </NotificationProvider>
          </EntityProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;