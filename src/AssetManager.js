/** AssetManager: manifest-driven asset loading for Birthday Quest. */
export class AssetManager {
  constructor(scene) { this.scene = scene; this.manifest = null; }
  async loadManifest(url = 'data/assets.json') {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Manifest gagal dimuat: ${response.status}`);
    this.manifest = await response.json();
    return this.manifest;
  }
  queueImages() {
    for (const [key, asset] of Object.entries(this.manifest?.images ?? {})) {
      this.scene.load.image(key, asset.src);
    }
    for (const [key, asset] of Object.entries(this.manifest?.spritesheets ?? {})) {
      this.scene.load.spritesheet(key, asset.src, { frameWidth: asset.frameWidth, frameHeight: asset.frameHeight, endFrame: asset.endFrame });
    }
  }
  loadJson(key, url) { this.scene.load.json(key, url); }
  static async fetchJson(url) {
    const r = await fetch(url); if (!r.ok) throw new Error(`JSON ${url}: ${r.status}`); return r.json();
  }
}
