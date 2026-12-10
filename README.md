# Gráfica Prisma — Gestão Gráfica & OS

Sistema de gestão operacional para gráficas rápidas e comunicação visual, reunindo cadastro de clientes, ordens de serviço, galeria de artes aprovadas e controle financeiro em uma interface responsiva.

> **Demo ao Vivo (Vercel):** [Acessar Demo](https://grafica-prisma-demo.vercel.app/)  
> **Vídeo de Demonstração (YouTube):** [Assistir no YouTube](https://youtu.be/FkPZlvOl2rg)

---

## O que o sistema resolve

Centraliza o fluxo comercial e de produção de uma gráfica em um único painel (**Prisma Print OS**), substituindo planilhas dispersas e pastas locais de arquivos:

- **Visão Geral (`/`)**: Indicadores de clientes ativos, volume de ordens de serviço, faturamento por período, tabela de atividades recentes e galeria rápida de artes.
- **Gestão de Clientes (`/clientes`)**: Cadastro completo de empresas e pessoas físicas, histórico de pedidos, valor acumulado e galeria de artes vinculadas por cliente.
- **Ordens de Serviço (`/servicos`)**: Lançamento de pedidos com quantidade, valor de venda, fornecedor, prazo de entrega, observações técnicas e upload de artes (drag-and-drop ou câmera).
- **Financeiro (`/financeiro`)**: Consolidação de faturamento e detalhamento por ordem de serviço emitida.
- **Login Demo (`/login`)**: Acesso instantâneo em modo portfólio sem necessidade de senha ou variáveis de ambiente.

---

## Stack & Engenharia

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React, `next-themes` (Light/Dark)
- **Persistência (Modo Portfólio):** Camada local em memória e `localStorage` (`src/lib/mockPrintDb.ts`) com suporte a upload de artes via Data URLs e zero dependência de banco externo ou autenticação de terceiros
- **Qualidade:** ESLint (`eslint-config-next`) e build de produção Next.js validados sem `.env`

---

## Como rodar localmente

```bash
npm install
npm run dev
```

Para validar lint e build de produção:

```bash
npm run lint
npm run build
```

---

## Direitos Autorais e Uso

© 2026 Rafael Amaral — **All Rights Reserved.**  
Este código é disponibilizado exclusivamente para **avaliação técnica e demonstração de portfólio**. A arquitetura de produção completa (banco relacional, views, storage e autenticação) é privada. Não é permitida a cópia, redistribuição ou uso comercial sem autorização prévia.
