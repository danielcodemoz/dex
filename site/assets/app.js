const copy = {
  pt: {
    navFeatures: 'Funcionalidades',
    navOss: 'Código',
    support: 'Apoiar',
    download: 'Descarregar',
    downloadWindows: 'Descarregar para Windows',
    githubReleases: 'GitHub Releases',
    downloadVersion: 'Versão',
    github: 'GitHub',
    kicker: 'Launcher Open Source · MIT',
    title: 'O Dex abre o trabalho com um atalho.',
    lead: 'Pesquisa federada e legal de imagens, tradução e reescrita com IA, calculadora, snippets e clipboard — tudo numa barra rápida, com licenças visíveis e chaves só nas definições locais.',
    featuresTitle: 'Tudo o que o Dex faz, à vista.',
    featuresLead: 'Cada bloco abaixo corresponde a uma capacidade real da aplicação, pensada para uso diário sem dependências pagas.',
    f1t: 'Atalho global',
    f1d: 'Ctrl+Alt+Space mostra ou oculta o Dex. Se o atalho estiver ocupado, a app explica o conflito.',
    f2t: 'Imagens legais',
    f2d: 'Openverse, Wikimedia, Pixabay, Unsplash, Pexels e Google Programmable Search. Sem scraping de HTML.',
    f3t: 'Licença e atribuição',
    f3d: 'Cada resultado mostra a licença, o autor e um botão para copiar a atribuição.',
    f4t: 'IA gratuita',
    f4d: 'Traduzir e reescrever funcionam sem chave. Pode ligar Groq, Gemini ou OpenAI nas definições.',
    f5t: 'Calculadora',
    f5d: 'Escreva 12*8 ou 10 km to mi. Enter copia o resultado.',
    f6t: 'Snippets e clipboard',
    f6d: 'Modelos rápidos e histórico local do clipboard, sem enviar texto para servidores.',
    shotsTitle: 'Capturas reais da aplicação',
    shotsLead: 'Estas imagens foram capturadas a partir do frontend do Dex, com as vistas principais.',
    ossTitle: '100% Open Source, licença MIT.',
    ossLead: 'Pode ler, alterar e redistribuir o Dex. O instalador Windows está no website e as releases ficam no GitHub.',
    featImages: 'A pesquisa corre em paralelo nos seis bancos oficiais. O filtro Commons / Stock / Google CSE actualiza a grelha sem nova ida à rede. A selecção abre um lightbox com copiar, guardar e atribuição.',
    featAi: 'Sem chave, o Dex traduz com MyMemory e reescreve com Pollinations. Uma chave personalizada fica só no armazenamento local.',
    featCalc: 'A barra reconhece contas e conversões. O resultado copia-se com Enter, no mesmo fluxo do launcher.',
    featKeysTitle: 'Teclado',
    featKeys: 'Tab percorre as vistas, as setas escolhem imagens, Esc fecha o lightbox ou oculta a janela. Os comandos recentes sobem no ranking.',
    demoIdle: 'Pesquisar imagens de Lisboa…',
    footer: 'Dex é um projecto de Daniel Marcos.',
    lang: 'EN',
    themeLight: 'Claro',
    themeDark: 'Escuro',
  },
  en: {
    navFeatures: 'Features',
    navOss: 'Code',
    support: 'Support',
    download: 'Download',
    downloadWindows: 'Download for Windows',
    githubReleases: 'GitHub Releases',
    downloadVersion: 'Version',
    github: 'GitHub',
    kicker: 'Open Source launcher · MIT',
    title: 'Dex opens the work with one shortcut.',
    lead: 'Lawful federated image search, AI translate and rewrite, calculator, snippets and clipboard — in one fast bar, with visible licences and keys kept in local settings.',
    featuresTitle: 'Every Dex capability, in the open.',
    featuresLead: 'Each block below maps to a real part of the app, built for daily use without paid dependencies.',
    f1t: 'Global shortcut',
    f1d: 'Ctrl+Alt+Space shows or hides Dex. If the shortcut is taken, the app explains the conflict.',
    f2t: 'Lawful images',
    f2d: 'Openverse, Wikimedia, Pixabay, Unsplash, Pexels and Google Programmable Search. No HTML scraping.',
    f3t: 'Licence and attribution',
    f3d: 'Every result shows the licence, the author, and a one-click attribution copy.',
    f4t: 'Free AI',
    f4d: 'Translate and rewrite work without a key. Groq, Gemini or OpenAI can be added in settings.',
    f5t: 'Calculator',
    f5d: 'Type 12*8 or 10 km to mi. Enter copies the result.',
    f6t: 'Snippets and clipboard',
    f6d: 'Quick templates and a local clipboard history. Text stays on the machine.',
    shotsTitle: 'Real application captures',
    shotsLead: 'These images were captured from the Dex frontend, covering the main views.',
    ossTitle: '100% Open Source, MIT licence.',
    ossLead: 'You can read, change and redistribute Dex. The Windows installer is on this website and releases stay on GitHub.',
    featImages: 'Search runs in parallel across the six official banks. The Commons / Stock / Google CSE filter updates the grid immediately. Selection opens a lightbox with copy, save and attribution.',
    featAi: 'Without a key, Dex translates with MyMemory and rewrites with Pollinations. A custom key stays in local storage only.',
    featCalc: 'The bar recognises arithmetic and conversions. Enter copies the result, in the same launcher flow.',
    featKeysTitle: 'Keyboard',
    featKeys: 'Tab cycles views, arrows pick images, Esc closes the lightbox or hides the window. Recent commands rise in the ranking.',
    demoIdle: 'Search Lisbon images…',
    footer: 'Dex is a project by Daniel Marcos.',
    lang: 'PT',
    themeLight: 'Light',
    themeDark: 'Dark',
  },
};

const demoScripts = {
  pt: [
    { q: 'Lisboa ponte 25 de abril', rows: ['Openverse · CC BY-SA 4.0 · Ana Costa', 'Wikimedia · CC BY 4.0 · João Reis', 'Pexels · Pexels License'] },
    { q: 'traduzir: o projecto está pronto', rows: ['EN · The project is ready', 'Copiar resultado'] },
    { q: '12*8 + 4', rows: ['Calculadora · 100', 'Enter copia o resultado'] },
  ],
  en: [
    { q: 'Lisbon 25 April bridge', rows: ['Openverse · CC BY-SA 4.0 · Ana Costa', 'Wikimedia · CC BY 4.0 · João Reis', 'Pexels · Pexels License'] },
    { q: 'translate: the project is ready', rows: ['PT · O projecto está pronto', 'Copy result'] },
    { q: '12*8 + 4', rows: ['Calculator · 100', 'Enter copies the result'] },
  ],
};

function currentLang() {
  return localStorage.getItem('dex-site-lang') || 'pt';
}
function currentTheme() {
  return localStorage.getItem('dex-site-theme') || 'dark';
}

function applyChrome() {
  const lang = currentLang();
  const theme = currentTheme();
  document.documentElement.lang = lang === 'pt' ? 'pt' : 'en';
  document.documentElement.dataset.theme = theme;
  const dict = copy[lang];
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (key && dict[key]) node.textContent = dict[key];
  });
  const langBtn = document.querySelector('[data-lang-toggle]');
  const themeBtn = document.querySelector('[data-theme-toggle]');
  if (langBtn) langBtn.textContent = dict.lang;
  if (themeBtn) themeBtn.textContent = theme === 'dark' ? dict.themeLight : dict.themeDark;
}

function startDemo() {
  const input = document.querySelector('[data-demo-input]');
  const stage = document.querySelector('[data-demo-stage]');
  if (!input || !stage) return;
  let step = 0;
  let char = 0;
  const tick = () => {
    const script = demoScripts[currentLang()][step % 3];
    input.textContent = script.q.slice(0, char);
    if (char < script.q.length) {
      char += 1;
      setTimeout(tick, 42);
      return;
    }
    stage.innerHTML = script.rows.map((row) => `<div class="demo-row">${row}</div>`).join('');
    setTimeout(() => {
      step += 1;
      char = 0;
      stage.innerHTML = '';
      tick();
    }, 1800);
  };
  tick();
}

function observeReveals() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('in');
    });
  }, { threshold: 0.16 });
  document.querySelectorAll('.reveal').forEach((node) => io.observe(node));
}

document.addEventListener('DOMContentLoaded', () => {
  applyChrome();
  startDemo();
  observeReveals();
  document.querySelector('[data-lang-toggle]')?.addEventListener('click', () => {
    localStorage.setItem('dex-site-lang', currentLang() === 'pt' ? 'en' : 'pt');
    applyChrome();
  });
  document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
    localStorage.setItem('dex-site-theme', currentTheme() === 'dark' ? 'light' : 'dark');
    applyChrome();
  });
});
