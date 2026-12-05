# Credsystem Digital Banking — Hackathon 2026

> Aplicativo mobile Android de serviços financeiros digitais (**Dupla4 Banking**), construído em **React Native 0.81.5** com **Expo SDK 54**, **TypeScript** e **arquitetura modular desacoplada** em monorepo (`npm workspaces`), com isolamento estático de domínios, carregamento dinâmico (*lazy loading*), contenção de falhas por módulo e Anti-Corruption Layer (ACL) resiliente.

![React Native](https://img.shields.io/badge/React%20Native-0.81.5-61DAFB?logo=react&logoColor=white)
![Expo SDK](https://img.shields.io/badge/Expo%20SDK-54-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-3178C6?logo=typescript&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Android-3DDC84?logo=android&logoColor=white)
![Architecture](https://img.shields.io/badge/Arquitetura-Modular%20(Account%20%7C%20Cards)-123B35)

### Links Rápidos

- **Repositório:** [Joaovictoreth1/Hackathon-sandbox-dupla4](https://github.com/Joaovictoreth1/Hackathon-sandbox-dupla4)
- **Pipeline de CI (GitHub Actions):** [`.github/workflows/ci.yml`](./.github/workflows/ci.yml)
- **Validação de Fronteiras entre Módulos:** [`scripts/check-boundaries.mjs`](./scripts/check-boundaries.mjs)
- **Variáveis de Ambiente de Referência:** [`.env.example`](./.env.example)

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

O **Dupla4 Banking** é um aplicativo mobile Android de serviços financeiros digitais projetado para entregar o fluxo completo de banco digital com foco em qualidade de engenharia, modularização real e resiliência:

```text
Splash Screen ──► Login (CPF + Senha) ──► Home ──┬──► Minha Conta (@dupla4/account)
                                                 └──► Meus Cartões (@dupla4/cards)
```

- **Experiência completa em PT-BR:** inicialização com restauração segura de sessão (`SplashScreen`), autenticação com máscara e validação de CPF + alternância de visibilidade de senha (`LoginScreen`), tela inicial com saudação e atalhos para produtos (`HomeScreen`), consulta de conta e extrato (`AccountScreen`) e gestão de cartões, limites, faturas e movimentações (`CardsScreen`).
- **Resiliência na integração com API (ACL):** todos os payloads HTTP passam por uma *Anti-Corruption Layer* (`packages/core/src/dto.ts` e mappers de domínio) que normaliza respostas desconhecidas, descarta registros inválidos e preserva valores monetários ausentes como desconhecidos (`—`) em vez de mascará-los como `R$ 0,00`.
- **Modo Demo pronto para avaliação:** na ausência de URL de API ou com `EXPO_PUBLIC_USE_MOCKS=true`, o app opera com adaptadores locais determinísticos, permitindo testar todos os fluxos ponta a ponta imediatamente.
- **Responsividade Android:** proteção de áreas seguras (`SafeAreaProvider` / `SafeAreaView`), ajuste de teclado (`KeyboardAvoidingView`), escala fluida (`useResponsiveScale`), listagem performática com `FlatList` e prevenção de quebra/overflow em valores monetários e numerações de cartão (`adjustsFontSizeToFit` + `numberOfLines={1}`).
- **Design System tokenizado:** cores, tipografia e espaçamentos centralizados em `@dupla4/core` para garantir consistência visual e troca direta pelos tokens finais do Figma.

---

## 2. Pré-requisitos

Para executar e compilar o projeto do zero em ambiente local:

- **Node.js:** `>= 20.19.4` (o pipeline de CI utiliza **Node 22**)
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

Todas as versões abaixo foram extraídas diretamente dos arquivos `package.json`, `apps/mobile/package.json`, `packages/*/package.json` e `.github/workflows/ci.yml`:

| Componente / Biblioteca | Versão | Origem no Repositório |
| --- | --- | --- |
| **Node.js** | `>= 20.19.4` (CI: `22`) | `.github/workflows/ci.yml` |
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

> **Observação sobre Android/Gradle:** O projeto utiliza o fluxo **Expo Continuous Native Generation (CNG)**. A pasta `apps/mobile/android/` não é versionada no Git e é gerada automaticamente a partir de `apps/mobile/app.json` (pacote `br.com.dupla4.digitalbanking`) via `npx expo prebuild -p android`.

---

## 4. Instalação das Dependências

O projeto utiliza **npm workspaces** (`apps/*` e `packages/*`), instalando todas as dependências do shell mobile e dos pacotes de domínio em um único comando na raiz:

```bash
# 1. Clone o repositório
git clone https://github.com/Joaovictoreth1/Hackathon-sandbox-dupla4.git
cd Hackathon-sandbox-dupla4

# 2. Instale todas as dependências do monorepo (reprodutível via package-lock.json)
npm ci

# 3. Crie o arquivo de variáveis de ambiente dentro do app Expo
cp .env.example apps/mobile/.env
```

> Caso prefira instalar atualizando o lockfile localmente, `npm install` também é suportado na raiz.

---

## 5. Configurações de Ambiente

O Expo carrega automaticamente variáveis prefixadas com `EXPO_PUBLIC_*` a partir de `apps/mobile/.env`, criado a partir do modelo `.env.example` na raiz:

```env
# Public settings only. An empty URL always enables demo mode.
EXPO_PUBLIC_API_BASE_URL=
EXPO_PUBLIC_USE_MOCKS=false
EXPO_PUBLIC_ENABLED_MODULES=account,cards
```

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `EXPO_PUBLIC_API_BASE_URL` | *(vazio)* | URL base da API de Digital Banking. Quando vazia, o app ativa automaticamente o modo demo com adaptadores locais. |
| `EXPO_PUBLIC_USE_MOCKS` | `false` | `true` força o uso dos adaptadores simulados mesmo quando há uma URL configurada; `false` usa os serviços HTTP quando `EXPO_PUBLIC_API_BASE_URL` está preenchida. |
| `EXPO_PUBLIC_ENABLED_MODULES` | `account,cards` | Lista separada por vírgula dos módulos habilitados no shell (`account`, `cards`). Permite ligar/desligar domínios independentemente sem alterar código. |

### Política de Segurança

- O arquivo `.env` está listado no `.gitignore` e **nunca deve ser versionado no Git**.
- Variáveis `EXPO_PUBLIC_*` são incorporadas em texto claro ao bundle cliente do Expo: **jamais armazene senhas, chaves privadas ou tokens de acesso nessas variáveis**.
- As credenciais de usuário são informadas exclusivamente em tempo de execução na tela de Login, e apenas o token de sessão é persistido de forma cifrada no dispositivo via `expo-secure-store` (chave `dupla4.session.token`).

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

O projeto Android gerado pelo Expo assina esses APKs com a chave de debug do template. O release é instalável e serve para o Firebase App Distribution do hackathon, mas não para produção. Para atualizar uma instalação existente, use a mesma chave ou desinstale antes o APK assinado com outra chave.

---

## 7. Dados de Teste

### 7.1 Modo Demo / Mock (Ativo por Padrão)

Quando `EXPO_PUBLIC_API_BASE_URL` está vazia ou `EXPO_PUBLIC_USE_MOCKS=true`, utilize as credenciais fictícias abaixo (validadas em `apps/mobile/src/auth/mockAuthService.ts`):

| Campo | Valor de Teste (Mock) |
| --- | --- |
| **CPF** | `000.000.000-00` |
| **Senha** | `123456` |
| **Conta Mock (`contaId`)** | `acc-001` (Agência `0001` · Conta `12345-6` · Saldo `R$ 4.280,75`) |
| **Cartão Mock (`cardId`)** | `card-001` (Visa · Final `4821` · Limite Total `R$ 8.000,00` · Disponível `R$ 6.120,50`) |

### 7.2 Integração com API Real (Coleção Postman do Hackathon)

Quando a coleção oficial `materiais/colecao-postman-digital-banking.json` e o endpoint oficial da organização forem disponibilizados:

1. Extraia a URL base da coleção Postman e defina em `apps/mobile/.env`:
   ```env
   EXPO_PUBLIC_API_BASE_URL=https://sua-api-hackathon.exemplo.com
   EXPO_PUBLIC_USE_MOCKS=false
   ```
2. Utilize na tela de Login o `username` (CPF) e `password` (senha) fornecidos pela coleção Postman **sem jamais gravar esses dados no repositório ou no `.env`**.
3. Os adaptadores HTTP reais já estão prontos em `apps/mobile/src/auth/httpAuthService.ts`, `packages/account/src/api/httpService.ts` e `packages/cards/src/api/httpService.ts`, utilizando `Authorization: Bearer <token>` e mapeamento resiliente de DTOs (`contaId` / `cardId` obtidos dinamicamente das respostas).

### 7.3 Cenários Testáveis

- **Login válido:** preencher CPF `000.000.000-00` e senha `123456` → spinner de carregamento → acesso à Home com saudação da sessão.
- **CPF inválido:** informar sequência inválida → bloqueio imediato no formulário com mensagem `"Informe um CPF válido."`.
- **Senha vazia ou incorreta:** tentar entrar sem senha (`"Informe sua senha."`) ou com senha errada (`"CPF ou senha inválidos."`), mantendo o formulário interativo para nova tentativa.
- **Carregamento, erro e atualização:** navegar entre Home, Minha Conta e Meus Cartões, acionar atualização manual e testar estados de carregamento/erro/vazio.

---

## 8. Organização do Projeto

Estrutura real do monorepo e responsabilidade de cada diretório e pacote:

```text
Hackathon-sandbox-dupla4/
├── .env.example                            # Modelo de variáveis públicas do Expo
├── .github/
│   └── workflows/
│       └── ci.yml                          # CI: typecheck, lint, check:boundaries e Jest (Node 22)
├── eslint.config.js                        # ESLint 9 + regra no-restricted-imports por domínio
├── jest.config.js                          # Configuração global do Jest (preset jest-expo)
├── package.json                            # Scripts raiz e definição dos npm workspaces
├── tsconfig.base.json                      # Configuração TypeScript compartilhada
├── scripts/
│   └── check-boundaries.mjs                # Verificador estático de isolamento entre módulos
├── apps/
│   └── mobile/                             # Shell Host Expo (@dupla4/mobile)
│       ├── App.tsx                         # SafeAreaProvider, AuthProvider e NativeStackNavigator
│       ├── app.json                        # Metadados Expo e package Android (br.com.dupla4.digitalbanking)
│       ├── package.json                    # Dependências do shell e scripts Expo
│       └── src/
│           ├── auth/                       # AuthProvider (SecureStore), httpAuthService, mockAuthService e testes
│           ├── modules/                    # registry.ts (dynamic imports + cache/retry) e testes
│           └── screens/                    # SplashScreen, LoginScreen, HomeScreen, ModuleScreen (ErrorBoundary) e testes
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

- Os tokens visuais ficam centralizados em `packages/core/src/theme.ts` (`colors`, `typography`, `spacing`) e são consumidos exclusivamente pelos primitivos reutilizáveis em `packages/core/src/ui.tsx` (`Screen`, `Text`, `Button`, `TextInput`, `Card`, `ListItem`, `ShortcutGrid`, `LoadingState`, `ErrorState`, `EmptyState`).
- Essa camada de abstração permite aplicar a identidade visual definitiva do Figma alterando apenas os tokens do `@dupla4/core`, sem retrabalho nas telas de negócio.

### 9.3 Responsividade Android

- **Áreas seguras e teclado:** `App.tsx` encapsula a navegação com `SafeAreaProvider` + `SafeAreaView`, e `LoginScreen` utiliza `KeyboardAvoidingView` combinado com `ScrollView` (`keyboardShouldPersistTaps="handled"`).
- **Densidades e larguras de tela:** `useResponsiveScale` (`packages/core/src/responsive.ts`) adapta espaçamentos proporcionalmente a partir da largura base de `375dp` com teto de `1.25x` para telas maiores.
- **Prevenção de overflow monetário:** valores de saldo, limites, faturas e número do cartão utilizam `adjustsFontSizeToFit` e `numberOfLines={1}`, e o container lateral do `ListItem` limita sua largura a `maxWidth: '55%'` com alinhamento à direita.
- **Desempenho de listas:** o extrato de `AccountScreen` utiliza `FlatList` com `ListHeaderComponent`, `ListEmptyComponent` e `ListFooterComponent`.

### 9.4 Gestão de Estado, Sessão e Tratamento de Erros

- **Sessão centralizada no Shell:** `AuthProvider` gerencia `token`, `user`, `isRestoring`, `splashComplete`, `signIn` e `signOut`, persistindo o token via `expo-secure-store` e expondo apenas o contrato público (`SessionContext` + `HttpProvider`) aos módulos.
- **Estados explícitos de UI:** todas as telas de dados implementam explicitamente os 4 estados (*Loading* com `LoadingState`, *Success*, *Empty* com `EmptyState` e *Error* com `ErrorState` + ação de nova tentativa).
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
4. **Tratamento isolado de falhas via `ModuleErrorBoundary`:**
   - Em `apps/mobile/src/screens/ModuleScreen.tsx`, cada módulo carregado é protegido por `ModuleErrorBoundary`. Caso um módulo falhe no carregamento, lance exceção em renderização ou esteja desabilitado via `EXPO_PUBLIC_ENABLED_MODULES`, o usuário vê o fallback controlado `"Módulo indisponível"` com botão **"Tentar novamente"** (`resetModuleLoad`), enquanto a Home e os demais módulos continuam operando normalmente.
5. **Execução isolada (*Standalone Harness*) de cada módulo:**
   - Tanto `packages/account/src/index.ts` quanto `packages/cards/src/index.ts` exportam `StandaloneHarness`, permitindo montar e testar `AccountScreen` e `CardsScreen` de forma completamente autônoma (sem shell, sem autenticação e sem o outro domínio), validado nos testes automatizados em `apps/mobile/src/screens/__tests__/ModuleScreen.test.tsx` e nos pacotes de domínio.

---

## 11. Instruções para Testar os Fluxos Obrigatórios

Roteiro objetivo de validação para a banca avaliadora:

### 11.1 Checklist de Fluxos no Aplicativo

1. **Splash Screen:**
   - Abra o aplicativo e observe a exibição da tela inicial (`Dupla4` + indicador de carregamento) durante a restauração da sessão local (`SecureStore`) antes do redirecionamento automático.
2. **Login (validação, loading, erro e sucesso):**
   - Teste um CPF inválido → verifique a mensagem `"Informe um CPF válido."`.
   - Informe `000.000.000-00` sem senha → verifique `"Informe sua senha."`.
   - Informe `000.000.000-00` e uma senha incorreta → clique em **Mostrar senha / Ocultar senha**, envie e verifique o erro `"CPF ou senha inválidos."` sem bloquear nova tentativa.
   - Informe `000.000.000-00` e senha `123456` → observe o indicador de carregamento no botão e a transição para a Home.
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
npm test                   # Jest: 7 suítes / 15 testes (auth, HTTP, ACL, formatters, registry, ModuleScreen)
```

---

## 12. Instruções de Acesso ao Firebase App Distribution

### 12.1 Para Avaliadores / Testadores (Instalação no Android)

1. Abra no dispositivo Android o e-mail de convite enviado pelo **Firebase App Distribution** para a conta cadastrada pela organização e toque em **Aceitar convite** (*Accept invitation*).
2. Siga o redirecionamento para instalar e autenticar-se no aplicativo **Firebase App Tester** com a mesma conta Google convidada.
3. No **App Tester**, localize o aplicativo **Dupla4 Banking** (`br.com.dupla4.digitalbanking`), selecione a versão mais recente publicada e toque em **Download**.
4. Quando o Android solicitar permissão, habilite **"Instalar apps desconhecidos"** / **"Fontes confiáveis"** para o App Tester e conclua a instalação do APK.
5. Abra o **Dupla4 Banking** no aparelho e siga o roteiro da [Seção 7 (Dados de Teste)](#7-dados-de-teste) e da [Seção 11 (Fluxos Obrigatórios)](#11-instruções-para-testar-os-fluxos-obrigatórios).

### 12.2 Para a Equipe (Publicação de Novas Builds)

1. No **Firebase Console**, selecione o projeto da equipe, garanta o registro do app Android com `applicationId` `br.com.dupla4.digitalbanking` e cadastre o grupo de testadores (ex.: banca avaliadora).
2. Gere e teste o APK de release seguindo a [Seção 6.4](#64-gerar-pacote-apk-debug-e-release-via-gradle). Para distribuição fora do hackathon, configure uma chave de assinatura dedicada fora do Git.
3. Publique o APK via Firebase CLI em ambiente autenticado (sem versionar credenciais ou tokens no repositório):
   ```bash
   firebase appdistribution:distribute \
     apps/mobile/android/app/build/outputs/apk/release/app-release.apk \
     --app "$FIREBASE_APP_ID" \
     --groups "$FIREBASE_TESTER_GROUP" \
     --release-notes "Build Hackathon Credsystem 2026 - Dupla4 Banking"
   ```

---

## 13. Limitações Conhecidas da Solução

Com transparência técnica sobre o escopo atual do MVP de Hackathon:

- **Coleção Postman e Figma oficiais pendentes:** os endpoints HTTP (`httpAuthService`, `packages/account/src/api/httpService.ts`, `packages/cards/src/api/httpService.ts`) e os tokens de tema (`packages/core/src/theme.ts`) foram estruturados com contratos provisórios e prontos para substituição direta assim que a coleção oficial e o design final forem incorporados ao repositório.
- **Atalhos secundários demonstrativos:** ações como *Fazer um Pix*, *Pagar contas*, *Transferir*, *Bloquear cartão*, *Ver fatura* e *Cartão virtual* são apresentadas de forma visual/navegacional (conforme escopo de leitura do MVP), sem operações transacionais de escrita.
- **Restauração de sessão sem validação remota:** ao reabrir o app, `AuthProvider` restaura o token salvo em `expo-secure-store` localmente sem consultar um endpoint `/me` ou `/session/validate` (será ativado quando o contrato da API definir esse endpoint).
- **Persistência offline:** além do token de sessão no `expo-secure-store`, não há cache persistente em banco local para extratos e faturas em modo offline.
- **Próximos passos de evolução:** plugar a URL e os contratos definitivos da coleção Postman, aplicar os tokens finais do Figma em `@dupla4/core`, adicionar testes E2E em emulador Android e automatizar o envio de builds assinados ao Firebase App Distribution via GitHub Actions.
