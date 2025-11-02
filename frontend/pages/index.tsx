import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import axios from 'axios';

interface RaffleStats {
  available_count: number;
  paid_count: number;
  total_count: number;
}

export default function Home() {
  const [stats, setStats] = useState<RaffleStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/raffle/stats`
        );
        setStats(response.data);
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  const progressPercentage = stats
    ? ((stats.paid_count / stats.total_count) * 100).toFixed(1)
    : 0;

  return (
    <>
      <Head>
        <title>Zafira Elegance 2007/2008 - Promoção Comercial</title>
        <meta
          name="description"
          content="Sorteio autorizado de Chevrolet Zafira Elegance 2007/2008. 7.000 números a R$ 12,00 cada."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur border-b border-cyan-500/20">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-amber-400 bg-clip-text text-transparent">
              🚗 Zafira Elegance
            </div>
            <nav className="hidden md:flex gap-6">
              <a href="#como-funciona" className="text-slate-300 hover:text-cyan-400 transition">
                Como Funciona
              </a>
              <a href="#regulamento" className="text-slate-300 hover:text-cyan-400 transition">
                Regulamento
              </a>
              <Link href="/comprar" className="px-6 py-2 bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold rounded-lg hover:shadow-lg hover:shadow-amber-500/50 transition">
                Comprar Agora
              </Link>
            </nav>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative py-20 px-4">
          <div className="max-w-6xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-black mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-amber-400 bg-clip-text text-transparent">
              Chevrolet Zafira Elegance
            </h1>
            <p className="text-2xl text-slate-300 mb-2">2007 | Modelo 2008</p>
            <p className="text-lg text-slate-400 mb-8">Placa: DUN4059</p>

            <div className="text-6xl my-12 animate-bounce">🚗</div>

            {/* Stats Grid */}
            <div className="grid md:grid-cols-3 gap-6 my-12">
              <div className="bg-slate-800/50 border border-cyan-500/30 rounded-lg p-6 backdrop-blur">
                <div className="text-slate-400 text-sm mb-2">NÚMEROS VENDIDOS</div>
                <div className="text-3xl font-bold text-cyan-400">
                  {loading ? '-' : stats?.paid_count.toLocaleString('pt-BR')}
                </div>
              </div>
              <div className="bg-slate-800/50 border border-cyan-500/30 rounded-lg p-6 backdrop-blur">
                <div className="text-slate-400 text-sm mb-2">DISPONÍVEIS</div>
                <div className="text-3xl font-bold text-amber-400">
                  {loading ? '-' : stats?.available_count.toLocaleString('pt-BR')}
                </div>
              </div>
              <div className="bg-slate-800/50 border border-cyan-500/30 rounded-lg p-6 backdrop-blur">
                <div className="text-slate-400 text-sm mb-2">RECEITA TOTAL</div>
                <div className="text-3xl font-bold text-green-400">
                  R$ {loading ? '-' : ((stats?.paid_count || 0) * 12).toLocaleString('pt-BR')}
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="my-8">
              <div className="flex justify-between text-slate-400 text-sm mb-2">
                <span>Progresso da Rifa</span>
                <span>{progressPercentage}%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-amber-500 transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col md:flex-row gap-4 justify-center mt-12">
              <Link
                href="/comprar"
                className="px-8 py-4 bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold rounded-lg hover:shadow-lg hover:shadow-amber-500/50 transition transform hover:scale-105"
              >
                🎯 Comprar Números Agora
              </Link>
              <a
                href="#regulamento"
                className="px-8 py-4 border-2 border-cyan-400 text-cyan-400 font-bold rounded-lg hover:bg-cyan-400/10 transition"
              >
                📋 Ver Regulamento
              </a>
            </div>
          </div>
        </section>

        {/* Como Funciona */}
        <section id="como-funciona" className="py-20 px-4 bg-slate-800/30">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-12 text-white">Como Funciona</h2>
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { num: '1', title: 'Escolha', desc: 'Selecione seus números' },
                { num: '2', title: 'Pague', desc: 'Pix, Cartão ou Boleto' },
                { num: '3', title: 'Confirme', desc: 'Receba seu comprovante' },
                { num: '4', title: 'Ganhe', desc: 'Acompanhe o sorteio' },
              ].map((step) => (
                <div
                  key={step.num}
                  className="bg-slate-800/50 border border-cyan-500/30 rounded-lg p-6 text-center backdrop-blur"
                >
                  <div className="text-4xl font-bold text-amber-400 mb-2">{step.num}</div>
                  <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-slate-400">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Regulamento */}
        <section id="regulamento" className="py-20 px-4">
          <div className="max-w-4xl mx-auto bg-slate-800/50 border border-cyan-500/30 rounded-lg p-8 backdrop-blur">
            <h2 className="text-3xl font-bold text-white mb-6">Informações Importantes</h2>
            <div className="space-y-4 text-slate-300">
              <p>
                ✅ <strong>Autorização SCPC:</strong> Certificado nº [AGUARDANDO]
              </p>
              <p>
                ✅ <strong>Total de Números:</strong> 7.000 (0001 a 7000)
              </p>
              <p>
                ✅ <strong>Valor Unitário:</strong> R$ 12,00
              </p>
              <p>
                ✅ <strong>Sorteio:</strong> Apuração pela Loteria Federal
              </p>
              <p>
                ✅ <strong>Transparência:</strong> Todos os dados públicos e auditáveis
              </p>
            </div>
            <div className="mt-8 flex gap-4">
              <Link href="/legal/regulamento" className="text-cyan-400 hover:text-cyan-300 underline">
                📄 Leia o Regulamento Completo
              </Link>
              <Link href="/legal/privacidade" className="text-cyan-400 hover:text-cyan-300 underline">
                🔒 Política de Privacidade
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-slate-900 border-t border-cyan-500/20 py-8 px-4 text-center text-slate-400">
          <p>&copy; 2025 Promoção Comercial Zafira Elegance. Todos os direitos reservados.</p>
          <p className="text-sm mt-2">Desenvolvido com transparência e conformidade legal.</p>
        </footer>
      </main>
    </>
  );
}
