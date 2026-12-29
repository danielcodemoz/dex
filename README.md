# Dex

**Dex** é um launcher de desktop leve, no espírito do Raycast, construído com Tauri 2, React, TypeScript, Tailwind CSS e Rust.

É **100% Open Source** sob a licença **MIT**.

- Repositório: [github.com/danielcodemoz/dex](https://github.com/danielcodemoz/dex)
- Website: [dex.danielpro.dev](https://dex.danielpro.dev)
- Download Windows: [dex.danielpro.dev/download/Dex-Setup.exe](https://dex.danielpro.dev/download/Dex-Setup.exe)
- Releases: [github.com/danielcodemoz/dex/releases/latest](https://github.com/danielcodemoz/dex/releases/latest)
- Autor: Daniel Marcos · [danielpro.dev](https://danielpro.dev)

![Dex](public/dex-icon.svg)

---

## O que o Dex faz

- **Atalho global** `Ctrl+Alt+Space` para mostrar ou ocultar a janela, com detecção de conflitos.
- **Pesquisa federada e legal de imagens** em 6 bancos oficiais: Openverse, Wikimedia Commons, Pixabay, Unsplash, Pexels e Google Programmable Search. Cada resultado mostra **licença e atribuição**. O Dex **nunca faz scraping de HTML do Google Images**.
- **Pré-visualização / lightbox**, copiar imagem, guardar ficheiro e copiar atribuição com um clique.
- **IA gratuita por defeito** (MyMemory para traduzir, Pollinations para reescrever) e chaves personalizadas nas definições locais.
- **Calculadora e conversor** na barra de pesquisa. `Enter` copia o resultado.
- **Snippets** e **histórico de clipboard** local.
- **Navegação por teclado**: setas, `Enter`, `Tab`, `Esc`, atalhos visíveis e ranking de comandos recentes.
- **Tema claro e escuro**, persistido nas definições.

As chaves de API **não estão no código**. Ficam apenas nas definições locais do utilizador.

---

## Desenvolvimento

### Pré-requisitos

- Node.js 18+
- Rust stable
- Windows: WebView2

```bash
git clone https://github.com/danielcodemoz/dex.git
cd dex
npm install
npm run tauri:dev
```

### Scripts

```bash
npm run typecheck
npm test
npm run build
npm run tauri:build
```

No Linux, `cargo check` corre em `src-tauri/`.

### Website

O site de marketing está em `site/` e pode ser publicado em `dex.danielpro.dev` como ficheiros estáticos.

O botão principal descarrega o instalador em `/download/Dex-Setup.exe`. Esse ficheiro é publicado no servidor a partir da GitHub Release.

### Release Windows

O workflow `.github/workflows/release-windows.yml` compila o instalador NSIS em `windows-latest` e publica a GitHub Release.

Para a primeira release `v1.0.0`, depois de este workflow estar em `main`:

```bash
# Opção A — tag
git checkout main
git pull origin main
git tag v1.0.0
git push origin v1.0.0

# Opção B — disparo manual
gh workflow run release-windows.yml -f tag=v1.0.0
```

A release inclui `Dex-Setup.exe`, o instalador versionado `Dex_1.0.0_x64-setup.exe` e `SHA256SUMS.txt`. Copie `Dex-Setup.exe` para `/var/www/dex/download/Dex-Setup.exe` no servidor do website.

---

## Pesquisa de imagens

| Banco | Chave | Licenças |
| --- | --- | --- |
| Openverse | Opcional | CC / domínio público |
| Wikimedia Commons | Não | Visíveis nos metadados |
| Pixabay | Gratuita | Pixabay License |
| Pexels | Gratuita | Pexels License |
| Unsplash | Gratuita | Unsplash License |
| Google Programmable Search | API Key + CX | Verificar sempre na fonte |

Mesmo com a licença visível, confirme os direitos na página original antes de publicar.

---

## IA

Por defeito o Dex funciona sem chave. Para quotas maiores, configure nas Definições uma API compatível com OpenAI:

- Groq: `https://api.groq.com/openai/v1`
- Gemini: `https://generativelanguage.googleapis.com/v1beta/openai/`
- OpenAI: `https://api.openai.com/v1`

---

## Atalhos

| Atalho | Acção |
| --- | --- |
| `Ctrl+Alt+Space` | Mostrar / ocultar o Dex |
| `Ctrl+K` | Focar a barra |
| `Tab` / `Shift+Tab` | Mudar de vista |
| `1`–`6` | Ir para uma vista |
| Setas | Navegar resultados de imagens |
| `Enter` | Executar comando, pesquisar ou copiar cálculo |
| `Esc` | Fechar lightbox, limpar pesquisa ou ocultar a janela |

---

## Licença

MIT © 2026 Daniel Marcos. Consulte o ficheiro [LICENSE](LICENSE).
