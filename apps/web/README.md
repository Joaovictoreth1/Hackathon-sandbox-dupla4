# Digital Banking · Web

Frontend estático em React 19, TypeScript, Vite e Tailwind. O modo demonstração não requer credenciais e não envia dados. A interface é separada em shell, contratos, design system, rede e módulos de conta e cartão.

## Executar

Na raiz do monorepo, use Node 22.12+ e npm:

```sh
npm ci
cp apps/web/.env.example apps/web/.env
npm run dev --workspace @dupla4/web
```

Abra `http://localhost:5173/Hackathon-sandbox-dupla4/`. Para navegar com dados simulados, selecione **Experimentar modo demonstração** e **Entrar na demonstração**.

```sh
npm run typecheck --workspace @dupla4/web
npm run lint --workspace @dupla4/web
npm test --workspace @dupla4/web
npm run build --workspace @dupla4/web
```

## API real

Defina `VITE_API_BASE_URL` no `.env` local e deixe `VITE_USE_MOCKS=false` para iniciar com autenticação. Use HTTPS (HTTP é aceito somente para localhost). Defina `VITE_USE_MOCKS=true` para iniciar na demonstração. Quando uma URL válida estiver presente, a interface permite alternar entre os modos.

- As variáveis `VITE_*` ficam públicas no bundle. Nunca armazene CPF, senha ou token nelas. O token Bearer real fica apenas na memória da aba, até logout, expiração ou recarga.
- Com `VITE_API_BASE_URL` vazia, o Vite usa o proxy `/api` em desenvolvimento e o build de produção usa a URL padrão do sandbox. No Pages, a API precisa permitir a origem e os cabeçalhos solicitados no preflight de CORS; não há proxy no build estático. Falhas de rede/CORS ativam a demonstração com aviso, mas rejeições HTTP de autenticação não.
- A paleta escura, as medidas e os textos do login e as marcas dos nós `12841:12770`, `12841:12783` e `12841:13007` são compartilhados em [`packages/core-design-system`](../../packages/core-design-system). O navegador usa a fonte do sistema quando Averta Std não está instalada.

## GitHub Pages

1. Em **Settings → Pages → Build and deployment**, selecione **GitHub Actions** como origem.
2. Opcionalmente defina `VITE_API_BASE_URL` para substituir a URL padrão do sandbox ou `VITE_USE_MOCKS=true` para iniciar em demonstração.
3. Quando esta alteração estiver na `main`, o workflow **Deploy web to GitHub Pages** publica `apps/web/dist` automaticamente. Também pode ser acionado manualmente na `main`.

A URL esperada é `https://joaovictoreth1.github.io/Hackathon-sandbox-dupla4/`. O Vite usa a base `/Hackathon-sandbox-dupla4/`; rotas como `/#/conta` e `/#/cartoes` usam hash para evitar erros de recarga no Pages.
