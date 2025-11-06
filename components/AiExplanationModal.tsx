import React from 'react';

interface AiExplanationModalProps {
  isOpen: boolean;
  onClose: () => void;
  explanation: string | null;
  isLoading: boolean;
  employeeName: string;
}

const AiExplanationModal: React.FC<AiExplanationModalProps> = ({ isOpen, onClose, explanation, isLoading, employeeName }) => {
  if (!isOpen) return null;

  const renderContent = () => {
    if (!explanation) return null;

    let htmlContent = explanation
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/(\r\n|\n|\r)/g, '<br />')
      .replace(/<br \/>- /g, '<br />&bull; ');

    htmlContent = htmlContent.replace(/<br \/>(\d+)\. /g, (match, number) => `<br /><div class="flex items-start"><span class="mr-2 font-semibold">${number}.</span><span>`);
    htmlContent = htmlContent.replace(/(<br \/>(?!<div))/g, '</span></div>$1');
    if (explanation.match(/^\d+\. /)) {
        htmlContent = `<div class="flex items-start"><span class="mr-2 font-semibold">${explanation.charAt(0)}.</span><span>` + htmlContent.substring(3);
    }
    
    const openDivs = (htmlContent.match(/<div/g) || []).length;
    const closeDivs = (htmlContent.match(/<\/div>/g) || []).length;
    for(let i=0; i < openDivs - closeDivs; i++){
        htmlContent += '</span></div>';
    }

    return <div className="prose prose-slate max-w-none" dangerouslySetInnerHTML={{ __html: htmlContent }} />;
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4 transition-opacity"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col transform transition-transform scale-95 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800">Explication IA pour {employeeName}</h2>
          <p className="text-sm text-slate-500">Généré par Gemini</p>
        </header>
        
        <main className="p-6 overflow-y-auto">
          {isLoading && (
            <div className="flex items-center space-x-3 text-slate-600">
              <div className="w-5 h-5 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin"></div>
              <p>Rédaction de l'explication personnalisée...</p>
            </div>
          )}
          {explanation && !isLoading && (
            <div className="text-slate-700 leading-relaxed space-y-4">
              {renderContent()}
            </div>
          )}
        </main>

        <footer className="p-4 bg-slate-50 border-t border-slate-200 text-right rounded-b-2xl">
          <button
            onClick={onClose}
            className="bg-slate-200 text-slate-800 font-semibold py-2 px-4 rounded-lg hover:bg-slate-300 focus:outline-none focus:ring-4 focus:ring-slate-300/50 transition-colors"
          >
            Fermer
          </button>
        </footer>
      </div>
      {/* Fix: The `jsx` prop on the <style> tag is a Next.js feature and is not supported in this project. Using a standard <style> tag instead. */}
      <style>{`
        @keyframes scale-in {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-scale-in {
          animation: scale-in 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default AiExplanationModal;