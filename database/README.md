# Banco de dados `senior_bank` (MySQL 8.0)

Modelo relacional dos domínios do Senior Bank, alinhado aos identificadores da API (`contaId`, `transacaoId`, `cardId`).

| Tabela | Domínio | Relação |
| --- | --- | --- |
| `perfil` | Login (CPF + hash da senha) | — |
| `contas` | Minha Conta | `perfil_id` → `perfil.id` |
| `transacoes` | Lançamentos da conta | `conta_id` → `contas.id` |
| `cartoes` | Meus Cartões | `perfil_id` → `perfil.id` |
| `faturas_movimentacoes` | Faturas e compras do cartão | `cartao_id` → `cartoes.id` |

Todas as FKs usam `ON DELETE CASCADE`. Os dois scripts são idempotentes: podem ser executados várias vezes.

## Subir com Docker

```bash
docker compose up -d        # cria o banco e aplica schema.sql + seed.sql na primeira subida
docker compose exec mysql mysql -uroot -psenior_bank_local senior_bank -e "SELECT nome, cpf FROM perfil;"
```

Para recriar do zero: `docker compose down -v && docker compose up -d`.

## MySQL local

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

## Dados de demonstração

Dados sintéticos. A senha `123456` é gravada só como hash bcrypt (cost 10).

| Perfil | CPF | Conta | Cartão |
| --- | --- | --- | --- |
| Bruno Gomes | 529.982.247-25 | 0001 / 123456-7 · R$ 430,00 | Visa final 0976 · ATIVO |
| Loudes da Silva | 111.444.777-35 | 0001 / 765432-1 · R$ 1.500,00 | Visa final 9084 · BLOQUEADO |

O app Android e a Web continuam consumindo a API oficial da Credsystem (ou os mocks). Este banco é o modelo de persistência de referência para um backend próprio e não é acessado diretamente pelos clientes.
