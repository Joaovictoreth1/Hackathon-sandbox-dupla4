# Dupla4 Banking

Aplicativo bancário Android em React Native com Expo. A demonstração funciona sem API e inclui login, conta, transações, cartões, limites e faturas.

## Visão geral

Fluxo principal: Splash → Login → Home → Minha Conta ou Meus Cartões. A interface está em pt-BR e usa módulos isolados para permitir evolução paralela.

A versão web está em [`apps/web`](apps/web/README.md), com modo demonstração e workflow de GitHub Pages.

## Checklist de entrega

Os treze itens abaixo organizam a demonstração conforme os requisitos disponíveis no briefing. O edital completo ainda não foi fornecido para conferir esta lista.

| # | Item | Evidência |
| --- | --- | --- |
| 1 | Versões da plataforma | Expo 54, React Native 0.81.5 e TypeScript 5.9 |
| 2 | Boot e sessão | Splash restaura a sessão local antes da navegação |
| 3 | Login | CPF validado, senha com visibilidade, spinner, sucesso e erro |
| 4 | Início | Saudação da sessão, atalhos e navegação dos módulos |
| 5 | Minha Conta | Saldo, identificação e transações em `FlatList` |
| 6 | Meus Cartões | Limites, fatura atual, histórico e movimentações |
| 7 | Estados de tela | Carregamento, dados, conteúdo vazio e erro com retry |
| 8 | Responsividade | Safe area, teclado, layout fluido e valores com ajuste de fonte |
| 9 | Arquitetura | Diagrama, módulos desacoplados e contratos tipados |
| 10 | Execução isolada | Carregamento lazy, fallback/retry e dois harnesses |
| 11 | Dados e segurança | Adapters HTTP/mock, ACL, Bearer e SecureStore |
| 12 | Qualidade | TypeScript, ESLint, fronteiras, Jest e GitHub Actions |
| 13 | Entrega Android | Bundle, Expo Prebuild, APK debug e instruções Firebase |

## Pré-requisitos

- Node.js 20.19.4 ou superior (CI: Node 22), npm 10 ou superior
- Para build nativo: JDK 17, SDK Platform 36, Build Tools 36.0.0, NDK 27.1.12297006 e Platform Tools
- Dispositivo com depuração USB ou emulador Android para executar localmente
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
npm ci
cp .env.example apps/mobile/.env
```

## Configuração de ambiente

O Expo carrega variáveis `EXPO_PUBLIC_*` do arquivo `apps/mobile/.env` (diretório do projeto Expo):

| Variável | Descrição |
| --- | --- |
| `EXPO_PUBLIC_API_BASE_URL` | URL base da API; vazia ativa o modo demo |
| `EXPO_PUBLIC_USE_MOCKS` | `true` força dados simulados; `false` usa HTTP apenas quando há URL |
| `EXPO_PUBLIC_ENABLED_MODULES` | Módulos ativos separados por vírgula (`account,cards`) |

O `.env` local é ignorado pelo Git. Variáveis `EXPO_PUBLIC_*` ficam públicas no bundle: nunca armazene credenciais ou tokens nelas. Digite credenciais de teste no login; somente a sessão é persistida no SecureStore. Os adaptadores HTTP ainda refletem contratos provisórios, não a coleção oficial.

## Comandos Android

Na raiz, `npm run start --workspace @dupla4/mobile` inicia o Metro. Abra pelo Expo Go ou pressione `a` para escolher um emulador já iniciado. Para gerar e executar o app nativo com um aparelho conectado:

```sh
cd apps/mobile
npx expo prebuild -p android
npx expo run:android
```

O projeto nativo é gerado pelo Expo CNG e não é versionado. Para montar o APK debug, com `ANDROID_HOME` e `JAVA_HOME` configurados:

```sh
cd apps/mobile
npx expo prebuild -p android --no-install
cd android
./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

O APK de depuração usa Metro: mantenha-o aberto e, para conexão USB, execute `adb reverse tcp:8081 tcp:8081`. Para apenas exportar o bundle Android, execute a partir da raiz:

```sh
npm run export:android --workspace @dupla4/mobile
```

## Dados de teste

No modo demo, use as seguintes credenciais **fictícias**, que não funcionam na API:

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

```mermaid
flowchart TD
    Shell["apps/mobile · shell"] --> Registry["Registry e ModuleErrorBoundary"]
    Registry -. import dinâmico .-> Conta["packages/account · Minha Conta"]
    Registry -. import dinâmico .-> Cartoes["packages/cards · Meus Cartões"]
    Shell --> Core["packages/core · contratos, design system e rede"]
    Conta --> Core
    Cartoes --> Core
    Core --> API["API HTTP · Bearer"]
```

- npm workspaces mantém o app e os pacotes em um monorepo.
- `@dupla4/core` concentra contratos compartilhados, componentes básicos, tema e infraestrutura HTTP.
- Serviços de domínio separam interface, implementação HTTP e adaptador mock.
- A ACL converte a resposta de transporte de tipo desconhecido para modelos de tela; valores monetários ausentes permanecem desconhecidos, sem virar zero.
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
- Cada pacote exporta seu próprio `StandaloneHarness` com serviço local. Os testes renderizam as duas telas sem shell, sem autenticação e sem o outro domínio. O shell conhece apenas a interface pública e a função de carregamento, para que a quebra de um módulo não impeça a abertura do outro.

## Como testar fluxos

```sh
npm run lint
npm run typecheck
npm test
npm run check:boundaries
```

O CI executa os mesmos quatro comandos. O Jest cobre login bem-sucedido e rejeitado, mapeamento de DTO, Bearer, contratos, execução isolada e fallback/retry. No aparelho, teste senha inválida, login válido, as duas áreas e logout em larguras de 360 a 412dp.

## Firebase App Distribution

1. No Firebase Console, crie ou selecione o projeto, registre o pacote Android `br.com.dupla4.digitalbanking` e cadastre o grupo de testadores.
2. Para distribuição sem Metro, gere um APK de release com bundle embutido: configure a assinatura Android fora do Git e execute `./gradlew assembleRelease` em `apps/mobile/android`. Não use a chave debug para distribuição de produção.
3. Faça upload do APK assinado na interface App Distribution, ou use `firebase appdistribution:distribute <apk-assinado> --app "$FIREBASE_APP_ID" --groups "$FIREBASE_TESTER_GROUP"` em um ambiente autenticado. Não grave credenciais Firebase ou de assinatura no repositório.

## Limitações conhecidas

- A coleção Postman e o Figma oficiais não foram fornecidos: rotas HTTP, campos de transporte, textos e tokens visuais são provisórios.
- Dados de teste são estáticos e não devem ser tratados como dados bancários.
- Atalhos Pix, pagamentos e bloqueio são demonstrativos; não executam operações financeiras.
- A restauração de sessão recupera o token local sem validação remota até a API de sessão estar definida.
