
import { GoogleGenAI } from "@google/genai";
import { CalculationResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

function formatCurrency(value: number) {
  return `${value.toFixed(2)} MAD`;
}

export async function getExplanation(results: CalculationResult): Promise<string> {
  const prompt = `
    En tant qu'expert en sécurité sociale marocaine, expliquez les cotisations CNSS suivantes de manière simple et claire pour un employé.
    Le calcul est basé sur un salaire brut mensuel de ${formatCurrency(results.grossSalary)}.
    Le plafond de la CNSS utilisé pour certains calculs est de ${formatCurrency(results.cappedSalary)}.

    Voici le détail du calcul :

    **Part Salariale (ce que l'employé paie) :**
    - Prestations Sociales (pension, maladie, IPE, etc.) : ${formatCurrency(results.employeeShare.breakdown.socialBenefits)}
    - Assurance Maladie Obligatoire (AMO) : ${formatCurrency(results.employeeShare.breakdown.amo)}
    - **Total Part Salariale : ${formatCurrency(results.employeeShare.total)}**

    **Part Patronale (ce que l'employeur paie) :**
    - Allocations Familiales : ${formatCurrency(results.employerShare.breakdown.familyAllowance)}
    - Prestations Sociales : ${formatCurrency(results.employerShare.breakdown.socialBenefits)}
    - Assurance Maladie Obligatoire (AMO) : ${formatCurrency(results.employerShare.breakdown.amoBase)}
    - Participation AMO Solidaire : ${formatCurrency(results.employerShare.breakdown.amoSolidarity)}
    - Taxe de Formation Professionnelle : ${formatCurrency(results.employerShare.breakdown.tfp)}
    - **Total Part Patronale : ${formatCurrency(results.employerShare.total)}**

    **Résumé :**
    - Salaire Brut : ${formatCurrency(results.grossSalary)}
    - Salaire Net après déductions CNSS (avant impôt sur le revenu) : ${formatCurrency(results.netSalaryAfterCnss)}
    - Coût total CNSS (employé + employeur) : ${formatCurrency(results.totalContribution)}

    Instructions pour votre réponse :
    1.  Adressez-vous directement à l'employé.
    2.  Expliquez brièvement à quoi sert chaque cotisation de la part salariale (AMO, Prestations Sociales). Pour les Prestations Sociales, mentionnez qu'elles couvrent la pension, l'assurance maladie de base, et l'indemnité pour perte d'emploi.
    3.  Mentionnez que l'employeur contribue également de manière significative.
    4.  Terminez par une note positive sur l'importance de ce système de protection sociale.
    5.  La réponse doit être en français, concise et facile à comprendre. Utilisez le format Markdown pour la mise en forme (titres, listes à puces, gras).
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get explanation from AI service.");
  }
}
