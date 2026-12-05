# Digital Banking · Web

Frontend estático em React 19, TypeScript, Vite e Tailwind. O modo demonstração não requer credenciais e não envia dados. A interface é separada em shell, contratos, design system, rede e módulos de conta e cartão.

## Executar

Na raiz do monorepo, use Node 22.12+ e npm:

```sh
npm ci
cp apps/web/.env.example apps/web/.env
npm run dev --workspace @dupla4/web
```

Abra `http://localhost:5173/Hackathon-sandbox-dupla4/`. Sem URL configurada, clique em **Entrar na demonstração** para navegar no Início, Minha conta e Meus cartões.

```sh
npm run typecheck --workspace @dupla4/web
npm run lint --workspace @dupla4/web
npm test --workspace @dupla4/web
npm run build --workspace @dupla4/web
```

## API real

Defina `VITE_API_BASE_URL` no `.env` local e deixe `VITE_USE_MOCKS=false` para iniciar com autenticação. Use HTTPS (HTTP é aceito somente para localhost). Defina `VITE_USE_MOCKS=true` para iniciar na demonstração. Quando uma URL válida estiver presente, a interface permite alternar entre os modos.

- As variáveis `VITE_*` ficam públicas no bundle. Nunca armazene CPF, senha ou token nelas. O token Bearer real fica apenas na memória da aba, até logout, expiração ou recarga.
- A API precisa aceitar a origem do Pages, os headers `Content-Type` e `Authorization`, e responder ao preflight de CORS. O frontend não usa proxy nem tenta contornar CORS. Se a rede/API ficar inacessível, o modo muda para demonstração com aviso explícito; respostas HTTP de autenticação rejeitada mantêm o erro da API.
- A coleção Postman e o arquivo Figma não estão no repositório. Os caminhos e campos em `src/core/network/{client,mappers}.ts` são **provisórios**, alinhados aos adapters Android. Início agrega os endpoints de conta e cartões; o cartão aceita faturas anteriores no payload. Substitua estas suposições pelos contratos oficiais após receber a coleção.
- Os tokens provisórios estão isolados em `src/core/design-system/tokens.css`. Substitua-os e revise textos quando o Figma oficial estiver disponível.

## GitHub Pages

1. Em **Settings → Pages → Build and deployment**, selecione **GitHub Actions** como origem.
2. Opcionalmente defina as variáveis de repositório `VITE_API_BASE_URL` e `VITE_USE_MOCKS`. Sem elas, a publicação usa demonstração.
3. Quando esta alteração estiver na `main`, o workflow **Deploy web to GitHub Pages** publica `apps/web/dist` automaticamente. Também pode ser acionado manualmente na `main`.

A URL esperada é `https://joaovictoreth1.github.io/Hackathon-sandbox-dupla4/`. O Vite usa a base `/Hackathon-sandbox-dupla4/`; rotas como `/#/conta` e `/#/cartoes` usam hash para evitar erros de recarga no Pages.
