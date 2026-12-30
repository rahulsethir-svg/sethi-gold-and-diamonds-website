// Virtual try-on: the face is found in the browser with MediaPipe. The portrait is never uploaded.
const LIB='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODEL='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
// Add your own pieces here: transparent PNG in public/assets/tryon/, then one line each.
// {name:'Bridal jhumka', type:'earring', src:'public/assets/tryon/jhumka.png'}   (one earring, hook at the top edge)
// {name:'Temple necklace', type:'necklace', src:'public/assets/tryon/temple.png'} (ends of the chain at the top corners)
const ITEMS=[{name:'Sample gold jhumka',type:'earring'},{name:'Sample gold necklace',type:'necklace'}];
const $=s=>document.querySelector(s);
let finder=null,photo=null,face=null;

function sample(type){
 const c=document.createElement('canvas'),x=c.getContext('2d');
 c.width=type==='earring'?100:600;c.height=type==='earring'?200:360;
 x.strokeStyle=x.fillStyle='#d4a94f';
 const dot=(a,b,r)=>{x.beginPath();x.arc(a,b,r,0,7);x.fill();};
 if(type==='earring'){
  dot(50,14,14);x.lineWidth=6;x.beginPath();x.moveTo(50,20);x.lineTo(50,90);x.stroke();
  x.beginPath();x.arc(50,135,45,Math.PI,0);x.fill();x.fillRect(5,135,90,10);
  for(let a=12;a<100;a+=19)dot(a,162,8);
 }else{
  x.lineWidth=10;x.beginPath();x.moveTo(8,8);x.bezierCurveTo(70,390,530,390,592,8);x.stroke();
  for(let i=1;i<16;i++){const t=i/16,u=1-t;
   dot(u*u*u*8+3*u*u*t*70+3*u*t*t*530+t*t*t*592,u*u*u*8+3*u*u*t*390+3*u*t*t*390+t*t*t*8+14,i===8?30:12);}
 }
 return c;
}
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;});
const note=t=>{$('#tryNote').textContent=t;};

async function draw(){
 if(!photo)return;
 const c=$('#tryCanvas'),x=c.getContext('2d'),item=ITEMS[$('#studioProduct').value];
 x.drawImage(photo,0,0,c.width,c.height);
 if(!face)return;
 let art;try{art=item.src?await load(item.src):sample(item.type);}catch(e){return note('That jewellery picture could not be loaded.');}
 const P=i=>({x:face[i].x*c.width,y:face[i].y*c.height});
 const L=P(234),R=P(454),chin=P(152),top=P(10);
 const W=Math.hypot(R.x-L.x,R.y-L.y),H=Math.hypot(chin.x-top.x,chin.y-top.y),roll=Math.atan2(R.y-L.y,R.x-L.x);
 const size=$('#trySize').value/100,drop=$('#tryDrop').value/100*H;
 const put=(cx,cy,w)=>{x.save();x.translate(cx,cy);x.rotate(roll);x.drawImage(art,-w/2,0,w,w*art.height/art.width);x.restore();};
 if(item.type==='earring'){
  for(const [i,side] of [[177,-1],[401,1]]){const p=P(i);put(p.x+side*W*.06,p.y+drop,W*.13*size);}
 }else put(chin.x,chin.y+H*.12+drop,W*1.05*size);
}

async function pick(e){
 const f=e.target.files[0];if(!f)return;
 note('Finding your face...');
 try{
  const url=URL.createObjectURL(f);photo=await load(url);URL.revokeObjectURL(url);face=null;
  const c=$('#tryCanvas'),s=Math.min(1,1200/Math.max(photo.width,photo.height));
  c.width=photo.width*s;c.height=photo.height*s;c.hidden=false;await draw();
  if(!finder){
   const v=await import(LIB+'/vision_bundle.mjs');
   finder=await v.FaceLandmarker.createFromOptions(await v.FilesetResolver.forVisionTasks(LIB+'/wasm'),{baseOptions:{modelAssetPath:MODEL},runningMode:'IMAGE',numFaces:1});
  }
  face=finder.detect(c).faceLandmarks[0]||null;
  note(face?'Use the sliders to adjust the fit.':'No face found. Use a clear, front-facing photo.');
  await draw();
 }catch(err){console.warn(err);note('Try-on could not load. Check your internet and try another JPG or PNG photo.');}
}

export function wireTryon(){
 photo=face=null;
 $('#studioProduct').innerHTML=ITEMS.map((p,i)=>`<option value="${i}">${p.name}</option>`).join('');
 $('#portrait').onchange=pick;
 ['#studioProduct','#trySize','#tryDrop'].forEach(s=>$(s).oninput=draw);
 $('#savePreview').onclick=()=>{
  if(!face)return note('Upload a front-facing photo first.');
  $('#tryCanvas').toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='sethi-try-on.jpg';a.click();},'image/jpeg',.92);
 };
}
