import React, { useState } from 'react';
import { UserIcon, GoogleIcon, AppleIcon } from './icons';

interface LoginProps {
  onLogin: (user: string, pass: string) => void;
  onRegister: (user: string, pass: string) => void;
  onSocialLogin: (provider: 'google' | 'apple') => void;
  error: string;
}

const Login: React.FC<LoginProps> = ({ onLogin, onRegister, onSocialLogin, error }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegistering) {
      onRegister(username, password);
    } else {
      onLogin(username, password);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center items-center gap-3 mb-8">
            <UserIcon className="w-10 h-10 text-blue-600" />
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                Gestão de Volumes
            </h1>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-center text-slate-800 dark:text-slate-200 mb-6">
            {isRegistering ? 'Criar Conta' : 'Login'}
          </h2>
          {error && <p className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 p-3 rounded-lg text-center mb-4 text-sm">{error}</p>}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Usuário
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                placeholder="Digite seu usuário"
                required
                autoFocus
              />
            </div>
            <div>
              <label htmlFor="password"className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Senha
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                placeholder="Digite sua senha"
                required
              />
            </div>
            <button type="submit" className="w-full px-6 py-3 rounded-lg text-white bg-blue-600 hover:bg-blue-700 font-semibold transition shadow-md hover:shadow-lg">
                {isRegistering ? 'Registrar' : 'Entrar'}
            </button>
          </form>

            <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-300 dark:border-slate-600"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                    OU
                </span>
                </div>
            </div>
            
            <div className="space-y-3">
                <button 
                    type="button" 
                    onClick={() => onSocialLogin('google')}
                    className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-lg bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 font-semibold transition"
                >
                    <GoogleIcon className="w-5 h-5" />
                    Entrar com Google
                </button>
                <button 
                    type="button" 
                    onClick={() => onSocialLogin('apple')}
                    className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-lg bg-black text-white hover:bg-gray-800 font-semibold transition"
                >
                    <AppleIcon className="w-5 h-5" />
                    Entrar com Apple
                </button>
            </div>


          <div className="mt-6 text-center">
            <button
                onClick={() => setIsRegistering(!isRegistering)}
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
                {isRegistering ? 'Já tem uma conta? Faça login' : 'Não tem uma conta? Cadastre-se'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;