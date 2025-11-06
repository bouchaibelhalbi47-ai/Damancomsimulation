
import React, { useState } from 'react';
import { CalculationResult } from '../types';

interface PaymentConfirmationProps {
  result: CalculationResult;
  employeeCount: number;
  onConfirm: () => void;
  onBack: () => void;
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

const PaymentConfirmation: React.FC<PaymentConfirmationProps> = ({ result, employeeCount, onConfirm, onBack, declarationPeriod }) => {
  const [selectedMethod, setSelectedMethod] = useState('damancom');
  
  return (
    <div className="bg-white p-6 sm:p-8 rounded-lg shadow border border-slate-200/80 animate-fade-in">
      <h2 className="text-xl font-bold text-slate-800 mb-2">Récapitulatif de la Déclaration</h2>
      <p className="text-slate-500 mb-6 text-sm">Veuillez vérifier les montants avant de confirmer le paiement.</p>
      
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-4 mb-8">
        <div className="flex justify-between items-center">
          <span className="text-slate-600">Période de Déclaration</span>
          <span className="font-semibold text-slate-800">{getMonthName(declarationPeriod.month)} {declarationPeriod.year}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-600">Nombre de salariés</span>
          <span className="font-semibold text-slate-800">{employeeCount}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-600">Masse Salariale Brute</span>
          <span className="font-semibold text-slate-800 font-mono">{formatCurrency(result.grossSalary)}</span>
        </div>
        <hr className="border-slate-200" />
        <div className="flex justify-between items-center">
          <span className="text-slate-600">Total Cotisations Salariales</span>
          <span className="font-semibold text-slate-800 font-mono">{formatCurrency(result.employeeShare.total)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-600">Total Cotisations Patronales</span>
          <span className="font-semibold text-slate-800 font-mono">{formatCurrency(result.employerShare.total)}</span>
        </div>
        <hr className="border-t-2 border-dashed border-slate-300 my-4" />
        <div className="flex justify-between items-center text-lg">
          <span className="font-bold text-slate-900">Montant Total à Payer</span>
          <span className="font-bold text-[#00A99D] text-xl">{formatCurrency(result.totalContribution)}</span>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Méthode de Paiement</h3>
        <div className="space-y-3">
          {['damancom', 'virement', 'carte'].map(method => (
            <label key={method} className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${selectedMethod === method ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-200' : 'border-slate-300'}`}>
              <input 
                type="radio" name="paymentMethod" value={method}
                checked={selectedMethod === method} onChange={() => setSelectedMethod(method)}
                className="h-4 w-4 text-sky-600 border-slate-300 focus:ring-sky-500"
              />
              <span className="ml-3 font-medium text-slate-700">
                {method === 'damancom' && 'Paiement via DAMANCOM'}
                {method === 'virement' && 'Virement Bancaire'}
                {method === 'carte' && 'Carte Bancaire'}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-col sm:flex-row-reverse gap-3">
        <button
          onClick={onConfirm}
          className="w-full sm:w-auto bg-[#00A99D] text-white font-semibold py-2.5 px-6 rounded-md hover:bg-[#00877E] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00A99D] transition-all duration-200"
        >
          Confirmer le Paiement de {formatCurrency(result.totalContribution)}
        </button>
        <button
          onClick={onBack}
          className="w-full sm:w-auto bg-white text-slate-700 border border-slate-300 font-semibold py-2.5 px-4 rounded-md hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400 transition-all duration-200"
        >
          Retour
        </button>
      </div>
       <style>{`
        @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default PaymentConfirmation;
