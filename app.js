const $ = id => document.getElementById(id);
const palette = [["#51416d","#243653","#b86b9e"],["#314a62","#20283f","#7f91b9"],["#684b62","#342c50","#d18c9d"],["#3d5d5b","#24394a","#8bb7a8"],["#62523d","#342d48","#d0a46e"],["#4c4778","#202b4b","#9c8de2"]];
const symbols = ["✦","☾","✧","❀","◇","☁"];
let scenes=[], audioUrl="", previewTimer=null, isPlaying=false, deferredInstallPrompt=null, sceneDuration=45;
function makeScene(title,caption,index){return{id:crypto.randomUUID(),title,caption,image:null,imageUrl:"",colors:palette[index%palette.length]};}
function makeDraft(){
 const idea=$("ideaInput").value.trim();if(!idea){$("ideaInput").focus();$("exportStatus").textContent="Add a one-sentence story idea first.";return;}
 sceneDuration=Number($("durationSelect").value);const shortIdea=idea.length>100?idea.slice(0,97)+"…":idea;
 scenes=[makeScene("The beginning","A quiet opening introduces the world. "+shortIdea,0),makeScene("A small discovery","Something unexpected changes the character's ordinary day.",1),makeScene("The turning point","A choice must be made. The world shifts with the character's feelings.",2),makeScene("A new promise","A gentle final moment leaves the story open to possibility.",3)];
 renderScenes();drawFrame(0);$("previewTime").textContent="00:00 / "+formatTime(sceneDuration);$("exportStatus").textContent="Outline created. Add artwork and narration, then review before exporting.";
}
function renderScenes(){
 $("sceneGrid").innerHTML="";
 scenes.forEach((scene,index)=>{
  const card=document.createElement("article");card.className="scene-card";
  const art=document.createElement("div");art.className="scene-art";art.style.background="linear-gradient(140deg,"+scene.colors.join(",")+")";
  const symbol=document.createElement("span");symbol.className="art-symbol";symbol.textContent=symbols[index%symbols.length];art.appendChild(symbol);
  if(scene.imageUrl){const img=document.createElement("img");img.src=scene.imageUrl;img.alt="Scene "+(index+1)+" artwork";art.appendChild(img);}
  const number=document.createElement("span");number.className="scene-number";number.textContent="SCENE "+String(index+1).padStart(2,"0");art.appendChild(number);
  const body=document.createElement("div");body.className="scene-body";
  const title=document.createElement("input");title.className="scene-title";title.value=scene.title;title.setAttribute("aria-label","Scene title");title.addEventListener("input",()=>scene.title=title.value);
  const caption=document.createElement("textarea");caption.className="scene-caption";caption.value=scene.caption;caption.rows=3;caption.setAttribute("aria-label","Scene subtitle");caption.addEventListener("input",()=>scene.caption=caption.value);
  const actions=document.createElement("div");actions.className="scene-actions";
  const upload=document.createElement("label");upload.className="small-btn";upload.textContent=scene.imageUrl?"Replace artwork":"＋ Add artwork";
  const file=document.createElement("input");file.type="file";file.accept="image/*";file.hidden=true;file.addEventListener("change",()=>{const f=file.files&&file.files[0];if(!f)return;if(scene.imageUrl)URL.revokeObjectURL(scene.imageUrl);scene.image=f;scene.imageUrl=URL.createObjectURL(f);renderScenes();drawFrame(index);});upload.appendChild(file);
  const remove=document.createElement("button");remove.className="small-btn";remove.textContent="Remove";remove.addEventListener("click",()=>{if(scene.imageUrl)URL.revokeObjectURL(scene.imageUrl);scenes=scenes.filter(s=>s.id!==scene.id);renderScenes();drawFrame(0);});
  actions.append(upload,remove);body.append(title,caption,actions);card.append(art,body);$("sceneGrid").appendChild(card);
 });
 $("sceneCount").textContent=scenes.length+(scenes.length===1?" scene":" scenes");$("exportBtn").disabled=!$("approvalCheck").checked||scenes.length===0;
}
function addScene(){scenes.push(makeScene("New scene","Write a short subtitle for this moment.",scenes.length));renderScenes();}
function formatTime(seconds){const s=Math.max(0,Math.floor(seconds));return"00:"+String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}
function wrapText(ctx,text,maxWidth){const words=String(text||"").split(/\\s+/),lines=[];let line="";words.forEach(word=>{const test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;});if(line)lines.push(line);return lines.slice(0,4);}
function drawFrame(sceneIndex,progress=0){
 const canvas=$("previewCanvas"),ctx=canvas.getContext("2d"),w=canvas.width,h=canvas.height,scene=scenes[sceneIndex],colors=scene?scene.colors:palette[0];
 const grad=ctx.createLinearGradient(0,0,w,h);grad.addColorStop(0,colors[0]);grad.addColorStop(.55,colors[1]);grad.addColorStop(1,colors[2]);ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
 if(scene&&scene.imageUrl){const img=new Image();img.src=scene.imageUrl;if(img.complete&&img.naturalWidth){const scale=Math.max(w/img.width,h/img.height)*(1.03+progress*.07),iw=img.width*scale,ih=img.height*scale;ctx.drawImage(img,(w-iw)/2-progress*12,(h-ih)/2,iw,ih);}}
 else{ctx.save();ctx.globalAlpha=.16;ctx.fillStyle="#fff";for(let i=0;i<35;i++){const x=(i*83+sceneIndex*51)%w,y=(i*137)%h;ctx.beginPath();ctx.arc(x,y,(i%3)+1,0,Math.PI*2);ctx.fill();}ctx.restore();ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="64px sans-serif";ctx.fillText(symbols[sceneIndex%symbols.length],w/2,h*.38);}
 const shade=ctx.createLinearGradient(0,h*.52,0,h);shade.addColorStop(0,"#08071100");shade.addColorStop(1,"#080711e8");ctx.fillStyle=shade;ctx.fillRect(0,h*.45,w,h*.55);
 if(scene){ctx.textAlign="center";ctx.fillStyle="#f9f3ff";ctx.font="600 29px sans-serif";ctx.fillText(scene.title.slice(0,44),w/2,h*.77);ctx.font="24px sans-serif";wrapText(ctx,scene.caption,w-72).forEach((line,i)=>ctx.fillText(line,w/2,h*.82+i*34));}
 else{ctx.textAlign="center";ctx.fillStyle="#fff";ctx.font="600 32px sans-serif";ctx.fillText("Your anime story",w/2,h*.75);}
 ctx.fillStyle="#ffffffaa";ctx.font="14px sans-serif";ctx.textAlign="left";ctx.fillText("ANIMEFLOW",28,42);
}
function getAllNarration(){return scenes.map(s=>s.caption).join(". ");}
function previewVoice(){
 if(!("speechSynthesis"in window)){$("exportStatus").textContent="Speech preview is not supported here. Upload a narration audio file instead.";return;}
 window.speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(getAllNarration()),selected=$("voiceSelect").value,voice=window.speechSynthesis.getVoices().find(v=>v.name===selected);if(voice)utter.voice=voice;utter.rate=Number($("rateRange").value);utter.pitch=Number($("pitchRange").value);utter.volume=.85;window.speechSynthesis.speak(utter);
}
function loadVoices(){if(!("speechSynthesis"in window))return;const select=$("voiceSelect"),current=select.value;select.innerHTML='<option value="">Default available voice</option>';window.speechSynthesis.getVoices().forEach(v=>{const opt=document.createElement("option");opt.value=v.name;opt.textContent=v.name+(v.lang?" · "+v.lang:"");select.appendChild(opt);});if(current)select.value=current;}
function stopPreview(){isPlaying=false;if(previewTimer)cancelAnimationFrame(previewTimer);previewTimer=null;$("narrationAudio").pause();drawFrame(0);$("previewTime").textContent="00:00 / "+formatTime(sceneDuration);}
function playPreview(){
 if(!scenes.length){$("exportStatus").textContent="Create a scene outline first.";return;}stopPreview();isPlaying=true;const start=performance.now(),total=sceneDuration*1000;if(audioUrl){$("narrationAudio").currentTime=0;$("narrationAudio").play().catch(()=>{});}
 const tick=now=>{if(!isPlaying)return;const elapsed=now-start,p=Math.min(1,elapsed/total),index=Math.min(scenes.length-1,Math.floor(p*scenes.length));drawFrame(index,(p*scenes.length)%1);$("previewTime").textContent=formatTime(elapsed/1000)+" / "+formatTime(sceneDuration);if(p<1)previewTimer=requestAnimationFrame(tick);else stopPreview();};previewTimer=requestAnimationFrame(tick);
}
function loadAudio(file){if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(file);$("narrationAudio").src=audioUrl;$("audioName").textContent=file.name;$("exportStatus").textContent="Narration audio loaded. Check timing in preview.";}
function exportVideo(){
 if(!$("approvalCheck").checked){$("exportStatus").textContent="Please approve the preview before exporting.";return;}if(!scenes.length){$("exportStatus").textContent="Create at least one scene first.";return;}
 const canvas=$("previewCanvas"),stream=canvas.captureStream(30),audio=$("narrationAudio");
 if(audioUrl&&typeof audio.captureStream==="function")audio.captureStream().getAudioTracks().forEach(t=>stream.addTrack(t));
 const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported(t))||"";let recorder;
 try{recorder=new MediaRecorder(stream,mime?{mimeType:mime}:{});}catch(e){$("exportStatus").textContent="Video export is not supported by this browser. Try current Chrome.";return;}
 const chunks=[];recorder.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};recorder.onerror=()=>$("exportStatus").textContent="Export failed. Please try again.";
 recorder.onstop=()=>{const blob=new Blob(chunks,{type:"video/webm"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="animeflow-short.webm";a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);$("exportStatus").textContent="Export complete. Your WebM video was saved to this device.";stream.getTracks().forEach(t=>t.stop());};
 const duration=sceneDuration*1000,start=performance.now();recorder.start(250);if(audioUrl){audio.currentTime=0;audio.play().catch(()=>{});}
 const draw=now=>{const elapsed=now-start,p=Math.min(1,elapsed/duration),index=Math.min(scenes.length-1,Math.floor(p*scenes.length));drawFrame(index,(p*scenes.length)%1);$("previewTime").textContent=formatTime(elapsed/1000)+" / "+formatTime(sceneDuration);if(p<1)requestAnimationFrame(draw);else{audio.pause();recorder.stop();}};
 $("exportStatus").textContent=audioUrl?"Rendering video with narration…":"Rendering silent video. Upload audio to include narration…";requestAnimationFrame(draw);
}
$("draftBtn").addEventListener("click",makeDraft);$("addSceneBtn").addEventListener("click",addScene);$("previewVoiceBtn").addEventListener("click",previewVoice);$("playPreviewBtn").addEventListener("click",playPreview);$("stopPreviewBtn").addEventListener("click",stopPreview);$("audioInput").addEventListener("change",e=>{if(e.target.files[0])loadAudio(e.target.files[0]);});$("approvalCheck").addEventListener("change",()=>{$("exportBtn").disabled=!$("approvalCheck").checked||!scenes.length;});$("exportBtn").addEventListener("click",exportVideo);$("rateRange").addEventListener("input",e=>$("rateValue").textContent=Number(e.target.value).toFixed(2)+"×");$("pitchRange").addEventListener("input",e=>$("pitchValue").textContent=Number(e.target.value).toFixed(2));$("durationSelect").addEventListener("change",e=>{sceneDuration=Number(e.target.value);$("previewTime").textContent="00:00 / "+formatTime(sceneDuration);});
if("speechSynthesis"in window){loadVoices();window.speechSynthesis.onvoiceschanged=loadVoices;}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstallPrompt=e;$("installBtn").hidden=false;});$("installBtn").addEventListener("click",async()=>{if(!deferredInstallPrompt)return;deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;$("installBtn").hidden=true;});
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
sceneDuration=Number($("durationSelect").value);scenes=[makeScene("Opening scene","A quiet moment before everything changes.",0),makeScene("The discovery","A mysterious detail catches the character's eye.",1),makeScene("A choice","The character finds the courage to take one small step.",2),makeScene("The ending","A hopeful image closes the short.",3)];renderScenes();drawFrame(0);$("previewTime").textContent="00:00 / "+formatTime(sceneDuration);