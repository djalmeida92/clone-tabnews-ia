# 📊 Relatório Comparativo de Performance — Página Inicial

> Medição realizada no navegador (Google Chrome via DevTools Trace & Lighthouse Mobile) simulando a experiência real de um visitante.

---

## ⚡ Resumo Executivo: Antes vs. Depois

As otimizações recentes trouxeram ganhos consistentes em tempo de resposta, renderização inicial, estabilidade visual e pontuação de auditoria:

| Métrica                            | Antes (09/11) | Depois (Hoje) |          Variação           | Avaliação             |
| :--------------------------------- | :-----------: | :-----------: | :-------------------------: | :-------------------- |
| **LCP** (Largest Contentful Paint) |    636 ms     |  **560 ms**   |   🟢 **-76 ms (-12.0%)**    | ✅ Excelente (< 2.5s) |
| **TTFB** (Time to First Byte)      |    175 ms     |  **134 ms**   |   🟢 **-41 ms (-23.4%)**    | ✅ Excelente          |
| **Render Delay**                   |    461 ms     |  **426 ms**   |    🟢 **-35 ms (-7.6%)**    | ✅ Reduzido           |
| **CLS** (Cumulative Layout Shift)  |     0.01      |   **0.00**    |      🟢 **Zero shift**      | ✅ Perfeito (< 0.1)   |
| **Agentic Browsing**               |   67 / 100    | **100 / 100** |      🟢 **+33 pontos**      | ✅ Perfeito           |
| **Tempo Total de Auditoria**       |    10.02 s    |  **7.33 s**   |   🟢 **-2.69 s (-26.8%)**   | ✅ Muito mais ágil    |
| **Auditorias com Falha**           |   3 falhas    |  **1 falha**  | 🟢 **-2 falhas resolvidas** | ℹ️ Apenas favicon 404 |

---

## 🖼️ Comparativo Visual da Página

|                           Nova Medição                           |                            Medição Anterior                             |
| :--------------------------------------------------------------: | :---------------------------------------------------------------------: |
| ![Página Inicial — Nova Medição](./docs/screenshot-home-new.png) | ![Página Inicial — Medição Anterior](./docs/screenshot-home-before.png) |

---

## 🏆 Lighthouse Scores (Mobile)

| Categoria               | Score Anterior |  Score Atual  |        Status        |
| :---------------------- | :------------: | :-----------: | :------------------: |
| ♿ **Acessibilidade**   |    95 / 100    | **100 / 100** | 🟢 **100% atingido** |
| ✅ **Boas Práticas**    |    96 / 100    | **96 / 100**  |       Mantido        |
| 🔍 **SEO**              |   100 / 100    | **100 / 100** |       Perfeito       |
| 🤖 **Agentic Browsing** |    67 / 100    | **100 / 100** |    🟢 **+33 pts**    |

---

## 🔍 O que gerou as melhorias?

1. **Streaming com Suspense Boundary ([app/page.js](app/page.js)):**
   - Antes: o componente `Home` inteiro ficava bloqueado aguardando o fetch da API externa do TabNews (`await getTotalContents()`).
   - Agora: a casca da página e o skeleton renderizam imediatamente enquanto os dados da API são transmitidos em streaming pelo servidor.

2. **Code Splitting & Dynamic Import ([app/confetti.js](app/confetti.js)):**
   - O pacote `react-confetti` agora é carregado de forma assíncrona sob demanda (`next/dynamic` com `ssr: false`), reduzindo o tamanho do JavaScript inicial crítico.

3. **Preconnect para a API Externa ([app/page.js](app/page.js)):**
   - Foi injetada a instrução `preconnect("https://www.tabnews.com.br")`, acelerando o handshake DNS e TLS logo no início da requisição.

4. **Gerenciamento de Ciclo de Vida do Canvas ([app/confetti.js](app/confetti.js)):**
   - O componente agora usa `onConfettiComplete` e descarrega o elemento do DOM quando a animação encerra, evitando render loops e layout shifts (CLS caiu para 0.00).

5. **Correção de Hidratação ([app/confetti.js](app/confetti.js)):**
   - O estado de dimensões agora inicia seguro como `{ width: 0, height: 0 }` no SSR e na primeira passagem de hidratação, sendo populado apenas no `useEffect`. Isso eliminou totalmente o erro de hidratação no console e preveniu re-renderizações desnecessárias.

6. **Ajuste de Contraste WCAG ([app/globals.css](app/globals.css)):**
   - Removida a opacidade reduzida em `.stats-subtext`, elevando a taxa de contraste para mais de 6:1 (acima dos 4.5:1 exigidos pelo critério WCAG AA) e garantindo **100/100 em Acessibilidade** no Lighthouse.

---

## ✅ Status das Otimizações

- [x] Otimização de streaming com Suspense boundary
- [x] Dynamic import do pacote Confetti
- [x] Preconnect para a API do TabNews
- [x] Correção do erro de hidratação (`Hydration failed`)
- [x] Ajuste de contraste para conformidade WCAG AA (100% Acessibilidade)
