export class Weather {
  constructor(){this.kind="clear";this.particles=[];this.time=0;}
  set(kind){this.kind=kind;this.particles=[];const n=kind==="rain"?110:kind==="snow"?55:0;for(let i=0;i<n;i++)this.particles.push({x:Math.random()*960,y:Math.random()*540,v:kind==="rain"?5+Math.random()*6:0.6+Math.random()*1.2,s:kind==="rain"?1:2});}
  update(dt){this.time+=dt;for(const p of this.particles){p.y+=p.v*(dt/16);p.x+=this.kind==="rain"?-1.2*(dt/16):Math.sin((this.time+p.y)*.002)*.5;if(p.y>540){p.y=-5;p.x=Math.random()*960;}if(p.x<0)p.x=960;}}
  draw(ctx){if(this.kind==="rain"){ctx.strokeStyle="#b8d5df88";ctx.lineWidth=1;for(const p of this.particles){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-3,p.y+9);ctx.stroke();}}else if(this.kind==="snow"){ctx.fillStyle="#f2f5edbb";for(const p of this.particles)ctx.fillRect(p.x,p.y,p.s,p.s);}}
}
export class MusicBox {
  constructor(){this.ctx=null;this.timer=null;this.enabled=false;this.step=0;}
  start(){if(this.enabled)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;this.ctx=new AC();this.ctx.resume();this.enabled=true;
    const notes=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,783.99,1046.5,880,783.99,659.25,587.33];
    this.timer=setInterval(()=>{if(!this.ctx)return;const t=this.ctx.currentTime;const osc=this.ctx.createOscillator(),gain=this.ctx.createGain();osc.type="sine";osc.frequency.value=notes[this.step++%notes.length];gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.045,t+.025);gain.gain.exponentialRampToValueAtTime(.0001,t+.42);osc.connect(gain);gain.connect(this.ctx.destination);osc.start(t);osc.stop(t+.44);},360);
  }
  stop(){if(this.timer)clearInterval(this.timer);this.timer=null;this.enabled=false;if(this.ctx){this.ctx.close();this.ctx=null;}}
}