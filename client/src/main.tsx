import '@fontsource/barlow/400.css';
import '@fontsource/barlow/500.css';
import '@fontsource/barlow/600.css';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { LibraryProvider } from './context/LibraryContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { Capacitor } from '@capacitor/core';
import { initAnalytics } from './lib/analytics';
import './styles.css';

initAnalytics();

if (Capacitor.isNativePlatform()) {
  void Promise.all([import('@capacitor/app'), import('@capacitor/status-bar')]).then(
    ([{ App: NativeApp }, { StatusBar, Style }]) => {
      void NativeApp.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack) window.history.back();
        else void NativeApp.exitApp();
      });
      // Reapply after the WebView is ready; the splash theme can otherwise
      // leave Android with dark status-bar icons on a dark app.
      void StatusBar.setStyle({ style: Style.Dark });
      void StatusBar.setBackgroundColor({ color: '#111113' });
      void StatusBar.setOverlaysWebView({ overlay: false });
    },
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <LibraryProvider>
            <App />
          </LibraryProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
