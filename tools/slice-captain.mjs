import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";

const SRC = process.argv[2];
const OUT = "public/assets/pirate";
const img = PNG.sync.read(readFileSync(SRC));
const W = img.width, H = img.height;

// flood-key checker bg
const grey = (i) => { const r = img.data[i], g = img.data[i+1], b = img.data[i+2]; return Math.max(r,g,b)-Math.min(r,g,b) < 20 && Math.max(r,g,b) > 205; };
for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
const seen = new Uint8Array(W*H), st = [];
for (let x=0;x<W;x++) st.push(x,(H-1)*W+x);
for (let y=0;y<H;y++) st.push(y*W, y*W+W-1);
while (st.length){ const p=st.pop(); if(seen[p]||!grey(p*4))continue; seen[p]=1; img.data[p*4+3]=0; const x=p%W,y=(p/W)|0; if(x>0)st.push(p-1); if(x<W-1)st.push(p+1); if(y>0)st.push(p-W); if(y<H-1)st.push(p+W); }
const on = (x,y) => img.data[(y*W+x)*4+3] > 40;

// explicit bands [y0,y1,count,anim,fps,repeat]
const BANDS = [
  [23,271,5,"idle",6,-1],
  [291,535,5,"run",10,-1],
  [567,794,4,"attack",14,0],
  [812,1043,5,"telescope",8,0],
];

function splitBand(y0,y1,K){
  const content=[];
  for(let x=0;x<W;x++){let c=0;for(let y=y0;y<y1;y++)if(on(x,y))c++;content[x]=c>1;}
  const first=content.indexOf(true),last=content.lastIndexOf(true);
  const gaps=[];let s=-1;
  for(let x=first;x<=last;x++){if(!content[x]){if(s<0)s=x;}else if(s>=0){gaps.push({mid:(s+x-1)>>1,w:x-s});s=-1;}}
  const cuts=gaps.sort((a,b)=>b.w-a.w).slice(0,K-1).map(g=>g.mid).sort((a,b)=>a-b);
  const edges=[first,...cuts,last+1];
  const out=[];
  for(let i=0;i<K;i++){const x0=edges[i],x1=edges[i+1];let a=x1,b=x0,c=y1,d=y0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(on(x,y)){if(x<a)a=x;if(x>b)b=x;if(y<c)c=y;if(y>d)d=y;}out.push({x:a,y:c,w:b-a+1,h:d-c+1});}
  return out;
}
function bodyCenter(b){const cnt=new Array(b.w).fill(0);for(let x=0;x<b.w;x++){let c=0;for(let y=0;y<b.h;y++)if(on(b.x+x,b.y+y))c++;cnt[x]=c;}const th=b.h*0.45;const xs=[];for(let x=0;x<b.w;x++)if(cnt[x]>th)xs.push(x);return xs.length?(xs[0]+xs[xs.length-1])/2:b.w/2;}

const manifest={};
for(const [y0,y1,K,anim,fps,repeat] of BANDS){
  const boxes=splitBand(y0,y1,K);
  const metas=boxes.map(b=>({b,cx:bodyCenter(b)}));
  const maxL=Math.max(...metas.map(m=>m.cx)),maxR=Math.max(...metas.map(m=>m.b.w-m.cx));
  const cellW=Math.ceil(maxL+maxR)+8,cellH=Math.max(...boxes.map(b=>b.h))+8,anchor=Math.round(maxL+4);
  const strip=new PNG({width:cellW*K,height:cellH});
  metas.forEach((m,i)=>{const b=m.b,ox=i*cellW+Math.round(anchor-m.cx),oy=cellH-4-b.h;
    for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const sa=img.data[((b.y+y)*W+(b.x+x))*4+3];if(sa>40){const si=((b.y+y)*W+(b.x+x))*4,di=((oy+y)*strip.width+(ox+x))*4;strip.data[di]=img.data[si];strip.data[di+1]=img.data[si+1];strip.data[di+2]=img.data[si+2];strip.data[di+3]=sa;}}});
  writeFileSync(join(OUT,`arthur-${anim}.png`),PNG.sync.write(strip));
  manifest[`captain-${anim}`]={url:`assets/pirate/arthur-${anim}.png`,frameWidth:cellW,frameHeight:cellH,frames:K,fps,repeat};
  console.log(`arthur-${anim}.png  ${K}f @ ${cellW}x${cellH}`);
}
console.log(JSON.stringify(manifest,null,2));
