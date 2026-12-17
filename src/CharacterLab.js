import { CharacterController } from './CharacterController.js';

export class CharacterLab extends Phaser.Scene {
  constructor() { super('CharacterLab'); }
  create() {
    const g = this.add.graphics();
    g.fillGradientStyle(0x6d9b78,0x6d9b78,0x426b63,0x426b63,1); g.fillRect(0,0,960,600);
    // Original placeholder environment and character, deliberately not copied from Stardew Valley.
    for (let i=0;i<110;i++) { const x=(i*83)%960, y=(i*47)%600; g.fillStyle(i%2?0x83ad79:0x739b70,0.55); g.fillCircle(x,y,2+(i%3)); }
    g.fillStyle(0x355b49); g.fillRoundedRect(110,100,740,400,22);
    g.lineStyle(3,0xc5b98b,1); g.strokeRoundedRect(110,100,740,400,22);
    const pg = this.make.graphics({x:0,y:0,add:false});
    pg.fillStyle(0x382d42); pg.fillRoundedRect(10,2,20,10,4); pg.fillStyle(0xf0bd91); pg.fillRect(11,10,18,17); pg.fillStyle(0x5a7eaa); pg.fillRect(8,27,24,18); pg.fillStyle(0x44344a); pg.fillRect(9,44,8,9); pg.fillRect(23,44,8,9); pg.fillStyle(0xf7e6c5); pg.fillRect(24,16,2,2); pg.generateTexture('hero-placeholder',40,56); pg.destroy();
    this.hero = this.add.sprite(480,300,'hero-placeholder').setScale(2.2);
    this.add.text(130,118,'MEADOW — CHARACTER CONTROLLER TEST',{fontFamily:'monospace',fontSize:'16px',color:'#fff0c8'});
    this.add.text(130,460,'WASD / ARROW KEYS  ·  DIRECTION + MOVEMENT TEST',{fontFamily:'monospace',fontSize:'12px',color:'#e3e8ca'});
    this.controller = new CharacterController(this,this.hero,{speed:150});
    this.cameras.main.setBounds(0,0,960,600); this.cameras.main.startFollow(this.hero,false,0.08,0.08);
    this.cameras.main.setZoom(1);
    this.input.on('pointerdown', p => { this.pointerTarget = {x:p.worldX,y:p.worldY}; });
    this.add.text(130,495,'PLACEHOLDER ART · GANTI DENGAN SPRITE ORISINAL MELALUI assets.json',{fontFamily:'monospace',fontSize:'10px',color:'#c6c9d8'});
  }
  update() { this.controller?.update(); }
}
