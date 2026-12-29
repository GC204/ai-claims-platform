-- Initial schema for AI Claims Intelligence Platform

CREATE TABLE claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_number VARCHAR(50) UNIQUE NOT NULL,
    claimant_name VARCHAR(200),
    loss_type VARCHAR(100),
    loss_date DATE,
    claimed_amount NUMERIC(12, 2),
    policy_number VARCHAR(100),
    document_url TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'INTAKE',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE agent_traces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID NOT NULL REFERENCES claims(id) ON DELETE CASCADE,
    agent_name VARCHAR(50) NOT NULL,
    input_payload JSONB,
    output_payload JSONB,
    duration_ms INTEGER,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID NOT NULL REFERENCES claims(id) ON DELETE CASCADE,
    adjuster_id UUID NOT NULL,
    decision VARCHAR(20) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_claims_status ON claims(status);
CREATE INDEX idx_claims_claim_number ON claims(claim_number);
CREATE INDEX idx_agent_traces_claim_id ON agent_traces(claim_id);
CREATE INDEX idx_approvals_claim_id ON approvals(claim_id);

-- Updated at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_claims_updated_at
    BEFORE UPDATE ON claims
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();