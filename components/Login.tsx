import React, { useEffect, useState } from 'react';
import { UserIcon, GoogleIcon, AppleIcon } from './icons';

interface LoginProps {
  onLogin: (user: string, pass: string) => void;
  onRegister: (user: string, pass: string) => void;
  onSocialLogin: (provider: 'google' | 'apple') => void;
  onGoogleCredentialLogin: (credential: string) => void;
  error: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: { client_id: string; callback: (response: { credential: string }) => void }) => void;
          prompt: () => void;
        };
      };
    };
  }
}

const Login: React.FC<LoginProps> = ({ onLogin, onRegister, onSocialLogin, onGoogleCredentialLogin, error }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const [googleError, setGoogleError] = useState('');

  const googleClientId = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '';

  useEffect(() => {
    if (!googleClientId) {
      setGoogleError('Google OAuth não configurado: o botão fará login rápido local.');
      return;
    }

    const existingScript = document.getElementById('google-identity-services');
    if (existingScript) {
      setGoogleReady(!!window.google?.accounts?.id);
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-identity-services';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => setGoogleReady(true);
    script.onerror = () => setGoogleError('Não foi possível carregar o Google Identity Services.');
    document.body.appendChild(script);
  }, [googleClientId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegistering) {
      onRegister(username, password);
    } else {
      onLogin(username, password);
    }
  };

  const handleGoogleSignIn = () => {
    setGoogleError('');

    if (!googleClientId) {
      setGoogleError('Google OAuth não configurado. Entrando no modo rápido.');
      onSocialLogin('google');
      return;
    }

    if (!googleReady || !window.google?.accounts?.id) {
      setGoogleError('Google Sign-In indisponível no momento. Entrando no modo rápido.');
      onSocialLogin('google');
      return;
    }

    window.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: response => {
        if (!response.credential) {
          setGoogleError('O Google não retornou credenciais. Entrando no modo rápido.');
          onSocialLogin('google');
          return;
        }
        onGoogleCredentialLogin(response.credential);
      },
    });

    window.google.accounts.id.prompt();
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 p-4">
      <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-blue-600/40 blur-3xl" />
      <div className="absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-fuchsia-500/30 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-white/10 shadow-2xl backdrop-blur-xl lg:grid-cols-2">
        <section className="hidden flex-col justify-between bg-gradient-to-br from-blue-600 to-indigo-700 p-10 text-white lg:flex">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-100">Sistema inteligente</p>
            <h1 className="mt-4 text-4xl font-black leading-tight">Gestão de Volumes e Vendas em um só lugar</h1>
            <p className="mt-5 text-blue-100/90">Acompanhe clientes, pagamentos, volumes e PDV com uma interface mais atual e organizada.</p>
          </div>
          <p className="text-sm text-blue-100/90">Acesse sua conta para continuar.</p>
        </section>

        <section className="bg-white p-8 sm:p-10">
          <div className="mb-8 flex items-center gap-3">
            <div className="rounded-2xl bg-blue-100 p-3 text-blue-600">
              <UserIcon className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Bem-vindo</p>
              <h2 className="text-2xl font-bold text-slate-900">{isRegistering ? 'Criar conta' : 'Entrar na plataforma'}</h2>
            </div>
          </div>

          {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-center text-sm text-red-600">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Usuário
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                placeholder="Digite seu usuário"
                required
                autoFocus
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Senha
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                placeholder="Digite sua senha"
                required
              />
            </div>

            <button type="submit" className="w-full rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white transition hover:bg-slate-700">
              {isRegistering ? 'Registrar' : 'Entrar'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-3 text-slate-400">ou continue com</span>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <GoogleIcon className="h-5 w-5" />
              Entrar com Google
            </button>
            <button
              type="button"
              onClick={() => onSocialLogin('apple')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-black px-6 py-3 font-semibold text-white transition hover:bg-slate-800"
            >
              <AppleIcon className="h-5 w-5" />
              Entrar com Apple
            </button>
          </div>

          {googleError && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">{googleError}</p>}

          <div className="mt-6 text-center">
            <button onClick={() => setIsRegistering(!isRegistering)} className="text-sm font-medium text-blue-600 hover:underline">
              {isRegistering ? 'Já tem uma conta? Faça login' : 'Não tem uma conta? Cadastre-se'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Login;
