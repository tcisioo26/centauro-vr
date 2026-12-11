/**
 * Centauro VR - Navigation Manager
 * Gerencia movimentação desktop e VR, teletransporte
 */

import * as THREE from 'three';

export class NavigationManager {
  constructor(sceneManager, showroomManager) {
    this.sceneManager = sceneManager;
    this.showroomManager = showroomManager;
    this.camera = sceneManager.getCamera();
    this.renderer = sceneManager.getRenderer();
    this.moveForward = false; this.moveBackward = false; this.moveLeft = false; this.moveRight = false;
    this.velocity = new THREE.Vector3(); this.direction = new THREE.Vector3(); this.speed = 5.0;
    this.pointerLocked = false; this.euler = new THREE.Euler(0, 0, 0, 'YXZ'); this.PI_2 = Math.PI / 2;
    this.controllers = []; this.teleportCurve = null; this.teleportMesh = null; this.teleportTarget = null;
    this.initDesktopControls(); this.createTeleportVisuals();
  }

  initDesktopControls() {
    document.addEventListener('click', () => { if (!this.pointerLocked && !document.fullscreenElement) this.renderer.domElement.requestPointerLock(); });
    document.addEventListener('pointerlockchange', () => { this.pointerLocked = document.pointerLockElement === this.renderer.domElement; });
    document.addEventListener('mousemove', (e) => { if (this.pointerLocked) { this.euler.setFromQuaternion(this.camera.quaternion); this.euler.y -= e.movementX * 0.002; this.euler.x -= e.movementY * 0.002; this.euler.x = Math.max(-this.PI_2, Math.min(this.PI_2, this.euler.x)); this.camera.quaternion.setFromEuler(this.euler); } });
    document.addEventListener('keydown', (e) => this.keyDown(e)); document.addEventListener('keyup', (e) => this.keyUp(e));
  }

  keyDown(e) { switch (e.code) { case 'KeyW': this.moveForward = true; break; case 'KeyS': this.moveBackward = true; break; case 'KeyA': this.moveLeft = true; break; case 'KeyD': this.moveRight = true; break; } }
  keyUp(e) { switch (e.code) { case 'KeyW': this.moveForward = false; break; case 'KeyS': this.moveBackward = false; break; case 'KeyA': this.moveLeft = false; break; case 'KeyD': this.moveRight = false; break; } }

  createTeleportVisuals() {
    const cg = new THREE.BufferGeometry(); const cp = 50; const pos = new Float32Array(cp * 3); cg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.teleportCurve = new THREE.Line(cg, new THREE.LineBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.6 })); this.teleportCurve.visible = false; this.sceneManager.getScene().add(this.teleportCurve);
    this.teleportMesh = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.5, 32), new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.8, side: THREE.DoubleSide })); this.teleportMesh.rotation.x = -Math.PI / 2; this.teleportMesh.visible = false; this.sceneManager.getScene().add(this.teleportMesh);
  }
  setupVR(session) {
    this.controllers = [];
    for (let i = 0; i < 2; i++) {
      const controller = this.renderer.xr.getController(i); controller.userData.index = i;
      this.sceneManager.getScene().add(controller); this.controllers.push(controller);
      const grip = this.renderer.xr.getControllerGrip(i); this.sceneManager.getScene().add(grip);
      controller.addEventListener('selectstart', (e) => this.onSelectStart(e));
      controller.addEventListener('selectend', (e) => this.onSelectEnd(e));
      controller.addEventListener('squeezestart', (e) => this.onSqueezeStart(e));
      controller.addEventListener('squeezeend', (e) => this.onSqueezeEnd(e));
      const rayGeo = new THREE.BufferGeometry(); rayGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0,0,0,0,0,-10]), 3));
      const ray = new THREE.Line(rayGeo, new THREE.LineBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.5 })); ray.visible = false; controller.add(ray); controller.userData.teleportRay = ray;
    }
  }

  onSelectStart(e) { const c = e.target; c.userData.teleportRay.visible = true; c.userData.teleporting = true; }
  onSelectEnd(e) { const c = e.target; c.userData.teleportRay.visible = false; c.userData.teleporting = false; if (this.teleportTarget) this.teleportTo(this.teleportTarget); }
  onSqueezeStart(e) {} onSqueezeEnd(e) {}

  update(delta) { this.updateDesktopMovement(delta); this.updateVRTeleport(); }

  updateDesktopMovement(delta) {
    if (this.pointerLocked) { this.velocity.x -= this.velocity.x * 10 * delta; this.velocity.z -= this.velocity.z * 10 * delta; this.direction.z = Number(this.moveForward) - Number(this.moveBackward); this.direction.x = Number(this.moveRight) - Number(this.moveLeft); this.direction.normalize(); if (this.moveForward || this.moveBackward) this.velocity.z -= this.direction.z * 400 * delta; if (this.moveLeft || this.moveRight) this.velocity.x -= this.direction.x * 400 * delta; this.camera.position.addScaledVector(this.velocity, delta); this.camera.position.y = 1.6; }
  }

  updateVRTeleport() {
    this.controllers.forEach(c => { if (c.userData.teleporting) { const ray = c.userData.teleportRay; const tm = new THREE.Matrix4(); tm.identity().extractRotation(c.matrixWorld); const rc = new THREE.Raycaster(); rc.ray.origin.setFromMatrixPosition(c.matrixWorld); rc.ray.direction.set(0,0,-1).applyMatrix4(tm); const floor = this.showroomManager.floor; const hits = rc.intersectObject(floor); if (hits.length) { const p = hits[0].point; this.showTeleportArc(rc.ray.origin, p); this.teleportTarget = p.clone(); this.teleportMesh.position.copy(p); this.teleportMesh.position.y = 0.05; this.teleportMesh.visible = true; } else this.hideTeleportVisuals(); } });
  }

  showTeleportArc(start, end) {
    const curve = new THREE.QuadraticBezierCurve3(start.clone(), new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5).add(new THREE.Vector3(0,3,0)), end.clone());
    const pts = curve.getPoints(50); const pos = this.teleportCurve.geometry.attributes.position.array; pts.forEach((p, i) => { pos[i*3]=p.x; pos[i*3+1]=p.y; pos[i*3+2]=p.z; }); this.teleportCurve.geometry.attributes.position.needsUpdate = true; this.teleportCurve.visible = true;
  }

  hideTeleportVisuals() { this.teleportCurve.visible = false; this.teleportMesh.visible = false; this.teleportTarget = null; }

  teleportTo(position) { const t = position.clone(); t.y = 1.6; this.camera.position.lerp(t, 1); if (this.renderer.xr.enabled) this.camera.position.copy(t); this.hideTeleportVisuals(); }

  teleport(areaId) { const a = this.showroomManager.getArea(areaId); if (a) { const t = a.position.clone(); t.y = 1.6; this.camera.position.copy(t); this.camera.lookAt(t.x, 1.6, t.z - 10); } }

  cleanupVR() { this.controllers.forEach(c => { this.sceneManager.getScene().remove(c); if (c.userData.teleportRay) c.remove(c.userData.teleportRay); }); this.controllers = []; this.hideTeleportVisuals(); }
  cleanupVRControllers() { this.cleanupVR(); }
  resize() {}
}
