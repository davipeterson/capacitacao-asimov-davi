# Semana 04: Tailwind CSS

Reconstruí o portfólio da semana 2 com Tailwind CSS v4 e documentei um design system mínimo, que vou reaproveitar no Gerenciador de Tarefas em Angular. Como visão única, a página do design system mede o contraste de cada par de cores do site, e um teste no CI confere os mesmos pares.

**Site publicado:** https://davipeterson.github.io/capacitacao-asimov-davi/semana-04-tailwind/

**Design system:** https://davipeterson.github.io/capacitacao-asimov-davi/semana-04-tailwind/design-system.html

**Protótipo no Figma:** https://www.figma.com/design/bY9xZrRv4D8hDl4vlPZcf1

![Portfólio v2 no tema escuro](./docs/preview.webp)

## O que foi feito

- **Tailwind no lugar do CSS anterior.** Os quatro arquivos CSS da v1 viraram dois: `tokens.css` e `main.css`. O resto está em classes utilitárias no HTML.
- **Tema customizado no `@theme`** (`src/styles/tokens.css`):
  - paleta própria, com as cores padrão do Tailwind desligadas (`--color-*: initial`);
  - fontes Anton, Geist e Geist Mono, hospedadas no repositório;
  - escala tipográfica: `text-hero`, `text-titulo`, `text-lead`, `text-contato`, `text-detalhe` e `text-apoio`;
  - espaçamentos `pagina`, `secao` e `topo`, que viram `px-pagina`, `py-secao` e `h-topo`;
  - breakpoint `md` em 54rem, o mesmo corte da v1;
  - animações com os keyframes dentro do tema.
- **Layout mobile-first em todas as seções:** a classe sem prefixo é o celular, e `md:` e `lg:` ajustam para telas maiores.
- **Componentes reutilizados no site** (`@layer components` em `src/styles/main.css`):
  - botão: `.btn` com `.btn-primario` ou `.btn-contorno`, e `.btn-icone` (tema e menu);
  - card: `.card`, nos projetos;
  - input: `.rotulo` e `.campo`, no formulário de contato, que é novo nesta versão;
  - badge: `.badge` e `.badge-ativo`, no status dos projetos.
- **Página do design system** (`design-system.html`) com cores, contraste, tipografia, espaçamento e componentes.
- **Site publicado no GitHub Pages**, nos links acima.

### Visão única: contraste medido

- **Na página** (`src/design-system/medidor.ts`): cada par de texto e fundo usado no site aparece com a razão de contraste e o nível WCAG (AA ou AAA). A medição usa a cor que o navegador pintou (`getComputedStyle`), e a fórmula está em `src/design-system/contraste.ts`.
- **No CI** (`tests/tokens.test.ts`): o teste lê o `tokens.css` e exige pelo menos 4,5:1 em todos os pares de `src/design-system/pares.ts`. Se um token mudar e o contraste cair, o PR falha.
- **Para o Angular:** o `tokens.css` não depende do resto do portfólio. No Gerenciador de Tarefas, basta importar depois do Tailwind.

### Bônus

- **Modo escuro com `dark:`:** o escuro é o padrão, e o botão de sol e lua troca para o claro. Liguei o `dark:` ao atributo `data-tema` do `<html>` com `@custom-variant`, para seguir o botão e não a preferência do sistema. Os pares de cor (`texto-suave`, `superficie-fundo`, `borda-linha` etc.) são `@utility` com o tom claro e o `dark:` juntos.
- **Foco e hover acessíveis:** foco visível em roxo nos dois temas, hover em links, botões, cards e campos, e erro do formulário ligado ao campo por `aria-invalid` e `aria-describedby`.
- **Protótipo no Figma comparado ao resultado:** veja [Figma](#figma).

### Extras

- `prettier-plugin-tailwindcss` ordenando as classes, conferido no CI.
- 25 testes com Vitest: fórmula de contraste, contraste dos pares nos dois temas e o `mailto:` do formulário.
- TypeScript estrito e ESLint `strictTypeChecked`, como na semana 3.
- Lighthouse no CI para as duas páginas da semana 4 e para a semana 3, com nota mínima 90. Medido localmente:

| Página              | Performance | Acessibilidade | Boas práticas | SEO |
| ------------------- | :---------: | :------------: | :-----------: | :-: |
| Portfólio           |     99      |      100       |      100      | 100 |
| Design system       |     100     |      100       |      100      | 100 |
| Semana 03 (tarefas) |     100     |      100       |      100      | 100 |

- Animações só com `motion-safe:`. Com movimento reduzido, a faixa de tecnologias vira uma grade parada.
- O tema usa a mesma chave da semana 3 no `localStorage`, então a escolha vale nas duas páginas.

## Como rodar

Precisa de Node 20 ou mais.

```bash
git clone https://github.com/davipeterson/capacitacao-asimov-davi.git
cd capacitacao-asimov-davi/semana-04-tailwind
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente http://localhost:5173). O design system fica em `/design-system.html`.

| Comando                | O que faz                                       |
| ---------------------- | ----------------------------------------------- |
| `npm run dev`          | Servidor de desenvolvimento                     |
| `npm run build`        | Checa os tipos e gera as duas páginas em `dist` |
| `npm run preview`      | Serve o build localmente                        |
| `npm test`             | Roda os testes do Vitest                        |
| `npm run lint`         | ESLint                                          |
| `npm run format:check` | Confere a formatação e a ordem das classes      |

## Estrutura

```text
semana-04-tailwind
├── index.html                    portfólio v2
├── design-system.html            documentação do design system
├── vite.config.ts                plugin do Tailwind, duas páginas no build e Vitest
├── .prettierrc.json              Prettier com o plugin que ordena as classes
├── .htmlvalidate.json            aceita o HTML no formato do Prettier
├── public/favicon.svg
├── src
│   ├── main.ts                   entrada do portfólio
│   ├── design-system.ts          entrada da página do design system
│   ├── styles
│   │   ├── tokens.css            @theme: cores, fontes, escala, espaçamentos e animações
│   │   └── main.css              Tailwind, dark:, @font-face, pares de cor e componentes
│   ├── design-system
│   │   ├── contraste.ts          fórmula de contraste da WCAG 2.2
│   │   ├── pares.ts              pares de texto e fundo de cada tema
│   │   └── medidor.ts            mede os pares na página
│   ├── ui
│   │   ├── dom.ts                busca de elemento com checagem de tipo
│   │   ├── tema.ts               botão de sol e lua
│   │   ├── menu.ts               menu do celular
│   │   └── contato.ts            validação do formulário e mailto:
│   └── assets                    fontes woff2 e fotos webp
└── tests
    ├── contraste.test.ts
    ├── tokens.test.ts
    └── contato.test.ts
```

## Decisões técnicas

| Decisão                                 | Por quê                                                                                                                |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Tailwind v4 com `@theme`                | Os tokens ficam em CSS, sem `tailwind.config.js`, e o arquivo pode ser importado em outro projeto.                     |
| Vite com `@tailwindcss/vite`            | É a instalação oficial do v4 e o mesmo Vite da semana 3.                                                               |
| Paleta padrão desligada                 | Só as cores do sistema geram classes.                                                                                  |
| `dark:` ligado ao `data-tema`           | O padrão do Tailwind segue o sistema operacional; aqui quem decide é o botão.                                          |
| Pares de cor como `@utility`            | Evita repetir `text-tinta-600 dark:text-cinza-500` em todo lugar, e ainda aceita variantes como `hover:`.              |
| `@apply` só nos pares e nos componentes | O resto continua utilitário no HTML.                                                                                   |
| Variante `*:` nas listas                | As classes das linhas ficam uma vez no elemento pai.                                                                   |
| Erros com `peer-aria-invalid:`          | O JS só marca `aria-invalid`, e o CSS mostra a mensagem.                                                               |
| Formulário com `mailto:`                | O site é estático, sem backend nem serviço externo.                                                                    |
| Contraste com `getComputedStyle`        | Mede a cor que foi pintada, não o valor do arquivo.                                                                    |
| Script de tema no `<head>`              | Aplica o tema salvo antes da primeira pintura.                                                                         |
| Preload das fontes                      | Corrigiu o layout shift do título no design system (CLS de 0,29 para 0).                                               |
| html-validate no formato do Prettier    | O Prettier precisa formatar o HTML para ordenar as classes, então ajustei `void-style` e `doctype-style` no validador. |

## Figma

Antes de reconstruir, importei a v1 publicada para o Figma com o plugin html.to.design, em 1440 e 390 px e nos dois temas. Esse arquivo serviu de protótipo para a v2.

**Arquivo:** https://www.figma.com/design/bY9xZrRv4D8hDl4vlPZcf1

![Protótipo da v1 no Figma ao lado da v2 em Tailwind](./docs/figma-comparacao.webp)

| Ponto                                  | Protótipo (v1)            | v2 em Tailwind                                                                                                                 |
| -------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Hero, tecnologias, sobre e habilidades | referência                | mesmo layout, tipografia e cores                                                                                               |
| Projetos                               | linhas com borda embaixo  | `.card` com borda completa e status em `.badge`                                                                                |
| Contato                                | link "Diga oi" e contatos | formulário com nome, e-mail e mensagem                                                                                         |
| Navegação e rodapé                     | sem design system         | link para a página do design system                                                                                            |
| Links de texto                         | sublinhados               | na primeira versão ficaram sem sublinhado, porque o Preflight do Tailwind remove. Vi na comparação e corrigi no `@layer base`. |

## Fluxo de trabalho

| Branch                   | Pull Request | Issue                                                        |
| ------------------------ | ------------ | ------------------------------------------------------------ |
| `chore/config-tailwind`  | #47          | #39 Configurar Vite, Tailwind v4 e o tema customizado        |
| `feat/tema-escuro`       | #48          | #40 Modo escuro com o prefixo dark: e pares de cor           |
| `feat/componentes`       | #49          | #41 Componentes do design system: botão, card, input e badge |
| `feat/layout-responsivo` | #50          | #42 Reconstruir o portfólio com layout mobile-first          |
| `feat/design-system`     | #51          | #43 Página do design system com contraste medido             |
| `ci/tailwind`            | #52          | #44 Adaptar CI, Lighthouse e deploy para a semana 04         |
| `docs/readme-semana-04`  | #53          | #45 Documentar a semana 04 no README                         |
| `docs/figma`             | #54          | #46 Comparar o protótipo do Figma com a v2                   |

Cada etapa saiu da branch `semana-04-tailwind` e voltou para ela por Pull Request com os checks verdes. O PR final leva a semana para a `main`.

## Dificuldades encontradas

- **Tempo:** a semana caiu no fechamento do semestre da faculdade. Como o visual já existia desde a semana 2, a reconstrução foi rápida.
- **Layout shift no design system:** o Lighthouse deu 85 de performance nessa página. A troca de fonte no título em Anton empurrava o conteúdo (CLS 0,29). Resolvi com preload das fontes.
- **Prettier e html-validate:** o conflito da semana 3 voltou, mas agora o HTML precisa passar pelo Prettier para ordenar as classes. Ajustei as regras do html-validate em vez de tirar o HTML do Prettier.
- **CSS maior que o da v1:** o CSS gerado tem 32,9 kB (6,7 kB com gzip), contra 12,6 kB (3,2 kB com gzip) da v1. A diferença vem do Preflight e das classes da página do design system.
