const $=id=>document.getElementById(id);
const tools=document.createElement('div'); tools.id='v6tools';
const dialog=document.createElement('dialog'); dialog.id='v6dialog';
document.body.append(tools,dialog);
function button(parent,label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;parent.append(b);return b;}
let slideshow;
function show(title){clearInterval(slideshow);dialog.replaceChildren();const h=document.createElement('h2');h.textContent=title;dialog.append(h);const content=document.createElement('div');dialog.append(content);button(dialog,'Đóng',()=>dialog.close());if(!dialog.open)dialog.showModal();return content;}
dialog.addEventListener('close',()=>clearInterval(slideshow));
function text(parent,value){const p=document.createElement('p');p.textContent=value;parent.append(p);}
function save(url,name){const a=document.createElement('a');a.href=url;a.download=name;a.click();}
function app(){if(!window.__app)throw Error('Cây thông chưa tải xong');return window.__app;}
function menu(){const p=show('✨ Giáng sinh V6.3.9');const m=document.createElement('menu');p.append(m);
button(m,'💌 Đọc thư',()=>{const c=show('Phong thư Giáng sinh');const seal=button(c,'💌 Mở dấu niêm phong',()=>{seal.classList.add('opened');seal.disabled=true;const s=app().state;const letter=document.createElement('article');letter.className='v62paper';c.append(letter);text(letter,`Gửi ${s.to}\n\n${s.msg}\n\n${s.from||''}`);});seal.className='v6letter';});
button(m,'🖼 Album',()=>{const c=show('Album kỷ niệm');const photos=app().state.custom.filter(g=>g.photo);if(!photos.length)return text(c,'Hãy thêm ảnh trong mục Tùy chỉnh.');let i=0;const img=document.createElement('img');img.className='v62photo';const label=document.createElement('p');c.append(img,label);function update(){img.src=photos[i].photo;img.alt=photos[i].name;label.textContent=`${i+1}/${photos.length} · ${photos[i].name}`;}function next(n){i=(i+n+photos.length)%photos.length;update();}button(c,'Ảnh trước',()=>next(-1));button(c,'Ảnh tiếp',()=>next(1));button(c,'Tự trình chiếu',()=>{clearInterval(slideshow);slideshow=setInterval(()=>next(1),3500);});button(c,'Dừng',()=>clearInterval(slideshow));update();});
button(m,'🎁 Hộp quà',()=>{const c=show('Hộp quà bất ngờ');const gift=button(c,'🎁 Mở hộp quà',()=>{gift.disabled=true;gift.classList.add('opened');setTimeout(()=>{if(!gift.isConnected||!dialog.open)return;dialog.close();app().draw();},650);});gift.className='v6letter';});
button(m,'▦ Mã QR website',()=>{const c=show('Chia sẻ website');const img=document.createElement('img');img.src='./v6/website-qr.png';img.alt='Mã QR website';c.append(img);text(c,'Mã QR mở trang chủ, không chứa ảnh hoặc quà cá nhân.');button(c,'Lưu mã QR',()=>save(img.src,'christmas-qr.png'));});
button(m,'📷 Chụp cây thông',()=>{try{save(app().capture(),'cay-thong.png');}catch(e){text(p,e.message);}});
button(m,'🎥 Quay cây thông',()=>{const c=show('Quay video cây thông');const canvas=$('scene');if(!canvas.captureStream||!window.MediaRecorder)return text(c,'Trình duyệt chưa hỗ trợ quay video. Hãy dùng chức năng chụp ảnh.');text(c,'Quay tối đa 30 giây, chỉ khung cảnh 3D, không thu camera hoặc âm thanh.');button(c,'Bắt đầu quay',function(){let stream,rec;try{stream=canvas.captureStream(24);rec=new MediaRecorder(stream);}catch(e){stream?.getTracks().forEach(t=>t.stop());return text(c,e.message);}this.disabled=true;const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());const blob=new Blob(chunks,{type:rec.mimeType});const url=URL.createObjectURL(blob);save(url,'cay-thong.'+(rec.mimeType.includes('mp4')?'mp4':'webm'));setTimeout(()=>URL.revokeObjectURL(url),60000);};const stop=()=>{if(rec.state==='recording')rec.stop();};rec.start();setTimeout(stop,30000);dialog.close();const b=button(tools,'⏹ Dừng quay',()=>{stop();b.remove();});rec.addEventListener('stop',()=>b.remove());});});
button(m,'📖 Hướng dẫn',()=>{const c=show('Hướng dẫn sử dụng');text(c,'Kéo để xoay cây thông. Chạm quà để xem. Bật cử chỉ nếu muốn dùng camera: xòe tay để tách cây, nắm tay để tập hợp, chụm ngón để chọn quà. Mở Tùy chỉnh để thêm ảnh và lời chúc. Chỉ chia sẻ ảnh khi có quyền gửi.');});
}
button(tools,'✨ Tiện ích V6',()=>{try{app();menu();}catch(e){show('Thông báo').textContent=e.message;}});

// V6.3.7: independent effects menu
const baseScenes = ['snowfield', 'cabin', 'town', 'fireplace'];
let lastBase = 'snowfield';
function openSpecialEffects() {
    try {
        const current = app().state.s;
        if (baseScenes.includes(current)) lastBase = current;
        const c = show('✨ Hiệu ứng đặc biệt');
        const choices = document.createElement('menu');
        c.append(choices);
        const effects = [
            ['meteors', '🌠 Mưa sao băng'], ['galaxy', '🌌 Dải ngân hà'],
            ['spiral', '✨ Vòng xoáy ánh sáng'], ['fireworks', '🎆 Pháo hoa kỹ thuật số'],
            ['lanterns', '🏮 Đèn trời ước nguyện'], ['ice', '❄️ Vương quốc băng tuyết'],
            [lastBase, 'Tắt hiệu ứng']
        ];
        for (const [id, name] of effects) {
            button(choices, name, async () => {
                try { await app().switchScene(id); dialog.close(); }
                catch (e) { show('Thông báo').textContent = e.message; }
            });
        }
    } catch (e) { show('Thông báo').textContent = e.message; }
}
$('btnSpecialEffects').onclick = openSpecialEffects;

// V6.3.9 music panel
function openMusicPlayer() {
  try {
    const a=app(), sound=a.musicPlayer, c=show('🎵 Âm nhạc Giáng sinh');
    const title=document.createElement('p'), status=document.createElement('p');
    const controls=document.createElement('menu'), list=document.createElement('menu');
    c.append(title,status,controls);
    const refresh=()=>{ if(!title.isConnected) return; title.textContent=sound.tracks[sound.index].name; status.textContent=sound.musicOn?'Đang phát':'Đã tạm dừng'; play.textContent=sound.musicOn?'⏸ Tạm dừng':'▶ Phát nhạc'; list.replaceChildren(); sound.tracks.forEach((t,i)=>{ const b=button(list,(i===sound.index?'✓ ':'')+t.name,()=>choose(i)); b.setAttribute('aria-pressed',String(i===sound.index)); }); };
    const choose=i=>{a.toggleMusic(false); sound.select(i); a.toggleMusic(true); refresh();};
    button(controls,'⏮ Bài trước',()=>choose((sound.index+sound.tracks.length-1)%sound.tracks.length));
    const play=button(controls,'Phát nhạc',()=>{a.toggleMusic(!sound.musicOn);refresh();});
    button(controls,'⏭ Bài tiếp',()=>choose((sound.index+1)%sound.tracks.length));
    const vol=document.createElement('label'), range=document.createElement('input'); range.type='range';range.min=0;range.max=100;range.value=Math.round(sound.volume*100);vol.textContent='Âm lượng: '+range.value+'% ';vol.append(range);range.oninput=()=>{sound.setVolume(Number(range.value)/100);vol.firstChild.textContent='Âm lượng: '+range.value+'% ';};c.append(vol);
    const repeat=document.createElement('label'), check=document.createElement('input');check.type='checkbox';check.checked=sound.loop;check.onchange=()=>sound.setLoop(check.checked);repeat.append(check,' Lặp lại bài hát');c.append(document.createElement('br'),repeat);
    text(c,'Danh sách bài hát');c.append(list);
    const file=document.createElement('input');file.type='file';file.accept='.mp3,audio/mpeg';file.hidden=true;c.append(file);
    button(c,'＋ Thêm MP3 từ thiết bị',()=>file.click());
    file.onchange=()=>{try{if(file.files[0]){a.toggleMusic(false);sound.addFile(file.files[0]);a.toggleMusic(true);refresh();}}catch(e){status.textContent=e.message;}finally{file.value='';}};
    text(c,'MP3 chỉ phát trên thiết bị này, không tải lên máy chủ. Bài có sẵn là nhạc chuông tổng hợp.');
    const update=()=>{if(title.isConnected)refresh();else document.removeEventListener('gt-music-change',update);};document.addEventListener('gt-music-change',update);dialog.addEventListener('close',()=>document.removeEventListener('gt-music-change',update),{once:true});refresh();
  } catch(e){show('Thông báo').textContent=e.message;}
}
document.addEventListener('gt-music-open',openMusicPlayer);
