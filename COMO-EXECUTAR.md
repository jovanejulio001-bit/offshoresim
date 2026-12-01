# OffshoreSim — como executar

Este repositório contém uma aplicação React/TypeScript com TanStack Start e Three.js/React Three Fiber. A página do jogo é a rota `src/routes/index.tsx`; o `index.html` da raiz é apenas a moldura do renderer.

## Requisitos

- Node.js 20 ou mais recente
- Bun (gestor de pacotes usado pelo lockfile `bun.lock`)

## Instalar e arrancar

```sh
bun install --frozen-lockfile
bun run dev
```

Abra o endereço indicado pelo Vite no terminal (normalmente `http://localhost:8080`).

Comandos adicionais:

```sh
bun run test   # testes do motor e do movimento
bun run build  # build de produção (Nitro/TanStack Start)
```

## Controlos

- **PC:** `W A S D` ou setas para mover; `Shift` para correr; `G` para cumprimentar/acenar; clique no cenário e mova o rato para rodar a câmara; roda do rato para zoom; `E` para interagir; `Esc` para pausa.
- **Telemóvel:** joystick, controlo de câmara por arrasto, zoom e botões contextuais, incluindo **Acenar** e **Correr**.
- **Consola:** entre na Doghouse e interaja com a cadeira para operar bombas, Top Drive, tubos, BOP e LOT.

## Organização do código

- `src/game/sim.ts` contém as regras da simulação.
- `src/game/world.ts` contém spawn, chão, escadas, colisores e interactáveis.
- `src/components/game/` contém cenário e personagem 3D, câmara e ambiente.
- `src/components/game/hud/` contém HUD, menus, controlos e consola.
- `public/offshore-platform.glb` é o modelo da plataforma usado pelo jogo.

O estado de progresso é guardado no armazenamento local do navegador. A publicação na Vercel usa o preset Nitro indicado em `vite.config.ts`; não publique a raiz do repositório como um site estático.
