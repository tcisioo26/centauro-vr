# Centauro VR — Future Running Showroom

Experiência imersiva de realidade virtual para o Meta Quest 3S, com temática futurista inspirada na loja Centauro, apresentando os principais tênis de corrida e suas tecnologias.

## 🚀 Demonstração

Acesse o showroom publicado no GitHub Pages:
```
https://SEU-USUARIO.github.io/centauro-vr/
```

## ✨ Funcionalidades

### 🏃 Showroom 3D com 5 Áreas
1. **Entrada** - Portal futurista com identidade Centauro
2. **Galeria** - Tênis em hologramas flutuantes interativos
3. **Tecnologias** - Estações explicando amortecimento, carbono, estabilidade, retorno de energia
4. **Comparação** - Comparação interativa lado a lado
5. **Destaques** - Vitrines para lançamentos e best-sellers

### 🥽 Realidade Virtual (Meta Quest 3S)
- Entrada/saída do modo VR imersivo
- Controles Meta Quest Touch nativos
- Teletransporte entre áreas por raycasting
- Suporte a rastreamento de mãos (quando disponível)
- Painéis holográficos interativos em 3D

### 💻 Modo Desktop
- WASD: Movimentação
- Mouse: Controle de câmera (clique para pointer lock)
- Clique: Interação com produtos
- ESC: Fechar painéis/modais
- Botão "Entrar no VR" quando headset detectado

### 📱 Interface Responsiva (Bootstrap 5)
- Navbar com identidade Centauro
- Sidebar/Offcanvas para navegação entre áreas
- Cards de produtos com filtros por categoria e marca
- Modais para detalhes do produto
- Offcanvas para painel de tecnologias
- HUD com controles de teclado
- Indicador de área atual
- Contador de FPS

### 🎨 Identidade Visual Centauro
- Vermelho (#e30613): Cor principal
- Preto (#080808): Fundo predominante
- Branco (#ffffff): Textos e destaques
- Cinza grafite (#242424): Painéis e estruturas
- Azul holográfico (#00d4ff): Elementos tech
- Verde holográfico (#00ff88): Sucesso/confirmação

### ⚡ Performance Otimizada para Quest 3S
- Texturas leves (placeholders procedurais)
- Geometrias simples (baixo polígono)
- Carregamento progressivo com tela de loading
- Partículas limitadas (200)
- Sombras otimizadas (PCFSoftShadowMap)
- Meta de 72 FPS
## 📦 Estrutura do Projeto

```
centauro-vr/
├── index.html          # Página principal
├── README.md           # Este arquivo
├── css/
│   └── style.css       # Estilos customizados (tema Centauro)
├── js/
│   ├── main.js         # Ponto de entrada da aplicação
│   ├── scene.js        # Gerenciador de cena Three.js
│   ├── showroom.js     # Criação das 5 áreas do showroom
│   ├── navigation.js   # Navegação desktop/VR + teletransporte
│   ├── interaction.js  # Raycasting, seleção, tooltips
│   └── products.js     # Catálogo de produtos (15 tênis)
├── data/
│   └── products.json   # Dados dos produtos (backup)
└── assets/
    ├── images/         # Imagens dos produtos (adicione suas fotos)
    ├── textures/       # Texturas (opcional)
    └── models/         # Modelos 3D (opcional)
```

## 🛠️ Tecnologias Utilizadas

- **HTML5, CSS3, JavaScript (ES Modules)**
- **Bootstrap 5.3** (via CDN) - Componentes UI
- **Bootstrap Icons** (via CDN) - Ícones
- **Three.js r165** (via CDN/importmap) - Engine 3D
- **WebXR API** - Realidade Virtual nativa
- **GitHub Pages** - Hospedagem estática gratuita

## 🚀 Como Publicar no GitHub Pages

### 1. Criar repositório no GitHub
```bash
git init
git add .
git commit -m "Initial commit: Centauro VR Showroom"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/centauro-vr.git
git push -u origin main
```

### 2. Ativar GitHub Pages
1. Vá em **Settings** > **Pages**
2. Em **Source**, selecione **Deploy from a branch**
3. Branch: **main** / **/(root)**
4. Clique em **Save**

### 3. Acessar
Após alguns minutos, seu showroom estará disponível em:
```
https://SEU-USUARIO.github.io/centauro-vr/
```

## 📝 Personalização

### Adicionar Imagens dos Produtos
Coloque as fotos em `assets/images/` seguindo o padrão:
```
nike-pegasus-41.jpg
nike-vomero-18.jpg
...
```

### Modificar Produtos
Edite `js/products.js` ou `data/products.json`:
```javascript
{
  id: "novo-tenis",
  brand: "Marca",
  name: "Nome",
  description: "Descrição...",
  technologies: ["Tech1", "Tech2"],
  category: "Daily Trainer", // ou Max Cushion, Speed Trainer, Race
  use: "Indicação de uso",
  image: "assets/images/novo-tenis.jpg",
  releaseYear: 2024
}
```

### Ajustar Cores do Tema
Edite as variáveis CSS em `css/style.css`:
```css
:root {
  --centauro-red: #e30613;
  --centauro-black: #080808;
  --centauro-white: #ffffff;
  --centauro-gray: #242424;
  --hologram-blue: #00d4ff;
  --hologram-green: #00ff88;
}
```
## 🎮 Controles

### Desktop
| Tecla | Ação |
|-------|------|
| W | Avançar |
| A | Esquerda |
| S | Recuar |
| D | Direita |
| Mouse | Olhar ao redor (clique para travar) |
| Clique | Selecionar produto/área |
| ESC | Fechar modais/painéis |
| F11 | Tela cheia |

### Meta Quest 3S (VR)
| Controle | Ação |
|----------|------|
| Thumbstick (esq.) | Movimento suave |
| Thumbstick (dir.) | Rotação snap / Teletransporte |
| Trigger (dir.) | Apontar teletransporte + soltar para ir |
| Grip | Pegar/Interagir |
| Botão A/X | Selecionar produto |
| Botão B/Y | Voltar/Fechar painel |
| Mãos (se suportado) | Apontar e pinçar para interagir |

## 🔧 Requisitos

- Navegador com suporte a **WebXR** (Chrome, Edge, Firefox Reality, Oculus Browser)
- **HTTPS** obrigatório para WebXR (GitHub Pages fornece automaticamente)
- Meta Quest 3S com firmware atualizado
- Conexão com internet para carregar CDNs (Bootstrap, Three.js)

## 📱 Compatibilidade

| Plataforma | Status |
|------------|--------|
| Meta Quest 3/3S/Pro | ✅ Total |
| Meta Quest 2 | ✅ Total |
| Pico 4/Neo 3 | ✅ Parcial |
| Desktop (Chrome/Edge/Firefox) | ✅ Total |
| Mobile (Android Chrome) | ⚠️ Apenas visualização |
| iOS Safari | ❌ Sem WebXR |

## 🐛 Solução de Problemas

### VR não inicia
- Verifique se está em **HTTPS** (localhost com certificado ou GitHub Pages)
- Confirme que o headset está conectado e o navegador tem permissão XR
- Tente recarregar a página com o headset ligado

### Baixo FPS
- Reduza `pixelRatio` no `scene.js` (linha: `Math.min(window.devicePixelRatio, 1.5)`)
- Diminua contagem de partículas em `showroom.js` (linha: `const count = 100`)
- Desative sombras: `renderer.shadowMap.enabled = false`

### Imagens não carregam
- Verifique se os arquivos estão em `assets/images/`
- Nomes devem corresponder exatamente ao `products.js`
- Use formatos WebP ou JPG otimizados (< 200KB cada)

## 📄 Licença

Este projeto é um conceito educacional/demonstrativo. A identidade visual da Centauro é propriedade de seus respectivos donos. Imagens dos produtos são placeholders — substitua por imagens oficiais para uso real.

## 🤝 Créditos

- **Three.js** - https://threejs.org/
- **Bootstrap** - https://getbootstrap.com/
- **Bootstrap Icons** - https://icons.getbootstrap.com/
- **Dados dos tênis** - Especificações públicas dos fabricantes

---

**Desenvolvido para demonstrar capacidades de WebXR no Meta Quest 3S** 🏃‍♂️🥽
