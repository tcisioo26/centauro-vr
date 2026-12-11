/**
 * Centauro VR - Main Application Entry Point
 */

import * as THREE from 'three';
import { SceneManager } from './scene.js';
import { ShowroomManager } from './showroom.js';
import { NavigationManager } from './navigation.js';
import { InteractionManager } from './interaction.js';
import { products, categories, brands, getProductById } from './products.js';

class CentauroVR {
  constructor() {
    this.sceneManager = null;
    this.showroomManager = null;
    this.navigationManager = null;
    this.interactionManager = null;
    this.isVRMode = false;
    this.compareList = [];
    this.clock = new THREE.Clock();
    this.init();
  }

  async init() {
    try {
      this.showLoading(10, 'Inicializando...');
      this.sceneManager = new SceneManager();
      this.showLoading(30, 'Criando cena 3D...');
      this.showroomManager = new ShowroomManager(this.sceneManager, products);
      this.showLoading(50, 'Construindo showroom...');
      this.navigationManager = new NavigationManager(this.sceneManager, this.showroomManager);
      this.showLoading(70, 'Configurando navegacao...');
      this.interactionManager = new InteractionManager(this.sceneManager, this.showroomManager, this.navigationManager);
      this.showLoading(90, 'Configurando interacoes...');
      this.setupUI();
      this.setupEvents();
      this.setupVR();
      this.showLoading(100, 'Pronto!');
      setTimeout(() => this.hideLoading(), 500);
      this.animate();
      console.log('Centauro VR pronto!');
    } catch (e) {
      console.error('Erro:', e);
      this.showError('Erro ao carregar. Recarregue.');
    }
  }

  setupUI() { this.populateAreas(); this.renderGallery(); }
  populateAreas() {
    const areas = this.showroomManager.getAreas();
    const dl = document.getElementById('area-list');
    const ml = document.getElementById('mobile-area-list');
    areas.forEach((a, i) => {
      const ic = this.areaIcon(a.id);
      const btn = document.createElement('button');
      btn.className = 'list-group-item list-group-item-action' + (i===0?' active':'');
      btn.dataset.area = a.id;
      btn.innerHTML = '<i class="bi ' + ic + ' area-icon"></i>' + a.name;
      btn.onclick = () => this.goArea(a.id);
      dl?.appendChild(btn.cloneNode(true));
      ml?.appendChild(btn.cloneNode(true));
    });
  }
  
  areaIcon(id) { return {entrance:'bi-door-open',gallery:'bi-images',technologies:'bi-cpu',comparison:'bi-diagram-3',highlights:'bi-star'}[id] || 'bi-circle'; }
  
  renderGallery() {
    const c = document.getElementById('product-gallery'); if (!c) return;
    c.innerHTML = '';
    products.forEach(p => {
      const col = document.createElement('div');
      col.className = 'col-12 col-sm-6 col-md-4 col-lg-3';
      col.dataset.productId = p.id; col.dataset.category = p.category; col.dataset.brand = p.brand;
      col.innerHTML = '<div class="card bg-dark border-secondary h-100"><img src="' + p.image + '" class="card-img-top" alt="' + p.name + '" loading="lazy" onerror="this.src=\'assets/images/placeholder.jpg\'"><div class="card-body d-flex flex-column"><div class="d-flex justify-content-between mb-2"><span class="badge bg-danger">' + p.brand + '</span><span class="badge bg-secondary">' + p.category + '</span></div><h6 class="card-title text-white fw-bold">' + p.name + '</h6><p class="card-text text-muted small flex-grow-1">' + p.description.slice(0,80) + '...</p><div class="d-flex gap-1 flex-wrap mt-2">' + p.technologies.slice(0,3).map(t => '<span class="badge bg-dark border border-secondary text-hologram-blue">' + t + '</span>').join('') + (p.technologies.length>3?'<span class="badge bg-dark border border-secondary">+' + (p.technologies.length-3) + '</span>':'') + '</div></div><div class="card-footer bg-transparent border-top border-secondary"><button class="btn btn-danger w-100 btn-sm" data-pid="' + p.id + '"><i class="bi bi-eye me-1"></i>Ver Detalhes</button></div></div>';
      col.querySelector('button').onclick = (e) => { e.stopPropagation(); this.showModal(p.id); };
      c.appendChild(col);
    });
  }
  
  showModal(id) {
    const p = getProductById(id); if (!p) return;
    const mb = document.getElementById('productModalBody');
    mb.innerHTML = '<div class="product-detail"><div class="product-detail-header"><img src="' + p.image + '" class="product-detail-image" alt="' + p.name + '" onerror="this.src=\'assets/images/placeholder.jpg\'"><div class="product-detail-info"><span class="brand">' + p.brand + '</span><h3>' + p.name + '</h3><span class="category-badge">' + p.category + '</span><div class="product-tech-list">' + p.technologies.map(t => '<span class="tech-badge">' + t + '</span>').join('') + '</div><p class="product-description">' + p.description + '</p><div class="product-use"><i class="bi bi-flag-fill"></i><span><strong>Indicacao:</strong> ' + p.use + '</span></div></div></div><hr class="border-secondary"><div class="d-flex gap-2"><button class="btn btn-danger flex-grow-1" onclick="app.addCompare(\'' + p.id + '\')"><i class="bi bi-plus-circle me-1"></i>Comparar</button><button class="btn btn-outline-light" onclick="app.showTechs(\'' + p.technologies.join(',') + '\')"><i class="bi bi-cpu me-1"></i>Tecnologias</button></div></div>';
    new bootstrap.Modal(document.getElementById('productModal')).show();
  }
  
  showProductModal(id) { this.showModal(id); }

  notify(msg) {
    let t = document.getElementById('vr-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'vr-toast';
      t.style.cssText = 'position:fixed;top:10rem;left:50%;transform:translateX(-50%);background:rgba(8,8,8,0.95);border:1px solid #444;border-left:4px solid #e30613;border-radius:8px;padding:0.75rem 1.25rem;color:#fff;z-index:2000;font-family:Segoe UI;font-size:0.85rem;box-shadow:0 0 20px rgba(0,0,0,0.6);pointer-events:none;opacity:0;transition:opacity .25s;';
      document.body.appendChild(t);
    }
    t.textContent = msg; t.style.opacity = 1;
    clearTimeout(t._hide);
    t._hide = setTimeout(() => { t.style.opacity = 0; }, 2200);
  }

  updateCompareButtons() {
    document.querySelectorAll('[data-pid]').forEach(btn => {
      const id = btn.dataset.pid;
      const active = this.compareList.includes(id);
      btn.classList.toggle('btn-danger', !active);
      btn.classList.toggle('btn-outline-danger', active);
      btn.innerHTML = (active ? '<i class="bi bi-dash-circle me-1"></i>Remover da Comparação' : '<i class="bi bi-plus-circle me-1"></i>Comparar');
    });
  }

  addCompare(id) {
    const p = getProductById(id); if (!p) return;
    if (this.compareList.includes(id)) {
      this.compareList = this.compareList.filter(x => x !== id);
      this.notify(p.name + ' removido da comparação');
    } else {
      if (this.compareList.length >= 3) { this.notify('Máximo de 3 tênis na comparação'); return; }
      this.compareList.push(id);
      this.notify(p.name + ' adicionado à comparação (' + this.compareList.length + '/3)');
    }
    this.updateCompareButtons();
    if (this.compareList.length >= 2) this.openComparison();
  }

  openComparison() {
    this.renderComparison();
    new bootstrap.Modal(document.getElementById('comparisonModal')).show();
  }

  renderComparison() {
    const body = document.getElementById('comparisonModalBody');
    if (!body) return;
    const cols = this.compareList.map(id => getProductById(id)).filter(Boolean);
    if (cols.length === 0) { body.innerHTML = '<div class="text-center text-muted p-4">Nenhum tênis selecionado para comparação.</div>'; return; }
    const rows = [
      { key: 'image', label: 'Imagem', render: p => '<img src="' + p.image + '" alt="' + p.name + '" onerror="this.src=\'assets/images/placeholder.jpg\'" style="width:64px;height:64px;object-fit:contain;">' },
      { key: 'brand', label: 'Marca', render: p => '<span class="badge bg-secondary">' + p.brand + '</span>' },
      { key: 'category', label: 'Categoria', render: p => '<span class="badge bg-dark border border-secondary">' + p.category + '</span>' },
      { key: 'technologies', label: 'Tecnologias', render: p => p.technologies.map(t => '<span class="tech-badge" style="display:inline-block;margin:2px;">' + t + '</span>').join('') },
      { key: 'use', label: 'Indicação de uso', render: p => p.use },
      { key: 'releaseYear', label: 'Lançamento', render: p => String(p.releaseYear) }
    ];
    let html = '<table class="comparison-table"><thead><tr><th style="width:170px">Item</th>';
    cols.forEach(p => html += '<th><div class="product-cell"><div class="brand">' + p.brand + '</div><div class="name fw-bold">' + p.name + '</div></div></th>');
    html += '<th><button class="btn btn-sm btn-outline-danger" onclick="app.clearCompare()"><i class="bi bi-trash me-1"></i>Limpar</button></th></tr></thead><tbody>';
    rows.forEach(r => {
      html += '<tr><td>' + r.label + '</td>';
      cols.forEach(p => html += '<td>' + r.render(p) + '</td>');
      html += '</tr>';
    });
    html += '</tbody></table>';
    body.innerHTML = html;
  }

  clearCompare() {
    this.compareList = []; this.updateCompareButtons();
    bootstrap.Modal.getInstance(document.getElementById('comparisonModal'))?.hide();
    this.notify('Comparação limpa');
  }

  showTechs(ts) {
    const arr = Array.isArray(ts) ? ts : String(ts).split(',').filter(Boolean);
    const body = document.getElementById('techOffcanvasBody');
    if (!body) return;
    body.innerHTML = '<div class="p-3"><h6 class="fw-bold text-danger mb-3"><i class="bi bi-cpu me-2"></i>Tecnologias</h6><div class="tech-list">' + arr.map(t => '<div class="tech-item"><div class="tech-item-icon"><i class="bi bi-cpu-fill"></i></div><div class="tech-item-content"><div class="tech-item-name">' + t + '</div><div class="tech-item-desc">Recurso presente neste modelo</div></div></div>').join('') + '</div></div>';
    new bootstrap.Offcanvas(document.getElementById('techOffcanvas')).show();
  }

  setupEvents() {
    this.bindClick('btn-enter-vr', () => this.enterVR());
    this.bindClick('mobile-enter-vr', () => this.enterVR());
    this.bindClick('btn-fullscreen', () => this.toggleFS());
    this.bindClick('mobile-fullscreen', () => this.toggleFS());
    document.onkeydown = (e) => this.keyDown(e);
    document.onkeyup = (e) => this.keyUp(e);
    window.onresize = () => this.resize();
    document.onvisibilitychange = () => this.visChange();
  }

  bindClick(id, fn) { const el = document.getElementById(id); if (el) el.onclick = fn; }
  async setupVR() {
    const b1 = document.getElementById('btn-enter-vr'), b2 = document.getElementById('mobile-enter-vr');
    if ('xr' in navigator) {
      try { if (await navigator.xr.isSessionSupported('immersive-vr')) { b1.disabled = b2.disabled = false; } } catch {}
    }
  }

  async enterVR() {
    if (this.isVRMode) return;
    try {
      this.sceneManager.renderer.xr.enabled = true;
      const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor','bounded-floor'], optionalFeatures: ['hand-tracking','layers','depth-sensing'] });
      this.sceneManager.renderer.xr.setSession(s);
      this.isVRMode = true; document.body.classList.add('xr-session-active');
      this.navigationManager.setupVR(s); this.interactionManager.setupVR(s);
      s.addEventListener('end', () => this.exitVR());
    } catch (e) { alert('Falha ao entrar no VR.'); }
  }

  exitVR() { if (!this.isVRMode) return; this.isVRMode = false; document.body.classList.remove('xr-session-active'); this.sceneManager.renderer.xr.enabled = false; this.navigationManager.cleanupVR(); this.interactionManager.cleanupVR(); }
  toggleFS() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
  goArea(id) { this.navigationManager.teleport(id); this.updateArea(id); bootstrap.Offcanvas.getInstance(document.getElementById('sidebarMenu'))?.hide(); bootstrap.Offcanvas.getInstance(document.getElementById('mobileSidebar'))?.hide(); }
  updateArea(id) { const a = this.showroomManager.getArea(id); if (a) document.getElementById('currentAreaName').textContent = a.name; document.querySelectorAll('#area-list .list-group-item, #mobile-area-list .list-group-item').forEach(el => el.classList.toggle('active', el.dataset.area === id)); }
  keyDown(e) { if (this.isVRMode) return; this.navigationManager.keyDown(e); if (e.key === 'Escape') this.closeModals(); }
  keyUp(e) { if (this.isVRMode) return; this.navigationManager.keyUp(e); }
  closeModals() { document.querySelectorAll('.modal.show').forEach(m => bootstrap.Modal.getInstance(m)?.hide()); document.querySelectorAll('.offcanvas.show').forEach(o => bootstrap.Offcanvas.getInstance(o)?.hide()); }
  resize() { this.sceneManager.resize(); }
  visChange() { if (document.hidden && this.isVRMode) this.exitVR(); }

  animate() { requestAnimationFrame(() => this.animate()); const dt = this.clock.getDelta(), et = this.clock.getElapsedTime(); this.showroomManager?.update(dt, et); this.navigationManager?.update(dt); this.interactionManager?.update(dt); this.sceneManager.render(); }

  showLoading(p, t) { document.getElementById('loading-progress').style.width = p + '%'; document.getElementById('loading-text').textContent = t; }
  hideLoading() { const s = document.getElementById('loading-screen'); s.classList.add('hidden'); setTimeout(() => s.style.display = 'none', 500); }
  showError(m) { const s = document.getElementById('loading-screen'); s.innerHTML = '<div class="loading-content text-center"><i class="bi bi-exclamation-triangle-fill fs-1 text-danger mb-3"></i><h2>Erro</h2><p class="text-muted">' + m + '</p><button class="btn btn-danger mt-3" onclick="location.reload()"><i class="bi bi-arrow-clockwise me-2"></i>Recarregar</button></div>'; }
}

let app; document.addEventListener('DOMContentLoaded', () => { app = new CentauroVR(); window.app = app; }); window.CentauroVR = CentauroVR; export { CentauroVR };
