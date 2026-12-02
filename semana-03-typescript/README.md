# Semana 03: TypeScript

Lista de Tarefas tipada, feita em TypeScript puro com Vite, em que os tipos impedem estados inválidos em vez de só anotar o código. A visão única é uma lista pensada para semanas corridas: prazos que avisam o que é urgente, etiquetas com filtros para separar os contextos e desfazer/refazer para o clique errado.

**Site publicado:** https://davipeterson.github.io/capacitacao-asimov-davi/semana-03-typescript/

![Lista de tarefas no tema escuro](./docs/preview.webp)

## O que foi feito

- **TypeScript em modo `strict`**, com opções além do strict: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns` e `noFallthroughCasesInSwitch`.
- **Enums** `Status` e `Prioridade`, **interfaces** `DadosTarefa` e `NovaTarefa`, **union types** como `SituacaoPrazo` e `Acao`, e **generics** em `Resultado<T, E>`, `Pilha<T>`, `Armazenamento<T>` e `Predicado<T>`.
- **Classe `Tarefa`** com `readonly` (id, título, data de criação), `private` (status, alterado só por método) e `public` (prioridade, prazo e etiquetas). O construtor é privado: toda tarefa nasce por `Tarefa.criar()`, que valida o título, ou por `Tarefa.restaurar()`, que recebe dados já validados.
- **Módulo de utilitários** (`src/utils/tarefas.ts`) com 10 funções tipadas: `validarTitulo`, `ehDataISO`, `hojeISO`, `formatarData`, `situacaoDoPrazo`, `descreverSituacao`, `filtrarPorStatus`, `ordenarPorPrioridade`, `ordenarPorPrazo` e `normalizarEtiquetas`.
- **Criar, listar, concluir e remover** tarefas, com a lista ordenada por status, prazo e prioridade.
- **Zero `any`:** a regra `no-explicit-any` do ESLint está como erro e roda no CI.

### Visão única: uma lista para semanas corridas

Fiz a lista que eu mesmo precisava nessas semanas de provas, trabalhos, seminário e Asimov.

- **Prazos** (`src/utils/tarefas.ts`): cada tarefa mostra se está atrasada, vence hoje ou está no prazo. `SituacaoPrazo` é um union type e `descreverSituacao` usa um `switch` exaustivo com `never`: se eu criar uma situação nova e esquecer de tratar, o código não compila.
- **Etiquetas e filtros** (`src/utils/filtros.ts`): filtros por status, etiqueta e busca (sem diferenciar acentos) são predicados genéricos (`Predicado<T>`) combinados com `combinar()`.
- **Desfazer e refazer** (`src/historico/` e `src/servicos/lista-tarefas.ts`): toda mudança vira uma `Acao`, um union discriminado pelo campo `tipo`. Desfazer é aplicar o inverso da ação, e duas `Pilha<Acao>` guardam o histórico. Funciona pelos botões ou por `Ctrl+Z` e `Ctrl+Shift+Z`.

### Bônus

- **Testes unitários com Vitest:** 36 testes cobrindo utilitários, classe `Tarefa`, armazenamento, filtros, histórico e o serviço da lista.
- **ESLint + Prettier:** ESLint com as regras `strictTypeChecked` do `typescript-eslint` e Prettier verificado no CI.
- **Persistência no `localStorage` com tipagem dos dados lidos:** o que vem do `localStorage` entra como `unknown` e só vira `DadosTarefa` depois de passar pelo type guard `ehDadosTarefa`. Itens com formato errado são descartados e JSON corrompido não quebra a página.

### Extras

- CI com typecheck, lint, formatação, testes e build a cada Pull Request.
- Lighthouse 100 nas quatro categorias, verificado no CI com nota mínima 90:

| Performance | Acessibilidade | Boas práticas | SEO |
| :---------: | :------------: | :-----------: | :-: |
|     100     |      100       |      100      | 100 |

- Tema escuro como padrão e claro pelo botão de sol e lua, com a escolha salva.
- Acessibilidade: rótulos em todos os campos, foco visível, mensagens de erro anunciadas (`role="alert"`) e link para pular para a lista.
- Deploy automático no GitHub Pages: o workflow compila a semana 03 e publica só o build.

## Como rodar

Precisa de Node 20 ou mais.

```bash
git clone https://github.com/davipeterson/capacitacao-asimov-davi.git
cd capacitacao-asimov-davi/semana-03-typescript
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente http://localhost:5173).

| Comando                | O que faz                                |
| ---------------------- | ---------------------------------------- |
| `npm run dev`          | Servidor de desenvolvimento              |
| `npm test`             | Roda os testes unitários                 |
| `npm run typecheck`    | Checa os tipos sem gerar arquivos        |
| `npm run lint`         | Roda o ESLint                            |
| `npm run format:check` | Confere a formatação com o Prettier      |
| `npm run build`        | Checa os tipos e gera o build em `dist/` |
| `npm run preview`      | Serve o build localmente                 |

## Estrutura

```text
semana-03-typescript
├── index.html
├── src
│   ├── main.ts                        liga a interface à lista
│   ├── estilos.css
│   ├── modelos
│   │   ├── tipos.ts                   enums, interfaces, unions e Resultado<T, E>
│   │   ├── tarefa.ts                  classe Tarefa
│   │   └── validacao.ts               type guards dos dados lidos de fora
│   ├── utils
│   │   ├── tarefas.ts                 módulo de utilitários
│   │   └── filtros.ts                 predicados genéricos de filtro
│   ├── historico
│   │   ├── acoes.ts                   union Acao e função inverter
│   │   └── pilha.ts                   Pilha<T>
│   ├── armazenamento
│   │   └── armazenamento-local.ts     Armazenamento<T> no localStorage
│   ├── servicos
│   │   └── lista-tarefas.ts           criar, listar, concluir, remover, desfazer e refazer
│   └── ui                             DOM tipado, formulário, renderização e tema
└── tests                              testes do Vitest
```

## Decisões técnicas

| Decisão                                        | Por quê                                                                                                                                      |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Vite + TypeScript puro, sem framework          | O foco da semana é a modelagem. O Vite dá servidor de desenvolvimento e build sem configuração, e o Vitest reaproveita a mesma configuração. |
| Construtor privado na `Tarefa`                 | Não existe como criar uma tarefa com título inválido: o único caminho é `Tarefa.criar()`, que valida antes.                                  |
| `Resultado<T, E>` em vez de exceções           | O tipo de retorno mostra que a operação pode falhar, e o TypeScript obriga a checar `ok` antes de usar o valor.                              |
| Status `private` com getter                    | O status só muda por `alternarStatus()`, então ninguém de fora deixa a tarefa num estado inconsistente.                                      |
| `switch` exaustivo com `never`                 | Adicionar um caso novo a `SituacaoPrazo` ou `Acao` sem tratá-lo vira erro de compilação, não bug em produção.                                |
| `Record<Prioridade, string>` para os nomes     | Uma prioridade nova no enum sem nome correspondente também quebra a compilação.                                                              |
| `unknown` + type guard no `localStorage`       | `JSON.parse` devolve qualquer coisa. Tratar como `unknown` obriga a validar antes de usar.                                                   |
| `Armazenamento<T>` como interface              | O serviço não depende do `localStorage`: nos testes uso um armazenamento em memória.                                                         |
| Prazo como `DataISO` (`AAAA-MM-DD`)            | Template literal type para o formato, e sem horário o prazo não muda com o fuso. A comparação vira comparação de texto.                      |
| Histórico guardando ações, não cópias da lista | Cada ação guarda só o necessário para ser desfeita, e a função `inverter` deixa claro o que é o inverso de cada uma.                         |
| `buscarElemento(seletor, tipo)`                | Confere o tipo do elemento do DOM em vez de usar `as HTMLInputElement`. Se o HTML mudar, o erro aparece ao abrir a página.                   |
| `textContent` em vez de `innerHTML`            | O título digitado nunca é interpretado como HTML.                                                                                            |
| Opções extras do `tsconfig`                    | `noUncheckedIndexedAccess` faz `lista[i]` ser `T \| undefined`, o que obriga a tratar índice inexistente.                                    |

## Fluxo de trabalho

Cada etapa teve uma issue, uma branch própria e um Pull Request para a `semana-03-typescript`, com commits no padrão Conventional Commits e com escopo (`feat(ts)`, `feat(utils)`, `test(storage)`, `ci`):

| Branch                     | Pull Request | Issue |
| -------------------------- | ------------ | ----- |
| `chore/config-typescript`  | #29          | #20   |
| `feat/utilitarios`         | #30          | #21   |
| `feat/modelo-tarefas`      | #31          | #22   |
| `feat/armazenamento-local` | #32          | #23   |
| `feat/filtros-etiquetas`   | #33          | #24   |
| `feat/desfazer-refazer`    | #34          | #25   |
| `feat/interface`           | #35          | #26   |
| `ci/typescript`            | #36          | #27   |
| `docs/readme-semana-03`    | #37          | #28   |

## Dificuldades encontradas

A maior dificuldade foi o tempo. Essas duas semanas coincidiram com provas, entregas de trabalho, apresentação de seminário e demandas da Asimov. Como já desenvolvo o AsiApp inteiro em TypeScript, optei por não fazer o curso e usar a entrega para aplicar recursos que eu não explorava no dia a dia, como `exactOptionalPropertyTypes`, type guards e checagem exaustiva com `never`.

Na parte técnica, o Prettier e o html-validate do repositório discordam sobre o HTML (`<meta />` contra `<meta>`). Resolvi deixando o `index.html` fora do Prettier e seguindo o padrão do validador, que já era o do repositório.
