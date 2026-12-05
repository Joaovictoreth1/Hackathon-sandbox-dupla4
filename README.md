# Dupla4 Banking

Aplicativo bancário Android em React Native com Expo. Este repositório é o esqueleto inicial do hackathon: autenticação mock, conta e cartões com dados demonstrativos e contratos prontos para conectar à API.

## Visão geral

Fluxo principal: Splash → Login → Home → Minha Conta ou Meus Cartões. A interface está em pt-BR e usa módulos isolados para permitir evolução paralela.

## Pré-requisitos

- Node.js 20 ou superior e npm 10 ou superior
- Android Studio/SDK para emulador ou dispositivo Android com depuração USB
- Expo Go para executar no dispositivo sem build nativo local

## Versões

- Expo SDK 54
- React Native 0.81.5 (requisito mínimo do SDK: 0.80)
- React 19.1
- TypeScript 5.9
- React Navigation 7 (native-stack)

## Instalação

Na raiz do repositório:

```sh
npm install
cp .env.example apps/mobile/.env
```

## Configuração de ambiente

O Expo carrega variáveis `EXPO_PUBLIC_*` do arquivo `apps/mobile/.env` (diretório do projeto Expo):

| Variável | Descrição |
| --- | --- |
| `EXPO_PUBLIC_API_BASE_URL` | URL base da API; endpoints reais ainda serão definidos |
| `EXPO_PUBLIC_USE_MOCKS` | `true` usa adaptadores locais; `false` usa serviços HTTP |
| `EXPO_PUBLIC_ENABLED_MODULES` | Módulos ativos separados por vírgula (`account,cards`) |

Não coloque tokens, senhas ou credenciais no `.env` versionado. O `.env` é ignorado pelo Git.

## Comandos Android

```sh
npx expo start
```

Abra o projeto pelo Expo Go ou pressione `a` para abrir um emulador Android já iniciado. Para gerar e executar o app nativo local:

```sh
npx expo run:android
```

Para apenas verificar/exportar o bundle Android:

```sh
npx expo export --platform android
```

## Dados de teste

Com `EXPO_PUBLIC_USE_MOCKS=true`, use:

- CPF: `000.000.000-00`
- Senha: `123456`

Os demais dados de conta, cartão e movimentações são exemplos locais e não representam saldos reais.

## Organização do projeto

```text
apps/mobile/       Shell Expo, autenticação, navegação e telas de entrada
packages/core/     HTTP, sessão, tema, UI, formatadores e contrato de módulo
packages/account/  Conta, transações, serviços HTTP/mock e telas
packages/cards/    Cartões, movimentações, serviços HTTP/mock e telas
scripts/           Checagens locais de isolamento entre módulos
```

## Arquitetura e decisões

- npm workspaces mantém o app e os pacotes em um monorepo.
- `@dupla4/core` concentra contratos compartilhados, componentes básicos, tema e infraestrutura HTTP.
- Serviços de domínio separam interface, implementação HTTP e adaptador mock.
- A sessão pertence ao shell e persiste o token usando `expo-secure-store`.
- A camada HTTP envia JSON, token Bearer quando presente e timeout; erros expõem status, código e mensagem.
- Os tokens visuais e a escala responsiva são placeholders até a chegada do Figma.

## Estratégia de modularização

- O registry em `apps/mobile/src/modules/registry.ts` descreve carregadores dinâmicos dos módulos.
- Cada pacote exporta um `FeatureModule` com identificador, título, rota de entrada e componentes de rota.
- `React.lazy` e `Suspense` carregam a rota no acesso; um ErrorBoundary oferece nova tentativa e o fallback “Módulo indisponível”.
- `EXPO_PUBLIC_ENABLED_MODULES` controla a disponibilidade independente dos módulos; atalhos desativados continuam visíveis como indisponíveis.
- `npm run check:boundaries` e regras ESLint evitam imports cruzados entre account/cards e dependências de `apps/*` nos módulos.
- Cada módulo depende somente de `@dupla4/core` (além dos peers React/React Native).

## Como testar fluxos

```sh
npm run lint
npm run typecheck
npm test
npm run check:boundaries
```

No app, entre com o CPF e senha de teste, abra os atalhos Minha Conta e Meus Cartões, confira os dados mock e use sair para retornar à tela de login.

## Firebase App Distribution

TODO: configurar Firebase App Distribution quando o projeto e as credenciais do hackathon estiverem disponíveis.

## Limitações conhecidas

- Endpoints e contrato definitivo da API ainda não foram fornecidos.
- Figma e identidade visual final ainda não estão disponíveis.
- Dados de teste são estáticos e não devem ser tratados como dados bancários.
- Fluxos de Pix, pagamentos, bloqueio e fatura são atalhos demonstrativos.
- A restauração de sessão recupera o token local sem validação remota até a API de sessão estar definida.
