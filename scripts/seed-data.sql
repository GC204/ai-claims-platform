-- Synthetic seed data for local development
INSERT INTO claims (claim_number, claimant_name, loss_type, loss_date, claimed_amount, policy_number, status)
VALUES
    ('CLM-2024-001', 'Alice Morgan', 'auto_collision', '2024-03-15', 4500.00, 'POL-1001', 'INTAKE'),
    ('CLM-2024-002', 'Bob Chen', 'property_fire', '2024-05-20', 12500.00, 'POL-2005', 'INTAKE'),
    ('CLM-2024-003', 'Diana Ross', 'theft', '2024-07-10', 3200.00, 'POL-1008', 'INTAKE');

-- Sample policy documents (metadata only; full text would be in Chroma)
-- policy_id | title | effective_date | coverage_type | limit | deductible