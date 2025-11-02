-- Zafira Promo - Database Schema
-- PostgreSQL 14+

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- BUYERS TABLE
-- ============================================================================
CREATE TABLE buyers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    cpf VARCHAR(11) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    consent_marketing BOOLEAN DEFAULT FALSE,
    consent_terms BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_buyers_cpf ON buyers(cpf);
CREATE INDEX idx_buyers_email ON buyers(email);

-- ============================================================================
-- TICKETS TABLE (7.000 números)
-- ============================================================================
CREATE TYPE ticket_status AS ENUM ('available', 'reserved', 'paid');

CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    number INTEGER UNIQUE NOT NULL CHECK (number >= 1 AND number <= 7000),
    status ticket_status DEFAULT 'available',
    buyer_id UUID REFERENCES buyers(id) ON DELETE SET NULL,
    order_id UUID,
    reserved_at TIMESTAMP,
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tickets_number ON tickets(number);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_buyer_id ON tickets(buyer_id);
CREATE INDEX idx_tickets_order_id ON tickets(order_id);

-- ============================================================================
-- ORDERS TABLE
-- ============================================================================
CREATE TYPE payment_method AS ENUM ('pix', 'card', 'boleto');
CREATE TYPE order_status AS ENUM ('pending', 'processing', 'paid', 'failed', 'refunded');

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    method payment_method NOT NULL,
    status order_status DEFAULT 'pending',
    pix_txid VARCHAR(255),
    pix_qr_code TEXT,
    card_id VARCHAR(255),
    boleto_code VARCHAR(255),
    boleto_url TEXT,
    ticket_count INTEGER NOT NULL,
    ticket_ids UUID[] NOT NULL,
    payment_confirmed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_buyer_id ON orders(buyer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_pix_txid ON orders(pix_txid);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- ============================================================================
-- AUDIT_LOGS TABLE (Imutável)
-- ============================================================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor VARCHAR(255) NOT NULL,
    action VARCHAR(255) NOT NULL,
    resource_type VARCHAR(100),
    resource_id UUID,
    payload JSONB,
    signature_hash VARCHAR(64),
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_actor ON audit_logs(actor);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- ============================================================================
-- DRAWS TABLE (Sorteios)
-- ============================================================================
CREATE TYPE draw_status AS ENUM ('pending', 'executed', 'published');

CREATE TABLE draws (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lf_concurso INTEGER NOT NULL,
    lf_data DATE NOT NULL,
    lf_resultado VARCHAR(255),
    rule_json JSONB,
    result_number INTEGER CHECK (result_number >= 1 AND result_number <= 7000),
    winner_id UUID REFERENCES buyers(id),
    status draw_status DEFAULT 'pending',
    executed_at TIMESTAMP,
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_draws_lf_concurso ON draws(lf_concurso);
CREATE INDEX idx_draws_status ON draws(status);
CREATE INDEX idx_draws_winner_id ON draws(winner_id);

-- ============================================================================
-- PAYMENTS_LOG TABLE (Webhook tracking)
-- ============================================================================
CREATE TYPE webhook_status AS ENUM ('received', 'processed', 'failed', 'retried');

CREATE TABLE payments_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id),
    provider VARCHAR(50),
    webhook_event VARCHAR(100),
    status webhook_status,
    payload JSONB,
    response JSONB,
    retry_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_log_order_id ON payments_log(order_id);
CREATE INDEX idx_payments_log_created_at ON payments_log(created_at);

-- ============================================================================
-- CAMPAIGN_METRICS TABLE (Tráfego pago)
-- ============================================================================
CREATE TABLE campaign_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_name VARCHAR(255),
    platform VARCHAR(100),
    date DATE,
    impressions INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    conversions INTEGER DEFAULT 0,
    spend DECIMAL(10, 2) DEFAULT 0,
    revenue DECIMAL(10, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_campaign_metrics_date ON campaign_metrics(date);
CREATE INDEX idx_campaign_metrics_platform ON campaign_metrics(platform);

-- ============================================================================
-- VIEWS (Relatórios)
-- ============================================================================

-- Vista: Estatísticas Gerais
CREATE VIEW vw_raffle_stats AS
SELECT
    COUNT(*) FILTER (WHERE status = 'available') as available_count,
    COUNT(*) FILTER (WHERE status = 'reserved') as reserved_count,
    COUNT(*) FILTER (WHERE status = 'paid') as paid_count,
    COUNT(*) as total_count,
    7000 as total_numbers
FROM tickets;

-- Vista: Receita por Dia
CREATE VIEW vw_daily_revenue AS
SELECT
    DATE(o.created_at) as date,
    COUNT(*) as orders,
    SUM(o.amount) as revenue,
    COUNT(DISTINCT o.buyer_id) as unique_buyers
FROM orders o
WHERE o.status = 'paid'
GROUP BY DATE(o.created_at);

-- Vista: Performance de Campanhas
CREATE VIEW vw_campaign_performance AS
SELECT
    platform,
    SUM(impressions) as total_impressions,
    SUM(clicks) as total_clicks,
    SUM(conversions) as total_conversions,
    SUM(spend) as total_spend,
    SUM(revenue) as total_revenue,
    ROUND(SUM(conversions)::NUMERIC / NULLIF(SUM(clicks), 0) * 100, 2) as conversion_rate,
    ROUND(SUM(spend) / NULLIF(SUM(conversions), 0), 2) as cac
FROM campaign_metrics
GROUP BY platform;

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Função: Gerar hash de auditoria
CREATE OR REPLACE FUNCTION generate_audit_hash(
    actor VARCHAR,
    action VARCHAR,
    resource_id UUID,
    payload JSONB
) RETURNS VARCHAR AS $$
BEGIN
    RETURN encode(
        digest(
            actor || action || COALESCE(resource_id::TEXT, '') || payload::TEXT,
            'sha256'
        ),
        'hex'
    );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Função: Atualizar timestamp de atualização
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para atualizar timestamp
CREATE TRIGGER trigger_buyers_updated_at
BEFORE UPDATE ON buyers
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER trigger_tickets_updated_at
BEFORE UPDATE ON tickets
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER trigger_orders_updated_at
BEFORE UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- ============================================================================
-- INITIAL DATA
-- ============================================================================

-- Gerar 7.000 números iniciais
INSERT INTO tickets (number, status)
SELECT i, 'available'
FROM generate_series(1, 7000) AS i
ON CONFLICT DO NOTHING;

-- ============================================================================
-- PERMISSIONS (Para aplicação)
-- ============================================================================

-- Criar role de aplicação
CREATE ROLE app_user WITH LOGIN PASSWORD 'app_password_change_me';

-- Grants básicos
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;

-- Grants específicos para audit_logs (apenas INSERT)
GRANT INSERT ON audit_logs TO app_user;

-- Grants para views
GRANT SELECT ON vw_raffle_stats TO app_user;
GRANT SELECT ON vw_daily_revenue TO app_user;
GRANT SELECT ON vw_campaign_performance TO app_user;

-- ============================================================================
-- INDEXES ADICIONAIS (Performance)
-- ============================================================================

CREATE INDEX idx_tickets_status_buyer ON tickets(status, buyer_id);
CREATE INDEX idx_orders_buyer_status ON orders(buyer_id, status);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
