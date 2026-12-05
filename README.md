# Senior Bank — Hackathon Credsystem 2026

> **Senior Bank** é o projeto de banco digital para o Hackathon Credsystem 2026. Reúne um app Android (React Native 0.81.5 e Expo SDK 54) e um frontend web (React 19, Vite e Tailwind CSS). Ambos usam TypeScript, módulos de conta e cartões isolados, carregamento sob demanda, contenção de falhas por módulo e uma Anti-Corruption Layer (ACL) para os dados da API.

![React Native](https://img.shields.io/badge/React%20Native-0.81.5-61DAFB?logo=react&logoColor=white)
![Expo SDK](https://img.shields.io/badge/Expo%20SDK-54-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-3178C6?logo=typescript&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Android-3DDC84?logo=android&logoColor=white)
![Architecture](https://img.shields.io/badge/Arquitetura-Modular%20(Account%20%7C%20Cards)-123B35)

### Links Rápidos

- **Repositório:** [Joaovictoreth1/Hackathon-sandbox-dupla4](https://github.com/Joaovictoreth1/Hackathon-sandbox-dupla4)
- **Pipeline de CI (GitHub Actions):** [`.github/workflows/ci.yml`](./.github/workflows/ci.yml)
- **Validação de Fronteiras entre Módulos:** [`scripts/check-boundaries.mjs`](./scripts/check-boundaries.mjs)
- **Variáveis de Ambiente de Referência:** [Android](./.env.example) · [Web](./apps/web/.env.example)
- **Web:** [Senior Bank ao vivo no GitHub Pages](https://joaovictoreth1.github.io/Hackathon-sandbox-dupla4/) · [Guia do workspace](./apps/web/README.md) · [Workflow de GitHub Pages](./.github/workflows/deploy-pages.yml)
- **Figma:** [Gerador do design editável do Senior Bank](./design/figma-senior-bank/)

---

## Sumário

1. [Visão Geral da Solução](#1-visão-geral-da-solução)
2. [Pré-requisitos](#2-pré-requisitos)
3. [Versões Utilizadas](#3-versões-utilizadas)
4. [Instalação das Dependências](#4-instalação-das-dependências)
5. [Configurações de Ambiente](#5-configurações-de-ambiente)
6. [Comandos para Execução no Android](#6-comandos-para-execução-no-android)
7. [Dados de Teste](#7-dados-de-teste)
8. [Organização do Projeto](#8-organização-do-projeto)
9. [Arquitetura e Principais Decisões Técnicas](#9-arquitetura-e-principais-decisões-técnicas)
10. [Estratégia de Modularização Adotada (Diferencial Técnico & Bônus)](#10-estratégia-de-modularização-adotada-diferencial-técnico--bônus)
11. [Instruções para Testar os Fluxos Obrigatórios](#11-instruções-para-testar-os-fluxos-obrigatórios)
12. [Instruções de Acesso ao Firebase App Distribution](#12-instruções-de-acesso-ao-firebase-app-distribution)
13. [Limitações Conhecidas da Solução](#13-limitações-conhecidas-da-solução)

---

## 1. Visão Geral da Solução

O **Senior Bank** oferece consulta de conta e cartões em dois clientes. No Android, o fluxo principal é:

```text
Splash Screen ──► Login (CPF + Senha) ──► Home ──┬──► Minha Conta (@dupla4/account)
                                                 └──► Meus Cartões (@dupla4/cards)
```

- **Experiência em PT-BR:** Android e web usam a identidade Senior Bank. O splash (`12841:13007`), o login (`12841:12770`) e o erro de autenticação (`12841:12783`) seguem os fluxos e as marcas parceiras do Figma oficial. A Home reúne atalhos e resumos de conta e cartões com opção de ocultar valores.
- **Integração oficial com a API Credsystem + ACL:** todos os payloads da API oficial (`POST /login`, `GET /home`, `GET /contas`, `GET /contas/{id}/saldo`, `GET /contas/{id}/transacoes`, `GET /cartoes`, `GET /cartoes/{id}`, `GET /cartoes/{id}/faturas-anteriores`) usam `AuthHeader: Bearer <token>` e passam por uma *Anti-Corruption Layer* (`packages/core/src/dto.ts` e mappers de domínio) que normaliza respostas desconhecidas, descarta registros inválidos e preserva valores monetários ausentes como desconhecidos (`—`) em vez de mascará-los como `R$ 0,00`.
- **Modo Demo opcional para fallback/offline:** ambos os clientes oferecem acesso à demonstração com adaptadores locais determinísticos. No Android, uma falha de rede oferece a opção sem substituir automaticamente a sessão real.
- **Responsividade Android:** proteção de áreas seguras (`SafeAreaProvider` / `SafeAreaView`), ajuste de teclado (`KeyboardAvoidingView`), escala fluida (`useResponsiveScale`), listagem performática com `FlatList` e prevenção de quebra/overflow em valores monetários e numerações de cartão (`adjustsFontSizeToFit` + `numberOfLines={1}`).
- **Design System por cliente:** o Android implementa os temas claro e escuro do Figma em `@dupla4/core`; a web mantém a paleta Senior Bank. Os dois clientes usam as mensagens de autenticação e marcas parceiras do protótipo.
- **Web responsiva:** o fluxo vai da tela de login ao **Início**, com os módulos **Minha conta** e **Meus cartões** conectados à API real (com proxy `/api` em desenvolvimento local e fallback automático para demonstração caso haja bloqueio de CORS no navegador).

---

## 2. Pré-requisitos

Para executar e compilar o projeto do zero em ambiente local:

- **Node.js:** use **22.12+** para instalar e executar ambos os workspaces (os workflows usam **Node 22**).
- **Gerenciador de pacotes:** `npm >= 10` (com suporte a `npm workspaces`)
- **Git:** para clonagem e versionamento do repositório
- **JDK 17:** obrigatório para geração de builds nativos Android via Gradle (`JAVA_HOME` configurado)
- **Android Studio / Android SDK** (para emulador ou build nativo local):
  - **SDK Platform 36**
  - **Android SDK Build-Tools 36.0.0**
  - **NDK 27.1.12297006**
  - **Android SDK Platform-Tools** (`adb` no `PATH` e `ANDROID_HOME` configurado)
- **Dispositivo de execução:** Emulador Android (AVD) configurado no Android Studio **ou** smartphone Android físico com **Depuração USB** ativada
- **Expo Go (opcional):** permite rodar a aplicação no aparelho Android sem compilar o projeto nativo localmente

---

## 3. Versões Utilizadas

As versões abaixo são as declaradas nos manifestos dos workspaces ou usadas nos workflows:

| Componente / Biblioteca | Versão | Origem no Repositório |
| --- | --- | --- |
| **Node.js** | `22` (CI e deploy) | `.github/workflows/ci.yml` / `.github/workflows/deploy-pages.yml` |
| **React Native** | `0.81.5` (peer `>= 0.80`) | `package.json` / `apps/mobile/package.json` |
| **Expo SDK** | `~54.0.0` | `apps/mobile/package.json` |
| **React** | `19.1.0` (peer `>= 19`) | `package.json` / `apps/mobile/package.json` |
| **TypeScript** | `~5.9.2` | `package.json` |
| **React Navigation (`@react-navigation/native`)** | `^7.1.17` | `apps/mobile/package.json` |
| **Native Stack (`@react-navigation/native-stack`)** | `^7.3.26` | `apps/mobile/package.json` |
| **Safe Area (`react-native-safe-area-context`)** | `~5.6.0` | `apps/mobile/package.json` |
| **Native Screens (`react-native-screens`)** | `~4.16.0` | `apps/mobile/package.json` |
| **Armazenamento Seguro (`expo-secure-store`)** | `~15.0.7` | `apps/mobile/package.json` |
| **Cliente HTTP** | `fetch` nativo + `AbortController` (`@dupla4/core`) | `packages/core/src/http/createHttpClient.ts` |
| **Testes (`jest` / `jest-expo` / RNTL)** | `^29.7.0` / `~54.0.0` / `13.3.3` | `package.json` / `apps/mobile/package.json` |
| **Lint (`eslint` / `typescript-eslint`)** | `^9.35.0` / `^8.42.0` | `package.json` |
| **Android Build (Expo CNG / Gradle)** | JDK `17` · Gradle `8.14.3` · AGP `8.11.0` · Kotlin `2.1.20` · compile/target SDK `36` · min SDK `24` · Build Tools `36.0.0` · NDK `27.1.12297006` | Gerado sob demanda via `npx expo prebuild -p android` |
| **Web (React / Vite / Tailwind CSS / Vitest)** | `19.1.0` / `^7.3.8` / `^4.3.5` / `^5.1.2` | `apps/web/package.json` |

> **Observação sobre Android/Gradle:** O projeto utiliza **Expo Continuous Native Generation (CNG)**. Gere `apps/mobile/android/` a partir de `apps/mobile/app.json` (pacote `br.com.dupla4.digitalbanking`) via `npx expo prebuild -p android`. O código nativo que mede o teclado fica versionado em `apps/mobile/modules/login-keyboard-insets/android/`; os binários e diretórios de build não são versionados.

---

## 4. Instalação das Dependências

O projeto utiliza **npm workspaces** (`apps/*` e `packages/*`), instalando as dependências dos apps Android e web e dos pacotes de domínio em um único comando na raiz:

```bash
# 1. Clone o repositório
git clone https://github.com/Joaovictoreth1/Hackathon-sandbox-dupla4.git
cd Hackathon-sandbox-dupla4

# 2. Instale todas as dependências do monorepo (reprodutível via package-lock.json)
npm ci

# 3. Crie o arquivo de variáveis de ambiente dentro do app Expo
cp .env.example apps/mobile/.env

# 4. Crie o arquivo de variáveis de ambiente da web (opcional para a demonstração)
cp apps/web/.env.example apps/web/.env
```

> Caso prefira instalar atualizando o lockfile localmente, `npm install` também é suportado na raiz.

---

## 5. Configurações de Ambiente

O Expo carrega automaticamente variáveis prefixadas com `EXPO_PUBLIC_*` a partir de `apps/mobile/.env`, criado a partir do modelo `.env.example` na raiz:

```env
EXPO_PUBLIC_API_BASE_URL=https://hacktowncredback2026-sandbox.mxapps.io/rest/digitalbanking/v1
EXPO_PUBLIC_USE_MOCKS=false
EXPO_PUBLIC_ENABLED_MODULES=account,cards
```

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `EXPO_PUBLIC_API_BASE_URL` | `https://hacktowncredback2026-sandbox.mxapps.io/rest/digitalbanking/v1` | URL base oficial da API Credsystem Digital Banking (definida na coleção Postman do Hackathon). |
| `EXPO_PUBLIC_USE_MOCKS` | `false` | `false` conecta diretamente na API real oficial; `true` ativa os adaptadores locais determinísticos para execução offline. |
| `EXPO_PUBLIC_ENABLED_MODULES` | `account,cards` | Lista separada por vírgula dos módulos habilitados no shell (`account`, `cards`). Permite ligar/desligar domínios independentemente sem alterar código. |

### Web (`apps/web/.env`)

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `https://hacktowncredback2026-sandbox.mxapps.io/rest/digitalbanking/v1` (ou `/api` em `npm run dev`) | URL base da API oficial. Em desenvolvimento local (`vite`), o proxy `/api` encaminha requisições para a API oficial sem bloqueio de CORS. |
| `VITE_USE_MOCKS` | `false` | `false` inicia conectado na API real; `true` inicia em modo demonstração. A interface permite alternar entre os modos. |

No navegador, uma falha de rede ou bloqueio de CORS (ex.: preflight `OPTIONS` em hospedagem estática) ativa o modo demonstração com aviso. Respostas HTTP como `401` permanecem como erro de autenticação no formulário.

### Banco de dados MySQL (`senior_bank`)

O modelo relacional fica em `database/` (`schema.sql`, `seed.sql` e `README.md`). Para subir localmente com MySQL 8.0:

```bash
docker compose up -d   # aplica schema.sql e seed.sql na primeira subida
```

Sem Docker: `mysql -u root -p < database/schema.sql` e depois `mysql -u root -p < database/seed.sql`.

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `DB_HOST` | `127.0.0.1` | Host do MySQL. |
| `DB_PORT` | `3306` | Porta exposta pelo `docker-compose.yml`. |
| `DB_USER` | `root` | Usuário do banco local. |
| `DB_PASSWORD` | `senior_bank_local` | Senha apenas para desenvolvimento local. |
| `DB_NAME` | `senior_bank` | Nome do banco. |

Tabelas: `perfil`, `contas`, `transacoes`, `cartoes` e `faturas_movimentacoes`, com FKs `ON DELETE CASCADE` e índices `idx_transacoes_conta`, `idx_cartoes_perfil` e `idx_faturas_cartao`. As senhas do seed são hashes bcrypt; os clientes continuam usando a API oficial.

### Política de Segurança

- O arquivo `.env` está listado no `.gitignore` e **nunca deve ser versionado no Git**.
- Variáveis `EXPO_PUBLIC_*` e `VITE_*` são públicas no bundle de cada cliente: **jamais armazene senhas, chaves privadas ou tokens de acesso nessas variáveis**.
- As credenciais são informadas em tempo de execução na tela de login. O Android persiste apenas o token de sessão via `expo-secure-store` (chave `dupla4.session.token`); a web mantém a sessão apenas na memória da aba.

---

## 6. Comandos para Execução no Android

### 6.1 Iniciar o Metro Bundler (Modo Desenvolvimento / Expo Go)

Na raiz do repositório:

```bash
npm run start --workspace @dupla4/mobile
```

- Com o servidor ativo, escaneie o QR Code no aplicativo **Expo Go** (Android) ou pressione **`a`** no terminal para abrir em um emulador Android já em execução.
- Atalho equivalente na raiz para abrir diretamente no Android:

```bash
npm run android
```

### 6.2 Executar em Emulador ou Dispositivo Físico via USB

1. Verifique se o emulador ou aparelho físico (com **Depuração USB** habilitada) está reconhecido pelo ADB:

```bash
adb devices
```

2. Gere o projeto nativo Android e execute o build diretamente no dispositivo conectado:

```bash
cd apps/mobile
npx expo prebuild -p android
npx expo run:android
```

3. Se estiver usando aparelho físico via USB com o Metro rodando na máquina host, redirecione a porta do bundler:

```bash
adb reverse tcp:8081 tcp:8081
```

### 6.3 Exportar Bundle Android (Verificação de Empacotamento)

A partir da raiz do repositório:

```bash
npm run export:android --workspace @dupla4/mobile
```

### 6.4 Gerar Pacote `.apk` (Debug e Release) via Gradle

Com `ANDROID_HOME` e `JAVA_HOME` (JDK 17) configurados:

```bash
# 1. Gere o diretório nativo Android do zero a partir da configuração Expo
cd apps/mobile
npx expo prebuild -p android --clean --no-install
cd android

# 2. Gerar APK de Debug (requer Metro ativo para carregar o JS bundle)
./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk

# 3. Gerar APK de Release para testes (bundle JS embutido, sem Metro)
./gradlew assembleRelease
adb install -r app/build/outputs/apk/release/app-release.apk
```

Os artefatos gerados ficam em:
- **Debug:** `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk`
- **Release:** `apps/mobile/android/app/build/outputs/apk/release/app-release.apk`

Para instalar no celular, transfira o APK **release** e abra o arquivo no Android. Se solicitado, permita temporariamente a instalação de apps dessa origem. Via USB com depuração habilitada, use `adb install -r app/build/outputs/apk/release/app-release.apk` a partir da pasta `apps/mobile/android`. O projeto gerado pelo Expo usa a chave de debug para instalação de demonstração; para distribuição de produção, configure uma chave de release fora do Git. Uma versão instalada com outra assinatura precisa ser desinstalada antes de instalar este APK.

---

## 7. Dados de Teste

### 7.1 API Real Oficial (Ativa por Padrão)

A aplicação inicia conectada à API oficial do Hackathon (`https://hacktowncredback2026-sandbox.mxapps.io/rest/digitalbanking/v1`). Utilize na tela de login as credenciais configuradas na coleção Postman oficial do desafio (`materiais/colecao-postman-digital-banking.json` — variáveis `username` e `password`), sem nunca versioná-las no código ou no `.env`.

Fluxo oficial consumido após autenticação (`POST /login` + header `AuthHeader: Bearer <token>`):
- **Home (`GET /home`):** retorna o nome do cliente (`Bruno`) e os indicadores de produtos (`possuiCartao`, `possuiConta`).
- **Conta (`GET /contas`, `GET /contas/{contaId}/saldo`, `GET /contas/{contaId}/transacoes`):** conta corrente, saldo, limite e lançamentos (`ENTRADA`/`SAIDA`).
- **Cartões (`GET /cartoes`, `GET /cartoes/{id}`, `GET /cartoes/{id}/faturas-anteriores`):** cartão, parceiro, limites total e disponível, vencimento, melhor dia de compra, gastos da fatura atual e faturas anteriores.

### 7.2 Modo Demo / Mock

Para testes offline ou demonstração sem rede, toque em **Entrar na demonstração** na tela de login; não é preciso preencher CPF ou senha. Para testar o formulário com dados simulados, defina `EXPO_PUBLIC_USE_MOCKS=true` em `apps/mobile/.env` e use:

| Campo | Valor de Teste (Mock) |
| --- | --- |
| **CPF** | `000.000.000-00` |
| **Senha** | `123456` |
| **Conta Mock (`contaId`)** | `conta-1` (Conta `123456-7` · Titular `Bruno Gomes` · Saldo `R$ 1.500,00`) |
| **Cartão Mock (`cardId`)** | `1` (Skala · Final `3456` · Limite Total `R$ 2.000,00` · Disponível `R$ 1.200,00`) |

Na web, selecione **Experimentar modo demonstração** → **Entrar na demonstração** caso queira testar sem API.

### 7.3 Cenários Testáveis

- **Login válido:** preencher o CPF e senha válidos da coleção oficial (ou do modo mock) → spinner de carregamento → acesso à Home com saudação real retornada por `GET /home`.
- **CPF inválido:** informar menos de 11 dígitos → bloqueio imediato no formulário com banner de erro `"CPF inválido"`.
- **Senha vazia ou incorreta:** tentar entrar sem senha (`"Informe sua senha para continuar."`) ou com credenciais erradas (banner `"CPF ou senha inválidos"`), mantendo o formulário interativo para nova tentativa.
- **Carregamento, erro e atualização:** navegar entre Home, Minha Conta e Meus Cartões, acionar atualização manual, ocultar/exibir saldo e testar estados de carregamento/erro/vazio.

---

## 8. Organização do Projeto

Estrutura real do monorepo e responsabilidade de cada diretório e pacote:

```text
Hackathon-sandbox-dupla4/
├── .env.example                            # Modelo de variáveis públicas do Expo
├── docker-compose.yml                      # MySQL 8.0 local (senior_bank) com schema e seed
├── database/
│   ├── schema.sql                          # Banco senior_bank: tabelas, FKs e índices (idempotente)
│   ├── seed.sql                            # Dados sintéticos de demonstração (senhas em bcrypt)
│   └── README.md                           # Modelo relacional e comandos de execução
├── .github/
│   └── workflows/
│       ├── ci.yml                          # CI: typecheck, lint, check:boundaries e Jest (Node 22)
│       └── deploy-pages.yml                # Valida, compila e publica a web a partir da main
├── eslint.config.js                        # ESLint 9 + regra no-restricted-imports por domínio
├── jest.config.js                          # Configuração global do Jest (preset jest-expo)
├── package.json                            # Scripts raiz e definição dos npm workspaces
├── tsconfig.base.json                      # Configuração TypeScript compartilhada
├── scripts/
│   └── check-boundaries.mjs                # Verificador estático de isolamento entre módulos
├── apps/
│   ├── mobile/                             # Shell Host Expo (@dupla4/mobile)
│   │   ├── App.tsx                         # SafeAreaProvider, AuthProvider e NativeStackNavigator
│   │   ├── app.json                        # Metadados Expo e package Android (br.com.dupla4.digitalbanking)
│   │   ├── package.json                    # Dependências do shell e scripts Expo
│   │   └── src/
│   │       ├── auth/                       # AuthProvider (SecureStore), httpAuthService, localAuthService e testes
│   │       ├── modules/                    # registry.ts (dynamic imports + cache/retry) e testes
│   │       └── screens/                    # SplashScreen, LoginScreen, HomeScreen, ModuleScreen (ErrorBoundary) e testes
│   └── web/                                # Frontend Vite (@dupla4/web)
│       ├── vite.config.ts                  # Base do GitHub Pages
│       └── src/
│           ├── core/                       # Contratos, design system e rede (HTTP, ACL, demo)
│           ├── modules/                    # Domínios independentes account e card
│           └── shell/                      # Login, Início, layout e carregamento dos módulos
└── packages/
    ├── core/                               # Núcleo compartilhado (@dupla4/core)
    │   └── src/
    │       ├── config.ts                   # Leitura de EXPO_PUBLIC_* (baseUrl, useMocks, enabledModules)
    │       ├── dto.ts                      # Helpers da ACL (readRecord, readText, readNumber, mapList)
    │       ├── formatters.ts               # Formatação BRL, datas locais sem desvio de fuso, máscara/validação CPF
    │       ├── http/createHttpClient.ts    # Cliente HTTP com Bearer, timeout 10s, HttpError e callback 401
    │       ├── module.ts                   # Contrato tipado FeatureModule
    │       ├── responsive.ts               # Escala responsiva (useResponsiveScale, base 375dp, teto 1.25x)
    │       ├── session.tsx                 # SessionContext, HttpProvider e hooks de contrato
    │       ├── theme.ts                    # Tokens de Design System (colors, typography, spacing)
    │       └── ui.tsx                      # Primitivos UI (Screen, Text, Button, TextInput, Card, ListItem, estados)
    ├── account/                            # Domínio Minha Conta (@dupla4/account) — depende só de @dupla4/core
    │   └── src/
    │       ├── index.ts                    # Exporta FeatureModule default + StandaloneHarness
    │       ├── types.ts                    # Modelos de domínio (Account, Transaction)
    │       ├── api/                        # AccountService, httpService (ACL), mockService e testes
    │       ├── hooks/                      # useAccount, useTransactions
    │       ├── components/                 # TransactionItem
    │       └── screens/                    # AccountScreen (FlatList + estados explícitos)
    └── cards/                              # Domínio Meus Cartões (@dupla4/cards) — depende só de @dupla4/core
        └── src/
            ├── index.ts                    # Exporta FeatureModule default + StandaloneHarness
            ├── types.ts                    # Modelos de domínio (BankCard, CardInvoice, CardMovement)
            ├── api/                        # CardsService, httpService (ACL), mockService e testes
            ├── hooks/                      # useCards, useCardMovements
            ├── components/                 # MovementItem
            └── screens/                    # CardsScreen (seletor de cartão, limites, faturas e movimentações)
```

---

## 9. Arquitetura e Principais Decisões Técnicas

### 9.1 Anti-Corruption Layer (ACL) & Cliente HTTP Resiliente

- **Normalização defensiva (`packages/core/src/dto.ts`):** respostas da API são tratadas como `unknown` e convertidas por funções puras (`readRecord`, `readText`, `readNumber`, `mapList`) nos mappers de domínio (`mapAccount`, `mapTransaction`, `mapCard`, `mapInvoice`, `mapMovement`).
- **Integridade financeira:** campos monetários ausentes ou malformados permanecem `null` e são formatados como `—` (`formatCurrency`), evitando falsos saldos ou faturas `R$ 0,00`. Registros sem `id` são filtrados automaticamente sem quebrar a renderização.
- **Cliente HTTP (`packages/core/src/http/createHttpClient.ts`):** injeta automaticamente `Authorization: Bearer <token>`, aplica timeout de 10 segundos via `AbortController`, padroniza falhas em `HttpError` (`status`, `code`, `message`) e aciona `onUnauthorized` em respostas `401` para encerrar sessões expiradas.

### 9.2 Design System Tokenizado

- O Android usa os tokens do Figma em `packages/core/src/theme.ts`. O `ThemeProvider` e a barra de status seguem o tema do aparelho. Figtree e Noto Sans substituem a fonte proprietária Averta Std.
- A web mantém a paleta Senior Bank em `apps/web/src/core/design-system/tokens.css`, com Manrope e Space Grotesk. Os logos Portal do Cartão e Credsystem também estão disponíveis para o Android em `apps/mobile/assets/brand/` e `packages/cards/assets/`.

### 9.3 Responsividade Android

- **Áreas seguras e teclado:** `App.tsx` encapsula a navegação com `SafeAreaProvider` + `SafeAreaView`. O login usa o módulo de insets no Android 11+ em builds nativos, com fallback para `KeyboardAvoidingView` e rolagem com `keyboardShouldPersistTaps="handled"`.
- **Densidades e larguras de tela:** `useResponsiveScale` (`packages/core/src/responsive.ts`) adapta espaçamentos proporcionalmente a partir da largura base de `375dp` com teto de `1.25x` para telas maiores.
- **Prevenção de overflow monetário:** valores de saldo, limites, faturas e número do cartão utilizam `adjustsFontSizeToFit` e `numberOfLines={1}`, e o container lateral do `ListItem` limita sua largura a `maxWidth: '55%'` com alinhamento à direita.
- **Listagem e atualização:** `AccountScreen` e `CardsScreen` usam `ScrollView`, atualização por gesto e componentes compartilhados para movimentações e estados vazios.

### 9.4 Gestão de Estado, Sessão e Tratamento de Erros

- **Sessão centralizada no Shell:** `AuthProvider` gerencia `token`, `user`, `isRestoring`, `splashComplete`, `signIn` e `signOut`, persistindo o token via `expo-secure-store` e expondo apenas o contrato público (`SessionContext` + `HttpProvider`) aos módulos.
- **Estados explícitos de UI:** as telas de dados implementam carregamento com `SkeletonState`/`LoadingState`, sucesso, vazio com `EmptyState` e erro com `ErrorState` + ação de nova tentativa.
- **Datas sem distorção de fuso:** `formatDate` (`packages/core/src/formatters.ts`) interpreta strings `YYYY-MM-DD` em horário local, evitando deslocamento de dia em dispositivos no fuso `America/Sao_Paulo`.

---

## 10. Estratégia de Modularização Adotada (Diferencial Técnico & Bônus)

### 10.1 Diagrama de Arquitetura Modular

```mermaid
graph TD
    Shell["Shell Host<br/>apps/mobile"]
    Registry["ModuleRegistry & ModuleScreen<br/>React.lazy · Suspense · ModuleErrorBoundary"]
    Core["Core Compartilhado<br/>packages/core<br/>Contracts · Design System · Network · ACL"]
    Conta["Domínio Conta<br/>packages/account<br/>@dupla4/account"]
    Cartao["Domínio Cartão<br/>packages/cards<br/>@dupla4/cards"]
    API["API Digital Banking<br/>HTTP / Bearer (ou Mock)"]

    Shell --> Registry
    Shell --> Core
    Registry -. "import() dinâmico" .-> Conta
    Registry -. "import() dinâmico" .-> Cartao
    Conta --> Core
    Cartao --> Core
    Core --> API
```

> Note que **não existe nenhuma seta ou dependência direta entre `packages/account` e `packages/cards`**, nem qualquer dependência dos módulos de domínio apontando para `apps/mobile`.

### 10.2 Justificativa da Estratégia

A arquitetura de **Shell Host + Domínios Independentes em Monorepo (`npm workspaces`)** foi escolhida para permitir evolução paralela por times distintos (Conta e Cartões), reduzir acoplamento de build/manutenção, habilitar feature flags por domínio (`EXPO_PUBLIC_ENABLED_MODULES`) e isolar falhas de execução em produção sem comprometer o restante do aplicativo.

### 10.3 Comprovação Técnica dos 5 Pilares de Independência

1. **Contratos tipados explícitos entre Host e Módulos:**
   - Definidos em `packages/core/src/module.ts` (`interface FeatureModule` com `id`, `title`, `entryRoute`, `routes` e `homeEntry`) e `packages/core/src/session.tsx` (`SessionValue`, `SessionContext`, `HttpProvider`, `useHttp`). O shell conhece apenas a interface pública, nunca implementações internas de Conta ou Cartão.
2. **Ausência total de dependência direta entre Conta e Cartão (com bloqueio estático em CI):**
   - **ESLint (`eslint.config.js`):** a regra `no-restricted-imports` via `domainBoundary()` bloqueia qualquer import de `@dupla4/cards` ou caminho relativo para `cards` dentro de `packages/account/src/**` (e vice-versa), além de proibir imports de `apps/*`.
   - **Script dedicado (`scripts/check-boundaries.mjs`):** executado via `npm run check:boundaries` (e obrigatório no GitHub Actions), valida estaticamente todos os imports/requires dos pacotes de domínio.
   - **Isolamento de `package.json`:** tanto `@dupla4/account` quanto `@dupla4/cards` declaram dependência exclusivamente em `@dupla4/core`.
3. **Carregamento dinâmico (*lazy loading*) pelo app principal:**
   - `HomeScreen` não importa nenhum código de `@dupla4/account` ou `@dupla4/cards`. Ela consulta `moduleRegistry` (`apps/mobile/src/modules/registry.ts`), que registra carregadores assíncronos `load: () => import('@dupla4/account')` e `load: () => import('@dupla4/cards')`.
   - `ModuleScreen` (`apps/mobile/src/screens/ModuleScreen.tsx`) resolve a rota sob demanda com `React.lazy` + `Suspense`, exibindo `"Abrindo módulo..."` durante o carregamento.
   - Os cards `homeEntry` de Conta e Cartões carregam seus próprios resumos pelos serviços de cada domínio; o shell não importa implementações internas desses módulos.
4. **Tratamento isolado de falhas via `ModuleErrorBoundary`:**
   - Em `apps/mobile/src/screens/ModuleScreen.tsx`, cada módulo carregado é protegido por `ModuleErrorBoundary`. Caso um módulo falhe no carregamento, lance exceção em renderização ou esteja desabilitado via `EXPO_PUBLIC_ENABLED_MODULES`, o usuário vê o fallback controlado `"Módulo indisponível"` com botão **"Tentar novamente"** (`resetModuleLoad`), enquanto a Home e os demais módulos continuam operando normalmente.
5. **Execução isolada (*Standalone Harness*) de cada módulo:**
   - Tanto `packages/account/src/index.ts` quanto `packages/cards/src/index.ts` exportam `StandaloneHarness`, permitindo montar e testar `AccountScreen` e `CardsScreen` de forma autônoma (sem shell, sem autenticação e sem o outro domínio). O teste `apps/mobile/src/modules/__tests__/registry.test.ts` monta os dois harnesses.

### 10.4 Isolamento na web

O shell injeta os serviços pelos contratos de `apps/web/src/core/contracts`. `ModuleSlot` carrega os módulos sob demanda, com fallback de carregamento e nova tentativa em caso de falha. O ESLint impede imports diretos entre `apps/web/src/modules/account` e `apps/web/src/modules/card`.

---

## 11. Instruções para Testar os Fluxos Obrigatórios

Roteiro objetivo de validação para a banca avaliadora:

### 11.1 Checklist de Fluxos no Aplicativo

1. **Splash Screen:**
   - Abra o aplicativo e observe a exibição da tela inicial (logotipos Portal do Cartão e Credsystem + indicador de carregamento) durante a restauração da sessão local (`SecureStore`) antes do redirecionamento automático.
2. **Login (validação, loading, erro e sucesso):**
   - Teste `111.111.111-11` ou `529.982.247-24` → verifique a mensagem `"CPF inválido"` sem chamada à API.
   - Informe `000.000.000-00` sem senha → verifique `"Informe sua senha para continuar."` no Android.
   - No modo demo do Android, informe `000.000.000-00` e uma senha incorreta → clique em **Mostrar senha / Ocultar senha**, envie e verifique o erro `"CPF ou senha inválidos"` sem bloquear nova tentativa.
   - No modo demo do Android, informe `000.000.000-00` e senha `123456` → observe a transição para a Home.
3. **Home:**
   - Confirme a saudação com o nome do usuário da sessão, os cards de destaque e os atalhos **Minha Conta** e **Meus Cartões**.
   - *(Teste bônus de modularização)* Altere `EXPO_PUBLIC_ENABLED_MODULES=account` em `apps/mobile/.env`, reinicie o Metro e verifique que **Meus Cartões** aparece sinalizado como indisponível enquanto **Minha Conta** continua funcionando normalmente.
   - Toque em **Sair** para validar o encerramento de sessão e retorno ao Login.
4. **Minha Conta:**
   - Acesse **Minha Conta** pela Home e confira: saldo disponível formatado em BRL, agência, número e identificador da conta, atalhos (Pix, Pagar contas, Transferir), lista de movimentações em `FlatList` e botão **Atualizar conta**.
5. **Meus Cartões:**
   - Acesse **Meus Cartões** pela Home e confira: cartão visual com bandeira, final e titular, seletor de cartões (quando houver múltiplos cartões), limites total e disponível, vencimento, fatura atual, faturas anteriores, atalhos (Bloquear cartão, Ver fatura, Cartão virtual), movimentações e botão **Atualizar cartões**.

### 11.2 Verificação Automatizada (Qualidade, Tipagem, Fronteiras e Testes)

Execute os quatro comandos abaixo na raiz do repositório (os mesmos executados automaticamente no GitHub Actions em `.github/workflows/ci.yml`):

```bash
npm run typecheck          # Verificação estrita de tipos em core, account, cards e mobile
npm run lint               # ESLint 9 com --max-warnings=0 e bloqueio no-restricted-imports
npm run check:boundaries   # Validação estática de isolamento entre domínios
npm test                   # Jest: auth, HTTP, ACL, formatters, registry e ModuleScreen
```

Para validar também o workspace web:

```bash
npm run typecheck --workspace @dupla4/web
npm run lint --workspace @dupla4/web
npm test --workspace @dupla4/web
npm run build --workspace @dupla4/web
```

### 11.3 Testar a web no navegador

1. Na raiz, rode `npm run dev --workspace @dupla4/web` e abra [`http://localhost:5173/Hackathon-sandbox-dupla4/`](http://localhost:5173/Hackathon-sandbox-dupla4/).
2. Selecione **Entrar na demonstração**. Confira no **Início** o saldo e o resumo dos cartões.
3. Abra **Minha conta** para conferir o saldo e o extrato e **Meus cartões** para conferir limites, fatura, histórico e movimentações. Teste o menu em larguras de celular e desktop.

### 11.4 Publicar a web no GitHub Pages

1. Em **Settings → Pages → Build and deployment**, selecione **GitHub Actions** como origem.
2. Para substituir a URL padrão do sandbox, configure `VITE_API_BASE_URL`. Para iniciar diretamente na demonstração, configure `VITE_USE_MOCKS=true`. Não inclua segredos nessas variáveis.
3. Com o workflow na `main`, um push nessa branch aciona **Deploy web to GitHub Pages**. O workflow também pode ser acionado manualmente na `main` e publica o build estático de `apps/web/dist`.

A URL prevista após a publicação é `https://joaovictoreth1.github.io/Hackathon-sandbox-dupla4/`. O Vite usa a base `/Hackathon-sandbox-dupla4/` e o `HashRouter` mantém rotas como `/#/conta` e `/#/cartoes` funcionais ao recarregar a página.

---

## 12. Instruções de Acesso ao Firebase App Distribution

### 12.1 Para Avaliadores / Testadores (Instalação no Android)

1. Abra no dispositivo Android o e-mail de convite enviado pelo **Firebase App Distribution** para a conta cadastrada pela organização e toque em **Aceitar convite** (*Accept invitation*).
2. Siga o redirecionamento para instalar e autenticar-se no aplicativo **Firebase App Tester** com a mesma conta Google convidada.
3. No **App Tester**, localize o aplicativo pelo identificador `br.com.dupla4.digitalbanking`, selecione a versão mais recente publicada e toque em **Download**.
4. Quando o Android solicitar permissão, habilite **"Instalar apps desconhecidos"** / **"Fontes confiáveis"** para o App Tester e conclua a instalação do APK.
5. Abra o aplicativo no aparelho e siga o roteiro da [Seção 7 (Dados de Teste)](#7-dados-de-teste) e da [Seção 11 (Fluxos Obrigatórios)](#11-instruções-para-testar-os-fluxos-obrigatórios).

### 12.2 Para a Equipe (Publicação de Novas Builds)

1. No **Firebase Console**, selecione o projeto da equipe, garanta o registro do app Android com `applicationId` `br.com.dupla4.digitalbanking` e cadastre o grupo de testadores (ex.: banca avaliadora).
2. Gere e teste o APK de release seguindo a [Seção 6.4](#64-gerar-pacote-apk-debug-e-release-via-gradle). Para distribuição fora do hackathon, configure uma chave de assinatura dedicada fora do Git.
3. De volta à raiz do repositório, publique o APK via Firebase CLI em ambiente autenticado (sem versionar credenciais ou tokens no repositório):
   ```bash
   firebase appdistribution:distribute \
     apps/mobile/android/app/build/outputs/apk/release/app-release.apk \
     --app "$FIREBASE_APP_ID" \
     --groups "$FIREBASE_TESTER_GROUP" \
     --release-notes "Build Hackathon Credsystem 2026 - Senior Bank"
   ```

---

## 13. Limitações Conhecidas da Solução

Com transparência técnica sobre o escopo atual do MVP de Hackathon:

- **CORS no navegador em hospedagem estática (GitHub Pages):** a API sandbox oficial responde `405` para preflight `OPTIONS` em chamadas cross-origin diretas de navegador. Em desenvolvimento local (`npm run dev --workspace @dupla4/web`), o proxy `/api` do Vite contorna o CORS e consome a API real; no GitHub Pages estático, a web exibe aviso e ativa o modo demonstração automaticamente caso o navegador bloqueie o preflight. No Android nativo (React Native), não há restrição de CORS e todas as chamadas vão direto para a API real.
- **Carteira local no Android:** os atalhos permitem simular boleto bancário, PIX, transferência, cartão virtual, fatura e investimento. Os dados e comprovantes ficam no SQLite do aparelho. Em modo API, saldos e faturas oficiais continuam separados da carteira simulada. Use somente dados fictícios: nada é enviado a bancos, e limpar os dados do aplicativo apaga a carteira. O parcelamento é apenas um simulador.
- **Cadastro no Android:** em **Criar conta**, o perfil recebe uma carteira local com saldo inicial fictício e cartão virtual. O app consulta primeiro o SQLite; no APK API, só tenta o sandbox se o CPF não existir localmente. O cadastro não é enviado ao servidor. A sessão é restaurada até o usuário sair.
- **Modelos de banco separados:** `database/schema.sql` e `database/seed.sql` são os scripts do MySQL de referência e do Docker. `database/mysql/schema.sql` preserva o exemplo original de `perfil`; não o aplique junto com o schema completo, pois ambos criam a mesma tabela. O Android não se conecta diretamente ao MySQL. No SQLite, o CPF é texto com 11 dígitos. As senhas são protegidas com PBKDF2-HMAC-SHA256, salt e 600.000 iterações. Os hashes SHA-256 antigos são atualizados no primeiro login bem-sucedido com senha.
- **Restauração de sessão local:** ao reabrir o app, `AuthProvider` restaura o token salvo em `expo-secure-store` e invalida a sessão automaticamente caso qualquer chamada autenticada retorne `401`.
- **Persistência offline:** além do token de sessão no `expo-secure-store`, não há cache persistente em banco local para lançamentos e faturas sem conexão.
- **Próximos passos de evolução:** adicionar testes E2E automatizados em emulador Android e automatizar o envio de builds assinados ao Firebase App Distribution via GitHub Actions.
