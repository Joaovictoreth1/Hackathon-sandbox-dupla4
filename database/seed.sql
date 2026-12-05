-- Senior Bank · dados sintéticos de demonstração (idempotente)
-- Pré-requisito: database/schema.sql
-- Uso: mysql -u root -p < database/seed.sql
-- Senha demo de todos os perfis: 123456 (armazenada só como hash bcrypt, cost 10)

USE senior_bank;

INSERT INTO perfil (id, nome, cpf, senha) VALUES
  (1, 'Bruno Gomes', '529.982.247-25', '$2b$10$G/ULrktj5glQyAp9QtAZkuGGEqG.Cnt6O1yvHnNmEFCpDeH.i3Vo2'),
  (2, 'Loudes da Silva', '111.444.777-35', '$2b$10$G/ULrktj5glQyAp9QtAZkuGGEqG.Cnt6O1yvHnNmEFCpDeH.i3Vo2')
ON DUPLICATE KEY UPDATE nome = VALUES(nome), senha = VALUES(senha);

INSERT INTO contas (id, perfil_id, agencia, numero_conta, saldo, status) VALUES
  ('5b2f7c1e-0a41-4c1b-9a6e-1f0d6a3c0001', 1, '0001', '123456-7', 430.00, 'ATIVA'),
  ('5b2f7c1e-0a41-4c1b-9a6e-1f0d6a3c0002', 2, '0001', '765432-1', 1500.00, 'ATIVA')
ON DUPLICATE KEY UPDATE saldo = VALUES(saldo), status = VALUES(status);

INSERT INTO transacoes (id, conta_id, descricao, tipo, valor, data_transacao) VALUES
  ('8d1e4a90-3c5f-4b7a-8e21-7c9b2d4f0001', '5b2f7c1e-0a41-4c1b-9a6e-1f0d6a3c0001', 'Pix Recebido · Jorge da Silva', 'CREDITO', 119.00, '2026-11-12 09:15:00'),
  ('8d1e4a90-3c5f-4b7a-8e21-7c9b2d4f0002', '5b2f7c1e-0a41-4c1b-9a6e-1f0d6a3c0001', 'Restaurante · Burguer King', 'DEBITO', 56.70, '2026-11-12 12:40:00'),
  ('8d1e4a90-3c5f-4b7a-8e21-7c9b2d4f0003', '5b2f7c1e-0a41-4c1b-9a6e-1f0d6a3c0001', 'Serviço · Salão de Beleza', 'DEBITO', 81.99, '2026-11-12 16:05:00'),
  ('8d1e4a90-3c5f-4b7a-8e21-7c9b2d4f0004', '5b2f7c1e-0a41-4c1b-9a6e-1f0d6a3c0001', 'Combustível · Posto Vila', 'DEBITO', 103.39, '2026-11-11 18:20:00'),
  ('8d1e4a90-3c5f-4b7a-8e21-7c9b2d4f0005', '5b2f7c1e-0a41-4c1b-9a6e-1f0d6a3c0002', 'Salário', 'CREDITO', 1500.00, '2026-11-05 08:00:00')
ON DUPLICATE KEY UPDATE descricao = VALUES(descricao), valor = VALUES(valor);

INSERT INTO cartoes (id, perfil_id, final_cartao, bandeira, titular, validade, limite_total, limite_utilizado, status) VALUES
  ('c3a9e2b4-6f1d-4e8a-b5c7-2d4e6f8a0001', 1, '0976', 'Visa', 'Bruno Gomes', '10/2029', 2500.00, 1895.90, 'ATIVO'),
  ('c3a9e2b4-6f1d-4e8a-b5c7-2d4e6f8a0002', 2, '9084', 'Visa', 'Loudes da Silva', '08/2028', 2000.00, 800.00, 'BLOQUEADO')
ON DUPLICATE KEY UPDATE limite_total = VALUES(limite_total), limite_utilizado = VALUES(limite_utilizado), status = VALUES(status);

INSERT INTO faturas_movimentacoes (id, cartao_id, mes_referencia, estabelecimento, valor, status_fatura, data_compra) VALUES
  (1, 'c3a9e2b4-6f1d-4e8a-b5c7-2d4e6f8a0001', '2026-12', 'Mercado Bom Preço', 312.45, 'ABERTA', '2026-12-02 10:30:00'),
  (2, 'c3a9e2b4-6f1d-4e8a-b5c7-2d4e6f8a0001', '2026-12', 'Farmácia Saúde', 89.90, 'ABERTA', '2026-12-03 19:10:00'),
  (3, 'c3a9e2b4-6f1d-4e8a-b5c7-2d4e6f8a0001', '2026-11', 'Livraria Central', 138.00, 'FECHADA', '2026-11-20 14:00:00'),
  (4, 'c3a9e2b4-6f1d-4e8a-b5c7-2d4e6f8a0001', '2026-10', 'Cinema Plaza', 64.00, 'PAGA', '2026-10-18 21:00:00'),
  (5, 'c3a9e2b4-6f1d-4e8a-b5c7-2d4e6f8a0002', '2026-12', 'Padaria Aurora', 27.50, 'ABERTA', '2026-12-01 07:45:00')
ON DUPLICATE KEY UPDATE valor = VALUES(valor), status_fatura = VALUES(status_fatura);
