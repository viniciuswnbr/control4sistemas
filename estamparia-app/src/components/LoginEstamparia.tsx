import { useState } from 'react';
import { CheckCircle2, Lock, Mail, Store } from 'lucide-react';
import { enviarLinkMagicoEstamparia } from '../services/estampariaStore';

export function LoginEstamparia() {
  const [nomeLoja, setNomeLoja] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [enviando, setEnviando] = useState<boolean>(false);
  const [enviado, setEnviado] = useState<boolean>(false);
  const [erro, setErro] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setEnviando(true);
    setErro(null);
    try {
      const { error } = await enviarLinkMagicoEstamparia(email, nomeLoja);
      if (error) {
        setErro(error);
      } else {
        setEnviado(true);
      }
    } catch {
      setErro('Não foi possível enviar o link agora. Tente novamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-lg p-6 space-y-5">
        <div className="space-y-1.5 text-center">
          <div className="mx-auto w-11 h-11 rounded-2xl bg-[#082F49] text-white flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#0284C7] pt-1">
            Control 4 Sistemas • OS Digital
          </p>
          <h1 className="text-xl font-extrabold text-[#082F49]">
            Acesso seguro da estamparia
          </h1>
          <p className="text-xs text-slate-500">
            Seus pedidos, clientes e caixa ficam protegidos na nuvem. Entre com link mágico — sem senha para decorar.
          </p>
        </div>

        {enviado ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-2">
            <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
            <p className="text-sm font-bold text-emerald-900">
              Link de acesso enviado!
            </p>
            <p className="text-xs text-emerald-800">
              Abra o e-mail <strong>{email}</strong> neste aparelho e toque no link para entrar. Você continuará logado automaticamente.
            </p>
            <button
              type="button"
              onClick={() => setEnviado(false)}
              className="mt-2 text-xs font-bold text-[#0284C7] hover:underline"
            >
              Usar outro e-mail
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <label className="block">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-slate-400" />
                Nome da loja (opcional no 1º acesso)
              </span>
              <input
                type="text"
                value={nomeLoja}
                onChange={(e) => setNomeLoja(e.target.value)}
                placeholder="Ex: Estamparia Faro"
                className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#082F49] placeholder:text-slate-400 focus:border-[#0284C7] focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                E-mail de acesso
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@suaestamparia.com.br"
                className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#082F49] placeholder:text-slate-400 focus:border-[#0284C7] focus:bg-white focus:outline-none"
              />
            </label>

            {erro && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">
                {erro}
              </div>
            )}

            <button
              type="submit"
              disabled={enviando}
              className="w-full rounded-xl bg-[#0284C7] hover:bg-[#0369a1] disabled:opacity-60 py-3 text-sm font-extrabold text-white transition cursor-pointer"
            >
              {enviando ? 'Enviando link...' : 'Receber link de acesso'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
