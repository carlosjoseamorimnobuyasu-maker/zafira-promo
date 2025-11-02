import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import QRCode from 'qrcode.react';

interface CheckoutData {
  name: string;
  cpf: string;
  email: string;
  phone: string;
  quantity: number;
  paymentMethod: 'pix' | 'card' | 'boleto';
}

export default function Checkout() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CheckoutData>({
    name: '',
    cpf: '',
    email: '',
    phone: '',
    quantity: 1,
    paymentMethod: 'pix',
  });
  const [order, setOrder] = useState<any>(null);

  const totalPrice = formData.quantity * 12;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) : value,
    }));
  };

  const handlePaymentMethodChange = (method: 'pix' | 'card' | 'boleto') => {
    setFormData((prev) => ({ ...prev, paymentMethod: method }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      toast.error('Nome é obrigatório');
      return false;
    }
    if (formData.cpf.length < 11) {
      toast.error('CPF inválido');
      return false;
    }
    if (!formData.email.includes('@')) {
      toast.error('E-mail inválido');
      return false;
    }
    if (formData.phone.length < 10) {
      toast.error('Telefone inválido');
      return false;
    }
    if (formData.quantity < 1 || formData.quantity > 100) {
      toast.error('Quantidade deve ser entre 1 e 100');
      return false;
    }
    return true;
  };

  const handleCreateOrder = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/orders`,
        formData
      );
      setOrder(response.data);
      setStep(3);
      toast.success('Pedido criado com sucesso!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao criar pedido');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!order) return;

    setLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/payments/${formData.paymentMethod}`,
        { orderId: order.id }
      );

      if (formData.paymentMethod === 'pix') {
        setOrder({ ...order, pix_qr_code: response.data.qr_code });
        setStep(4);
      } else if (formData.paymentMethod === 'card') {
        window.location.href = response.data.checkout_url;
      } else if (formData.paymentMethod === 'boleto') {
        window.open(response.data.boleto_url, '_blank');
        setStep(5);
      }

      toast.success('Pagamento iniciado!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao processar pagamento');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Checkout - Zafira Elegance</title>
      </Head>

      <Toaster position="top-right" />

      <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-12 text-center">
            <Link href="/" className="text-cyan-400 hover:text-cyan-300 mb-4 inline-block">
              ← Voltar
            </Link>
            <h1 className="text-4xl font-bold text-white mb-2">Compre Seus Números</h1>
            <p className="text-slate-400">R$ 12,00 cada | Máximo 100 números por compra</p>
          </div>

          {/* Steps Indicator */}
          <div className="flex justify-between mb-12">
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className={`flex-1 h-2 mx-1 rounded-full transition ${
                  s <= step ? 'bg-cyan-500' : 'bg-slate-700'
                }`}
              />
            ))}
          </div>

          {/* Step 1: Dados Pessoais */}
          {step === 1 && (
            <div className="bg-slate-800/50 border border-cyan-500/30 rounded-lg p-8 backdrop-blur">
              <h2 className="text-2xl font-bold text-white mb-6">Seus Dados</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-300 mb-2">Nome Completo</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full bg-slate-700 border border-slate-600 rounded px-4 py-2 text-white placeholder-slate-400"
                    placeholder="João Silva"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-2">CPF</label>
                  <input
                    type="text"
                    name="cpf"
                    value={formData.cpf}
                    onChange={handleInputChange}
                    className="w-full bg-slate-700 border border-slate-600 rounded px-4 py-2 text-white placeholder-slate-400"
                    placeholder="000.000.000-00"
                    maxLength={14}
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-2">E-mail</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full bg-slate-700 border border-slate-600 rounded px-4 py-2 text-white placeholder-slate-400"
                    placeholder="seu@email.com"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-2">WhatsApp</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full bg-slate-700 border border-slate-600 rounded px-4 py-2 text-white placeholder-slate-400"
                    placeholder="(11) 99999-9999"
                  />
                </div>
              </div>
              <button
                onClick={() => setStep(2)}
                className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition"
              >
                Próximo →
              </button>
            </div>
          )}

          {/* Step 2: Quantidade e Pagamento */}
          {step === 2 && (
            <div className="bg-slate-800/50 border border-cyan-500/30 rounded-lg p-8 backdrop-blur">
              <h2 className="text-2xl font-bold text-white mb-6">Quantidade e Pagamento</h2>

              <div className="mb-8">
                <label className="block text-slate-300 mb-2">Quantos números deseja?</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  min="1"
                  max="100"
                  className="w-full bg-slate-700 border border-slate-600 rounded px-4 py-2 text-white"
                />
                <p className="text-amber-400 text-lg font-bold mt-4">
                  Total: R$ {totalPrice.toLocaleString('pt-BR')}
                </p>
              </div>

              <div className="mb-8">
                <label className="block text-slate-300 mb-4">Forma de Pagamento</label>
                <div className="space-y-3">
                  {[
                    { id: 'pix', label: '💳 Pix (Instantâneo)', desc: 'Confirma em segundos' },
                    { id: 'card', label: '💰 Cartão de Crédito', desc: 'Parcelado em até 12x' },
                    { id: 'boleto', label: '📋 Boleto', desc: 'Vencimento em 3 dias' },
                  ].map((method) => (
                    <label
                      key={method.id}
                      className={`flex items-center p-4 border rounded-lg cursor-pointer transition ${
                        formData.paymentMethod === method.id
                          ? 'border-cyan-500 bg-cyan-500/10'
                          : 'border-slate-600 hover:border-slate-500'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={formData.paymentMethod === method.id as any}
                        onChange={() => handlePaymentMethodChange(method.id as any)}
                        className="mr-3"
                      />
                      <div>
                        <div className="text-white font-bold">{method.label}</div>
                        <div className="text-slate-400 text-sm">{method.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 px-6 py-3 border-2 border-slate-600 text-white font-bold rounded-lg hover:border-slate-500 transition"
                >
                  ← Voltar
                </button>
                <button
                  onClick={handleCreateOrder}
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold rounded-lg hover:shadow-lg hover:shadow-amber-500/50 transition disabled:opacity-50"
                >
                  {loading ? 'Processando...' : 'Confirmar →'}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Confirmação */}
          {step === 3 && order && (
            <div className="bg-slate-800/50 border border-cyan-500/30 rounded-lg p-8 backdrop-blur">
              <h2 className="text-2xl font-bold text-white mb-6">Resumo do Pedido</h2>
              <div className="space-y-3 text-slate-300 mb-8">
                <p>
                  <strong>Pedido:</strong> {order.id}
                </p>
                <p>
                  <strong>Comprador:</strong> {formData.name}
                </p>
                <p>
                  <strong>Números:</strong> {formData.quantity}
                </p>
                <p className="text-lg text-amber-400 font-bold">
                  <strong>Total:</strong> R$ {totalPrice.toLocaleString('pt-BR')}
                </p>
              </div>

              <button
                onClick={handlePayment}
                disabled={loading}
                className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-green-500/50 transition disabled:opacity-50"
              >
                {loading ? 'Processando...' : '✅ Prosseguir para Pagamento'}
              </button>
            </div>
          )}

          {/* Step 4: Pix QR Code */}
          {step === 4 && order?.pix_qr_code && (
            <div className="bg-slate-800/50 border border-cyan-500/30 rounded-lg p-8 backdrop-blur text-center">
              <h2 className="text-2xl font-bold text-white mb-6">Escaneie o QR Code</h2>
              <div className="bg-white p-4 rounded-lg inline-block mb-6">
                <QRCode value={order.pix_qr_code} size={256} />
              </div>
              <p className="text-slate-300 mb-4">
                Ou copie a chave Pix: <code className="text-cyan-400">{order.pix_txid}</code>
              </p>
              <p className="text-slate-400 text-sm">
                Após confirmar o pagamento, você receberá um e-mail com seus números.
              </p>
            </div>
          )}

          {/* Step 5: Boleto */}
          {step === 5 && order?.boleto_url && (
            <div className="bg-slate-800/50 border border-cyan-500/30 rounded-lg p-8 backdrop-blur text-center">
              <h2 className="text-2xl font-bold text-white mb-6">Boleto Gerado</h2>
              <p className="text-slate-300 mb-6">
                Seu boleto foi gerado. Você será redirecionado em breve.
              </p>
              <a
                href={order.boleto_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-lg hover:shadow-lg transition"
              >
                📥 Baixar Boleto
              </a>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
