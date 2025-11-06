import React, { useRef, useState } from 'react';
import {
  SALARY_CAP, EMPLOYEE_SOCIAL_BENEFITS_RATE, EMPLOYEE_AMO_RATE,
  EMPLOYER_FAMILY_ALLOWANCE_RATE, EMPLOYER_SOCIAL_BENEFITS_RATE,
  EMPLOYER_AMO_BASE_RATE, EMPLOYER_AMO_SOLIDARITY_RATE, EMPLOYER_TFP_RATE
} from '../constants';
import { InfoIcon } from './icons/InfoIcon';
import { CalculationResult } from '../types';
import { PrintIcon } from './icons/PrintIcon';
import { PdfIcon } from './icons/PdfIcon';
import { FourGestionAcademyLogo } from './icons/FourGestionAcademyLogo';

const formatPercent = (rate: number | null) => rate === null ? '-' : `${(rate * 100).toFixed(2)}%`;
const formatCurrency = (value: number | null | undefined) => value === null || value === undefined ? '-' : value.toLocaleString('fr-MA', { style: 'currency', currency: 'MAD', minimumFractionDigits: 2 });

interface RatesInfoProps {
  result?: CalculationResult | null;
  employeeCount?: number;
}

const RatesInfo: React.FC<RatesInfoProps> = ({ result, employeeCount }) => {
  const isTotal = employeeCount && employeeCount > 1;
  const printRef = useRef<HTMLDivElement>(null);
  const [isPdfLoading, setIsPdfLoading] = useState(false);

  const ratesData = [
    { label: "Prestations Sociales (incl. IPE)", employeeRate: EMPLOYEE_SOCIAL_BENEFITS_RATE, employerRate: EMPLOYER_SOCIAL_BENEFITS_RATE, employeeAmount: result?.employeeShare.breakdown.socialBenefits, employerAmount: result?.employerShare.breakdown.socialBenefits, base: 'Salaire Plafonné', cap: SALARY_CAP, },
    { label: "Assurance Maladie Obligatoire (AMO)", employeeRate: EMPLOYEE_AMO_RATE, employerRate: EMPLOYER_AMO_BASE_RATE, employeeAmount: result?.employeeShare.breakdown.amo, employerAmount: result?.employerShare.breakdown.amoBase, base: 'Salaire Brut', cap: null, },
    { label: "Participation AMO Solidaire", employeeRate: null, employerRate: EMPLOYER_AMO_SOLIDARITY_RATE, employeeAmount: null, employerAmount: result?.employerShare.breakdown.amoSolidarity, base: 'Salaire Brut', cap: null, },
    { label: "Allocations Familiales", employeeRate: null, employerRate: EMPLOYER_FAMILY_ALLOWANCE_RATE, employeeAmount: null, employerAmount: result?.employerShare.breakdown.familyAllowance, base: 'Salaire Brut', cap: null, },
    { label: "Taxe de Formation Professionnelle", employeeRate: null, employerRate: EMPLOYER_TFP_RATE, employeeAmount: null, employerAmount: result?.employerShare.breakdown.tfp, base: 'Salaire Brut', cap: null, },
  ];

  const handlePrint = () => {
    const printableElement = printRef.current; if (!printableElement) return;

    const style = document.createElement('style');
    style.innerHTML = '@media print { @page { size: A4 landscape; } }';
    document.head.appendChild(style);

    const onAfterPrint = () => {
      printableElement.classList.remove('printable-area');
      document.head.removeChild(style);
      window.removeEventListener('afterprint', onAfterPrint);
    };

    window.addEventListener('afterprint', onAfterPrint);
    printableElement.classList.add('printable-area');
    window.print();
  };

  const handleExportPdf = async () => {
    const jspdf = (window as any).jspdf; const html2canvas = (window as any).html2canvas;
    if (!jspdf || !html2canvas) { alert("Les librairies PDF n'ont pas pu être chargées."); return; }
    const contentToCapture = printRef.current; if (!contentToCapture) return;
    setIsPdfLoading(true);
    const elementsToHide = contentToCapture.querySelectorAll('.no-print');
    elementsToHide.forEach(el => (el as HTMLElement).style.visibility = 'hidden');
    try {
      const canvas = await html2canvas(contentToCapture, { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff', });
      elementsToHide.forEach(el => (el as HTMLElement).style.visibility = 'visible');
      const imgData = canvas.toDataURL('image/png'); const { jsPDF } = jspdf;
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      const imgProps = pdf.getImageProperties(imgData); const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('details_cotisations_cnss.pdf');
    } catch (error) {
      console.error("Erreur PDF:", error); alert("Erreur lors de la création du PDF.");
      elementsToHide.forEach(el => (el as HTMLElement).style.visibility = 'visible');
    } finally { setIsPdfLoading(false); }
  };

  return (
    <div ref={printRef} className="mt-6 bg-white p-6 rounded-lg shadow border border-slate-200/80">
      <div className="flex flex-col sm:flex-row justify-between items-start mb-4 pb-4 border-b border-slate-200 gap-4">
        <div className="flex items-center gap-3">
          <InfoIcon className="w-6 h-6 text-sky-600"/>
          <h2 className="text-xl font-bold text-slate-800">
            {isTotal ? "Masse Totale des Cotisations (Base 2025)" : "Détail des Cotisations (Base 2025)"}
          </h2>
        </div>
        <div className="shrink-0">
           <FourGestionAcademyLogo />
        </div>
      </div>
      <div className="flex justify-end mb-6 no-print">
        <div className="flex flex-wrap gap-2">
            <button onClick={handlePrint} className="flex items-center justify-center bg-white text-slate-600 border border-slate-300 font-semibold py-2 px-3 rounded-md hover:bg-slate-50 text-xs">
                <PrintIcon className="w-4 h-4 mr-1.5" /> Imprimer
            </button>
            <button onClick={handleExportPdf} disabled={isPdfLoading} className="flex items-center justify-center bg-white text-slate-600 border border-slate-300 font-semibold py-2 px-3 rounded-md hover:bg-slate-50 text-xs disabled:opacity-70">
                {isPdfLoading ? '...' : <><PdfIcon className="w-4 h-4 mr-1.5" /> PDF</>}
            </button>
        </div>
      </div>
      
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
            <tr>
              <th className="py-3 px-4 text-left font-semibold">Nature des Prestations</th>
              <th className="py-3 px-4 text-center font-semibold">Taux Salarial</th>
              <th className="py-3 px-4 text-center font-semibold">Taux Patronal</th>
              <th className="py-3 px-4 text-center font-semibold">TAUX BPCM</th>
              <th className="py-3 px-4 text-right font-semibold">Montant Salarial</th>
              <th className="py-3 px-4 text-right font-semibold">Montant Patronal</th>
              <th className="py-3 px-4 text-right font-semibold">Total Ligne</th>
              <th className={`py-3 px-4 font-semibold ${isTotal ? 'text-right' : 'text-left'}`}>{isTotal ? 'Masse de Calcul (MAD)' : 'Base de Calcul'}</th>
              <th className="py-3 px-4 text-right font-semibold">{isTotal ? 'Plafond Unitaire (MAD)' : 'Plafond (MAD)'}</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {ratesData.map((item, index) => {
                const lineTotal = (item.employeeAmount || 0) + (item.employerAmount || 0);
                const totalRate = (item.employeeRate || 0) + (item.employerRate || 0);
                return (
                    <tr key={index} className="border-b border-slate-200/80 last:border-b-0">
                        <td className="py-3 px-4 text-slate-700">{item.label}</td>
                        <td className="py-3 px-4 text-slate-800 font-medium text-center">{formatPercent(item.employeeRate)}</td>
                        <td className="py-3 px-4 text-slate-800 font-medium text-center">{formatPercent(item.employerRate)}</td>
                        <td className="py-3 px-4 text-slate-900 font-bold text-center bg-slate-50">{formatPercent(totalRate > 0 ? totalRate : null)}</td>
                        <td className="py-3 px-4 text-slate-800 font-mono text-right">{formatCurrency(item.employeeAmount)}</td>
                        <td className="py-3 px-4 text-slate-800 font-mono text-right">{formatCurrency(item.employerAmount)}</td>
                        <td className="py-3 px-4 text-slate-900 font-mono font-bold text-right bg-slate-50">{formatCurrency(lineTotal > 0 ? lineTotal : null)}</td>
                        <td className={`py-3 px-4 text-slate-600 ${isTotal ? 'text-right' : 'text-left'}`}>
                        {isTotal && result ? (<span className="font-mono text-slate-800 font-medium">{formatCurrency(item.base === 'Salaire Plafonné' ? result.cappedSalary : result.grossSalary)}</span>) : (<span className={`px-2 py-0.5 text-xs rounded-full ${item.base === 'Salaire Plafonné' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>{item.base}</span>)}
                        </td>
                        <td className={`py-3 px-4 font-medium text-right ${item.cap ? 'text-slate-800' : 'text-slate-500'}`}>{formatCurrency(item.cap)}</td>
                    </tr>
                );
            })}
          </tbody>
          {result && (
            <tfoot className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-300">
                <tr>
                    <td className="py-3 px-4 text-left">Total Général</td>
                    <td className="py-3 px-4 text-center"></td>
                    <td className="py-3 px-4 text-center"></td>
                    <td className="py-3 px-4 text-center"></td>
                    <td className="py-3 px-4 font-mono text-right">{formatCurrency(result.employeeShare.total)}</td>
                    <td className="py-3 px-4 font-mono text-right">{formatCurrency(result.employerShare.total)}</td>
                    <td className="py-3 px-4 font-mono text-right">{formatCurrency(result.totalContribution)}</td>
                    <td className="py-3 px-4" colSpan={2}></td>
                </tr>
            </tfoot>
          )}
        </table>
      </div>
       <p className="text-xs text-slate-500 mt-6 text-center">
        Ces taux sont fournis à titre indicatif. Veuillez consulter les sources officielles de la CNSS pour des informations à jour.
      </p>
    </div>
  );
};

export default RatesInfo;