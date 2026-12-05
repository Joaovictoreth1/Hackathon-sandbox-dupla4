# Senior Bank — projeto editável no Figma

1. Baixe ou clone este repositório. Se recebeu o ZIP do plugin, extraia-o primeiro.
2. No **Figma Desktop**, crie um arquivo em branco do tipo **Design**, não FigJam.
3. No menu do Figma, selecione **Plugins → Development → Import plugin from manifest…** e abra o `manifest.json` desta pasta.
4. Ainda em **Plugins → Development**, execute **Senior Bank – Gerar design**. Não é necessário instalar dependências nem compilar.
5. Renomeie o arquivo para **Senior Bank** e use **Share** para obter o link. No modo **Prototype**, selecione a tela Splash de uma plataforma e use **Present** para percorrer o fluxo.

O plugin monta três páginas:

| Página | Conteúdo |
| --- | --- |
| Design System | Estilos locais de cor e texto e componentes editáveis: botões, campos, cards, atalhos, barra de limite e avisos. |
| Telas Android | Sete frames de 412 × 917: Splash, Login, Login erro, Home, Home valores ocultos, Minha Conta e Meus Cartões. |
| Telas Web | Os mesmos sete estados em 1440 × 960, com login de duas colunas e navegação lateral. |

Os frames foram reconstruídos com camadas nativas, textos e auto layout. Use as capturas PNG como referência de implementação: elas não substituem as camadas editáveis nem são idênticas ao protótipo. O fluxo usa dados fictícios, não se conecta à API e não envia informações à rede. Os logotipos Credsystem e Portal do Cartão são os PNGs oficiais incluídos no repositório.

As cores e os textos de autenticação são uma cópia de `packages/core-design-system/tokens.ts`. O plugin tenta carregar Manrope e Space Grotesk para a web, Roboto para o Android e Inter como alternativa. Execute em um arquivo novo para evitar duplicatas.
