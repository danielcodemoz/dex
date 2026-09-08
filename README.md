# Dex

**Dex** é um launcher leve para desktop (estilo Raycast) construído com Tauri 2, React 18, TypeScript e Tailwind CSS. Oferece **pesquisa federada de imagens para capas de notícias** (Forense - forensemz.com), tradução e reescrita de texto com IA, tudo com uma interface em Português (Portugal).

![Dex Icon](public/dex-icon.svg)

---

## 🎯 Caso de Uso: Imagens para Capas do Forense

**Dex foi otimizado para encontrar imagens de capa/thumbnail para artigos noticiosos do Forense (forensemz.com).**

### Pesquisa Federada (Máximo Poder)
Pesquisa **6 fornecedores legais em paralelo** (sem scraping):
1. **Openverse** (CC, domínio público) — funciona SEM chave
2. **Wikimedia Commons** (pessoas, eventos, logos) — funciona SEM chave  
3. **Pixabay** (stock) — chave gratuita
4. **Pexels** (stock) — chave gratuita
5. **Unsplash** (stock) — chave gratuita
6. **Google Programmable Search** (API oficial) — chave gratuita + CX

### Funcionalidades para Notícias
- ✅ **Licenças visíveis** em cada resultado (CC, domínio público, etc.)
- ✅ **Atribuição/fotógrafo** quando disponível
- ✅ **Resolução** mostrada em cada imagem
- ✅ **Link para fonte** para verificar direitos
- ✅ **Filtros**: Stock / Commons / Google CSE
- ✅ **Deduplicação** automática de resultados
- ✅ **Copia ou salva** diretamente

---

## ✨ Outras Funcionalidades

### 🔥 Atalho Global
- Atalho padrão: **Ctrl+Alt+Space** (evita conflito com PowerToys Alt+Space)
- Configurável nas definições
- **Deteção de conflitos**: mensagem clara quando o atalho já está em uso por outro aplicativo

### 🎨 Temas
- Tema Escuro (padrão) e Tema Claro
- Alternância nas configurações com persistência de preferências

### 🤖 IA: Traduzir e Reescrever
- Cliente compatível com OpenAI
- Configuração: Base URL, chave API, modelo
- Presets gratuitos:
  - **Groq** (https://api.groq.com/openai/v1)
  - **Gemini** (https://generativelanguage.googleapis.com/v1beta/openai/)
- Interface elegante sem necessitar de chaves (sem segredos no repositório)

### 📦 Builds para Windows
Configurado para gerar dois artefatos:
1. **Instalador NSIS** (.exe Setup)
2. **MSI Installer** (alternativa)

---

## 🚀 Como Usar

### Pré-requisitos

1. **Rust** (1.85+ / stable)
   - Instalar: https://rustup.rs/
   - Confirmar: `rustc --version`
   - Este repo inclui `rust-toolchain.toml` (`stable`)

2. **Node.js** (v18+)
   - Instalar: https://nodejs.org/
   - Confirmar: `node --version`

3. **WebView2** (Windows)
   - Normalmente já incluído no Windows 10/11
   - Se necessário: https://developer.microsoft.com/en-us/microsoft-edge/webview2/

### Instalação

```bash
# Clonar o repositório
git clone https://github.com/danielcodemoz/dex.git
cd dex

# Instalar dependências
npm install
```

### Desenvolvimento

```bash
# Executar em modo de desenvolvimento
npm run tauri:dev
```

A aplicação abrirá com hot-reload ativado.

### Build de Produção (Windows)

Na pasta do projeto (`C:\wamp64\www\dex`):

```bash
npx tauri build
npm run dist:windows
```

(`npm run tauri:build` corre os dois passos.)

**Outputs of `npx tauri build`:**

| Artefacto | Caminho |
|---|---|
| Binário portátil (exe cru) | `src-tauri\target\release\dex.exe` |
| Instalador NSIS (Setup) | `src-tauri\target\release\bundle\nsis\Dex_0.1.0_x64-setup.exe` (nome exacto pode incluir versão/arch) |
| Instalador MSI | `src-tauri\target\release\bundle\msi\Dex_0.1.0_x64_en-US.msi` |
| Frontend web (intermédio) | `dist\` (Vite; usado pelo bundler) |

Copiar os executáveis para `dist\` (portátil + setup):

```bash
npm run dist:windows
```

Isto cria:
- `dist\Dex-0.1.0-portable.exe` — cópia de `dex.exe` (sem instalador; precisa WebView2 no Windows)
- `dist\<NSIS setup>.exe` — instalador NSIS

O **portátil** não é um “NSIS portable installer”; é o binário release. Corre directamente. O **setup** instala atalhos e desinstalador.

**Importante (Tauri 2):** `src-tauri/tauri.conf.json` **não** pode ter um bloco `plugins: { dialog: { ... }, ... }`. Isso causa o crash:

`PluginInitialization("dialog", "invalid type: map, expected unit")`

Permissões ficam só em `src-tauri/capabilities/default.json`.

---

## 🔑 Configurar APIs de Imagem (Para Máximo Poder)

### 1️⃣ SEM CHAVE (Funcionam Imediatamente)

#### Openverse
- ✅ **Sem chave necessária**
- Imagens Creative Commons e domínio público
- Funciona out-of-the-box
- Opcional: registar para mais quotas em https://api.openverse.org/register/

#### Wikimedia Commons
- ✅ **Sem chave necessária**
- Excelente para: pessoas conhecidas, eventos históricos, logos
- Funciona out-of-the-box

---

### 2️⃣ CHAVES GRATUITAS (Stock Photos)

#### Pixabay
1. Criar conta: https://pixabay.com/
2. Ir para: https://pixabay.com/api/docs/
3. Copiar a chave da API
4. Colar em **Configurações → Pixabay API Key**
- **Quota grátis:** 100 requests/minuto

#### Pexels
1. Criar conta: https://www.pexels.com/api/
2. Criar uma nova aplicação
3. Copiar a chave da API
4. Colar em **Configurações → Pexels API Key**
- **Quota grátis:** 200 requests/hora

#### Unsplash
1. Criar conta de desenvolvedor: https://unsplash.com/developers
2. Criar uma nova aplicação
3. Copiar o "Access Key"
4. Colar em **Configurações → Unsplash Access Key**
- **Quota grátis:** 50 requests/hora

---

### 3️⃣ GOOGLE PROGRAMMABLE SEARCH (API Oficial - SEM SCRAPING)

**Importante:** Dex usa a **API oficial do Google** (Custom Search JSON API), não scraping de HTML.

#### Passo 1: Criar uma API Key
1. Ir para: https://console.cloud.google.com/
2. Criar um projeto novo (ou usar existente)
3. Ativar **Custom Search JSON API**:
   - Menu → APIs & Services → Library
   - Pesquisar "Custom Search JSON API"
   - Clicar em "Enable"
4. Criar credenciais:
   - APIs & Services → Credentials
   - "Create Credentials" → API Key
   - Copiar a chave

#### Passo 2: Criar um Search Engine (CX)
1. Ir para: https://programmablesearchengine.google.com/
2. Clicar em "Add" ou "Create search engine"
3. Configurar:
   - **Sites to search:** Deixar vazio e escolher "Search the entire web"
   - **Image search:** Ativar "Image search"
   - **Name:** "Dex Image Search" (ou o que preferir)
4. Copiar o **Search engine ID** (CX) - um código tipo `012345678901234567890:abcdefghijk`

#### Passo 3: Configurar no Dex
1. Abrir **Configurações → Google Custom Search**
2. Colar a **API Key** no primeiro campo
3. Colar o **Search Engine ID (CX)** no segundo campo
4. Ativar o toggle

**Quota grátis:** 100 pesquisas/dia

**Nota:** Resultados vêm da API oficial do Google, **não de scraping**. Totalmente legal e dentro dos ToS.

---

## 🖼️ Workflow Forense: Capas de Notícias

### Passo a Passo
1. **Abrir Dex:** `Ctrl+Alt+Space`
2. **Pesquisar:** Digite o tema da notícia (ex: "política Portugal", "incêndio florestal", "Cristiano Ronaldo")
3. **Filtrar:** Use os chips "Stock" / "Commons" / "Google CSE" conforme necessário
4. **Verificar licença:** Cada imagem mostra a licença embaixo (CC, domínio público, etc.)
5. **Ver fonte:** Hover e clique "Ver Fonte" para confirmar direitos
6. **Copiar ou Salvar:** Botões diretos no hover

### Recomendações para Notícias
- **Openverse + Wikimedia:** Melhor para pessoas conhecidas, eventos, logos (geralmente CC ou domínio público)
- **Stock (Pixabay/Pexels/Unsplash):** Bom para imagens genéricas, fundos, ilustrações
- **Google CSE:** Mais variedade, mas sempre verificar a licença na fonte original

### ⚠️ Importante
Mesmo com licenças visíveis no Dex, **sempre verificar a fonte original** antes de usar em produção. Clique em "Ver Fonte" para confirmar direitos de uso comercial se aplicável.

---

## 🤖 Configurar IA (Tradução/Reescrita)

**Opções gratuitas:**

### Groq (Recomendado - Muito Rápido)
1. Criar conta: https://console.groq.com/
2. Criar API key
3. Configurações:
   - Base URL: `https://api.groq.com/openai/v1`
   - API Key: (sua chave)
   - Modelo: `llama-3.3-70b-versatile` ou `mixtral-8x7b-32768`
- **Quota grátis:** ~30 requests/minuto

### Google Gemini
1. Criar chave: https://aistudio.google.com/app/apikey
2. Configurações:
   - Base URL: `https://generativelanguage.googleapis.com/v1beta/openai/`
   - API Key: (sua chave)
   - Modelo: `gemini-1.5-flash`
- **Quota grátis:** 15 requests/minuto

### OpenAI (Pago)
1. Criar chave: https://platform.openai.com/api-keys
2. Configurações:
   - Base URL: `https://api.openai.com/v1`
   - API Key: (sua chave)
   - Modelo: `gpt-4o-mini` (mais barato)

---

## 📖 Nota Importante: API Oficial vs Scraping

**Dex NÃO faz scraping de google.com HTML.**

### Por que não scraping?
- ❌ Violação dos Termos de Serviço
- ❌ Frágil (mudanças no HTML quebram tudo)
- ❌ Risco legal
- ❌ Rate limiting imprevisível

### Solução Oficial
✅ **Google Programmable Search Engine (Custom Search JSON API)**
- API oficial do Google
- Legalmente aprovada
- Documentação: https://developers.google.com/custom-search/v1/overview
- 100 pesquisas/dia grátis
- Escalável com quota paga se necessário

---

## ⌨️ Atalhos e Conflitos

### Atalho Padrão
**Ctrl+Alt+Space** - Abre/oculta o Dex

### O que fazer em caso de conflito?
Se vir a mensagem "Conflito de Atalho":
1. Outro aplicativo já usa esse atalho
2. Clique em **"Alterar Atalho"**
3. Vá para **Configurações → Atalho Global**
4. Clique em **"Alterar Atalho"**
5. Pressione sua nova combinação (ex: `Ctrl+Shift+D`)
6. Clique em **"Salvar"**

Sugestões alternativas:
- `Ctrl+Shift+D`
- `Ctrl+Alt+D`
- `Super+Space` (tecla Windows + Space)

---

## 🏗️ Estrutura do Projeto

```
dex/
├── public/              # Assets estáticos
│   └── dex-icon.svg    # Ícone fonte (squircle roxo com D)
├── src/                # Código React/TypeScript
│   ├── components/     
│   │   ├── ImageSearch.tsx  # Pesquisa federada de imagens
│   │   ├── AITools.tsx      # Traduzir/Reescrever
│   │   ├── Settings.tsx     # Configurações com toggles de providers
│   │   └── HotkeyConflictDialog.tsx
│   ├── hooks/          
│   │   ├── useSettings.ts   # Persistência de settings
│   │   └── useTheme.ts      # Dark/Light mode
│   ├── types.ts        # TypeScript definitions
│   ├── App.tsx         # Componente principal
│   └── main.tsx        # Entry point
├── src-tauri/          # Backend Tauri (Rust)
│   ├── icons/          # Ícones gerados
│   ├── src/
│   │   └── main.rs     # Hotkey, clipboard, tray icon
│   ├── Cargo.toml      
│   └── tauri.conf.json # Configuração (NSIS, MSI, permissions)
├── .env.example        # Template de variáveis de ambiente
└── README.md           # Este ficheiro
```

---

## 🛠️ Tecnologias

- **Tauri 2.2** - Framework desktop leve (não usa Electron)
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool e dev server
- **Tailwind CSS** - Styling utilitário
- **Rust** - Backend de alto desempenho

### Plugins Tauri Usados
- `global-shortcut` - Atalhos globais do sistema
- `store` - Persistência de configurações
- `dialog` - Diálogos nativos de salvar/abrir
- `fs` - Operações de sistema de ficheiros
- `notification` - Notificações do sistema
- `shell` - Integração com shell
- `os` - Informações do sistema operativo

### APIs de Imagem Integradas
- **Openverse API** - https://api.openverse.org/
- **Wikimedia Commons API** - https://commons.wikimedia.org/w/api.php
- **Pixabay API** - https://pixabay.com/api/
- **Pexels API** - https://api.pexels.com/
- **Unsplash API** - https://api.unsplash.com/
- **Google Custom Search JSON API** - https://developers.google.com/custom-search/

---

## 📝 Desenvolvimento

### Gerar novos ícones
Logo fonte (1024×1024): `C:\Users\User\.grokbot\dex-logo-1024.png`

```bash
npx tauri icon C:\Users\User\.grokbot\dex-logo-1024.png
```

Ou, se só tiver o SVG:

```bash
npx tauri icon public/dex-icon.svg
```

### Variáveis de Ambiente
Copie `.env.example` para `.env` e configure suas chaves:
```bash
cp .env.example .env
```

**Importante:** `.env` está no `.gitignore` - nunca commite chaves de API!

---

## 🐛 Problemas Comuns

### Crash ao abrir: `PluginInitialization("dialog", "invalid type: map, expected unit")`
**Causa:** bloco `plugins` em `tauri.conf.json` (Tauri 2 espera `unit` / vazio; mapas de permissões são inválidos).

**Solução:** não há chave `plugins` em `tauri.conf.json`. Permissões mínimas em `src-tauri/capabilities/default.json`. Recompilar com `npx tauri build`.

### "Hotkey conflict" ao iniciar
**Solução:** Outro app usa `Ctrl+Alt+Space`. Altere nas configurações.

### Imagens não aparecem
**Solução:** Openverse e Wikimedia funcionam sem chaves. Configure Pixabay/Pexels/Unsplash/Google CSE para mais resultados.

### Google CSE retorna poucos resultados
**Solução:** 
1. Verifique se "Image search" está ativado no Programmable Search Engine
2. Certifique-se que configurou "Search the entire web" (não apenas sites específicos)
3. Quota grátis: 100 pesquisas/dia

### IA não funciona
**Solução:** 
1. Verifique se todas as 3 configurações de IA estão preenchidas
2. Teste com Groq (gratuito e rápido)

### Build falha no Windows
**Solução:**
- Instale WebView2: https://go.microsoft.com/fwlink/p/?LinkId=2124703
- Instale Visual Studio Build Tools com C++ workload

---

## 📦 Pasta Local (Desenvolvimento)

O proprietário desenvolve localmente em:
```
C:\wamp64\www\dex
```

Após fazer `git pull`, o código estará sincronizado.

---

## 📄 Licença

Este projeto é de uso pessoal. Consulte o autor para uso comercial.

---

## 👤 Autor

**Daniel Codemoz**  
GitHub: [@danielcodemoz](https://github.com/danielcodemoz)  
Projeto: **Forense** (forensemz.com)

---

## 🙏 Créditos

- **Forense (forensemz.com)** - Caso de uso e requisitos
- **Ícone:** Design personalizado (squircle roxo inspirado em modernos launchers)
- **APIs de Imagem:** Openverse, Wikimedia Commons, Pixabay, Pexels, Unsplash, Google Custom Search
- **APIs de IA:** OpenAI, Groq, Gemini
- **Framework:** Tauri Team
- **UI:** Inspirado em Raycast e outros launchers modernos

---

## 📚 Recursos Adicionais

### Documentação das APIs
- **Openverse:** https://api.openverse.org/v1/
- **Wikimedia Commons:** https://www.mediawiki.org/wiki/API:Main_page
- **Pixabay:** https://pixabay.com/api/docs/
- **Pexels:** https://www.pexels.com/api/documentation/
- **Unsplash:** https://unsplash.com/documentation
- **Google CSE:** https://developers.google.com/custom-search/v1/overview

### Licenças de Imagens
- **Creative Commons:** https://creativecommons.org/licenses/
- **Domínio Público:** https://creativecommons.org/publicdomain/
- **Pixabay License:** https://pixabay.com/service/license/
- **Pexels License:** https://www.pexels.com/license/
- **Unsplash License:** https://unsplash.com/license
