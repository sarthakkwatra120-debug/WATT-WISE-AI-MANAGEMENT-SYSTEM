const $=id=>document.getElementById(id);
let occupancy=24, timer=null, remaining=5, saved=2.4, logCount=0;
const devices=['lights','fans','ac'];
function addLog(title,detail,type='green-bg',symbol='✓'){
  const list=$('activityList'), item=document.createElement('div');
  item.className='activity-item';
  item.innerHTML=`<span class="activity-dot ${type}">${symbol}</span><div><b>${title}</b><small>${detail}</small></div><time>Now</time>`;
  list.prepend(item); while(list.children.length>6) list.lastElementChild.remove();
  logCount++; $('alertBadge').textContent=occupancy===0?'1':'0';
}
function toast(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2600)}
function setDevice(id,on,automatic=false){
  $(id).checked=on; $(id+'State').textContent=on?'ON':'OFF'; $(id+'State').classList.toggle('off',!on);
  if(automatic) addLog(`${id.toUpperCase()} switched ${on?'ON':'OFF'}`,on?'Occupancy detected — equipment restored.':'Automatic power-off triggered.',on?'green-bg':'amber-bg',on?'↻':'ϟ');
}
function setAll(on,automatic=false){devices.forEach(id=>setDevice(id,on,automatic)); updateLoad()}
function updateLoad(){let load=0;if($('lights').checked)load+=1.1;if($('fans').checked)load+=0.7;if($('ac').checked)load+=3.0;$('powerLoad').textContent=load.toFixed(1)}
function stopTimer(){if(timer){clearInterval(timer);timer=null} $('countdown').classList.add('hidden')}
function updateOccupancy(value){
  occupancy=Number(value); $('occupancyNum').textContent=occupancy;$('sliderValue').textContent=occupancy;$('occupancySlider').value=occupancy;
  $('detectedText').textContent=occupancy+' detection points';$('sceneOverlay').classList.toggle('show',occupancy===0);
  $('people').innerHTML='';
  for(let i=0;i<occupancy;i++){let p=document.createElement('i');p.className='person';$('people').appendChild(p)}
  const empty=occupancy===0;
  $('occupancyTag').textContent=empty?'● Empty':'● Occupied';$('occupancyTag').className='tag '+(empty?'neutral':'good');
  $('occupancySub').textContent=empty?'No people detected':'People detected';
  $('roomStatus').textContent=empty?'EMPTY':'IN USE';$('roomTag').textContent=empty?'● Vacant':'● Active';$('roomTag').className='tag '+(empty?'neutral':'good');
  $('simDescription').textContent=empty?'No students are currently detected in the room.':occupancy+' students are currently present in the room.';
  $('controlStatus').innerHTML=empty?'<div class="status-check">⌁</div><div><b>Room appears empty</b><span>Occupancy sensor has detected no one in A-204.</span></div>':'<div class="status-check">✓</div><div><b>Room occupied</b><span>Equipment is running normally.</span></div>';
  if(empty){
    addLog('No occupants detected','Classroom A-204 appears to be empty.','amber-bg','⌕');
    remaining=Number($('delaySelect').value);$('countdown').classList.remove('hidden');$('countdownValue').textContent=remaining+'s';
    stopTimer();$('countdown').classList.remove('hidden');
    timer=setInterval(()=>{remaining--;$('countdownValue').textContent=Math.max(remaining,0)+'s';if(remaining<=0){stopTimer();setAll(false,true);saved+=0.8;$('savedEnergy').textContent=saved.toFixed(1);$('controlStatus').innerHTML='<div class="status-check">✓</div><div><b>Automatic power-off complete</b><span>Lights, fans and AC are now switched OFF.</span></div>';addLog('Energy-saving action completed','All classroom equipment switched OFF automatically.','green-bg','ϟ');toast('Room empty — electrical equipment switched OFF.')}} ,1000);
  }else{
    const wasEmpty=timer!==null||devices.some(id=>!$(id).checked);stopTimer();
    if(wasEmpty){setAll(true,true);addLog('Occupancy restored',occupancy+' students detected. Equipment restored.','blue-bg','↻');toast('Students detected — room equipment restored.')}
    else updateLoad();
  }
}
$('occupancySlider').addEventListener('input',e=>updateOccupancy(e.target.value));
$('emptyBtn').onclick=()=>updateOccupancy(0);
$('fewBtn').onclick=()=>updateOccupancy(6);
$('returnBtn').onclick=()=>updateOccupancy(24);
devices.forEach(id=>$(id).addEventListener('change',()=>{ $(id+'State').textContent=$(id).checked?'ON':'OFF';$(id+'State').classList.toggle('off',!$(id).checked);updateLoad();addLog(id.toUpperCase()+' manually changed','Manual control used in the prototype.', 'blue-bg','⚙')}));
$('delaySelect').addEventListener('change',()=>{if(occupancy===0){remaining=Number($('delaySelect').value);$('countdownValue').textContent=remaining+'s';stopTimer();$('countdown').classList.remove('hidden');timer=setInterval(()=>{remaining--;$('countdownValue').textContent=Math.max(remaining,0)+'s';if(remaining<=0){stopTimer();setAll(false,true);saved+=.8;$('savedEnergy').textContent=saved.toFixed(1);toast('Automatic power-off complete.')}},1000)}});
$('resetBtn').onclick=()=>{stopTimer();saved=2.4;$('savedEnergy').textContent=saved.toFixed(1);setAll(true);updateOccupancy(24);$('activityList').innerHTML='';addLog('Demo reset','Classroom restored to its initial state.','blue-bg','↻');toast('Demo reset to initial classroom state.')};
$('clearLog').onclick=()=>{$('activityList').innerHTML='<div class="activity-item"><span class="activity-dot blue-bg">✓</span><div><b>Activity log cleared</b><small>New system events will appear here.</small></div><time>Now</time></div>'};
$('topRefresh')?.addEventListener('click',()=>{toast('Demo readings refreshed.');$('lastScan').textContent='Just now'});
$('hamb').onclick=()=>$('sidebar').classList.toggle('open');
['zonesNav','insightsNav','alertsNav'].forEach(id=>$(id).onclick=()=>toast('This classroom prototype focuses on the A-204 live simulation.'));
function clock(){const d=new Date();$('sceneTime').textContent=d.toLocaleTimeString('en-IN',{hour12:false});}
clock();setInterval(clock,1000);updateOccupancy(24);