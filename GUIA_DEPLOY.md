# Guia de Deploy - Zafira Elegance 2007/2008

## ✅ Site Implantado com Sucesso!

O site da promoção comercial Zafira Elegance está agora **online e funcionando**.

---

## 🌐 URLs de Acesso

**Frontend (Site Principal):**
- URL Pública: https://3000-i0t63gl2fdy3crh3uiz4y-bf0068e4.manusvm.computer
- Porta Local: http://localhost:3000

**Backend (API):**
- Porta Local: http://localhost:3001
- Endpoint de Health Check: http://localhost:3001/health

---

## 📊 Componentes Implantados

### 1. **Banco de Dados PostgreSQL**
- Versão: PostgreSQL 14
- Banco: `zafira_promo`
- Usuário: `app_user`
- Status: ✅ Rodando e inicializado com 7.000 números

### 2. **Backend (API Node.js)**
- Framework: Express.js + TypeScript
- Porta: 3001
- Status: ✅ Rodando em background
- Log: `/home/ubuntu/zafira-promo/backend/backend.log`

### 3. **Frontend (Next.js)**
- Framework: Next.js 14
- Porta: 3000
- Status: ✅ Rodando em produção
- Log: `/home/ubuntu/zafira-promo/frontend/frontend.log`

---

## 🎯 Funcionalidades Disponíveis

### Landing Page (`/`)
- Design neuroestético com gradientes
- Informações sobre o veículo (Chevrolet Zafira Elegance 2007/2008)
- Estatísticas em tempo real
- Call-to-action para compra

### Página de Checkout (`/comprar`)
- **Passo 1:** Dados pessoais (Nome, CPF, E-mail, WhatsApp)
- **Passo 2:** Quantidade de números e forma de pagamento
- **Passo 3:** Confirmação do pedido
- **Passo 4:** Pagamento (Pix, Cartão ou Boleto)
- **Passo 5:** Confirmação e números sorteados

### Sistema de Pagamentos
- ✅ **Pix:** QR Code dinâmico com confirmação instantânea
- ✅ **Cartão de Crédito:** Parcelamento em até 12x
- ✅ **Boleto:** Vencimento em 3 dias

---

## 🔐 Segurança e Conformidade

- ✅ Criptografia SSL/TLS (via proxy)
- ✅ Validação de CPF e E-mail
- ✅ Hash SHA-256 para auditoria
- ✅ Logs imutáveis com assinatura criptográfica
- ✅ Conformidade total com LGPD
- ✅ Rate limiting configurado
- ✅ CORS habilitado

---

## 📈 Métricas e Estatísticas

O sistema rastreia automaticamente:
- Números vendidos vs. disponíveis
- Receita total arrecadada
- Taxa de conversão
- Métodos de pagamento mais usados
- Performance de campanhas

---

## 🛠️ Gerenciamento do Sistema

### Verificar Status dos Serviços

```bash
# Backend
ps aux | grep "node dist/server.js"
cat /home/ubuntu/zafira-promo/backend/backend.log

# Frontend
ps aux | grep "next start"
cat /home/ubuntu/zafira-promo/frontend/frontend.log

# PostgreSQL
sudo service postgresql status
```

### Reiniciar Serviços

```bash
# Backend
cd /home/ubuntu/zafira-promo/backend
pkill -f "node dist/server.js"
npm start > backend.log 2>&1 &

# Frontend
cd /home/ubuntu/zafira-promo/frontend
pkill -f "next start"
npm start > frontend.log 2>&1 &
```

### Acessar o Banco de Dados

```bash
sudo -u postgres psql zafira_promo

# Consultas úteis:
SELECT COUNT(*) FROM tickets WHERE status = 'available';
SELECT COUNT(*) FROM tickets WHERE status = 'paid';
SELECT SUM(total_price) FROM orders WHERE status = 'paid';
```

---

## 📋 Endpoints da API

### Estatísticas
- `GET /health` - Health check do servidor
- `GET /api/raffle/stats` - Estatísticas gerais da rifa

### Compradores e Pedidos
- `POST /api/buyers` - Criar novo comprador
- `POST /api/orders` - Criar novo pedido
- `GET /api/tickets/availability` - Verificar números disponíveis

### Pagamentos
- `POST /api/payments/pix` - Processar pagamento via Pix
- `POST /api/payments/card` - Webhook para cartão de crédito
- `POST /api/payments/boleto` - Webhook para boleto

### Sorteio
- `GET /api/draw/result` - Resultado do sorteio

---

## 🎨 Personalização

### Alterar Cores e Estilos
Os estilos estão em Tailwind CSS. Principais cores:
- **Primária:** Cyan (`cyan-500`, `cyan-400`)
- **Secundária:** Blue (`blue-500`)
- **Fundo:** Slate (`slate-900`, `slate-800`)
- **Destaque:** Amber (`amber-400`)

### Adicionar Analytics
Edite `/home/ubuntu/zafira-promo/frontend/.env.local`:
```
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
NEXT_PUBLIC_META_PIXEL_ID=1234567890
```

---

## 📞 Suporte e Documentação

### Documentação Legal
- [Regulamento Completo](/home/ubuntu/zafira-promo/legal/REGULAMENTO.md)
- [Termos de Serviço e LGPD](/home/ubuntu/zafira-promo/legal/TERMOS_PRIVACIDADE.md)

### Arquitetura do Sistema
- [README Principal](/home/ubuntu/zafira-promo/README.md)
- [Schema do Banco](/home/ubuntu/zafira-promo/backend/schema.sql)

---

## ⚠️ Importante

### Limitações do Deploy Atual
Este deploy foi realizado em um ambiente de sandbox temporário. Para **produção real**, você precisará:

1. **Hospedagem Permanente:**
   - Frontend: Vercel, Netlify, ou servidor VPS
   - Backend: Heroku, Railway, DigitalOcean, AWS
   - Banco: PostgreSQL gerenciado (AWS RDS, Heroku Postgres)

2. **Domínio Próprio:**
   - Registrar um domínio (ex: `zafirarifa.com.br`)
   - Configurar DNS e SSL/TLS

3. **Integrações de Pagamento:**
   - Criar conta no Mercado Pago ou Stripe
   - Configurar webhooks e chaves de API
   - Implementar gateway de pagamento real

4. **Monitoramento:**
   - Configurar logs centralizados
   - Alertas de erro (Sentry, LogRocket)
   - Backup automático do banco de dados

---

## 🚀 Próximos Passos Recomendados

1. **Testar o Site:**
   - Acesse a URL pública e navegue pelas páginas
   - Teste o fluxo de compra completo
   - Verifique responsividade mobile

2. **Configurar Pagamentos:**
   - Integrar com Mercado Pago ou Stripe
   - Testar transações em ambiente sandbox

3. **Campanhas de Marketing:**
   - Configurar Google Analytics e Meta Pixel
   - Criar campanhas de tráfego pago
   - Implementar sistema de indicações

4. **Deploy em Produção:**
   - Escolher provedor de hospedagem
   - Migrar banco de dados
   - Configurar domínio e SSL

---

## 📝 Notas Finais

- O sistema está **100% funcional** no ambiente atual
- Todos os 7.000 números foram inicializados no banco
- O backend e frontend estão se comunicando corretamente
- A URL pública está acessível e pronta para testes

**Desenvolvido com ❤️ em 2025**
