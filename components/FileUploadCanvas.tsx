
import React, { useState, useRef } from 'react';
import { UploadIcon } from './icons/UploadIcon';

interface DashboardActionsProps {
  onFileImport: (file: File) => void;
  onManualEntry: () => void;
}

const DashboardActions: React.FC<DashboardActionsProps> = ({ onFileImport, onManualEntry }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); };
  const handleDragIn = (e: React.DragEvent) => { handleDrag(e); if (e.dataTransfer.items && e.dataTransfer.items.length > 0) setIsDragging(true); };
  const handleDragOut = (e: React.DragEvent) => { handleDrag(e); setIsDragging(false); };
  const handleDrop = (e: React.DragEvent) => {
    handleDrag(e); setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileImport(e.dataTransfer.files[0]);
      e.dataTransfer.clearData();
    }
  };
  
  const handleSelectFileClick = () => fileInputRef.current?.click();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) { onFileImport(file); event.target.value = ''; }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow border border-slate-200/80">
        <h2 className="text-lg font-bold text-slate-800 mb-4">Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div 
                onDragEnter={handleDragIn} onDragLeave={handleDragOut} onDragOver={handleDrag} onDrop={handleDrop}
                className={`relative p-6 border-2 border-dashed rounded-lg transition-colors duration-200 flex flex-col items-center justify-center text-center ${isDragging ? 'border-sky-500 bg-sky-50' : 'border-slate-300 bg-slate-50'}`}
            >
                <UploadIcon className="w-10 h-10 text-slate-400 mb-3" />
                <p className="text-sm font-semibold text-slate-700">Glissez-déposez un fichier .txt</p>
                <p className="text-xs text-slate-500 mt-1">ou</p>
                <button
                    onClick={handleSelectFileClick}
                    className="mt-3 bg-white text-slate-700 border border-slate-300 font-semibold py-2 px-4 rounded-md hover:bg-slate-100 text-sm"
                >
                    Sélectionner un fichier
                </button>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".txt"/>
            </div>
            
            <div className="bg-slate-50 p-6 rounded-lg border border-slate-200 flex flex-col items-center justify-center text-center">
                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 text-slate-400 mb-3"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                 <p className="text-sm font-semibold text-slate-700">Saisir manuellement les salariés</p>
                 <p className="text-xs text-slate-500 mt-1">Ajoutez vos salariés un par un via un formulaire.</p>
                 <button
                    onClick={onManualEntry}
                    className="mt-3 bg-[#00A99D] text-white font-semibold py-2 px-4 rounded-md hover:bg-[#00877E] text-sm"
                >
                    Commencer la saisie
                </button>
            </div>
        </div>
        <p className="text-xs text-slate-500 mt-4 text-center">
            Format supporté : <strong>.txt</strong> avec chaque ligne contenant : Nom, N° CNSS, Salaire Brut, Jours, Motif (séparés par des virgules). Le motif est optionnel.
        </p>
    </div>
  );
};

export default DashboardActions;
