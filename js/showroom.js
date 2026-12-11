/**
 * Centauro VR - Showroom Manager
 * Cria e gerencia as 5 áreas do showroom
 */

import * as THREE from 'three';

export class ShowroomManager {
  constructor(sceneManager, products) {
    this.sceneManager = sceneManager;
    this.scene = sceneManager.getScene();
    this.products = products;
    this.areas = {};
    this.productMeshes = [];
    this.holograms = [];
    this.particles = [];
    this.time = 0;
    this.init();
  }

  init() {
    this.createAreas();
    this.createEntrance();
    this.createGallery();
    this.createTechnologies();
    this.createComparison();
    this.createHighlights();
    this.createParticles();
  }

  createAreas() {
    const areaDefs = [
      { id: 'entrance', name: 'Entrada', position: new THREE.Vector3(0, 0, 0), size: 20 },
      { id: 'gallery', name: 'Galeria', position: new THREE.Vector3(0, 0, -40), size: 30 },
      { id: 'technologies', name: 'Tecnologias', position: new THREE.Vector3(-40, 0, -40), size: 25 },
      { id: 'comparison', name: 'Comparação', position: new THREE.Vector3(40, 0, -40), size: 25 },
      { id: 'highlights', name: 'Destaques', position: new THREE.Vector3(0, 0, -80), size: 30 }
    ];

    areaDefs.forEach(def => {
      this.areas[def.id] = { ...def, bounds: new THREE.Box3().setFromCenterAndSize(def.position, new THREE.Vector3(def.size, 10, def.size)) };
      this.createAreaPlatform(def);
    });
  }

  createAreaPlatform(def) {
    const geo = new THREE.CylinderGeometry(def.size/2, def.size/2, 0.3, 32);
    const mat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.5, roughness: 0.4, transparent: true, opacity: 0.8 });
    const platform = new THREE.Mesh(geo, mat);
    platform.position.copy(def.position); platform.position.y = 0.15;
    platform.receiveShadow = true;
    this.scene.add(platform);

    const edgeGeo = new THREE.RingGeometry(def.size/2 - 0.5, def.size/2, 64);
    const edgeMat = new THREE.MeshBasicMaterial({ color: def.id === 'entrance' ? 0xe30613 : 0x00d4ff, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
    const edge = new THREE.Mesh(edgeGeo, edgeMat);
    edge.rotation.x = -Math.PI / 2;
    edge.position.copy(def.position); edge.position.y = 0.2;
    this.scene.add(edge);
    this.holograms.push({ mesh: edge, type: 'pulse', speed: 1 + Math.random() });

    this.createAreaLabel(def);
  }

  createAreaLabel(def) {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#080808'; ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = def.id === 'entrance' ? '#e30613' : '#00d4ff';
    ctx.lineWidth = 4; ctx.strokeRect(4, 4, 504, 120);
    ctx.font = 'bold 64px Segoe UI'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText(def.name.toUpperCase(), 256, 84);
    const tex = new THREE.CanvasTexture(canvas);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.9 }));
    sprite.position.copy(def.position); sprite.position.y = 4; sprite.scale.set(12, 3, 1);
    this.scene.add(sprite);
  }
  createEntrance() {
    const area = this.areas.entrance;
    const archGeo = new THREE.TorusGeometry(4, 0.3, 16, 32, Math.PI);
    const archMat = new THREE.MeshStandardMaterial({ color: 0xe30613, emissive: 0xe30613, emissiveIntensity: 0.5, metalness: 0.8, roughness: 0.2 });
    const arch = new THREE.Mesh(archGeo, archMat);
    arch.position.set(0, 3, 8); arch.rotation.x = Math.PI / 2; arch.castShadow = true;
    this.scene.add(arch); this.holograms.push({ mesh: arch, type: 'glow', color: 0xe30613 });
    this.createLogo(area.position.clone().setY(3));
    [-6, 6].forEach(x => this.createInfoPanel(new THREE.Vector3(x, 1.5, 5), 'ENTRADA', 'Bem-vindo ao Centauro VR\nFuture Running Showroom\nExplore os melhores tênis de corrida'));
    [{ pos: new THREE.Vector3(-8, 0.1, -8), target: 'gallery', label: 'Galeria' }, { pos: new THREE.Vector3(8, 0.1, -8), target: 'technologies', label: 'Tecnologias' }].forEach(p => this.createTeleportPad(p.pos, p.target, p.label));
  }

  createLogo(position) {
    const group = new THREE.Group();
    const boltGeo = new THREE.ConeGeometry(0.5, 2, 4);
    const bolt = new THREE.Mesh(boltGeo, new THREE.MeshBasicMaterial({ color: 0xe30613, transparent: true, opacity: 0.9 }));
    bolt.rotation.x = Math.PI; group.add(bolt);
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128;
    const ctx = canvas.getContext('2d'); ctx.font = 'bold 72px Segoe UI'; ctx.fillStyle = '#e30613'; ctx.textAlign = 'center'; ctx.fillText('CENTAURO VR', 256, 80);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true }));
    sprite.scale.set(8, 2, 1); sprite.position.y = -1.5; group.add(sprite);
    group.position.copy(position); this.scene.add(group); this.holograms.push({ mesh: group, type: 'float', amplitude: 0.3 });
  }

  createInfoPanel(position, title, text) {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 256;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = 'rgba(8,8,8,0.9)'; ctx.fillRect(0, 0, 512, 256); ctx.strokeStyle = '#e30613'; ctx.lineWidth = 2; ctx.strokeRect(2, 2, 508, 252); ctx.font = 'bold 28px Segoe UI'; ctx.fillStyle = '#e30613'; ctx.textAlign = 'center'; ctx.fillText(title, 256, 50); ctx.font = '20px Segoe UI'; ctx.fillStyle = '#ffffff'; text.split('\n').forEach((l, i) => ctx.fillText(l, 256, 100 + i * 30));
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, side: THREE.DoubleSide }));
    panel.position.copy(position); panel.lookAt(new THREE.Vector3(0, 1.5, 0)); this.scene.add(panel);
  }

  createTeleportPad(position, target, label) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 32), new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
    pad.position.copy(position); pad.userData = { teleport: true, target }; this.scene.add(pad); this.holograms.push({ mesh: pad, type: 'pulse', speed: 2 });
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 64; const ctx = canvas.getContext('2d'); ctx.font = 'bold 24px Segoe UI'; ctx.fillStyle = '#00d4ff'; ctx.textAlign = 'center'; ctx.fillText(label, 128, 40);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true })); sprite.position.copy(position); sprite.position.y = 0.5; sprite.scale.set(3, 0.75, 1); this.scene.add(sprite);
  }
  createGallery() {
    const area = this.areas.gallery; const ppr = 4; const sp = 6; const sx = -(ppr - 1) * sp / 2;
    this.products.forEach((p, i) => { const r = Math.floor(i / ppr), c = i % ppr; const pos = new THREE.Vector3(sx + c * sp, 1.5, area.position.z + r * sp - 5); this.createProductHologram(pos, p, i); });
    this.createAreaTitle(area.position.clone().setY(5), 'GALERIA DE TÊNIS', 'Flutue e selecione para ver detalhes');
  }

  createProductHologram(position, product, index) {
    const group = new THREE.Group();
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.1, 16), new THREE.MeshStandardMaterial({ color: 0x242424, metalness: 0.5, roughness: 0.5, transparent: true, opacity: 0.7 })); plat.position.y = -0.5; group.add(plat);
    const imgPlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: new THREE.TextureLoader().load(product.image), transparent: true, side: THREE.DoubleSide, alphaTest: 0.1 })); group.add(imgPlane);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 0.05), new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.6, wireframe: true })); group.add(frame);
    group.position.copy(position); group.userData = { product, interactive: true, index }; this.scene.add(group); this.productMeshes.push(group); this.holograms.push({ mesh: group, type: 'float', amplitude: 0.15, speed: 0.5 + index * 0.1 });
  }

  createAreaTitle(position, title, subtitle) {
    const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 256; const ctx = canvas.getContext('2d'); ctx.fillStyle = 'rgba(8,8,8,0.8)'; ctx.fillRect(0, 0, 1024, 256); ctx.strokeStyle = '#00d4ff'; ctx.lineWidth = 3; ctx.strokeRect(4, 4, 1016, 248); ctx.font = 'bold 48px Segoe UI'; ctx.fillStyle = '#00d4ff'; ctx.textAlign = 'center'; ctx.fillText(title, 512, 100); ctx.font = '24px Segoe UI'; ctx.fillStyle = '#ffffff'; ctx.fillText(subtitle, 512, 150);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true })); sprite.position.copy(position); sprite.scale.set(20, 5, 1); this.scene.add(sprite);
  }

  createTechnologies() {
    const area = this.areas.technologies;
    const cats = [{ name: 'AMORTECIMENTO', color: 0xe30613, techs: ['ReactX', 'ZoomX', 'FF Blast', 'PureGEL', 'Lightstrike Pro', 'Boost', 'ENERZY', 'Eleva Pro'] }, { name: 'CARBONO', color: 0x00d4ff, techs: ['Flyplate', 'EnergyRods', 'Carbon Plate', 'Wave Plate'] }, { name: 'ESTABILIDADE', color: 0x00ff88, techs: ['Flywire', '3D Space', 'LEP 2.0', 'Torsion', 'Gripper Plus', 'X10 Carbon'] }, { name: 'RETORNO ENERGIA', color: 0xff8800, techs: ['Air Zoom', 'Trampoline', 'Rocker', 'Curved Geometry'] }];
    cats.forEach((cat, i) => { const a = (i / cats.length) * Math.PI * 2, r = 8; const pos = new THREE.Vector3(area.position.x + Math.cos(a) * r, 2, area.position.z + Math.sin(a) * r); this.createTechStation(pos, cat); });
    this.createAreaTitle(area.position.clone().setY(5), 'ESTAÇÕES TECNOLÓGICAS', 'Aproxime-se para aprender sobre cada tecnologia');
  }

  createTechStation(position, category) {
    const group = new THREE.Group();
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 3, 8), new THREE.MeshStandardMaterial({ color: category.color, emissive: category.color, emissiveIntensity: 0.3, metalness: 0.7, roughness: 0.3 })); pillar.position.y = 1.5; group.add(pillar);
    for (let j = 0; j < 3; j++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5 + j * 0.3, 0.05, 8, 32), new THREE.MeshBasicMaterial({ color: category.color, transparent: true, opacity: 0.5, side: THREE.DoubleSide })); ring.position.y = 1 + j * 0.8; ring.rotation.x = Math.PI / 2; group.add(ring); this.holograms.push({ mesh: ring, type: 'rotate', axis: 'y', speed: 0.2 + j * 0.1 }); }
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 256; const ctx = canvas.getContext('2d'); ctx.fillStyle = 'rgba(8,8,8,0.9)'; ctx.fillRect(0, 0, 512, 256); const colorHex = '#' + category.color.toString(16).padStart(6, '0'); ctx.strokeStyle = colorHex; ctx.lineWidth = 3; ctx.strokeRect(4, 4, 504, 248); ctx.font = 'bold 28px Segoe UI'; ctx.fillStyle = colorHex; ctx.textAlign = 'center'; ctx.fillText(category.name, 256, 60); ctx.font = '18px Segoe UI'; ctx.fillStyle = '#ffffff'; category.techs.forEach((t, idx) => ctx.fillText(t, 256, 100 + idx * 28));
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, side: THREE.DoubleSide })); panel.position.set(0, 4, 3); group.add(panel);
    group.position.copy(position); group.userData = { techStation: true, category: category.name }; this.scene.add(group); this.holograms.push({ mesh: group, type: 'float', amplitude: 0.1 });
  }
  createComparison() {
    const area = this.areas.comparison;
    this.createAreaTitle(area.position.clone().setY(5), 'COMPARAÇÃO INTERATIVA', 'Selecione até 3 tênis para comparar');
    const table = new THREE.Mesh(new THREE.BoxGeometry(12, 8, 0.1), new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.3, wireframe: true })); table.position.copy(area.position); table.position.y = 3; this.scene.add(table); this.holograms.push({ mesh: table, type: 'scanline' });
    [0, 1, 2].forEach(i => { const pos = new THREE.Vector3(area.position.x - 4 + i * 4, 1, area.position.z + 5); this.createPedestal(pos, i); });
  }

  createPedestal(position, index) {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.5, 16), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.5, roughness: 0.5 })); ped.position.copy(position); ped.position.y = 0.75; ped.userData = { pedestal: true, index, empty: true }; this.scene.add(ped);
    const slot = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.2, 32), new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.4, side: THREE.DoubleSide })); slot.rotation.x = -Math.PI / 2; slot.position.copy(position); slot.position.y = 1.6; this.scene.add(slot); this.holograms.push({ mesh: slot, type: 'pulse', speed: 1.5 });
  }

  createHighlights() {
    const area = this.areas.highlights;
    const hl = [{ name: 'LANÇAMENTOS 2024', products: ['nike-alphafly-3', 'adidas-adios-pro-4', 'asics-metaspeed-sky-paris'] }, { name: 'TOP VENDAS', products: ['nike-pegasus-41', 'asics-gel-nimbus-27', 'adidas-ultraboost-5'] }, { name: 'CUSTO-BENEFÍCIO', products: ['olympikus-corre-4', 'mizuno-wave-rider-29', 'asics-novablast-5'] }];
    hl.forEach((h, i) => { const pos = new THREE.Vector3(area.position.x - 10 + i * 10, 1.5, area.position.z); this.createHighlightDisplay(pos, h); });
    this.createAreaTitle(area.position.clone().setY(5), 'DESTAQUES ESPECIAIS', 'Lançamentos, best-sellers e custo-benefício');
  }

  createHighlightDisplay(position, highlight) {
    const group = new THREE.Group();
    const panel = new THREE.Mesh(new THREE.BoxGeometry(8, 10, 0.1), new THREE.MeshStandardMaterial({ color: 0x101010, metalness: 0.3, roughness: 0.7, transparent: true, opacity: 0.9 })); group.add(panel);
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 256; const ctx = canvas.getContext('2d'); ctx.fillStyle = 'rgba(8,8,8,0.9)'; ctx.fillRect(0, 0, 512, 256); ctx.strokeStyle = '#e30613'; ctx.lineWidth = 3; ctx.strokeRect(4, 4, 504, 248); ctx.font = 'bold 28px Segoe UI'; ctx.fillStyle = '#e30613'; ctx.textAlign = 'center'; ctx.fillText(highlight.name, 256, 60); ctx.font = '20px Segoe UI'; ctx.fillStyle = '#ffffff'; highlight.products.forEach((pid, idx) => { const p = this.products.find(pr => pr.id === pid); if (p) ctx.fillText(`${idx+1}. ${p.name}`, 256, 110 + idx * 40); });
    const titleMesh = new THREE.Mesh(new THREE.PlaneGeometry(7, 9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true })); titleMesh.position.z = 0.1; group.add(titleMesh);
    group.position.copy(position); group.position.y = 5; this.scene.add(group); this.holograms.push({ mesh: group, type: 'float', amplitude: 0.1 });
  }
  createParticles() {
    const count = 200; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(count * 3); const col = new Float32Array(count * 3); const siz = new Float32Array(count); const vel = [];
    for (let i = 0; i < count; i++) { pos[i*3] = (Math.random()-0.5)*200; pos[i*3+1] = Math.random()*50; pos[i*3+2] = (Math.random()-0.5)*200; const cc = Math.random(); if (cc < 0.4) { col[i*3]=1; col[i*3+1]=0.1; col[i*3+2]=0.1; } else if (cc < 0.7) { col[i*3]=0; col[i*3+1]=0.8; col[i*3+2]=1; } else { col[i*3]=1; col[i*3+1]=1; col[i*3+2]=1; } siz[i] = Math.random()*0.3+0.1; vel.push(new THREE.Vector3((Math.random()-0.5)*0.5, Math.random()*0.3+0.1, (Math.random()-0.5)*0.5)); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('size', new THREE.BufferAttribute(siz, 1));
    this.particleSystem = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.2, vertexColors: true, transparent: true, opacity: 0.6, sizeAttenuation: true })); this.scene.add(this.particleSystem); this.particleVelocities = vel;
  }

  getAreas() { return Object.values(this.areas).map(a => ({ id: a.id, name: a.name, position: a.position })); }
  getArea(id) { return this.areas[id]; }

  update(delta, elapsed) {
    this.time = elapsed;
    this.holograms.forEach(h => { if (!h.mesh) return; switch (h.type) { case 'float': h.mesh.position.y += Math.sin(elapsed * (h.speed || 1)) * 0.01 * (h.amplitude || 1); break; case 'rotate': h.mesh.rotation[h.axis || 'y'] += delta * (h.speed || 0.5); break; case 'pulse': h.mesh.scale.setScalar(1 + Math.sin(elapsed * (h.speed || 2)) * 0.1); break; case 'glow': if (h.mesh.material.emissiveIntensity !== undefined) h.mesh.material.emissiveIntensity = 0.3 + Math.sin(elapsed * 3) * 0.2; break; } });
    this.productMeshes.forEach((m, i) => { m.rotation.y += delta * 0.1; m.position.y += Math.sin(elapsed * 0.5 + i) * 0.005; });
    if (this.particleSystem && this.particleVelocities) { const pa = this.particleSystem.geometry.attributes.position; for (let i = 0; i < this.particleVelocities.length; i++) { const v = this.particleVelocities[i]; pa.array[i*3] += v.x * delta; pa.array[i*3+1] += v.y * delta; pa.array[i*3+2] += v.z * delta; if (pa.array[i*3+1] > 50) { pa.array[i*3+1] = 0; pa.array[i*3] = (Math.random()-0.5)*200; pa.array[i*3+2] = (Math.random()-0.5)*200; } } pa.needsUpdate = true; }
  }

  getInteractiveObjects() { return [...this.productMeshes, ...this.holograms.filter(h => h.mesh.userData?.interactive || h.mesh.userData?.teleport).map(h => h.mesh)]; }
  getTeleportTargets() { const t = []; this.scene.traverse(o => { if (o.userData?.teleport) t.push(o); }); return t; }
}
