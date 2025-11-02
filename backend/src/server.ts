import express, { Request, Response } from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

// ============================================================================
// UTILITIES
// ============================================================================

function generateAuditHash(actor: string, action: string, resourceId: string, payload: any): string {
  const data = `${actor}${action}${resourceId}${JSON.stringify(payload)}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

async function logAudit(
  actor: string,
  action: string,
  resourceType: string,
  resourceId: string,
  payload: any,
  req: Request
) {
  const signatureHash = generateAuditHash(actor, action, resourceId, payload);
  const ipAddress = req.ip || 'unknown';
  const userAgent = req.get('user-agent') || 'unknown';

  await pool.query(
    `INSERT INTO audit_logs (actor, action, resource_type, resource_id, payload, signature_hash, ip_address, user_agent)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [actor, action, resourceType, resourceId, JSON.stringify(payload), signatureHash, ipAddress, userAgent]
  );
}

// ============================================================================
// ROUTES
// ============================================================================

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'zafira-promo-backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// GET /api/raffle/stats - Estatísticas da rifa
app.get('/api/raffle/stats', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE status = 'available') as available_count,
        COUNT(*) FILTER (WHERE status = 'reserved') as reserved_count,
        COUNT(*) FILTER (WHERE status = 'paid') as paid_count,
        COUNT(*) as total_count
      FROM tickets
    `);

    const stats = result.rows[0];
    const totalRevenue = (stats.paid_count * 12).toFixed(2);

    res.json({
      available_count: stats.available_count,
      reserved_count: stats.reserved_count,
      paid_count: stats.paid_count,
      total_count: stats.total_count,
      total_revenue: parseFloat(totalRevenue),
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    res.status(500).json({ error: 'Erro ao buscar estatísticas' });
  }
});

// POST /api/buyers - Criar comprador
app.post('/api/buyers', async (req: Request, res: Response) => {
  try {
    const { name, cpf, email, phone, consent_marketing, consent_terms } = req.body;

    if (!name || !cpf || !email || !phone) {
      return res.status(400).json({ error: 'Dados obrigatórios faltando' });
    }

    const buyerId = uuidv4();
    const result = await pool.query(
      `INSERT INTO buyers (id, name, cpf, email, phone, consent_marketing, consent_terms)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [buyerId, name, cpf, email, phone, consent_marketing || false, consent_terms || true]
    );

    await logAudit('system', 'buyer_created', 'buyers', buyerId, req.body, req);

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    console.error('Erro ao criar comprador:', error);
    if (error.code === '23505') {
      return res.status(409).json({ error: 'CPF ou e-mail já cadastrado' });
    }
    res.status(500).json({ error: 'Erro ao criar comprador' });
  }
});

// POST /api/orders - Criar pedido
app.post('/api/orders', async (req: Request, res: Response) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { name, cpf, email, phone, quantity, paymentMethod } = req.body;

    if (!name || !cpf || !email || !phone || !quantity) {
      return res.status(400).json({ error: 'Dados obrigatórios faltando' });
    }

    if (quantity < 1 || quantity > 100) {
      return res.status(400).json({ error: 'Quantidade deve ser entre 1 e 100' });
    }

    // Verificar limite de compra por CPF
    const limitCheck = await client.query(
      `SELECT COUNT(*) as count FROM orders WHERE buyer_id IN (SELECT id FROM buyers WHERE cpf = $1) AND status = 'paid'`,
      [cpf]
    );

    if (parseInt(limitCheck.rows[0].count) >= 100) {
      return res.status(400).json({ error: 'Limite de 100 números por CPF atingido' });
    }

    // Criar ou obter comprador
    let buyerResult = await client.query(
      `SELECT id FROM buyers WHERE cpf = $1`,
      [cpf]
    );

    let buyerId;
    if (buyerResult.rows.length === 0) {
      buyerId = uuidv4();
      await client.query(
        `INSERT INTO buyers (id, name, cpf, email, phone) VALUES ($1, $2, $3, $4, $5)`,
        [buyerId, name, cpf, email, phone]
      );
    } else {
      buyerId = buyerResult.rows[0].id;
    }

    // Reservar números
    const ticketsResult = await client.query(
      `SELECT id FROM tickets WHERE status = 'available' LIMIT $1 FOR UPDATE`,
      [quantity]
    );

    if (ticketsResult.rows.length < quantity) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Números insuficientes disponíveis' });
    }

    const ticketIds = ticketsResult.rows.map((row) => row.id);

    // Atualizar status dos números para reservado
    await client.query(
      `UPDATE tickets SET status = 'reserved', reserved_at = NOW() WHERE id = ANY($1)`,
      [ticketIds]
    );

    // Criar pedido
    const orderId = uuidv4();
    const amount = quantity * 12;

    const orderResult = await client.query(
      `INSERT INTO orders (id, buyer_id, amount, method, status, ticket_count, ticket_ids)
       VALUES ($1, $2, $3, $4, 'pending', $5, $6)
       RETURNING *`,
      [orderId, buyerId, amount, paymentMethod || 'pix', quantity, ticketIds]
    );

    await logAudit('system', 'order_created', 'orders', orderId, req.body, req);

    await client.query('COMMIT');

    res.status(201).json({
      id: orderResult.rows[0].id,
      buyer_id: buyerId,
      amount: amount,
      quantity: quantity,
      status: 'pending',
      ticket_ids: ticketIds,
    });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Erro ao criar pedido:', error);
    res.status(500).json({ error: 'Erro ao criar pedido' });
  } finally {
    client.release();
  }
});

// GET /api/tickets/availability - Verificar disponibilidade
app.get('/api/tickets/availability', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT COUNT(*) as available FROM tickets WHERE status = 'available'`
    );

    res.json({
      available: parseInt(result.rows[0].available),
      total: 7000,
    });
  } catch (error) {
    console.error('Erro ao verificar disponibilidade:', error);
    res.status(500).json({ error: 'Erro ao verificar disponibilidade' });
  }
});

// POST /api/payments/pix - Webhook Pix
app.post('/api/payments/pix', async (req: Request, res: Response) => {
  try {
    const { orderId, pix_txid } = req.body;

    // Simular confirmação de pagamento
    const result = await pool.query(
      `UPDATE orders SET status = 'paid', pix_txid = $1, payment_confirmed_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [pix_txid, orderId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    const order = result.rows[0];

    // Atualizar status dos números para pago
    await pool.query(
      `UPDATE tickets SET status = 'paid', paid_at = NOW() WHERE id = ANY($1)`,
      [order.ticket_ids]
    );

    await logAudit('system', 'payment_confirmed', 'orders', orderId, { pix_txid }, req);

    res.json({
      success: true,
      order_id: orderId,
      status: 'paid',
    });
  } catch (error) {
    console.error('Erro ao confirmar pagamento Pix:', error);
    res.status(500).json({ error: 'Erro ao confirmar pagamento' });
  }
});

// GET /api/draw/result - Obter resultado do sorteio
app.get('/api/draw/result', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT * FROM draws WHERE status = 'published' ORDER BY executed_at DESC LIMIT 1`
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sorteio não realizado ainda' });
    }

    const draw = result.rows[0];

    res.json({
      lf_concurso: draw.lf_concurso,
      result_number: draw.result_number,
      winner_id: draw.winner_id,
      executed_at: draw.executed_at,
      published_at: draw.published_at,
    });
  } catch (error) {
    console.error('Erro ao obter resultado:', error);
    res.status(500).json({ error: 'Erro ao obter resultado' });
  }
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

app.use((err: any, req: Request, res: Response, next: any) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

// ============================================================================
// START SERVER
// ============================================================================

app.listen(port, () => {
  console.log(`🚀 Servidor Zafira Promo rodando em http://localhost:${port}`);
  console.log(`📊 Banco de dados: ${process.env.DATABASE_URL}`);
});
