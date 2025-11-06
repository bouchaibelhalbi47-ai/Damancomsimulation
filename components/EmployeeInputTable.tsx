
import React from 'react';
import { EmployeeInput } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';
import { InfoIcon } from './icons/InfoIcon';

interface EmployeeInputTableProps {
  employees: EmployeeInput[];
  onUpdateEmployee: (id: number, field: keyof EmployeeInput, value: string) => void;
  onAddEmployee: () => void;
  onRemoveEmployee: (id: number) => void;
  onCalculate: () => void;
  onStartOver: () => void;
  declarationPeriod: { month: string; year: string };
  onSetDeclarationPeriod: (period: { month: string; year: string }) => void;
}

const EmployeeInputTable: React.FC<EmployeeInputTableProps> = ({
  employees,
  onUpdateEmployee,
  onAddEmployee,
  onRemoveEmployee,
  onCalculate,
  onStartOver,
  declarationPeriod,
  onSetDeclarationPeriod
}) => {
  const motifs = ['', 'SO', 'DE', 'IT', 'IL', 'AT', 'CS', 'MS', 'MP'];
  const motifLegend = `Légende des motifs :\n- SO: Salaire Ordinaire\n- DE: Dernier Emploi (IPE)\n- IT: Incapacité Temporaire\n- IL: Invalidité\n- AT: Accident de Travail\n- CS: Congé Spécial\n- MS: Maladie / Maternité\n- MP: Maladie Professionnelle`;

  const months = [
    { value: '01', label: 'Janvier' }, { value: '02', label: 'Février' }, { value: '03', label: 'Mars' },
    { value: '04', label: 'Avril' }, { value: '05', label: 'Mai' }, { value: '06', label: 'Juin' },
    { value: '07', label: 'Juillet' }, { value: '08', label: 'Août' }, { value: '09', label: 'Septembre' },
    { value: '10', label: 'Octobre' }, { value: '11', label: 'Novembre' }, { value: '12', label: 'Décembre' }
  ];

  const years = ['2026', '2025', '2024'];

  return (
    <div className="bg-white p-6 rounded-lg shadow border border-slate-200/80">
      <div className="border-b border-slate-200 pb-6 mb-6">
        <h3 className="text-base font-semibold text-slate-800 mb-3">Période de Déclaration</h3>
        <div className="flex flex-col sm:flex-row gap-4">
            <div>
                <label htmlFor="declaration-month" className="sr-only">Mois</label>
                <select 
                    id="declaration-month" 
                    value={declarationPeriod.month} 
                    onChange={(e) => onSetDeclarationPeriod({ ...declarationPeriod, month: e.target.value })}
                    className="w-full sm:w-auto p-2.5 border rounded-md transition-colors bg-white border-slate-300 focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                >
                    {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="declaration-year" className="sr-only">Année</label>
                <select 
                    id="declaration-year" 
                    value={declarationPeriod.year} 
                    onChange={(e) => onSetDeclarationPeriod({ ...declarationPeriod, year: e.target.value })}
                    className="w-full sm:w-auto p-2.5 border rounded-md transition-colors bg-white border-slate-300 focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                >
                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
            </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-slate-500">
            <tr>
              <th className="p-2 font-semibold">Nom & Prénom</th>
              <th className="p-2 font-semibold">N° CNSS</th>
              <th className="p-2 font-semibold">Salaire Brut (MAD)</th>
              <th className="p-2 font-semibold">Jours travaillés</th>
              <th className="p-2 font-semibold">
                <div className="flex items-center gap-1">
                  Motif
                  <span title={motifLegend} className="cursor-help">
                    <InfoIcon className="w-4 h-4 text-slate-400" />
                  </span>
                </div>
              </th>
              <th className="p-2 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id} className="border-t border-slate-200">
                <td className="p-2">
                  <input
                    type="text"
                    placeholder="Ex: Fatima Alaoui"
                    value={emp.fullName}
                    onChange={(e) => onUpdateEmployee(emp.id, 'fullName', e.target.value)}
                    className={`w-full p-2 border rounded-md transition-colors bg-white ${emp.error && emp.error.toLowerCase().includes('nom') ? 'border-red-400 ring-1 ring-red-400' : 'border-slate-300 focus:border-sky-500 focus:ring-1 focus:ring-sky-500'}`}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="text"
                    placeholder="Ex: 123456789"
                    value={emp.cnssNumber}
                    onChange={(e) => onUpdateEmployee(emp.id, 'cnssNumber', e.target.value)}
                    className={`w-full p-2 border rounded-md transition-colors bg-white ${emp.error && emp.error.includes('CNSS') ? 'border-red-400 ring-1 ring-red-400' : 'border-slate-300 focus:border-sky-500 focus:ring-1 focus:ring-sky-500'}`}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    placeholder="Ex: 8000"
                    min="0"
                    value={emp.grossSalary}
                    onChange={(e) => onUpdateEmployee(emp.id, 'grossSalary', e.target.value)}
                    className={`w-full p-2 border rounded-md transition-colors bg-white ${emp.error && emp.error.toLowerCase().includes('salaire') ? 'border-red-400 ring-1 ring-red-400' : 'border-slate-300 focus:border-sky-500 focus:ring-1 focus:ring-sky-500'}`}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    placeholder="Ex: 26"
                    min="0" max="31"
                    value={emp.daysWorked}
                    onChange={(e) => onUpdateEmployee(emp.id, 'daysWorked', e.target.value)}
                    className={`w-full p-2 border rounded-md transition-colors bg-white ${emp.error && emp.error.toLowerCase().includes('jours') ? 'border-red-400 ring-1 ring-red-400' : 'border-slate-300 focus:border-sky-500 focus:ring-1 focus:ring-sky-500'}`}
                  />
                </td>
                <td className="p-2">
                    <select
                        value={emp.motif}
                        onChange={(e) => onUpdateEmployee(emp.id, 'motif', e.target.value)}
                        className={`w-full p-2.5 border rounded-md transition-colors bg-white ${emp.error && emp.error.toLowerCase().includes('motif') ? 'border-red-400 ring-1 ring-red-400' : 'border-slate-300 focus:border-sky-500 focus:ring-1 focus:ring-sky-500'}`}
                        aria-label="Motif"
                    >
                        {motifs.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                </td>
                <td className="p-2 text-right">
                  <button
                    onClick={() => onRemoveEmployee(emp.id)}
                    disabled={employees.length <= 1}
                    className="p-2 text-slate-500 rounded-md hover:bg-red-100 hover:text-red-600 disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-slate-500 transition-colors"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {employees.some(e => e.error) && (
            <div className="text-red-700 text-sm mt-4 p-3 bg-red-50 rounded-lg border border-red-200">
                <p className="font-semibold mb-1">Erreurs de validation :</p>
                <ul className="list-disc list-inside">
                    {employees.filter(e => e.error).map((e, i) => <li key={i}>{`Ligne ${i+1}: ${e.error}`}</li>)}
                </ul>
            </div>
        )}
      </div>

      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <button
          onClick={onAddEmployee}
          className="flex items-center justify-center bg-white text-slate-700 border border-slate-300 font-semibold py-2 px-4 rounded-md hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400 transition-all duration-200"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Ajouter un salarié
        </button>
         <button
            onClick={onStartOver}
            className="flex items-center justify-center bg-white text-slate-700 border border-slate-300 font-semibold py-2 px-4 rounded-md hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400 transition-all duration-200"
          >
            Recommencer
        </button>
        <button
          onClick={onCalculate}
          className="sm:ml-auto w-full sm:w-auto bg-[#00A99D] text-white font-semibold py-2 px-6 rounded-md hover:bg-[#00877E] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00A99D] transition-all duration-200"
        >
          Calculer les cotisations
        </button>
      </div>
    </div>
  );
};

export default EmployeeInputTable;
