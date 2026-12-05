-- Senior Bank · schema MySQL 8.0 (idempotente)
-- Uso: mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS senior_bank
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE senior_bank;

CREATE TABLE IF NOT EXISTS perfil (
  id INT(11) NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  cpf VARCHAR(14) NOT NULL,
  senha VARCHAR(255) NOT NULL COMMENT 'Hash bcrypt; nunca texto claro',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_perfil_cpf (cpf)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contas (
  id VARCHAR(36) NOT NULL COMMENT 'contaId da API',
  perfil_id INT(11) NOT NULL,
  agencia VARCHAR(10) NOT NULL,
  numero_conta VARCHAR(20) NOT NULL,
  saldo DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  status ENUM('ATIVA', 'BLOQUEADA') NOT NULL DEFAULT 'ATIVA',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_contas_numero (numero_conta),
  KEY idx_contas_perfil (perfil_id),
  CONSTRAINT fk_contas_perfil FOREIGN KEY (perfil_id)
    REFERENCES perfil (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS transacoes (
  id VARCHAR(36) NOT NULL COMMENT 'transacaoId da API',
  conta_id VARCHAR(36) NOT NULL,
  descricao VARCHAR(150) NOT NULL,
  tipo ENUM('CREDITO', 'DEBITO') NOT NULL,
  valor DECIMAL(12, 2) NOT NULL,
  data_transacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_transacoes_conta (conta_id, data_transacao),
  CONSTRAINT fk_transacoes_conta FOREIGN KEY (conta_id)
    REFERENCES contas (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cartoes (
  id VARCHAR(36) NOT NULL COMMENT 'cardId da API',
  perfil_id INT(11) NOT NULL,
  final_cartao VARCHAR(4) NOT NULL,
  bandeira VARCHAR(30) NOT NULL,
  titular VARCHAR(100) NOT NULL,
  validade VARCHAR(7) NOT NULL COMMENT 'MM/AAAA',
  limite_total DECIMAL(12, 2) NOT NULL,
  limite_utilizado DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  status ENUM('ATIVO', 'BLOQUEADO') NOT NULL DEFAULT 'ATIVO',
  PRIMARY KEY (id),
  KEY idx_cartoes_perfil (perfil_id),
  CONSTRAINT fk_cartoes_perfil FOREIGN KEY (perfil_id)
    REFERENCES perfil (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS faturas_movimentacoes (
  id INT(11) NOT NULL AUTO_INCREMENT,
  cartao_id VARCHAR(36) NOT NULL,
  mes_referencia VARCHAR(7) NOT NULL COMMENT 'AAAA-MM',
  estabelecimento VARCHAR(150) NOT NULL,
  valor DECIMAL(12, 2) NOT NULL,
  status_fatura ENUM('ABERTA', 'FECHADA', 'PAGA') NOT NULL DEFAULT 'ABERTA',
  data_compra DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_faturas_cartao (cartao_id, mes_referencia),
  CONSTRAINT fk_faturas_cartao FOREIGN KEY (cartao_id)
    REFERENCES cartoes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
