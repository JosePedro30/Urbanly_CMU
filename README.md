# Urbanly

O **Urbanly** é uma aplicação web *mobile-first* para **reportar, visualizar e acompanhar ocorrências na cidade** (ex.: buracos, lixo, iluminação pública, sinalização, grafitti, árvores, etc.).

A app permite criar reportes com detalhes e localização, consultar tudo num mapa real e ajudar a manter a informação atualizada através da validação de ocorrências resolvidas.

---

## Funcionalidades

- **Autenticação (registo obrigatório)**

  - O login só funciona com conta criada previamente.
  - Sessão e utilizadores são persistidos no dispositivo.
- **Mapa real (OpenStreetMap + Leaflet)**

  - Mostra a tua **localização atual** (quando permitido).
  - Marcadores para todas as ocorrências, com cor por estado.
  - Botão “Rota” pode abrir o mapa centrado na ocorrência.
- **Reportar ocorrência**

  - Fluxo rápido em passos (categoria → local → detalhes).
  - Título, descrição e morada opcional.
  - Coordenadas manuais ou “usar localização atual”.
  - **Upload de imagens** a partir do computador/telemóvel.
- **Detalhe e validação**

  - Página de detalhe com informação completa.
  - Ação “Validar” atualiza o estado para resolvido e o marcador no mapa.
- **Lista e “Os meus reportes”**

  - Lista geral com filtros.
  - Página dedicada apenas aos reportes do utilizador autenticado.
- **Conquistas e notificações**

  - Conquistas por marcos (primeiro reporte, primeira validação, objetivos de volume, etc.).
  - Notificações quando uma conquista é desbloqueada.
  - Sino com contador de não lidas + página de histórico.
- **Definições**

  - Toggle para popups de conquistas.
  - Toggle para badge no sino.
  - Opções simples de gestão (ex.: limpar notificações).

---

## Tecnologias

- **Vite** + **React** + **TypeScript**
- **React Router** (SPA)
- **Tailwind CSS**
- **Leaflet** + **React-Leaflet** + **OpenStreetMap**
- **Vitest** + **jsdom** (testes)

---

## Como correr o projeto

Instalar dependências:

```bash
npm install
```

Modo desenvolvimento:

```bash
npm run dev
```

Build de produção:

```bash
npm run build
```

Executar testes:

```bash
npm run test
```

---

## Demonstração no telemóvel

### Mesma rede Wi-Fi

Inicia o servidor acessível na rede local:

```bash
npm run dev -- --host 0.0.0.0 --port 8080
```

Depois abre no telemóvel (na mesma Wi‑Fi):

```text
http://IP_DO_TEU_PC:8080
```

### HTTPS com ngrok (recomendado para apresentações)

1) Corre o Vite (porta 8080).
2) Abre um túnel HTTPS:

```bash
ngrok http 8080
```

3) Abre no telemóvel o link **https://...ngrok-free.dev**.

> Nota: o `vite.config.ts` já permite hosts do ngrok via `server.allowedHosts`.

---

## Persistência e dados

Este projeto usa `localStorage` para persistir:

- utilizadores e sessão
- ocorrências/reportes
- notificações
- definições

Ou seja: os dados ficam guardados localmente no dispositivo e não são partilhados entre dispositivos diferentes.
