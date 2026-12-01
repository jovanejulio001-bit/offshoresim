# OffshoreSim — simulador 3D de perfuração offshore

A versão canónica do jogo é a aplicação React/TypeScript com TanStack Start e Three.js/React Three Fiber, implementada em `src/`. O `index.html` da raiz é apenas uma moldura do renderer — não é uma versão autónoma do jogo.

A interface 2D necessária faz parte da aplicação 3D e deve ser mantida: HUD e minimapa, menus de pausa/progresso, controlos tácteis e consola operacional do Driller. Os ficheiros HTML, CSS e JavaScript antigos não são necessários para a versão React.

## Executar localmente

Requisitos: Bun e Node.js 20 ou mais recente.

```sh
bun install --frozen-lockfile
bun run dev
```

Abra o endereço que o Vite indicar no terminal (normalmente `http://localhost:8080`). Para validar o projecto:

```sh
bun run test
bun run build
```

## Publicação

A configuração Vercel usa o preset Nitro para publicar o servidor TanStack Start e os respectivos ficheiros estáticos. Não configure o repositório como um site estático com a raiz do repositório como saída: isso servia o protótipo antigo e não executa o jogo React. O build e o destino de publicação estão definidos em `vite.config.ts` e `vercel.json`.

## Controlos

- **PC:** `W A S D` ou setas para mover; `Shift` para correr; `G` para cumprimentar/acenar; clique no cenário e mova o rato para rodar a câmara; roda do rato para zoom; `E` para interagir; `Esc` para abrir/fechar a pausa.
- **Telemóvel/tablet:** joystick para mover, arrastar no lado direito para rodar a câmara, botões para correr/zoom, interacção contextual e **Acenar**.
- **Operação:** na Doghouse, interaja com a cadeira para abrir a consola do Driller. A alavanca, bombas, rotação, manuseio de tubos, BOP e LOT continuam ligados ao motor de simulação.

## Estrutura principal

- `src/game/sim.ts` — regras da simulação de perfuração.
- `src/game/world.ts` — plataforma lógica, alturas, colisões, spawn e objectos interactivos.
- `src/components/game/` — cenário 3D, personagem, câmara, iluminação e sistemas da plataforma.
- `src/components/game/hud/` — HUD, controlos, menus e consola operacional.
- `public/offshore-platform.glb` — modelo utilizado pela versão React.
- `src/test/` — testes da simulação, movimento e encaminhamento.

O progresso é guardado localmente no navegador. Os valores de produção são simplificados para fins de entretenimento e não devem ser usados em operações reais, controlo de poços ou formação certificada.
