/** Character movement + directional animation. Coordinates are world pixels. */
export class CharacterController {
  constructor(scene, sprite, config = {}) {
    this.scene = scene; this.sprite = sprite;
    this.speed = config.speed ?? 105;
    this.keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.direction = 'down'; this.moving = false; this.virtualDirection = null;
    this.animations = config.animations ?? {};
  }
  update() {
    const k = this.keys; let x = 0, y = 0;
    if (k.A.isDown || k.LEFT.isDown) x -= 1;
    if (k.D.isDown || k.RIGHT.isDown) x += 1;
    if (k.W.isDown || k.UP.isDown) y -= 1;
    if (k.S.isDown || k.DOWN.isDown) y += 1;
    if (this.virtualDirection) { const v=this.virtualDirection; x += v.x; y += v.y; }
    this.moving = !!(x || y);
    if (this.moving) {
      const length = Math.hypot(x,y); x /= length; y /= length;
      this.sprite.x += x * this.speed * this.scene.game.loop.delta / 1000;
      this.sprite.y += y * this.speed * this.scene.game.loop.delta / 1000;
      if (Math.abs(x) > Math.abs(y)) this.direction = x < 0 ? 'left' : 'right';
      else this.direction = y < 0 ? 'up' : 'down';
    }
    this.playState(this.moving ? 'walk' : 'idle', this.direction);
  }
  playState(state, direction) {
    const key = this.animations?.[direction]?.[state];
    if (key && this.scene.anims.exists(key)) this.sprite.anims.play(key, true);
  }
  setVirtualDirection(direction) {
    const vectors = { up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0} };
    this.virtualDirection = direction ? vectors[direction] : null;
  }
  setAppearance(textureKey) {
    if (this.scene.textures.exists(textureKey)) this.sprite.setTexture(textureKey);
  }
}
