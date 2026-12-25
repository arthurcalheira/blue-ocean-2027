# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## O que é este repositório

São documentos em Markdown (mais alguns PDFs e um CSV), em português, e duas peças clicáveis (`07-prototipo` e `08-demonstracao`), de um projeto para a Blue Ocean Student Entrepreneur Competition 2027. O produto final é um vídeo de pitch de 3 a 5 minutos, **em inglês**. O projeto propõe ajudar pequenas empresas brasileiras (10 a 49 funcionários, sem RH) a lidar com os riscos psicossociais exigidos pela NR-1.

Não construir a plataforma de verdade (login, banco de dados, servidor) antes das entrevistas: só a demonstração com dados fictícios foi liberada em 25/12 (ver `DECISOES.md`). O piloto previsto em `05-solucao/piloto.md` é feito à mão, sem código.

Para ler um PDF no terminal: `pdftotext -layout arquivo.pdf -`

## Código

- `07-prototipo`: HTML, CSS e JavaScript puros, para celular. Abre direto no navegador, sem build.
- `08-demonstracao`: Vite, React, TypeScript, Tailwind e shadcn/ui sobre **Base UI** (usa `render={<a />}`, não `asChild`), com TanStack Table **v9**. Não há testes automáticos.

```bash
cd 08-demonstracao
npm install
npm run dev
npm run build   # confere os tipos e gera um único dist/index.html
npm run lint
```

- `src/lib/dados.ts` tem a empresa fictícia, as ações e os guias; `src/lib/textos.ts` tem os textos da tela. Todo texto existe em `pt` e `en`.
- `src/lib/estado.tsx` guarda o estado: toda mudança passa por um comando e gera um evento no histórico, que nunca é editado. "Atrasada" é calculada, não é uma situação.
- "Hoje" é fixo (`HOJE`), para o vídeo sair sempre igual.
- Só dados fictícios. Manter visíveis o aviso de demonstração, o "não substitui o PGR nem a AEP" e o aviso de guia sem revisão.

## Como as partes se ligam

As pastas numeradas seguem a lógica do projeto: regras da competição → problema → mercado → entrevistas → solução → pitch. As dependências que não aparecem olhando um arquivo só:

- **As entrevistas decidem o resto.** `04-entrevistas/regra-de-decisao-e-hipoteses.md` tem a regra seguir/ajustar/mudar, o placar e as hipóteses H1 a H9. Os blocos de `roteiro-dono.md` citam a hipótese que cada um testa. `05-solucao` e `06-pitch` são rascunho até a regra ser aplicada.
- **O diferencial vem dos concorrentes.** O diagnóstico e o acompanhamento do plano já existem no mercado; a aposta, ainda hipótese, é ajudar o dono sem RH a fazer cada ação. Isso se apoia só no que os sites dos concorrentes não mencionam. Uma resposta nova em `03-mercado/concorrentes.md` pode derrubar `05-solucao/solucao-e-errc.md`.
- **O pitch é avaliado por critérios fixos**, em `01-competicao/regras-e-criterios.md`: exige as três ferramentas (Strategy Canvas, Três Níveis de Não-Clientes, ERRC) e diferenciação **com** baixo custo.

## Onde atualizar quando algo muda

O mesmo fato aparece em mais de um lugar. Manter em sincronia:

| O que aconteceu | Atualizar |
|---|---|
| Entrevista feita | Placar e hipóteses em `regra-de-decisao-e-hipoteses.md`; tabela "Situação" do `README.md`; novo arquivo no modelo de `entrevista-1-treino.md` |
| Informação nova de concorrente | Tabela de `concorrentes.md`; `README.md` se mudar a leitura do mercado |
| Decisão tomada | Linha em `DECISOES.md` com data e motivo; tirar de "Em aberto" se for o caso |
| Notícia do STF ou da NR-1 | `a-lei-em-palavras-simples.md` (inclusive a data de "Última verificação") e "Datas" do `README.md` |

`02-problema-nr1/meus-estudos.md` são as anotações originais do autor; a versão conferida, que vale como referência, é `a-lei-em-palavras-simples.md`.

## Regras do projeto

- **Não mudar a regra de decisão.** Ela foi escrita antes das entrevistas justamente para não ser ajustada às respostas.
- **O que conta no placar:** a entrevista 1 foi de treino (pessoa próxima, empresa com RH) e não conta. Só valem donos que não sejam parentes.
- **Não apresentar hipótese como fato.** Marcar o que não foi confirmado ("A confirmar", "A pesquisar") e só usar números de entrevistas que aconteceram.
- **O repositório é público.** Entrevistas entram anonimizadas e sem transcrição; não identificar empresas entrevistadas nem funcionários.
- **Perguntas de entrevista** são sobre o passado, nunca "você usaria?" ou "você pagaria?", e não revelam a ideia antes do Bloco 5.
- **Limites da solução:** o dono vê só resultados do grupo; sem avaliação clínica; sem acesso aos sistemas da empresa; cobre a parte psicossocial, não o PGR ou a AEP inteiros.
- **No pitch,** apoiar-se na dor do negócio (afastamentos, rotatividade, conflitos), não na multa, que depende do STF.
- **Fatos com prazo de validade** (suspensão das multas na ADPF 1.316, regras e data de envio da competição): conferir na fonte antes de usar.
- **Estilo:** português simples, frases curtas, tabelas e listas.
