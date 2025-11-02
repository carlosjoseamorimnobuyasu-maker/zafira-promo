# Zafira Elegance 2007/2008 - Promoção Comercial

Sistema completo de promoção comercial com sorteio de Chevrolet Zafira Elegance 2007/2008 (Placa DUN4059).

**Meta:** Arrecadar R$ 40.000 líquidos com 7.000 números a R$ 12,00 cada.

---

## 📋 Estrutura do Projeto

```
zafira-promo/
├── legal/                 # Documentação legal
│   ├── REGULAMENTO.md     # Regulamento da promoção
│   └── TERMOS_PRIVACIDADE.md  # LGPD e termos de serviço
├── backend/               # API Node.js + PostgreSQL
│   ├── server.ts          # Servidor Express
│   ├── schema.sql         # Schema PostgreSQL
│   └── package.json       # Dependências
├── frontend/              # Next.js frontend
│   ├── pages/
│   │   ├── index.tsx      # Landing page
│   │   └── comprar.tsx    # Checkout
│   ├── next.config.js
│   └── package.json
└── docs/                  # Documentação adicional
```

---

## 🚀 Instalação e Deploy

### Pré-requisitos

- Node.js 18+
- PostgreSQL 14+
- npm ou yarn

### 1. Clonar o Repositório

```bash
git clone <repo-url>
cd zafira-promo
```

### 2. Configurar Banco de Dados

```bash
# Criar banco de dados
createdb zafira_promo

# Executar migrations
psql zafira_promo < backend/schema.sql
```

### 3. Configurar Variáveis de Ambiente

**Backend (.env):**
```
DATABASE_URL=postgresql://user:password@localhost:5432/zafira_promo
PORT=3001
NODE_ENV=production
```

**Frontend (.env.local):**
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
NEXT_PUBLIC_META_PIXEL_ID=1234567890
```

### 4. Instalar Dependências

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 5. Compilar e Rodar

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm start
```

---

## 📊 Endpoints da API

### Estatísticas
- `GET /health` - Health check
- `GET /api/raffle/stats` - Estatísticas da rifa

### Compras
- `POST /api/buyers` - Criar comprador
- `POST /api/orders` - Criar pedido
- `GET /api/tickets/availability` - Verificar disponibilidade

### Pagamentos
- `POST /api/payments/pix` - Confirmar pagamento Pix
- `POST /api/payments/card` - Webhook cartão
- `POST /api/payments/boleto` - Webhook boleto

### Sorteio
- `GET /api/draw/result` - Resultado do sorteio

---

## 💳 Integrações de Pagamento

### Pix
- QR Code dinâmico
- Confirmação instantânea
- Webhook automático

### Cartão de Crédito
- Mercado Pago / Stripe
- Parcelamento até 12x
- Antifraude integrado

### Boleto
- Código de barras
- Vencimento em 3 dias
- Notificação de pagamento

---

## 📱 Funcionalidades

✅ **Landing Page** com design neuroestético
✅ **Checkout de 4 passos** com validação
✅ **7.000 números** pré-inicializados
✅ **Banco de dados** com auditoria completa
✅ **Logs imutáveis** com hash criptográfico
✅ **Limite de compra** por CPF (máximo 100)
✅ **Reserva TTL** de 10 minutos
✅ **Conformidade LGPD** total

---

## 🔐 Segurança

- Criptografia SSL/TLS
- Hash SHA-256 para auditoria
- Validação de CPF/E-mail
- Rate limiting
- CORS configurado
- SQL injection prevention (prepared statements)

---

## 📈 Métricas e Analytics

- Google Analytics 4
- Meta Pixel (conversão)
- Google Ads tracking
- Dashboard de vendas
- Relatórios de ROI

---

## 🎯 Próximas Fases

- [ ] Sistema de indicações premiadas
- [ ] Chatbot WhatsApp
- [ ] Campanhas de tráfego pago (Meta, Google, TikTok)
- [ ] Dashboard administrativo avançado
- [ ] Sorteio automático com Loteria Federal
- [ ] App mobile (iOS/Android)

---

## 📞 Suporte

Para dúvidas ou problemas, entre em contato:
- Email: [EMAIL]
- WhatsApp: [TELEFONE]
- Chat: [SITE]/chat

---

## 📄 Documentação Legal

- [Regulamento Completo](./legal/REGULAMENTO.md)
- [Termos de Serviço](./legal/TERMOS_PRIVACIDADE.md)
- [Política de Privacidade (LGPD)](./legal/TERMOS_PRIVACIDADE.md)

---

## 📝 Licença

Propriedade intelectual do promotor. Todos os direitos reservados.

---

**Desenvolvido com ❤️ em 2025**
