const tracks = [
    { title:"Midnight Reverie", artist:"Luna Waves", duration:"3:45", seconds:225,
      art:"https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=200&q=80" },
    { title:"Golden Hour", artist:"The Sunsets", duration:"4:12", seconds:252,
      art:"https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=200&q=80" },
    { title:"Neon Dreams", artist:"Circuit Breaker", duration:"3:28", seconds:208,
      art:"https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200&q=80" },
    { title:"Ocean Drift", artist:"Coastal Echo", duration:"5:01", seconds:301,
      art:"https://images.unsplash.com/photo-1439405326854-014607f694d7?w=200&q=80" },
    { title:"Starlight Cascade", artist:"Aurora Sky", duration:"3:55", seconds:235,
      art:"https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?w=200&q=80" },
    { title:"Velvet Nights", artist:"Moonrise Collective", duration:"4:30", seconds:270,
      art:"https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=200&q=80" },
  ];
  const audio = new Audio();
  audio.volume = 0.7;

  let currentIndex = 0;
  let isPlaying = false;
  let currentSeconds = 0;
  let timer = null;
  let shuffleOn = false;
  let repeatMode = 0; 

  const trackList = document.getElementById('trackList');
  const disc = document.getElementById('disc');
  const trackTitle = document.getElementById('trackTitle');
  const trackArtist = document.getElementById('trackArtist');
  const progressFill = document.getElementById('progressFill');
  const progressBar = document.getElementById('progressBar');
  const currentTimeEl = document.getElementById('currentTime');
  const durationEl = document.getElementById('duration');
  const playBtn = document.getElementById('playBtn');
  const playIcon = document.getElementById('playIcon');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const shuffleBtn = document.getElementById('shuffleBtn');
  const repeatBtn = document.getElementById('repeatBtn');
  const volumeBar = document.getElementById('volumeBar');
  const volumeFill = document.getElementById('volumeFill');

  function formatTime(s){
    const m = Math.floor(s/60);
    const sec = Math.floor(s%60);
    return `${m}:${sec.toString().padStart(2,'0')}`;
  }

  function renderPlaylist(){
    trackList.innerHTML = '';
    tracks.forEach((t, i) => {
      const row = document.createElement('div');
      row.className = 'track-row' + (i === currentIndex ? ' active' : '');
      row.innerHTML = `
        <div class="track-art" style="background-image:url('${t.art}')"></div>
        <div class="track-info">
          <div class="name">${t.title}</div>
          <div class="artist">${t.artist}</div>
        </div>
        <div class="track-meta">
          ${i === currentIndex && isPlaying
            ? '<div class="eq"><span></span><span></span><span></span></div>'
            : `<span>${i+1}</span>`}
          <span>${t.duration}</span>
        </div>
      `;
      row.addEventListener('click', () => loadTrack(i, true));
      trackList.appendChild(row);
    });
  }

  function loadTrack(index, autoplay){
    currentIndex = index;
    currentSeconds = 0;
    const t = tracks[index];
    trackTitle.textContent = t.title;
    trackArtist.textContent = t.artist;
    durationEl.textContent = t.duration;
    currentTimeEl.textContent = '0:00';
    progressFill.style.width = '0%';
    disc.style.backgroundImage = `url('${t.art}')`;
    renderPlaylist();
    if (autoplay){ play(); } else { pause(); }
  }

  function play() {
    isPlaying = true;
    audio.play();
    playIcon.innerHTML = '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>';
    disc.classList.add('spinning');
    playBtn.title = 'Pause';
    renderPlaylist();
  }

  function pause(){
    isPlaying = false;
    audio.pause();
    playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
    disc.classList.remove('spinning');
    playBtn.title = 'Play';
    renderPlaylist();
  }

  function tick(){
    const t = tracks[currentIndex];
    currentSeconds++;
    if (currentSeconds >= t.seconds){
      if (repeatMode === 2){
        currentSeconds = 0;
      } else {
        nextTrack();
        return;
      }
    }
    currentTimeEl.textContent = formatTime(currentSeconds);
    progressFill.style.width = (currentSeconds / t.seconds * 100) + '%';
  }

  function nextTrack(){
    let next;
    if (shuffleOn){
      do { next = Math.floor(Math.random() * tracks.length); } while (next === currentIndex && tracks.length > 1);
    } else {
      next = currentIndex + 1;
      if (next >= tracks.length){
        if (repeatMode === 1){ next = 0; }
        else { pause(); loadTrack(0, false); return; }
      }
    }
    loadTrack(next, true);
  }

  function prevTrack(){
    let prev = currentIndex - 1;
    if (prev < 0) prev = tracks.length - 1;
    loadTrack(prev, true);
  }

  playBtn.addEventListener('click', () => isPlaying ? pause() : play());
  nextBtn.addEventListener('click', nextTrack);
  prevBtn.addEventListener('click', prevTrack);

  shuffleBtn.addEventListener('click', () => {
    shuffleOn = !shuffleOn;
    shuffleBtn.classList.toggle('active', shuffleOn);
  });

  repeatBtn.addEventListener('click', () => {
    repeatMode = (repeatMode + 1) % 3;
    repeatBtn.classList.toggle('active', repeatMode !== 0);
    repeatBtn.title = repeatMode === 0 ? 'Repeat' : repeatMode === 1 ? 'Repeat All' : 'Repeat One';
  });

  progressBar.addEventListener('click', (e) => {
    const rect = progressBar.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    const t = tracks[currentIndex];
    currentSeconds = Math.floor(pct * t.seconds);
    progressFill.style.width = (pct * 100) + '%';
    currentTimeEl.textContent = formatTime(currentSeconds);
  });

  volumeBar.addEventListener('click', (e) => {
    const rect = volumeBar.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    volumeFill.style.width = (pct * 100) + '%';
  });

  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space'){ e.preventDefault(); isPlaying ? pause() : play(); }
    if (e.code === 'ArrowRight'){ nextTrack(); }
    if (e.code === 'ArrowLeft'){ prevTrack(); }
  });

  renderPlaylist();