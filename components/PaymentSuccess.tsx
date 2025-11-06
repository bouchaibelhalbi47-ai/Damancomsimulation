
import React, { useRef, useState } from 'react';
import { CalculationResult } from '../types';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { PrintIcon } from './icons/PrintIcon';
import { PdfIcon } from './icons/PdfIcon';
import { FourGestionAcademyLogo } from './icons/FourGestionAcademyLogo';

interface PaymentSuccessProps {
  result: CalculationResult;
  employeeCount: number;
  onNewSimulation: () => void;
  declarationPeriod: { month: string, year: string };
}

const formatCurrency = (value: number) => {
    return value.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD', minimumFractionDigits: 2 });
};

const getMonthName = (month: string) => {
    const date = new Date();
    date.setMonth(parseInt(month, 10) - 1);
    const monthName = date.toLocaleString('fr-FR', { month: 'long' });
    return monthName.charAt(0).toUpperCase() + monthName.slice(1);
};


const CnssReceiptLogo = () => (
    <svg height="40" viewBox="0 0 50 40" xmlns="http://www.w3.org/2000/svg">
    <path fill="#0F1A3E" d="M25,0C11.2,0,0,11.2,0,25s11.2,25,25,25s25-11.2,25-25S38.8,0,25,0z M25,45C13.9,45,5,36.1,5,25S13.9,5,25,5 s20,8.9,20,20S36.1,45,25,45z" />
    <path fill="#0F1A3E" d="M25,10c-8.3,0-15,6.7-15,15s6.7,15,15,15s15-6.7,15-15S33.3,10,25,10z M25,35c-5.5,0-10-4.5-10-10s4.5-10,10-10 s10,4.5,10,10S30.5,35,25,35z" />
    <text x="5" y="32" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="bold" fill="white">
      <tspan fill="#FFFFFF">CNSS</tspan>
    </text>
  </svg>
);


const PaymentSuccess: React.FC<PaymentSuccessProps> = ({ result, employeeCount, onNewSimulation, declarationPeriod }) => {
    const printRef = useRef<HTMLDivElement>(null);
    const [isPdfLoading, setIsPdfLoading] = useState(false);
    const transactionId = `TXN-${new Date().getTime()}`;
    const transactionDate = new Date().toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short'});

    const handleDownloadPdfReceipt = async () => {
      const jspdf = (window as any).jspdf; const html2canvas = (window as any).html2canvas;
      if (!jspdf || !html2canvas) { alert("Les librairies PDF n'ont pas pu être chargées."); return; }
      const contentToCapture = printRef.current; if (!contentToCapture) return;
      setIsPdfLoading(true);
      try {
        const canvas = await html2canvas(contentToCapture, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
        const imgData = canvas.toDataURL('image/png'); const { jsPDF } = jspdf;
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save('recu_paiement_cnss.pdf');
      } catch (error) {
        console.error("Erreur PDF:", error); alert("Erreur lors de la création du PDF.");
      } finally { setIsPdfLoading(false); }
    };

    const handlePrint = () => {
      const printableElement = printRef.current; if (!printableElement) return;
      const onAfterPrint = () => { printableElement.classList.remove('printable-area'); window.removeEventListener('afterprint', onAfterPrint); };
      window.addEventListener('afterprint', onAfterPrint);
      printableElement.classList.add('printable-area');
      window.print();
    };


  return (
    <div className="flex flex-col items-center gap-6 animate-fade-in">
        <div ref={printRef} className="bg-white p-8 sm:p-10 rounded-lg shadow border border-slate-200/80 w-full max-w-3xl">
            <header className="flex flex-col sm:flex-row justify-between items-start pb-8 border-b border-slate-200 gap-4">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                    <FourGestionAcademyLogo />
                    <CnssReceiptLogo /> 
                </div>
                <div className="text-left sm:text-right">
                    <h2 className="text-2xl font-bold text-slate-900">Reçu de Paiement</h2>
                    <p className="text-sm text-slate-500 mt-1">ID: <span className="font-medium text-slate-700">{transactionId}</span></p>
                    <p className="text-sm text-slate-500">Date: <span className="font-medium text-slate-700">{transactionDate}</span></p>
                </div>
            </header>
            <main className="py-8">
                <div className="text-center mb-8">
                    <div className="inline-block bg-green-100 rounded-full p-3 mb-4">
                        <CheckCircleIcon className="w-10 h-10 text-green-600" />
                    </div>
                    <h1 className="text-xl font-bold text-slate-800">Paiement Effectué avec Succès</h1>
                    <p className="text-slate-600 mt-2 max-w-lg mx-auto">Votre déclaration de cotisations CNSS a été traitée et le paiement a été enregistré.</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 text-left space-y-4 max-w-2xl mx-auto">
                    <h3 className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-3 mb-4">Résumé de la Déclaration</h3>
                    <div className="flex justify-between items-center"><span className="text-slate-600">Période Déclarée</span><span className="font-semibold text-slate-800">{getMonthName(declarationPeriod.month)} {declarationPeriod.year}</span></div>
                    <div className="flex justify-between items-center"><span className="text-slate-600">Nombre de salariés</span><span className="font-semibold text-slate-800">{employeeCount}</span></div>
                    <div className="flex justify-between items-center"><span className="text-slate-600">Masse Salariale Brute</span><span className="font-semibold text-slate-800 font-mono">{formatCurrency(result.grossSalary)}</span></div>
                    <div className="flex justify-between items-center"><span className="text-slate-600">Total Cotisations</span><span className="font-semibold text-slate-800 font-mono">{formatCurrency(result.totalContribution)}</span></div>
                    <div className="border-t border-slate-200 my-3"></div>
                    <div className="flex justify-between items-center text-lg"><span className="font-bold text-slate-900">Montant Total Payé</span><span className="font-bold text-green-600 text-xl">{formatCurrency(result.totalContribution)}</span></div>
                </div>
            </main>
            <footer className="pt-8 border-t border-slate-200 text-center text-xs text-slate-500">
                <p>Ce document est un reçu de paiement et ne remplace pas les documents officiels de la CNSS.</p>
            </footer>
        </div>
      
      <div className="flex flex-col sm:flex-row justify-center gap-3 w-full max-w-3xl no-print">
         <button onClick={handlePrint} className="flex items-center justify-center w-full sm:w-auto bg-white text-slate-700 border border-slate-300 font-semibold py-2.5 px-4 rounded-md hover:bg-slate-50">
          <PrintIcon className="w-5 h-5 mr-2" /> Imprimer le Reçu
        </button>
        <button onClick={handleDownloadPdfReceipt} disabled={isPdfLoading} className="flex items-center justify-center w-full sm:w-auto bg-white text-slate-700 border border-slate-300 font-semibold py-2.5 px-4 rounded-md hover:bg-slate-50 disabled:opacity-70">
          {isPdfLoading ? '...' : <><PdfIcon className="w-5 h-5 mr-2" />Télécharger (PDF)</>}
        </button>
        <button onClick={onNewSimulation} className="w-full sm:w-auto bg-[#00A99D] text-white font-semibold py-2.5 px-6 rounded-md hover:bg-[#00877E]">
          Nouvelle Simulation
        </button>
      </div>
      <style>{`
        @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default PaymentSuccess;
