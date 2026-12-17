import { CharacterLab } from './CharacterLab.js';
import { AssetManager } from './AssetManager.js';
const status = document.querySelector('#status');
const config = { type: Phaser.AUTO, parent: 'game', width: 960, height: 600, pixelArt: true, backgroundColor: '#263c43', scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }, scene: [CharacterLab] };
const game = new Phaser.Game(config);
status.textContent = 'Engine aktif · Character controller siap';
document.querySelectorAll('[data-dir]').forEach(btn => {
  const press = () => { const scene=game.scene.getScene('CharacterLab'); scene.controller?.setVirtualDirection(btn.dataset.dir); };
  const release = () => { const scene=game.scene.getScene('CharacterLab'); scene.controller?.setVirtualDirection(null); };
  btn.addEventListener('pointerdown', e => { e.preventDefault(); press(); });
  ['pointerup','pointerleave','pointercancel'].forEach(ev => btn.addEventListener(ev, release));
});
document.querySelectorAll('[data-anim]').forEach(btn => btn.addEventListener('click', () => { status.textContent = `Mode animasi: ${btn.dataset.anim} · menunggu sprite sheet`; }));
// AssetManager is exported for the next stage, when original sprite sheets are connected.
window.BirthdayQuest = { game, AssetManager };
