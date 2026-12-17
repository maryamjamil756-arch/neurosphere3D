import * as THREE from 'three';

function makeNetwork(containerId, compact=false){
  const host=document.getElementById(containerId); if(!host)return null;
  const scene=new THREE.Scene(); scene.background=new THREE.Color(0x0d1725);
  const camera=new THREE.PerspectiveCamera(45,Math.max(host.clientWidth,1)/Math.max(host.clientHeight,1),.1,100);
  camera.position.set(0,0,compact?8.5:10);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(host.clientWidth,host.clientHeight); host.appendChild(renderer.domElement);
  const root=new THREE.Group(); scene.add(root);
  const layers=[[-3.2,3],[-.7,4],[2.5,2]], colors=[0xff9b64,0x69bfff,0x70d9b0], nodes=[];
  layers.forEach((layer,li)=>{for(let i=0;i<layer[1];i++){
    const y=(i-(layer[1]-1)/2)*1.45;
    const geo=new THREE.SphereGeometry(.22,28,28);
    const mat=new THREE.MeshStandardMaterial({color:colors[li],emissive:colors[li],emissiveIntensity:.32,roughness:.25,metalness:.18});
    const mesh=new THREE.Mesh(geo,mat); mesh.position.set(layer[0],y,0); root.add(mesh);
    const halo=new THREE.Mesh(new THREE.SphereGeometry(.34,20,20),new THREE.MeshBasicMaterial({color:colors[li],transparent:true,opacity:.13}));
    halo.position.copy(mesh.position); root.add(halo);
    nodes.push({mesh,halo,layer:li,phase:Math.random()*Math.PI*2});
  }});
  const connections=[], byLayer=[nodes.filter(n=>n.layer===0),nodes.filter(n=>n.layer===1),nodes.filter(n=>n.layer===2)];
  for(let l=0;l<2;l++)byLayer[l].forEach(a=>byLayer[l+1].forEach(b=>{
    const points=[a.mesh.position,b.mesh.position];
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({color:0x54718f,transparent:true,opacity:.48}));
    root.add(line); connections.push({line,a,b});
  }));
  const signalDots=[];
  connections.forEach(()=>{const dot=new THREE.Mesh(new THREE.SphereGeometry(.055,12,12),
    new THREE.MeshBasicMaterial({color:0xffc18c})); root.add(dot); dot.visible=false; signalDots.push(dot);});
  scene.add(new THREE.AmbientLight(0xffffff,.8));
  const light=new THREE.PointLight(0xffa36e,24,20); light.position.set(0,3,5); scene.add(light);
  let dragging=false,px=0,py=0,auto=true,signal=false,signalT=0;
  renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;px=e.clientX;py=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
  renderer.domElement.addEventListener('pointerup',()=>dragging=false);
  renderer.domElement.addEventListener('pointercancel',()=>dragging=false);
  renderer.domElement.addEventListener('pointermove',e=>{if(dragging){root.rotation.y+=(e.clientX-px)*.008;root.rotation.x+=(e.clientY-py)*.006;px=e.clientX;py=e.clientY;auto=false}});
  renderer.domElement.addEventListener('wheel',e=>{camera.position.z=THREE.MathUtils.clamp(camera.position.z+e.deltaY*.008,5,14)},{passive:true});
  const resize=()=>{const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)};
  const observer=new ResizeObserver(resize); observer.observe(host);
  const clock=new THREE.Clock();
  function animate(){
    requestAnimationFrame(animate);
    const t=clock.getElapsedTime();
    if(auto)root.rotation.y+=.0025;
    root.rotation.x=Math.sin(t*.7)*.05;
    nodes.forEach(n=>{
      const pulse=(Math.sin(t*2.2+n.phase)+1)/2;
      n.mesh.material.emissiveIntensity=.22+pulse*.55;
      const scale=1+pulse*.12; n.mesh.scale.setScalar(scale);
      n.halo.material.opacity=.07+pulse*.16; n.halo.scale.setScalar(1+pulse*.18);
    });
    if(signal){
      signalT+=.012;
      connections.forEach((c,i)=>{
        const phase=(signalT+i*.071)%1, p=signalDots[i];
        p.position.lerpVectors(c.a.mesh.position,c.b.mesh.position,phase);
        p.visible=true;
      });
      if(signalT>1.8){signal=false;signalDots.forEach(p=>p.visible=false);}
    } else signalDots.forEach(p=>p.visible=false);
    renderer.render(scene,camera);
  }
  animate(); return {play(){signal=true;signalT=0;auto=true}};
}
const hero=makeNetwork('hero3d',true);const network=makeNetwork('network3d');
document.getElementById('signalBtn')?.addEventListener('click',()=>network?.play());

// Live artificial neuron calculator
const ids=['x1','x2','w1','w2','bias'];
function updateNeuron(){const v=Object.fromEntries(ids.map(id=>[id,Number(document.getElementById(id).value)]));ids.forEach(id=>document.getElementById(id+'Val').textContent=v[id].toFixed(2));const z=v.x1*v.w1+v.x2*v.w2+v.bias;const out=1/(1+Math.exp(-z));document.getElementById('calculation').textContent=`z = (${v.x1.toFixed(2)} × ${v.w1.toFixed(2)}) + (${v.x2.toFixed(2)} × ${v.w2.toFixed(2)}) + ${v.bias.toFixed(2)}`;document.getElementById('zResult').textContent=z.toFixed(3);document.getElementById('neuronOutput').textContent=out.toFixed(3);document.getElementById('outputMeter').style.width=(out*100)+'%'}
ids.forEach(id=>document.getElementById(id).addEventListener('input',updateNeuron));updateNeuron();

// Activation functions
function updateActivation(){const z=Number(document.getElementById('actInput').value);document.getElementById('actInputVal').textContent=z.toFixed(1);document.getElementById('sigVal').textContent=(1/(1+Math.exp(-z))).toFixed(3);document.getElementById('reluVal').textContent=Math.max(0,z).toFixed(3);document.getElementById('tanhVal').textContent=Math.tanh(z).toFixed(3)}
document.getElementById('actInput').addEventListener('input',updateActivation);updateActivation();

// BFS and DFS on the displayed tree graph
const graph={A:['B','C'],B:['D','E'],C:['F','G'],D:[],E:[],F:[],G:[]};
function traverse(mode){const order=[],visited=new Set(),work=['A'];while(work.length){const n=mode==='bfs'?work.shift():work.pop();if(visited.has(n))continue;visited.add(n);order.push(n);const next=graph[n];if(mode==='dfs')work.push(...[...next].reverse());else work.push(...next)}return order}
function runSearch(){const mode=document.getElementById('algorithm').value;const order=traverse(mode);document.querySelectorAll('#graphNodes circle').forEach(c=>c.classList.remove('visited'));order.forEach((n,i)=>setTimeout(()=>document.querySelector(`#graphNodes [data-node="${n}"]`)?.classList.add('visited'),i*330));document.getElementById('visitOrder').textContent=order.join(' → ');document.getElementById('searchExplanation').textContent=mode==='bfs'?'BFS explores nodes level by level using a queue.':'DFS explores a branch deeply before backtracking, using a stack.'}
document.getElementById('runSearch').addEventListener('click',runSearch);runSearch();

// Propositional logic truth values
function updateLogic(){const p=Number(document.getElementById('logicP').value),q=Number(document.getElementById('logicQ').value);const vals={pOut:p,qOut:q,andOut:p&&q,orOut:p||q,notOut:!p};Object.entries(vals).forEach(([id,v])=>document.getElementById(id).textContent=v?'T':'F');document.getElementById('logicExplain').textContent=`For P = ${p?'True':'False'} and Q = ${q?'True':'False'}: AND = ${p&&q?'True':'False'}, OR = ${p||q?'True':'False'}, NOT P = ${!p?'True':'False'}.`}
['logicP','logicQ'].forEach(id=>document.getElementById(id).addEventListener('change',updateLogic));updateLogic();

// Single-layer perceptron: train actual AND/OR samples
const samples=[[0,0],[0,1],[1,0],[1,1]];
function trainPerceptron(dataset){const targets=samples.map(([a,b])=>dataset==='AND'?(a&&b?1:0):(a||b?1:0));let w1=0,w2=0,b=0,epochs=0,errors=0;const lr=.2,maxEpochs=100;
 for(let ep=1;ep<=maxEpochs;ep++){errors=0;for(let i=0;i<samples.length;i++){const [x1,x2]=samples[i],pred=(w1*x1+w2*x2+b)>=0.5?1:0,err=targets[i]-pred;if(err!==0){errors++;w1+=lr*err*x1;w2+=lr*err*x2;b+=lr*err}}epochs=ep;if(errors===0)break;}
 const predictions=samples.map(([x1,x2],i)=>({input:`(${x1}, ${x2})`,target:targets[i],prediction:(w1*x1+w2*x2+b)>=.5?1:0}));const correct=predictions.filter(r=>r.target===r.prediction).length;return {epochs,errors,accuracy:correct/4*100,w1,w2,b,predictions}}
document.getElementById('trainBtn').addEventListener('click',()=>{const ds=document.getElementById('dataset').value;const r=trainPerceptron(ds);document.getElementById('trainingStatus').textContent=`Training complete on ${ds} dataset. Model evaluated on all 4 input combinations.`;document.getElementById('epochs').textContent=r.epochs;document.getElementById('accuracy').textContent=r.accuracy.toFixed(0)+'%';document.getElementById('errors').textContent=r.errors;document.getElementById('weightsLine').textContent=`Learned weights: w₁ = ${r.w1.toFixed(2)}, w₂ = ${r.w2.toFixed(2)} · Bias = ${r.b.toFixed(2)}`;document.getElementById('predictionRows').innerHTML=r.predictions.map(p=>`<tr><td>${p.input}</td><td>${p.target}</td><td>${p.prediction}</td><td>${p.target===p.prediction?'Correct ✓':'Incorrect'}</td></tr>`).join('')});


// Ambient background particles (respects reduced-motion preferences).
(function ambientParticleField(){
  const canvas=document.getElementById('ambientParticles'); if(!canvas)return;
  const ctx=canvas.getContext('2d'); if(!ctx)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width=0,height=0,particles=[];
  function resize(){
    const dpr=Math.min(window.devicePixelRatio||1,1.5);
    width=window.innerWidth;height=window.innerHeight;
    canvas.width=width*dpr;canvas.height=height*dpr;canvas.style.width=width+'px';canvas.style.height=height+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.min(70,Math.max(24,Math.floor(width/22)));
    particles=Array.from({length:count},()=>({x:Math.random()*width,y:Math.random()*height,
      r:.6+Math.random()*1.5,vx:(Math.random()-.5)*.22,vy:-.12-Math.random()*.25,a:.2+Math.random()*.45}));
  }
  function draw(){
    ctx.clearRect(0,0,width,height);
    particles.forEach(p=>{
      p.x+=p.vx;p.y+=p.vy;
      if(p.y<-5){p.y=height+5;p.x=Math.random()*width;}
      if(p.x<-5)p.x=width+5;if(p.x>width+5)p.x=-5;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(105,190,255,${p.a})`;ctx.fill();
    });
    if(!reduced)requestAnimationFrame(draw);
  }
  resize();draw();window.addEventListener('resize',resize,{passive:true});
})();

// Transparent rule-based inference engine: each fired rule is shown to the learner.
function runInference(){
  const confidence=document.getElementById('confidence').value;
  const time=document.getElementById('studyTime').value;
  const assessment=document.getElementById('assessment').value;
  const fired=[], facts=[];
  let answer='Practice a balanced set of concepts and examples.';
  if(confidence==='low'){facts.push('confidence = low');answer='Start with a short concept review, then solve one guided example.';fired.push('R1: IF confidence is low THEN begin with concept review and guided practice.');}
  else if(confidence==='high'){facts.push('confidence = high');answer='Attempt mixed challenge questions and explain your solution steps.';fired.push('R2: IF confidence is high THEN use challenge questions and self-explanation.');}
  else {facts.push('confidence = medium');fired.push('R3: IF confidence is medium THEN combine revision with independent practice.');}
  if(time==='short'){facts.push('time = under 30 minutes');answer+=' Prioritize one focused 20-minute study block.';fired.push('R4: IF available time is short THEN prioritize one focused study block.');}
  else if(time==='long'){facts.push('time = over 60 minutes');answer+=' Divide the session into review, practice, and reflection.';fired.push('R5: IF available time is long THEN split study into three stages.');}
  else {facts.push('time = 30–60 minutes');fired.push('R6: IF time is medium THEN use a balanced study session.');}
  if(assessment==='calculation'){facts.push('assessment = numerical');answer+=' Work through numerical problems and check each calculation.';fired.push('R7: IF assessment is numerical THEN practice calculations with checking.');}
  else if(assessment==='concept'){facts.push('assessment = conceptual');answer+=' Make a concise concept map and explain key terms aloud.';fired.push('R8: IF assessment is conceptual THEN use concept mapping and explanation.');}
  else {facts.push('assessment = mixed');answer+=' Finish with a short mix of conceptual and numerical questions.';fired.push('R9: IF assessment is mixed THEN practice both question types.');}
  document.getElementById('inferenceAnswer').textContent=answer;
  document.getElementById('inferenceReason').textContent='Known facts: '+facts.join('; ')+'. The recommendation is generated by matching these facts to the rules below.';
  document.getElementById('ruleTrace').innerHTML=fired.map(rule=>`<li>${rule}</li>`).join('');
}
document.getElementById('inferBtn')?.addEventListener('click',runInference);
runInference();

// Dijkstra shortest-path search on the displayed weighted graph.
const weightedGraph={
  A:{B:4,C:2}, B:{A:4,C:1,D:5}, C:{A:2,B:1,D:8,E:3},
  D:{B:5,C:8,E:2,F:6}, E:{C:3,D:2,F:1}, F:{D:6,E:1}
};
function dijkstra(start,goal){
  const dist={},prev={},unvisited=new Set(Object.keys(weightedGraph));
  Object.keys(weightedGraph).forEach(n=>dist[n]=Infinity);dist[start]=0;
  while(unvisited.size){
    let current=null;
    for(const node of unvisited)if(current===null||dist[node]<dist[current])current=node;
    if(current===null||dist[current]===Infinity)break;
    unvisited.delete(current);if(current===goal)break;
    for(const [neighbor,cost] of Object.entries(weightedGraph[current])){
      const alt=dist[current]+cost;
      if(alt<dist[neighbor]){dist[neighbor]=alt;prev[neighbor]=current;}
    }
  }
  if(dist[goal]===Infinity)return {path:[],cost:Infinity};
  const path=[];let node=goal;while(node!==undefined){path.unshift(node);node=prev[node];}
  return {path,cost:dist[goal]};
}
function findRoute(){
  const start=document.getElementById('routeStart').value,goal=document.getElementById('routeEnd').value;
  document.querySelectorAll('.route-nodes circle').forEach(n=>n.classList.remove('route-active'));
  document.querySelectorAll('.route-edges path').forEach(e=>e.classList.remove('route-active'));
  const result=dijkstra(start,goal);
  document.getElementById('routePath').textContent=result.path.join(' → ')||'No route found';
  document.getElementById('routeCost').textContent=Number.isFinite(result.cost)?result.cost:'—';
  document.getElementById('routeExplanation').textContent=`Dijkstra found the minimum total cost from ${start} to ${goal} by repeatedly selecting the unvisited node with the smallest tentative distance.`;
  result.path.forEach((n,i)=>{
    document.querySelector(`[data-route-node="${n}"]`)?.classList.add('route-active');
    if(i<result.path.length-1)document.querySelector(`[data-edge="${n}-${result.path[i+1]}"],[data-edge="${result.path[i+1]}-${n}"]`)?.classList.add('route-active');
  });
}
document.getElementById('findRoute')?.addEventListener('click',findRoute);
findRoute();

// Highlight active navigation links as sections enter the viewport.
const sectionObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){
    document.querySelectorAll('.nav-link').forEach(link=>link.classList.toggle('active',link.getAttribute('href')==='#'+entry.target.id));
  }});
},{rootMargin:'-25% 0px -65% 0px'});
document.querySelectorAll('main section[id]').forEach(section=>sectionObserver.observe(section));
