import React, { useState, useRef, useEffect } from 'react';
import { CalculationResult, EmployeeInput } from './types';
import { SALARY_CAP, EMPLOYEE_SOCIAL_BENEFITS_RATE, EMPLOYEE_AMO_RATE, EMPLOYER_FAMILY_ALLOWANCE_RATE, EMPLOYER_SOCIAL_BENEFITS_RATE, EMPLOYER_AMO_BASE_RATE, EMPLOYER_AMO_SOLIDARITY_RATE, EMPLOYER_TFP_RATE } from './constants';
import { getExplanation } from './services/geminiService';
import EmployeeInputTable from './components/EmployeeInputTable';
import BatchResultsDisplay from './components/BatchResultsDisplay';
import AiExplanationModal from './components/AiExplanationModal';
import DashboardActions from './components/FileUploadCanvas';
import RatesInfo from './components/RatesInfo';
import PaymentConfirmation from './components/PaymentConfirmation';
import PaymentSuccess from './components/PaymentSuccess';
import LoginScreen from './components/LoginScreen';

// FIX: Defined a specific type for view states to resolve prop type mismatch.
type AppView = 'dashboard' | 'newDeclaration' | 'results' | 'payment' | 'success';

// --- ICONS (defined in-file for simulator compatibility) ---
const CnssLogo = () => (
  <svg height="40" viewBox="0 0 50 40" xmlns="http://www.w3.org/2000/svg">
    <path fill="#00A9E0" d="M25,0C11.2,0,0,11.2,0,25s11.2,25,25,25s25-11.2,25-25S38.8,0,25,0z M25,45C13.9,45,5,36.1,5,25S13.9,5,25,5 s20,8.9,20,20S36.1,45,25,45z" />
    <path fill="#00A9E0" d="M25,10c-8.3,0-15,6.7-15,15s6.7,15,15,15s15-6.7,15-15S33.3,10,25,10z M25,35c-5.5,0-10-4.5-10-10s4.5-10,10-10 s10,4.5,10,10S30.5,35,25,35z" />
    <text x="5" y="32" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="bold" fill="white">
      <tspan fill="#FFFFFF">CNSS</tspan>
    </text>
  </svg>
);
const DashboardIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>;
const DeclarationIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>;
const PaymentIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>;
const MenuIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>;
const BellIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>;
const UserAvatarIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;
const ChevronDownIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>;
const ChevronRightIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>;
const ArrowLeftIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>;
const LocationIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>;
const PhoneIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>;
const MailIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>;
const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;

// --- LAYOUT COMPONENTS ---
const Header: React.FC<{ onLogout: () => void; onToggleMenu: () => void }> = ({ onLogout, onToggleMenu }) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuRef]);

  return (
    <header className="flex items-center justify-between bg-white p-4 border-b border-slate-200 shrink-0 sticky top-0 z-30">
      <div className="flex items-center space-x-4">
        <button onClick={onToggleMenu} className="text-slate-500 hover:text-slate-800 lg:hidden focus:outline-none p-2 -ml-2 rounded-md hover:bg-slate-100">
          <MenuIcon className="w-6 h-6" />
        </button>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <div className="flex flex-col">
              <h1 className="text-sm font-semibold text-slate-800 truncate max-w-[150px] sm:max-w-none">4GESTION ACADEMY</h1>
              <span className="text-[10px] text-slate-500 uppercase font-medium tracking-wider">Portail Simulateur</span>
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-5">
        <button className="text-slate-500 hover:text-slate-800 relative hidden sm:block">
          <BellIcon className="w-6 h-6" />
          <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
        </button>
        <div className="relative" ref={menuRef}>
          <button onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} className="flex items-center space-x-2 text-left focus:outline-none">
            <div className="p-2 bg-slate-100 rounded-full text-slate-600 border border-slate-200">
                <UserAvatarIcon className="w-5 h-5"/>
            </div>
            <div className="hidden md:block">
              <p className="font-semibold text-sm text-slate-800">Admin</p>
              <p className="text-xs text-slate-500">Connecté</p>
            </div>
             <ChevronDownIcon className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
          </button>
          {isUserMenuOpen && (
             <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5 border border-slate-100">
              <a href="#" onClick={(e) => { e.preventDefault(); onLogout(); }} className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 w-full text-left">
                Déconnexion
              </a>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

const Sidebar: React.FC<{
  activeView: string;
  setActiveView: (view: AppView) => void;
  isOpen: boolean;
  onClose: () => void;
}> = ({ activeView, setActiveView, isOpen, onClose }) => {
  const [isDeclarationOpen, setDeclarationOpen] = useState(true);
  const [isPaymentOpen, setPaymentOpen] = useState(true);

  const handleNavClick = (view: AppView) => {
    setActiveView(view);
    if (window.innerWidth < 1024) {
        onClose();
    }
  };

  const navItemClasses = "flex items-center px-4 py-2.5 text-sm font-medium rounded-md transition-colors duration-200";
  const activeClasses = "bg-[#00A9E0] text-white shadow-sm";
  const inactiveClasses = "text-slate-300 hover:bg-slate-800 hover:text-white";
  const subItemActiveClasses = "text-white font-semibold pl-11";
  const subItemInactiveClasses = "text-slate-400 hover:text-white pl-11";

  const isDeclarationActive = ['newDeclaration', 'results'].includes(activeView);
  const isPaymentActive = ['payment', 'success'].includes(activeView);

  return (
    <>
        {/* Mobile Overlay */}
        {isOpen && (
            <div 
                className="fixed inset-0 bg-slate-900/60 z-40 lg:hidden backdrop-blur-sm transition-opacity" 
                onClick={onClose}
                aria-hidden="true"
            />
        )}
        
        <aside className={`
            fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#0F1A3E] text-white shrink-0 transform transition-transform duration-300 ease-in-out flex flex-col shadow-xl lg:shadow-none
            ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
        <div className="flex items-center justify-between h-16 border-b border-slate-700 px-4">
            <div className="flex justify-center flex-1">
                <CnssLogo />
            </div>
            <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white focus:outline-none p-2">
                <CloseIcon className="w-6 h-6" />
            </button>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('dashboard'); }} className={`${navItemClasses} ${activeView === 'dashboard' ? activeClasses : inactiveClasses}`}>
            <DashboardIcon className="w-5 h-5 mr-3" /> Tableau de bord
            </a>
            
            <div>
            <button onClick={() => setDeclarationOpen(!isDeclarationOpen)} className={`w-full ${navItemClasses} ${isDeclarationActive ? activeClasses : inactiveClasses} justify-between`}>
                <div className="flex items-center">
                    <DeclarationIcon className="w-5 h-5 mr-3" />
                    <span>Télé-Déclaration</span>
                </div>
                <ChevronDownIcon className={`w-4 h-4 transition-transform ${isDeclarationOpen ? 'rotate-180' : ''}`} />
            </button>
            {isDeclarationOpen && (
                <div className="mt-1 space-y-1">
                <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('newDeclaration'); }} className={`block py-2 text-sm rounded-md ${activeView === 'newDeclaration' ? subItemActiveClasses : subItemInactiveClasses}`}>Nouvelle Déclaration</a>
                <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('results'); }} className={`block py-2 text-sm rounded-md ${activeView === 'results' ? subItemActiveClasses : subItemInactiveClasses}`}>Suivi de la Télédéclaration</a>
                </div>
            )}
            </div>

            <div>
            <button onClick={() => setPaymentOpen(!isPaymentOpen)} className={`w-full ${navItemClasses} ${isPaymentActive ? activeClasses : inactiveClasses} justify-between`}>
                 <div className="flex items-center">
                    <PaymentIcon className="w-5 h-5 mr-3" />
                    <span>Télé-Paiement</span>
                </div>
                <ChevronDownIcon className={`w-4 h-4 transition-transform ${isPaymentOpen ? 'rotate-180' : ''}`} />
            </button>
            {isPaymentOpen && (
                <div className="mt-1 space-y-1">
                <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('payment'); }} className={`block py-2 text-sm rounded-md ${activeView === 'payment' ? subItemActiveClasses : subItemInactiveClasses}`}>Effectuer un paiement</a>
                <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('success'); }} className={`block py-2 text-sm rounded-md ${activeView === 'success' ? subItemActiveClasses : subItemInactiveClasses}`}>Suivi des paiements</a>
                </div>
            )}
            </div>
        </nav>
        <div className="p-4 border-t border-slate-700">
            <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('dashboard'); }} className="flex items-center text-slate-400 hover:text-white text-sm transition-colors">
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Retour à l'accueil
            </a>
        </div>
        </aside>
    </>
  );
}

const Footer = () => {
  return (
    <footer className="bg-[#0F1A3E] border-t border-slate-700 p-6 text-slate-300 text-xs shrink-0">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="flex items-start gap-2">
             <LocationIcon className="w-4 h-4 text-slate-400 shrink-0 mt-0.5"/>
             <span>Boulevard Mohammed 5, Rue Pierre Parent N° 96 3éme Étage APT 31 Casablanca</span>
          </div>
        </div>
        <div className="flex flex-col items-center md:items-start gap-2">
            <div className="flex items-start gap-2">
                <PhoneIcon className="w-4 h-4 text-slate-400 shrink-0 mt-0.5"/>
                <div>
                    <a href="tel:0664481924" className="block hover:text-white transition-colors">06 64 48 19 24</a>
                    <a href="tel:0522304867" className="block hover:text-white transition-colors">05 22 30 48 67</a>
                </div>
            </div>
        </div>
        <div className="flex flex-col items-center md:items-start gap-2">
            <div className="flex items-start gap-2">
                <MailIcon className="w-4 h-4 text-slate-400 shrink-0 mt-0.5"/>
                <a href="mailto:4gestion.acadimie@gmail.com" className="hover:text-white transition-colors break-all">4gestion.acadimie@gmail.com</a>
            </div>
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-slate-700/50 text-center text-slate-500">
          &copy; {new Date().getFullYear()} CNSS Portal Simulator. Tous droits réservés.
      </div>
    </footer>
  );
};

// --- VIEW COMPONENTS ---
const Breadcrumb: React.FC<{ items: string[] }> = ({ items }) => (
    <nav className="flex items-center text-sm text-slate-500 mb-4 overflow-x-auto whitespace-nowrap pb-1" aria-label="Breadcrumb">
        {items.map((item, index) => (
            <React.Fragment key={index}>
                {index > 0 && <ChevronRightIcon className="w-4 h-4 mx-1 flex-shrink-0" />}
                <span className={index === items.length - 1 ? 'font-semibold text-slate-700' : ''}>{item}</span>
            </React.Fragment>
        ))}
    </nav>
);

const DashboardView: React.FC<{ onFileImport: (file: File) => void; onManualEntry: () => void; }> = ({ onFileImport, onManualEntry }) => (
    <div>
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Tableau de bord</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                <h3 className="font-semibold text-slate-800 flex justify-between items-center">
                    Télé-Déclaration 
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">10/2025</span>
                </h3>
                <div className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between p-2 bg-slate-50 rounded"><span>Validées</span><span className="font-bold text-slate-700">1</span></div>
                    <div className="flex justify-between p-2 bg-slate-50 rounded"><span>En cours</span><span className="font-bold text-orange-600">1</span></div>
                    <div className="flex justify-between p-2 bg-slate-50 rounded"><span>Non prises en charge</span><span className="font-bold text-red-600">0</span></div>
                </div>
            </div>
             <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                <h3 className="font-semibold text-slate-800 flex justify-between items-center">
                    Télé-Paiement 
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">10/2025</span>
                </h3>
                 <div className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between p-2 bg-slate-50 rounded"><span>État de validation</span><span className="font-bold text-slate-700">1</span></div>
                    <div className="flex justify-between p-2 bg-slate-50 rounded"><span>État de paiement</span><span className="font-bold text-slate-700">1</span></div>
                    <div className="flex justify-between p-2 bg-slate-50 rounded"><span>Suspendus</span><span className="font-bold text-red-600">0</span></div>
                </div>
            </div>
             <div className="bg-white p-5 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                <h3 className="font-semibold text-slate-800 flex justify-between items-center">
                    Immatriculation
                </h3>
                 <div className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between p-2 bg-slate-50 rounded"><span>Validées</span><span className="font-bold text-slate-700">0</span></div>
                    <div className="flex justify-between p-2 bg-slate-50 rounded"><span>En cours</span><span className="font-bold text-orange-600">1</span></div>
                    <div className="flex justify-between p-2 bg-slate-50 rounded"><span>Rejetées</span><span className="font-bold text-red-600">0</span></div>
                </div>
            </div>
        </div>
        <DashboardActions onFileImport={onFileImport} onManualEntry={onManualEntry} />
    </div>
);

let nextId = 1;
const calculateTotalResults = (results: CalculationResult[]): CalculationResult => {
  const totals = results.reduce((acc, result) => {
    acc.grossSalary += result.grossSalary; acc.cappedSalary += result.cappedSalary;
    acc.employeeShare.total += result.employeeShare.total;
    acc.employeeShare.breakdown.socialBenefits += result.employeeShare.breakdown.socialBenefits;
    acc.employeeShare.breakdown.amo += result.employeeShare.breakdown.amo;
    acc.employerShare.total += result.employerShare.total;
    acc.employerShare.breakdown.familyAllowance += result.employerShare.breakdown.familyAllowance;
    acc.employerShare.breakdown.socialBenefits += result.employerShare.breakdown.socialBenefits;
    acc.employerShare.breakdown.amo += result.employerShare.breakdown.amo;
    acc.employerShare.breakdown.amoBase += result.employerShare.breakdown.amoBase;
    acc.employerShare.breakdown.amoSolidarity += result.employerShare.breakdown.amoSolidarity;
    acc.employerShare.breakdown.tfp += result.employerShare.breakdown.tfp;
    acc.totalContribution += result.totalContribution; acc.netSalaryAfterCnss += result.netSalaryAfterCnss;
    return acc;
  }, {
    grossSalary: 0, cappedSalary: 0, employeeShare: { total: 0, breakdown: { socialBenefits: 0, amo: 0 } },
    employerShare: { total: 0, breakdown: { familyAllowance: 0, socialBenefits: 0, amo: 0, amoBase: 0, amoSolidarity: 0, tfp: 0 } },
    totalContribution: 0, netSalaryAfterCnss: 0, fullName: '', cnssNumber: '', daysWorked: 0, motif: '',
  } as CalculationResult);
  return totals;
};

// --- MAIN APP COMPONENT ---
export default function App() {
  const initialEmployee: EmployeeInput = { id: 0, fullName: '', cnssNumber: '', grossSalary: '', daysWorked: '', motif: '' };
  const [employees, setEmployees] = useState<EmployeeInput[]>([]);
  const [batchResults, setBatchResults] = useState<CalculationResult[] | null>(null);
  const [infoBoxResult, setInfoBoxResult] = useState<CalculationResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalExplanation, setModalExplanation] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [selectedEmployeeName, setSelectedEmployeeName] = useState('');
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [declarationPeriod, setDeclarationPeriod] = useState({ month: '10', year: '2025' });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const calculateCnss = (salary: number, fullName?: string, cnssNumber?: string, daysWorked?: number, motif?: string): CalculationResult => {
    const cappedSalary = Math.min(salary, SALARY_CAP);
    const employeeSocialBenefits = cappedSalary * EMPLOYEE_SOCIAL_BENEFITS_RATE;
    const employeeAmo = salary * EMPLOYEE_AMO_RATE;
    const totalEmployeeShare = employeeSocialBenefits + employeeAmo;
    const employerFamilyAllowance = salary * EMPLOYER_FAMILY_ALLOWANCE_RATE;
    const employerSocialBenefits = cappedSalary * EMPLOYER_SOCIAL_BENEFITS_RATE;
    const employerAmoBase = salary * EMPLOYER_AMO_BASE_RATE;
    const employerAmoSolidarity = salary * EMPLOYER_AMO_SOLIDARITY_RATE;
    const employerAmo = employerAmoBase + employerAmoSolidarity;
    const employerTfp = salary * EMPLOYER_TFP_RATE;
    const totalEmployerShare = employerFamilyAllowance + employerSocialBenefits + employerAmo + employerTfp;
    const totalContribution = totalEmployeeShare + totalEmployerShare;
    const netSalaryAfterCnss = salary - totalEmployeeShare;
    return {
      grossSalary: salary, cappedSalary: cappedSalary,
      employeeShare: { total: totalEmployeeShare, breakdown: { socialBenefits: employeeSocialBenefits, amo: employeeAmo, }, },
      employerShare: { total: totalEmployerShare, breakdown: { familyAllowance: employerFamilyAllowance, socialBenefits: employerSocialBenefits, amo: employerAmo, amoBase: employerAmoBase, amoSolidarity: employerAmoSolidarity, tfp: employerTfp, }, },
      totalContribution: totalContribution, netSalaryAfterCnss: netSalaryAfterCnss, fullName, cnssNumber, daysWorked, motif,
    };
  };
  
  const handleAddEmployee = () => setEmployees([...employees, { ...initialEmployee, id: nextId++ }]);
  const handleRemoveEmployee = (id: number) => setEmployees(employees.filter(emp => emp.id !== id));
  const handleUpdateEmployee = (id: number, field: keyof EmployeeInput, value: string) => setEmployees(employees.map(emp => emp.id === id ? { ...emp, [field]: value, error: undefined } : emp));

  const validateEmployees = (): boolean => {
    let allValid = true;
    const updatedEmployees = employees.map(emp => {
      let error: string | undefined = undefined;
      if (!emp.fullName.trim()) { error = 'Le nom est requis.';
      } else if (!emp.cnssNumber.trim()) { error = 'Le N° CNSS est requis.';
      } else if (!/^\d+$/.test(emp.cnssNumber.trim())) { error = 'Le N° CNSS ne doit contenir que des chiffres.';
      } else if (!emp.grossSalary.trim()) { error = 'Le salaire est requis.';
      } else {
        const salary = parseFloat(emp.grossSalary);
        if (isNaN(salary) || salary <= 0) { error = 'Le salaire doit être un nombre positif.';
        } else if (!emp.daysWorked.trim()) { error = 'Le nombre de jours est requis.';
        } else {
            const days = Number(emp.daysWorked);
            if (isNaN(days) || !Number.isInteger(days) || days < 0 || days > 31) { error = 'Les jours doivent être un entier entre 0 et 31.'; }
        }
      }
      if (error) allValid = false;
      return { ...emp, error };
    });
    setEmployees(updatedEmployees);
    return allValid;
  };

  const handleCalculate = () => {
    if (validateEmployees()) {
      const results = employees.map(emp => calculateCnss(parseFloat(emp.grossSalary), emp.fullName, emp.cnssNumber, parseInt(emp.daysWorked, 10), emp.motif));
      setBatchResults(results);
      if (results.length > 1) { setInfoBoxResult(calculateTotalResults(results));
      } else if (results.length === 1) { setInfoBoxResult(results[0]);
      } else { setInfoBoxResult(null); }
      setActiveView('results');
    }
  };

  const handleFileImport = (file: File) => {
    if (!file || file.type !== 'text/plain') return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
      const validMotifs = ['SO', 'DE', 'IT', 'IL', 'AT', 'CS', 'MS', 'MP'];
      const newEmployees: EmployeeInput[] = lines.map((line, index) => {
        const parts = line.split(',').map(p => p.trim());
        const [fullName, cnssNumber, salaryStr, daysStr, motifStr] = parts;
        let parsedMotif = '';
        if (motifStr && validMotifs.includes(motifStr.toUpperCase())) parsedMotif = motifStr.toUpperCase();
        return { id: nextId + index, fullName: fullName || '', cnssNumber: cnssNumber || '', grossSalary: salaryStr || '', daysWorked: daysStr || '', motif: parsedMotif };
      });
      nextId += lines.length;
      if(newEmployees.length > 0) {
        setEmployees(newEmployees); setBatchResults(null); setInfoBoxResult(null); setActiveView('newDeclaration');
      }
    };
    reader.readAsText(file);
  };
  
  const handleNewSimulation = () => {
    setBatchResults(null); setEmployees([]); setInfoBoxResult(null); setActiveView('dashboard');
  }

  const handleStartManualEntry = () => {
    setEmployees([{ ...initialEmployee, id: nextId++ }]); setInfoBoxResult(null); setActiveView('newDeclaration');
  };

  const handleProceedToPayment = () => setActiveView('payment');
  const handleConfirmPayment = () => setActiveView('success');
  const handleBackToResults = () => setActiveView('results');

  const handleAiExplain = async (result: CalculationResult) => {
    setSelectedEmployeeName(result.fullName || 'cet employé'); setIsModalOpen(true); setIsAiLoading(true); setModalExplanation(null);
    try {
      const explanation = await getExplanation(result); setModalExplanation(explanation);
    } catch (e) {
      console.error(e); setModalExplanation("Désolé, une erreur s'est produite lors de la génération de l'explication. Veuillez réessayer.");
    } finally { setIsAiLoading(false); }
  };
  
  const handleLogin = () => setIsAuthenticated(true);
  const handleLogout = () => {
    setIsAuthenticated(false);
    handleNewSimulation(); // Reset state for next session
  };

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch(activeView) {
      case 'dashboard':
      default:
        return <DashboardView onFileImport={handleFileImport} onManualEntry={handleStartManualEntry} />;
      case 'newDeclaration':
        return (
            <div>
                <Breadcrumb items={['Télé-Déclaration', 'Nouvelle Déclaration']} />
                <h1 className="text-2xl font-bold text-slate-800 mb-6">Nouvelle Déclaration de Salaires</h1>
                <EmployeeInputTable
                    employees={employees} onUpdateEmployee={handleUpdateEmployee} onAddEmployee={handleAddEmployee}
                    onRemoveEmployee={handleRemoveEmployee} onCalculate={handleCalculate} onStartOver={handleNewSimulation}
                    declarationPeriod={declarationPeriod} onSetDeclarationPeriod={setDeclarationPeriod}
                />
            </div>
        );
      case 'results':
        if (!batchResults) { handleNewSimulation(); return null; }
        return (
          <div>
            <Breadcrumb items={['Télé-Déclaration', 'Suivi de la Télédéclaration']} />
            <div className="bg-white p-6 rounded-lg shadow border border-slate-200/80 mb-6">
                 <h1 className="text-2xl font-bold text-slate-800">Suivi de la Télédéclaration</h1>
            </div>
            <BatchResultsDisplay 
              results={batchResults} onStartOver={() => setActiveView('newDeclaration')} onAiExplain={handleAiExplain}
              onProceedToPayment={handleProceedToPayment}
              declarationPeriod={declarationPeriod}
            />
            {infoBoxResult && <RatesInfo result={infoBoxResult} employeeCount={batchResults?.length} />}
          </div>
        );
      case 'payment':
        if (!infoBoxResult || !batchResults) { handleNewSimulation(); return null; }
        return (
             <div>
                <Breadcrumb items={['Télé-Paiement', 'Effectuer un paiement']} />
                 <h1 className="text-2xl font-bold text-slate-800 mb-6">Confirmation de Paiement</h1>
                <PaymentConfirmation 
                    result={infoBoxResult} employeeCount={batchResults.length}
                    onConfirm={handleConfirmPayment} onBack={handleBackToResults}
                    declarationPeriod={declarationPeriod}
                />
            </div>
        );
      case 'success':
         if (!infoBoxResult || !batchResults) { handleNewSimulation(); return null; }
        return (
             <div>
                <Breadcrumb items={['Télé-Paiement', 'Suivi des paiements']} />
                 <h1 className="text-2xl font-bold text-slate-800 mb-6">Reçu de Paiement</h1>
                <PaymentSuccess 
                    result={infoBoxResult} employeeCount={batchResults.length}
                    onNewSimulation={handleNewSimulation}
                    declarationPeriod={declarationPeriod}
                />
            </div>
        );
    }
  };
  
  return (
    <div className="flex h-screen bg-slate-100 text-slate-800 antialiased overflow-hidden">
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView} 
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      <div className="flex-1 flex flex-col w-full h-full overflow-hidden">
        <Header onLogout={handleLogout} onToggleMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 p-4 sm:p-6 scroll-smooth">
          <div className="max-w-7xl mx-auto pb-10">
            {renderContent()}
          </div>
        </main>
        <Footer />
      </div>
        
      <AiExplanationModal 
        isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
        explanation={modalExplanation} isLoading={isAiLoading}
        employeeName={selectedEmployeeName}
      />
    </div>
  );
}