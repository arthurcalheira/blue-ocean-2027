# Demonstração: Assistente do dono

As 7 telas da ideia, com dados fictícios, em português e inglês. Serve para o vídeo e para mostrar **depois** do Bloco 5 da entrevista, nunca antes.

**Não é a plataforma.** Não tem servidor, login nem banco de dados. O que se digita fica só no navegador, e "Recomeçar" apaga tudo.

## Telas

| Tela | O que mostra |
|---|---|
| Esta semana | A próxima ação, o que vence e o andamento do plano |
| Trazer um plano | O dono copia as ações que recebeu do técnico, consultor ou SESI |
| Ações | Tabela com busca, filtros e ordenação |
| Ficha da ação | O guia de como fazer, com o botão "Travei". **Cena principal do vídeo** |
| Funcionou? | A resposta da equipe; se não melhorou, a ação volta com um ajuste |
| Histórico | O que foi combinado, feito e revisado |
| Registro | Documento para imprimir. Não substitui o PGR nem a AEP |

## O que é simulado

- O lembrete por WhatsApp abre o WhatsApp com a mensagem pronta. Ninguém recebe nada sozinho.
- O anexo guarda só o nome do arquivo.
- "Hoje" é sempre 20/01/2027.

## A confirmar

- **Os guias são rascunho, sem revisão profissional.** Pedir à psicóloga e a um técnico de segurança.
- O registro ainda não foi visto por um técnico nem por um contador.

## Como rodar

Precisa do Node 22 ou mais novo.

```bash
npm install
npm run dev      # abre em http://localhost:5173
npm run build    # gera dist/index.html, um arquivo só, que abre com dois cliques
npm run lint
```

Para abrir direto em inglês: acrescente `?lang=en` ao endereço.
