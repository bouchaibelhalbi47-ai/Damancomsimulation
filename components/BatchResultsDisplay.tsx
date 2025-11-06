
import React, { useRef, useState } from 'react';
import { CalculationResult } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';
import { PrintIcon } from './icons/PrintIcon';
import { PdfIcon } from './icons/PdfIcon';
import { FourGestionAcademyLogo } from './icons/FourGestionAcademyLogo';

interface BatchResultsDisplayProps {
  results: CalculationResult[];
  onStartOver: () => void;
  onAiExplain: (result: CalculationResult) => void;
  onProceedToPayment: () => void;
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

const BatchResultsDisplay: React.FC<BatchResultsDisplayProps> = ({ results, onStartOver, onAiExplain, onProceedToPayment, declarationPeriod }) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [isPdfLoading, setIsPdfLoading] = useState(false);

  const totals = results.reduce(
    (acc, result) => {
      acc.grossSalary += result.grossSalary;
      acc.cappedSalary += result.cappedSalary;
      // Employee share
      acc.employeeShare.total += result.employeeShare.total;
      acc.employeeShare.breakdown.socialBenefits += result.employeeShare.breakdown.socialBenefits;
      acc.employeeShare.breakdown.amo += result.employeeShare.breakdown.amo;
      // Employer share
      acc.employerShare.total += result.employerShare.total;
      acc.employerShare.breakdown.familyAllowance += result.employerShare.breakdown.familyAllowance;
      acc.employerShare.breakdown.socialBenefits += result.employerShare.breakdown.socialBenefits;
      acc.employerShare.breakdown.amoBase += result.employerShare.breakdown.amoBase;
      acc.employerShare.breakdown.amoSolidarity += result.employerShare.breakdown.amoSolidarity;
      acc.employerShare.breakdown.tfp += result.employerShare.breakdown.tfp;
      // Total contribution
      acc.totalContribution += result.totalContribution;
      return acc;
    },
    {
      grossSalary: 0,
      cappedSalary: 0,
      employeeShare: { total: 0, breakdown: { socialBenefits: 0, amo: 0 },},
      employerShare: { total: 0, breakdown: { familyAllowance: 0, socialBenefits: 0, amo: 0, amoBase: 0, amoSolidarity: 0, tfp: 0, }, },
      totalContribution: 0,
    }
  );

  const handleExportCsv = () => {
    const headers = [
      "Nom et Prénom", "N° CNSS", "Salaire Brut (MAD)", "Plafond Unitaire (MAD)",
      "PS Salariale (MAD)", "AMO Salariale (MAD)", "Total Part Salariale (MAD)",
      "PS Patronale (MAD)", "AMO Patronale (Base) (MAD)", "AMO Patronale (Solidaire) (MAD)", "AF Patronale (MAD)", "TFP Patronale (MAD)", "Total Part Patronale (MAD)",
      "Cotisation Totale (MAD)", "Salaire Net après CNSS (MAD)"
    ];
    const rows = results.map(r => [
      `"${r.fullName?.replace(/"/g, '""') || ''}"`,
      r.cnssNumber || '', r.grossSalary.toFixed(2), r.cappedSalary.toFixed(2),
      r.employeeShare.breakdown.socialBenefits.toFixed(2), r.employeeShare.breakdown.amo.toFixed(2), r.employeeShare.total.toFixed(2),
      r.employerShare.breakdown.socialBenefits.toFixed(2), r.employerShare.breakdown.amoBase.toFixed(2), r.employerShare.breakdown.amoSolidarity.toFixed(2), r.employerShare.breakdown.familyAllowance.toFixed(2), r.employerShare.breakdown.tfp.toFixed(2), r.employerShare.total.toFixed(2),
      r.totalContribution.toFixed(2), r.netSalaryAfterCnss.toFixed(2)
    ].join(","));
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "cnss_declaration_details.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
    if (!jspdf || !html2canvas) { alert("Les librairies PDF n'ont pas pu être chargées. Veuillez vérifier votre connexion internet et rafraîchir la page."); return; }
    const contentToCapture = printRef.current; if (!contentToCapture) return;
    setIsPdfLoading(true);
    const elementsToHide = contentToCapture.querySelectorAll('.no-print');
    elementsToHide.forEach(el => (el as HTMLElement).style.visibility = 'hidden');
    try {
      const canvas = await html2canvas(contentToCapture, { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff' });
      elementsToHide.forEach(el => (el as HTMLElement).style.visibility = 'visible');
      const imgData = canvas.toDataURL('image/png'); const { jsPDF } = jspdf;
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      const imgProps = pdf.getImageProperties(imgData); const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('declaration_cnss.pdf');
    } catch (error) {
      console.error("Erreur lors de la génération du PDF:", error);
      alert("Désolé, une erreur est survenue lors de la création du PDF. Veuillez réessayer.");
      elementsToHide.forEach(el => (el as HTMLElement).style.visibility = 'visible');
    } finally { setIsPdfLoading(false); }
  };

  return (
    <div ref={printRef} className="bg-white p-6 rounded-lg shadow border border-slate-200/80">
      <div className="flex flex-col sm:flex-row justify-between items-start mb-4 pb-4 border-b border-slate-200 gap-4">
        <div>
            <h2 className="text-xl font-bold text-slate-800">Détail de la Déclaration</h2>
            <p className="text-slate-500 mt-1 text-sm">
                {results.length} salariés pour la période <span className="font-semibold text-slate-600">{getMonthName(declarationPeriod.month)} {declarationPeriod.year}</span>. 
                État: <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">Prise en charge</span>
            </p>
        </div>
        <div className="shrink-0">
          <FourGestionAcademyLogo />
        </div>
      </div>
      <div className="flex justify-end mb-6 no-print">
        <button onClick={onProceedToPayment} className="bg-[#00A99D] text-white font-semibold py-2 px-4 rounded-md hover:bg-[#00877E] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00A99D] transition-all duration-200">
            Procéder au Paiement
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-700">
            <thead className="text-xs text-slate-600 uppercase bg-slate-50 border-b border-t border-slate-200">
                <tr>
                    <th rowSpan={2} scope="col" className="px-4 py-3 font-semibold align-middle">Salarié</th>
                    <th rowSpan={2} scope="col" className="px-4 py-3 font-semibold align-middle">N° CNSS</th>
                    <th rowSpan={2} scope="col" className="px-4 py-3 font-semibold text-right align-middle">Salaire Brut</th>
                    <th rowSpan={2} scope="col" className="px-4 py-3 font-semibold text-right align-middle">Plafond Unitaire</th>
                    <th colSpan={3} scope="colgroup" className="px-4 py-3 font-semibold text-center border-l border-r border-slate-200">Part Salariale</th>
                    <th colSpan={6} scope="colgroup" className="px-4 py-3 font-semibold text-center border-l border-r border-slate-200">Part Patronale</th>
                    <th rowSpan={2} scope="col" className="px-4 py-3 font-semibold text-right align-middle">Cotisation Totale</th>
                    <th rowSpan={2} scope="col" className="px-4 py-3 font-semibold text-center no-print align-middle">Actions</th>
                </tr>
                <tr>
                    <th scope="col" className="px-2 py-2 font-semibold text-right bg-slate-100 border-l border-slate-200" title="Prestations Sociales">PS</th>
                    <th scope="col" className="px-2 py-2 font-semibold text-right bg-slate-100" title="Assurance Maladie Obligatoire">AMO</th>
                    <th scope="col" className="px-2 py-2 font-semibold text-right bg-slate-200 border-r border-slate-200">Total</th>
                    <th scope="col" className="px-2 py-2 font-semibold text-right bg-slate-100 border-l border-slate-200" title="Prestations Sociales">PS</th>
                    <th scope="col" className="px-2 py-2 font-semibold text-right bg-slate-100" title="Assurance Maladie Obligatoire">AMO</th>
                    <th scope="col" className="px-2 py-2 font-semibold text-right bg-slate-100" title="AMO Solidarité">AMO Sol.</th>
                    <th scope="col" className="px-2 py-2 font-semibold text-right bg-slate-100" title="Allocations Familiales">AF</th>
                    <th scope="col" className="px-2 py-2 font-semibold text-right bg-slate-100" title="Taxe de Formation Professionnelle">TFP</th>
                    <th scope="col" className="px-2 py-2 font-semibold text-right bg-slate-200 border-r border-slate-200">Total</th>
                </tr>
            </thead>
            <tbody>
                {results.map((result, index) => (
                    <tr key={index} className="bg-white border-b border-slate-200 hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{result.fullName}</td>
                        <td className="px-4 py-3 text-slate-500">{result.cnssNumber}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatCurrency(result.grossSalary)}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatCurrency(result.cappedSalary)}</td>
                        
                        <td className="px-2 py-3 text-right font-mono border-l border-slate-200">{formatCurrency(result.employeeShare.breakdown.socialBenefits)}</td>
                        <td className="px-2 py-3 text-right font-mono">{formatCurrency(result.employeeShare.breakdown.amo)}</td>
                        <td className="px-2 py-3 text-right font-mono font-bold bg-slate-50 border-r border-slate-200">{formatCurrency(result.employeeShare.total)}</td>
                        
                        <td className="px-2 py-3 text-right font-mono border-l border-slate-200">{formatCurrency(result.employerShare.breakdown.socialBenefits)}</td>
                        <td className="px-2 py-3 text-right font-mono">{formatCurrency(result.employerShare.breakdown.amoBase)}</td>
                        <td className="px-2 py-3 text-right font-mono">{formatCurrency(result.employerShare.breakdown.amoSolidarity)}</td>
                        <td className="px-2 py-3 text-right font-mono">{formatCurrency(result.employerShare.breakdown.familyAllowance)}</td>
                        <td className="px-2 py-3 text-right font-mono">{formatCurrency(result.employerShare.breakdown.tfp)}</td>
                        <td className="px-2 py-3 text-right font-mono font-bold bg-slate-50 border-r border-slate-200">{formatCurrency(result.employerShare.total)}</td>

                        <td className="px-4 py-3 text-right font-mono font-bold">{formatCurrency(result.totalContribution)}</td>
                        
                        <td className="px-4 py-3 text-center no-print">
                            <button onClick={() => onAiExplain(result)} className="p-1.5 text-purple-600 hover:bg-purple-100 rounded-full transition-colors" title="Expliquer avec l'IA">
                                <SparklesIcon className="w-5 h-5" />
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
            {results.length > 1 && (
                <tfoot className="border-t-2 border-slate-300">
                    <tr className="bg-slate-50 font-bold text-slate-900">
                        <td className="px-4 py-3 text-left" colSpan={2}>Total Général</td>
                        <td className="px-4 py-3 text-right font-mono">{formatCurrency(totals.grossSalary)}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatCurrency(totals.cappedSalary)}</td>
                        <td className="px-2 py-3 text-right font-mono border-l border-slate-200">{formatCurrency(totals.employeeShare.breakdown.socialBenefits)}</td>
                        <td className="px-2 py-3 text-right font-mono">{formatCurrency(totals.employeeShare.breakdown.amo)}</td>
                        <td className="px-2 py-3 text-right font-mono bg-slate-200 border-r border-slate-200">{formatCurrency(totals.employeeShare.total)}</td>
                        <td className="px-2 py-3 text-right font-mono border-l border-slate-200">{formatCurrency(totals.employerShare.breakdown.socialBenefits)}</td>
                        <td className="px-2 py-3 text-right font-mono">{formatCurrency(totals.employerShare.breakdown.amoBase)}</td>
                        <td className="px-2 py-3 text-right font-mono">{formatCurrency(totals.employerShare.breakdown.amoSolidarity)}</td>
                        <td className="px-2 py-3 text-right font-mono">{formatCurrency(totals.employerShare.breakdown.familyAllowance)}</td>
                        <td className="px-2 py-3 text-right font-mono">{formatCurrency(totals.employerShare.breakdown.tfp)}</td>
                        <td className="px-2 py-3 text-right font-mono bg-slate-200 border-r border-slate-200">{formatCurrency(totals.employerShare.total)}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatCurrency(totals.totalContribution)}</td>
                        <td className="px-4 py-3 no-print"></td>
                    </tr>
                </tfoot>
            )}
        </table>
      </div>
       <div className="mt-6 flex flex-col sm:flex-row justify-between items-center no-print gap-4">
        <button onClick={onStartOver} className="text-[#00A99D] hover:underline font-medium text-sm">
           &larr; Revenir à la saisie
        </button>
        <div className="flex flex-wrap gap-2">
            <button onClick={handlePrint} className="flex items-center justify-center bg-white text-slate-600 border border-slate-300 font-semibold py-2 px-3 rounded-md hover:bg-slate-50 text-xs">
                <PrintIcon className="w-4 h-4 mr-1.5" />Imprimer
            </button>
            <button onClick={handleExportPdf} disabled={isPdfLoading} className="flex items-center justify-center bg-white text-slate-600 border border-slate-300 font-semibold py-2 px-3 rounded-md hover:bg-slate-50 text-xs disabled:opacity-70">
                {isPdfLoading ? '...' : <><PdfIcon className="w-4 h-4 mr-1.5" />PDF</>}
            </button>
            <button onClick={handleExportCsv} className="flex items-center justify-center bg-white text-slate-600 border border-slate-300 font-semibold py-2 px-3 rounded-md hover:bg-slate-50 text-xs">
                CSV
            </button>
        </div>
      </div>
    </div>
  );
};

export default BatchResultsDisplay;
