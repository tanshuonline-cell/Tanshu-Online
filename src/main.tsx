import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { LanguageProvider } from './context/LanguageContext';
import { AboutUsPage } from './components/AboutUsPage';
import { AboutPageMeta } from './components/AboutPageMeta';
import './index.css';

const isAboutPage = window.location.pathname.replace(/\/$/, '') === '/about';

createRoot(document.getElementById('root')!).render(
  isAboutPage ? <><AboutPageMeta /><AboutUsPage /></> : (
    <LanguageProvider>
      <App />
    </LanguageProvider>
  )
);
