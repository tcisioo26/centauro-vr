/**
 * Centauro VR - Interaction Manager
 * Gerencia raycasting, seleção de produtos, painéis holográficos
 */

import * as THREE from 'three';

export class InteractionManager {
  constructor(sceneManager, showroomManager, navigationManager) {
    this.sceneManager = sceneManager;
    this.showroomManager = showroomManager;
    this.navigationManager = navigationManager;
    this.camera = sceneManager.getCamera();
    this.renderer = sceneManager.getRenderer();
    this.scene = sceneManager.getScene();
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.selectedObject = null;
    this.hoveredObject = null;
    this.vrControllers = [];
    this.initDesktopInteraction();
  }

  initDesktopInteraction() {
    this.renderer.domElement.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.renderer.domElement.addEventListener('click', (e) => this.onClick(e));
    this.renderer.domElement.addEventListener('dblclick', (e) => this.onDoubleClick(e));
  }

  onMouseMove(e) { const r = this.renderer.domElement.getBoundingClientRect(); this.mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1; this.mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1; }
  onClick(e) { if (this.navigationManager.pointerLocked) return; this.raycastAndSelect(); }
  onDoubleClick(e) { if (this.selectedObject?.userData?.product) this.showProductDetails(this.selectedObject.userData.product); }

  raycastAndSelect() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const objs = this.showroomManager.getInteractiveObjects();
    const hits = this.raycaster.intersectObjects(objs, true);
    if (hits.length) { const obj = this.findInteractiveParent(hits[0].object); if (obj) this.selectObject(obj); } else this.deselectObject();
  }

  findInteractiveParent(obj) { let c = obj; while (c) { if (c.userData?.interactive || c.userData?.teleport || c.userData?.pedestal || c.userData?.techStation) return c; c = c.parent; } return null; }

  selectObject(obj) { if (this.selectedObject === obj) return; this.deselectObject(); this.selectedObject = obj; obj.userData.originalMaterial = obj.material; if (obj.userData.product) { this.highlightProduct(obj); this.showProductTooltip(obj.userData.product); } else if (obj.userData.teleport) this.highlightTeleport(obj); else if (obj.userData.techStation) this.highlightTechStation(obj); }

  deselectObject() { if (this.selectedObject) { if (this.selectedObject.userData.originalMaterial) this.selectedObject.material = this.selectedObject.userData.originalMaterial; this.selectedObject = null; this.hideTooltip(); } }

  highlightProduct(obj) { obj.traverse(c => { if (c.isMesh && c.material) { c.material.emissive = new THREE.Color(0x00d4ff); c.material.emissiveIntensity = 0.3; } }); }
  highlightTeleport(obj) { obj.material.emissive = new THREE.Color(0x00ff88); obj.material.emissiveIntensity = 0.5; }
  highlightTechStation(obj) { obj.traverse(c => { if (c.isMesh && c.material) { c.material.emissive = new THREE.Color(0xff8800); c.material.emissiveIntensity = 0.3; } }); }
  showProductTooltip(p) {
    let t = document.getElementById('vr-tooltip');
    if (!t) { t = document.createElement('div'); t.id = 'vr-tooltip'; t.style.cssText = 'position:fixed;bottom:100px;left:50%;transform:translateX(-50%);background:rgba(8,8,8,0.95);border:2px solid #e30613;border-radius:12px;padding:1rem;max-width:300px;z-index:1000;font-family:Segoe UI;color:white;box-shadow:0 0 20px rgba(227,6,19,0.3);pointer-events:none;'; document.body.appendChild(t); }
    t.innerHTML = `<strong>${p.brand} ${p.name}</strong><br><small>${p.category}</small><br>${p.technologies.slice(0,3).map(x=>`<span style="color:#00d4ff">${x}</span>`).join(', ')}<br><button onclick="app.showProductModal('${p.id}')" style="margin-top:0.5rem;padding:0.5rem 1rem;background:#e30613;border:none;border-radius:4px;color:white;cursor:pointer;">Ver Detalhes</button>`;
    t.style.display = 'block';
  }

  hideTooltip() { const t = document.getElementById('vr-tooltip'); if (t) t.style.display = 'none'; }
  showProductDetails(p) { if (window.app) window.app.showProductModal(p.id); }

  setupVR(session) {
    this.vrControllers = [];
    for (let i = 0; i < 2; i++) {
      const c = this.renderer.xr.getController(i);
      c.addEventListener('selectstart', (e) => this.onVRSelectStart(e));
      c.addEventListener('selectend', (e) => this.onVRSelectEnd(e));
      this.vrControllers.push(c);
      const pg = new THREE.ConeGeometry(0.02, 0.1, 8); pg.rotateX(Math.PI / 2);
      const ptr = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.7 }));
      ptr.position.z = -0.05; c.add(ptr); c.userData.pointer = ptr;
    }
  }

  onVRSelectStart(e) { this.vrRaycast(e.target); }
  onVRSelectEnd(e) { if (e.target.userData.selected) { this.handleVRSelection(e.target.userData.selected); e.target.userData.selected = null; } }

  vrRaycast(c) {
    const tm = new THREE.Matrix4(); tm.identity().extractRotation(c.matrixWorld);
    this.raycaster.ray.origin.setFromMatrixPosition(c.matrixWorld);
    this.raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tm);
    const objs = this.showroomManager.getInteractiveObjects();
    const hits = this.raycaster.intersectObjects(objs, true);
    if (hits.length) { const obj = this.findInteractiveParent(hits[0].object); if (obj) { c.userData.selected = obj; if (c.userData.pointer) c.userData.pointer.material.color.setHex(0x00ff88); } }
  }

  handleVRSelection(obj) {
    if (obj.userData.product) this.showProductDetails(obj.userData.product);
    else if (obj.userData.teleport) this.navigationManager.teleportTo(obj.userData.target);
    else if (obj.userData.techStation) this.showVRTechPanel(obj.userData.category);
  }

  showVRTechPanel(cat) { console.log('VR Tech Panel:', cat); }

  cleanupVR() { this.vrControllers.forEach(c => { if (c.userData.pointer) c.remove(c.userData.pointer); }); this.vrControllers = []; }
  cleanupVRInteraction() { this.cleanupVR(); }

  update(delta) {
    if (!this.navigationManager.pointerLocked) {
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const objs = this.showroomManager.getInteractiveObjects();
      const hits = this.raycaster.intersectObjects(objs, true);
      if (hits.length) { const obj = this.findInteractiveParent(hits[0].object); if (obj !== this.hoveredObject) { this.hoveredObject = obj; this.renderer.domElement.style.cursor = 'pointer'; } } else if (this.hoveredObject) { this.hoveredObject = null; this.renderer.domElement.style.cursor = 'default'; }
    }
  }
}
