import React, { useState } from 'react';

const CnssLogo = () => (
  <svg height="40" viewBox="0 0 50 40" xmlns="http://www.w3.org/2000/svg">
    <path fill="#00A9E0" d="M25,0C11.2,0,0,11.2,0,25s11.2,25,25,25s25-11.2,25-25S38.8,0,25,0z M25,45C13.9,45,5,36.1,5,25S13.9,5,25,5 s20,8.9,20,20S36.1,45,25,45z" />
    <path fill="#00A9E0" d="M25,10c-8.3,0-15,6.7-15,15s6.7,15,15,15s15-6.7,15-15S33.3,10,25,10z M25,35c-5.5,0-10-4.5-10-10s4.5-10,10-10 s10,4.5,10,10S30.5,35,25,35z" />
    <text x="5" y="32" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="bold" fill="white">
      <tspan fill="#FFFFFF">CNSS</tspan>
    </text>
  </svg>
);

const SpinnerIcon = () => (
    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);


interface LoginScreenProps {
  onLogin: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('ADMIN');
  const [password, setPassword] = useState('ADMIN');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate network delay for realism
    setTimeout(() => {
        if (username === 'ADMIN' && password === 'ADMIN') {
            onLogin();
        } else {
            setError('Identifiant ou mot de passe incorrect.');
            setIsLoading(false);
        }
    }, 1000);
  };

  const handleFeatureNotAvailable = (e: React.MouseEvent) => {
    e.preventDefault();
    alert("Cette fonctionnalité n'est pas disponible dans le simulateur.");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 px-4">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-xl shadow-lg">
        <div className="flex flex-col items-center">
            <CnssLogo />
            <h2 className="mt-6 text-2xl font-bold text-center text-slate-900">
                Authentification DAMANCOM
            </h2>
            <p className="mt-2 text-sm text-center text-slate-600">
                Connectez-vous à votre espace affilié.
            </p>
            <div className="mt-3 px-3 py-2 bg-blue-50 border border-blue-100 rounded text-xs text-center text-blue-800 w-full">
               <strong>Démonstration Publique</strong><br/>
               Cliquez simplement sur "Se connecter" pour accéder.
            </div>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="space-y-4 rounded-md shadow-sm">
            <div>
              <label htmlFor="username" className="sr-only">Identifiant</label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                className="relative block w-full px-3 py-3 text-sm placeholder-slate-500 border rounded-md appearance-none border-slate-300 text-slate-900 focus:outline-none focus:ring-sky-500 focus:border-sky-500 focus:z-10 disabled:bg-slate-50"
                placeholder="Identifiant"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div>
              <label htmlFor="password-input" className="sr-only">Mot de passe</label>
              <input
                id="password-input"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="relative block w-full px-3 py-3 text-sm placeholder-slate-500 border rounded-md appearance-none border-slate-300 text-slate-900 focus:outline-none focus:ring-sky-500 focus:border-sky-500 focus:z-10 disabled:bg-slate-50"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>
          
          {error && <p className="text-sm text-red-600 text-center">{error}</p>}

          <div className="flex items-center justify-between text-sm">
             <a href="#" onClick={handleFeatureNotAvailable} className="font-medium text-sky-600 hover:text-sky-500">
                Identifiant oublié ?
              </a>
            <a href="#" onClick={handleFeatureNotAvailable} className="font-medium text-sky-600 hover:text-sky-500">
                Mot de passe oublié ?
            </a>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="relative flex justify-center w-full px-4 py-3 text-sm font-semibold text-white bg-[#00A99D] rounded-md group hover:bg-[#00877E] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00A99D] transition-all disabled:bg-slate-400 disabled:cursor-not-allowed"
            >
              {isLoading && <SpinnerIcon />}
              {isLoading ? 'Connexion...' : 'Se connecter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginScreen;