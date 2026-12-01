import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const kraft = '#d69a5f', darkKraft = '#9b6037', paleKraft = '#e0b079';
const ink = '#204744', milk = '#ede9d2';
const texture = (w, h, draw) => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

function bagPrint() {
  return texture(512, 512, (c) => {
    c.fillStyle = kraft; c.fillRect(0, 0, 512, 512);
    // Fine paper fibres have deterministic positions in every frame.
    for (let i = 0; i < 3300; ++i) {
      const x = (i * 79.31) % 512, y = (i * i * 0.731 + i * 13) % 512;
      c.fillStyle = i % 2 ? 'rgba(79,43,23,.045)' : 'rgba(255,226,172,.14)';
      c.fillRect(x, y, 1, 1 + (i % 4));
    }
    c.fillStyle = ink; c.textAlign = 'center';
    c.beginPath(); c.arc(256, 195, 58, 0, Math.PI * 2); c.fill();
    c.save(); c.translate(256, 195); c.strokeStyle = '#e4af75'; c.lineWidth = 7; c.lineCap = 'round';
    for (const sign of [-1,1]) {
      c.beginPath(); c.moveTo(0,22); c.quadraticCurveTo(sign*32,12,sign*31,-17); c.quadraticCurveTo(sign*9,-17,0,9); c.stroke();
    }
    c.beginPath();c.moveTo(0,28);c.lineTo(0,-23);c.stroke(); c.restore();
    c.font = 'bold 55px Georgia'; c.fillText('ShopLane', 256, 319);
    c.font = 'bold 15px Arial'; c.fillText('N E I G H B O U R H O O D   G R O C E R', 256, 353);
    c.fillRect(173, 377, 166, 2);
    c.font = '14px Arial'; c.fillText('FRESH GOODS', 256, 405);
  });
}
function receiptPrint() {
  return texture(384, 640, (c) => {
    c.fillStyle = '#f5efdb'; c.fillRect(0,0,384,640);
    c.textAlign = 'center'; c.fillStyle = '#234740';
    c.font = 'bold 46px Georgia'; c.fillText('ShopLane',192,83);
    c.font = 'bold 18px monospace'; c.fillText('GROCERY RECEIPT',192,118);
    c.strokeStyle='#8a9a8d'; c.lineWidth=2;
    for (const y of [154,318,485]) {c.setLineDash([6,6]);c.beginPath();c.moveTo(25,y);c.lineTo(359,y);c.stroke();}
    c.textAlign='left';c.font='24px monospace';
    ['Produce','Bread','Milk'].forEach((s,i)=>{c.fillText(s,33,198+i*41);c.fillText('01',303,198+i*41);});
    c.textAlign='center';c.fillStyle='#236658';c.font='bold 38px monospace';
    c.fillText('ORDER',192,381);c.fillText('CONFIRMED',192,425);
    c.fillStyle='#263b38';
    for(let i=0;i<59;i++) if((i*7)%11>2) c.fillRect(53+i*4.7,516,1.9+(i%3),56);
    c.font='16px monospace';c.fillText('SHOPLANE  /  PAID',192,605);
  });
}
function cartonPrint() {
  return texture(256,384,c=>{
    c.fillStyle=milk;c.fillRect(0,0,256,384);c.fillStyle='#4e999a';c.fillRect(0,0,256,55);
    c.fillRect(0,305,256,79);c.textAlign='center';c.fillStyle='#245659';c.font='bold 57px Georgia';c.fillText('MILK',128,157);
    c.font='bold 16px Arial';c.fillText('FRESH DAIRY',128,192);
    c.strokeStyle='#4e999a';c.lineWidth=4;
    for(let i=0;i<3;i++){c.beginPath();c.arc(128,235,24-i*6,0,Math.PI*2);c.stroke();}
  });
}

const Mat = ({color, ...p}) => <meshStandardMaterial color={color} roughness={.79} {...p}/>;
function Box({size, at=[0,0,0], color, radius=.03, angle=[0,0,0]}) {
  const g = useMemo(()=>new RoundedBoxGeometry(...size, 2, radius),[...size,radius]);
  return <mesh position={at} rotation={angle} geometry={g}><Mat color={color}/></mesh>;
}
function Sheet({coords, color, map}) {
  const g = useMemo(()=>{
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(coords.flat(),3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
    geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();return geo;
  },[]);
  return <mesh geometry={g}><Mat color={map?'white':color} map={map} side={THREE.DoubleSide}/></mesh>;
}
function Tube({points, color, radius=.026}) {
  const g=useMemo(()=>{
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(path,22,radius,7,false);
  },[]);
  return <mesh geometry={g}><Mat color={color}/></mesh>;
}
function Bag() {
  const art = useMemo(bagPrint,[]);
  const low=-1.23, top=.72;
  return <group rotation={[0,-.07,0]}>
    <Sheet map={art} coords={[[-.78,low,.48],[.78,low,.48],[.93,top,.57],[-.93,top,.57]]}/>
    <Sheet color={darkKraft} coords={[[.78,low,-.46],[-.78,low,-.46],[-.93,top,-.53],[.93,top,-.53]]}/>
    {[-1,1].map(s=><group key={s}>
      <Sheet color={s>0?'#b17c4d':'#a87143'} coords={[[s*.78,low,.48],[s*.72,low,-.01],[s*.76,top-.07,.01],[s*.93,top,.57]]}/>
      <Sheet color={s>0?'#c18a53':'#bb8551'} coords={[[s*.72,low,-.01],[s*.78,low,-.46],[s*.93,top,-.53],[s*.76,top-.07,.01]]}/>
      <Tube points={[[s*.79,low+.03,.485],[s*.83,-.23,.53],[s*.93,top,.57]]} radius={.011} color={paleKraft}/>
    </group>)}
    <Tube points={[[-.93,top,.569],[0,top+.008,.572],[.93,top,.569]]} radius={.012} color={paleKraft}/>
    {[-.47,.48].map((z,i)=><Tube key={z} points={[[-.43,.57,z],[-.40,1.04,z],[-.23,1.3,z],[.03,1.38,z],[.30,1.27,z],[.42,1.03,z],[.43,.57,z]]} radius={.031} color={i?'#b37d4f':'#93613e'}/>)}
  </group>;
}
function Apple({at, scale=1, color='#bd4b38'}) {
  return <group position={at} scale={scale}>
    <mesh scale={[.35,.32,.34]}><sphereGeometry args={[1,28,16]}/><Mat color={color} roughness={.44}/></mesh>
    <Tube points={[[0,.25,0],[.018,.37,0],[.054,.44,.015]]} radius={.024} color="#744c32"/>
    <mesh position={[.14,.35,.012]} scale={[.16,.055,.065]} rotation={[0,0,.42]}><sphereGeometry args={[1,18,8]}/><Mat color="#668041"/></mesh>
  </group>;
}
function Baguette() {
  return <group position={[-.57,1.02,-.13]} rotation={[-.14,.36,.34]}>
    <mesh><capsuleGeometry args={[.224,1.22,7,22]}/><Mat color="#de9e52" roughness={.85}/></mesh>
    {[0,1,2,3].map((i)=><mesh key={i} position={[0,.64-i*.26,.182]} rotation={[.08,0,-.55]} scale={[.148,.038,.036]}><sphereGeometry args={[1,16,8]}/><Mat color="#f6cb81"/></mesh>)}
  </group>;
}
function Milk() {
  const art=useMemo(cartonPrint,[]);
  return <group position={[.45,.98,-.17]} rotation={[.025,-.17,-.1]}>
    <Box size={[.6,.94,.47]} color={milk}/>
    <Sheet map={art} coords={[[ -.29,-.46,.237],[.29,-.46,.237],[.29,.46,.237],[-.29,.46,.237]]}/>
    <Sheet color="#e0ddc4" coords={[[-.3,.47,.235],[.3,.47,.235],[.3,.69,0],[-.3,.69,0]]}/>
    <Sheet color="#6ca4a0" coords={[[.3,.47,-.235],[-.3,.47,-.235],[-.3,.69,0],[.3,.69,0]]}/>
    <Box size={[.62,.105,.052]} at={[0,.72,0]} color="#4d9094" radius={.012}/>
  </group>;
}
function Greens() {
  return <group position={[.01,.65,-.19]}>
    {[-.04,.48,.94,1.4,1.95,2.57,3.15,4.1,4.9].map((a,i)=>
      <group key={a} rotation={[.28*Math.cos(a),a,.3*Math.sin(a)]}>
        <mesh position={[0,.33,.07]} rotation={[.43,0,0]} scale={[.126,.46,.075]}><sphereGeometry args={[1,12,10]}/><Mat color={['#517c4a','#639855','#91ac62'][i%3]}/></mesh>
      </group>)}
  </group>;
}
function Cookie() {
  return <group position={[-1.06,-.98,.78]} rotation={[.22,.30,-.23]}>
    <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.40,.39,.12,28]}/><Mat color="#c9884d"/></mesh>
    {[[0,.22],[-.19,.12],[.20,.1],[.015,-.03],[-.19,-.12],[.17,-.17],[0,-.28]].map(([x,y],i)=><mesh key={x+':'+y} position={[x,y,.071]} rotation={[0,0,i]} scale={[.036,.046,.019]}><icosahedronGeometry args={[1,0]}/><Mat color="#583b2c"/></mesh>)}
  </group>;
}
function Receipt({time}) {
  const art=useMemo(receiptPrint,[]);
  const geom=useMemo(()=>{
    const g=new THREE.PlaneGeometry(.96,1.55,12,32);
    const v=g.attributes.position;
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i), w=(y+.775)/1.55;
      const tooth=w<.01&&i%2 ? .024:0;
      v.setXYZ(i,x+.03*Math.sin(2*w),y+tooth,.16*Math.sin(4.6*w)-.08*w+.09*x*w);
    }
    g.computeVertexNormals();return g;
  },[]);
  return <mesh position={[1.25,-.32+.035*Math.sin(time*1.7),.64]} rotation={[-.08,-.10+.04*Math.sin(time),-.15]} geometry={geom}><Mat map={art} color="white" side={THREE.DoubleSide}/></mesh>;
}
function Shadow() {
  const map=useMemo(()=>texture(256,256,c=>{
    const grad=c.createRadialGradient(128,128,2,128,128,126);
    grad.addColorStop(0,'rgba(0,8,8,.87)');grad.addColorStop(.4,'rgba(0,8,8,.6)');grad.addColorStop(1,'rgba(0,8,8,0)');
    c.fillStyle=grad;c.fillRect(0,0,256,256);
  }),[]);
  return <mesh position={[.04,-1.25,.20]} rotation={[-Math.PI/2,0,0]} scale={[4.1,2.25,1]}><planeGeometry args={[1,1]}/><meshBasicMaterial map={map} transparent depthWrite={false}/></mesh>;
}

export function Grocery({time=0, closing=false}) {
  const turning=closing ? -.40+.13*Math.sin(time*.6) : -.16+.38*Math.sin((time-.7)*.55);
  return <ThreeCanvas width={680} height={500} dpr={1.25} gl={{alpha:true, antialias:true, powerPreference:'low-power'}} style={{background:'transparent'}}
    camera={{position:[2.70,1.78,5.78],fov:35.4,near:.1,far:40}}
    onCreated={({camera,gl})=>{camera.lookAt(.04,.09,0);gl.setClearColor(0x000000,0);}}>
    <ambientLight intensity={.83}/>
    <hemisphereLight args={['#fff0cc','#779a93',1.5]}/>
    <directionalLight position={[-3.3,5.2,5.8]} color="#fff1dd" intensity={2.1}/>
    <directionalLight position={[4.6,2.9,-3.1]} color="#add9cd" intensity={1.55}/>
    <group rotation={[0,turning,0]} position={[0,-.035,0]}>
      <Shadow/><Bag/><Baguette/><Milk/><Greens/>
      <Apple at={[.89,-.9,1.01]} scale={1.03}/><Apple at={[-.91,-1.02,-.01]} scale={.70} color="#86a151"/>
      <Cookie/><Receipt time={time}/>
    </group>
  </ThreeCanvas>;
}
