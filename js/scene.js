/**
 * Centauro VR - Scene Manager
 * Gerencia a cena Three.js, renderer, câmera, iluminação
 */

import * as THREE from 'three';

export class SceneManager {
  constructor() {
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.clock = new THREE.Clock();
    this.init();
  }

  init() {
    this.createRenderer();
    this.createScene();
    this.createCamera();
    this.createLights();
    this.createFloor();
    this.createSkybox();
    this.setupPostProcessing();
  }

  createRenderer() {
    const canvas = document.getElementById('webxr-canvas');
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.xr.enabled = true;
    this.renderer.xr.setReferenceSpaceType('local-floor');
  }

  createScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x080808);
    this.scene.fog = new THREE.FogExp2(0x080808, 0.015);
  }

  createCamera() {
    this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 1.6, 3);
    this.camera.lookAt(0, 1.6, 0);
  }

  createLights() {
    const ambient = new THREE.AmbientLight(0x1a1a1a, 0.5);
    this.scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xff3333, 1.5);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(2048, 2048);
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 50;
    dirLight.shadow.camera.left = -20;
    dirLight.shadow.camera.right = 20;
    dirLight.shadow.camera.top = 20;
    dirLight.shadow.camera.bottom = -20;
    dirLight.shadow.bias = -0.001;
    this.scene.add(dirLight);

    const redLight1 = new THREE.PointLight(0xe30613, 2, 30);
    redLight1.position.set(-10, 5, -10);
    this.scene.add(redLight1);

    const redLight2 = new THREE.PointLight(0xe30613, 2, 30);
    redLight2.position.set(10, 5, 10);
    this.scene.add(redLight2);

    const blueLight1 = new THREE.PointLight(0x00d4ff, 1.5, 25);
    blueLight1.position.set(-15, 3, 15);
    this.scene.add(blueLight1);

    const blueLight2 = new THREE.PointLight(0x00d4ff, 1.5, 25);
    blueLight2.position.set(15, 3, -15);
    this.scene.add(blueLight2);

    const rimLight = new THREE.DirectionalLight(0x00d4ff, 0.3);
    rimLight.position.set(0, -10, 0);
    this.scene.add(rimLight);
  }

  createFloor() {
    const floorGeo = new THREE.PlaneGeometry(100, 100, 50, 50);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x101010, metalness: 0.3, roughness: 0.7, side: THREE.DoubleSide });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.floor = floor;

    const grid = new THREE.GridHelper(100, 100, 0xe30613, 0x242424);
    grid.material.opacity = 0.15;
    grid.material.transparent = true;
    this.scene.add(grid);
  }

  createSkybox() {
    const skyGeo = new THREE.SphereGeometry(500, 32, 16);
    const skyMat = new THREE.MeshBasicMaterial({ color: 0x080808, side: THREE.BackSide, fog: false });
    const sky = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(sky);
  }

  setupPostProcessing() {}

  resize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  render() { this.renderer.render(this.scene, this.camera); }
  getScene() { return this.scene; }
  getCamera() { return this.camera; }
  getRenderer() { return this.renderer; }
}
