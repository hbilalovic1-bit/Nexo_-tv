const channels = [
  {id:"nexo1",name:"NEXO 1",desc:"Glavni program",icon:"N1",program:"Dnevni magazin",about:"Mešoviti program i posebne emisije.",src:""},
  {id:"nexo2",name:"NEXO 2",desc:"Zabava",icon:"N2",program:"Zabavni kutak",about:"Zabavne emisije i zanimljivosti.",src:""},
  {id:"film",name:"NEXO FILM",desc:"Filmovi i serije",icon:"▶",program:"Filmski blok",about:"Filmski i serijski sadržaji.",src:""},
  {id:"music",name:"NEXO MUSIC",desc:"Muzika",icon:"♫",program:"Muzički izbor",about:"Muzički program.",src:""},
  {id:"news",name:"NEXO NEWS",desc:"Vesti",icon:"N",program:"Vesti dana",about:"Informativni program i aktuelnosti.",src:""},
  {id:"sport",name:"NEXO SPORT",desc:"Sport",icon:"★",program:"Sportski pregled",about:"Sportske emisije i pregledi.",src:""}
];

const schedule = [
  {time:"08:00",title:"Jutarnji program",channel:"NEXO 1",detail:"Početak dana uz zanimljive teme"},
  {time:"10:00",title:"Zabavni kutak",channel:"NEXO 2",detail:"Zabava i zanimljivosti"},
  {time:"12:00",title:"Vesti dana",channel:"NEXO NEWS",detail:"Informativni pregled"},
  {time:"14:00",title:"Muzički izbor",channel:"NEXO MUSIC",detail:"Muzika tokom dana"},
  {time:"18:00",title:"Filmski blok",channel:"NEXO FILM",detail:"Vreme za filmove"},
  {time:"20:00",title:"Sportski pregled",channel:"NEXO SPORT",detail:"Najvažnije sportske teme"}
];

const $ = (id) => document.getElementById(id);
let hlsPlayer = null;

function channelCard(c) {
  return `<article class="channel-card" tabindex="0" role="button" aria-label="Otvori ${c.name}" data-channel="${c.id}">
    <div class="channel-icon">${c.icon}</div>
    <div class="channel-meta"><h3>${c.name}</h3><p>${c.desc}</p><small>● DOSTUPAN KANAL</small></div>
  </article>`;
}

function scheduleRow(s) {
  return `<div class="schedule-row"><span class="schedule-time">${s.time}</span><div><strong>${s.title}</strong><small>${s.detail}</small></div><span class="schedule-channel">${s.channel}</span></div>`;
}

function render() {
  $("featuredChannels").innerHTML = channels.slice(0,3).map(channelCard).join("");
  $("allChannels").innerHTML = channels.map(channelCard).join("");
  $("homeSchedule").innerHTML = schedule.slice(0,4).map(scheduleRow).join("");
  $("fullSchedule").innerHTML = schedule.map(scheduleRow).join("");
}

function showView(view) {
  document.querySelectorAll(".view").forEach(el => el.classList.remove("active-view"));
  const target = $(view + "View");
  if (target) target.classList.add("active-view");
  document.querySelectorAll(".nav-item").forEach(el => el.classList.toggle("active", el.dataset.view === view));
  window.scrollTo({top:0,behavior:"smooth"});
}

function stopStream() {
  const video = $("videoPlayer");
  if (hlsPlayer) {
    hlsPlayer.destroy();
    hlsPlayer = null;
  }
  video.pause();
  video.removeAttribute("src");
  video.load();
}

function openPlayer(channel) {
  const video = $("videoPlayer");
  stopStream();

  $("playerTitle").textContent = channel.name;
  $("playerProgram").textContent = channel.program;
  $("playerDescription").textContent = channel.src
    ? channel.about
    : channel.about + " Video izvor još nije dodat.";

  $("playerModal").classList.add("open");
  $("playerModal").setAttribute("aria-hidden","false");

  if (!channel.src) return;

  const isHls = /\.m3u8($|[?#])/i.test(channel.src);

  if (isHls && window.Hls && Hls.isSupported()) {
    hlsPlayer = new Hls();
    hlsPlayer.loadSource(channel.src);
    hlsPlayer.attachMedia(video);

    hlsPlayer.on(Hls.Events.MANIFEST_PARSED, () => {
      video.play().catch(() => {
        $("playerDescription").textContent = channel.about + " Pritisnite Play za početak prenosa.";
      });
    });

    hlsPlayer.on(Hls.Events.ERROR, (event, data) => {
      if (data.fatal) {
        $("playerDescription").textContent = "Prenos nije dostupan. Proverite adresu izvora i da li dozvoljava reprodukciju na ovom sajtu.";
        stopStream();
      }
    });
  } else if (isHls && video.canPlayType("application/vnd.apple.mpegurl")) {
    video.src = channel.src;
    video.play().catch(() => {});
  } else if (!isHls) {
    video.src = channel.src;
    video.play().catch(() => {});
  } else {
    $("playerDescription").textContent = "Ovaj pregledač ne podržava HLS reprodukciju.";
  }
}

function closePlayer() {
  stopStream();
  $("playerModal").classList.remove("open");
  $("playerModal").setAttribute("aria-hidden","true");
}

document.addEventListener("click", e => {
  const nav = e.target.closest("[data-view]");
  if (nav) {
    showView(nav.dataset.view);
    return;
  }

  const card = e.target.closest("[data-channel]");
  if (card) {
    const channel = channels.find(c => c.id === card.dataset.channel);
    if (channel) openPlayer(channel);
  }
});

document.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-channel]")) {
    e.preventDefault();
    e.target.click();
  }
  if (e.key === "Escape") closePlayer();
});

$("browseChannels").addEventListener("click", () => showView("channels"));
$("closePlayer").addEventListener("click", closePlayer);
$("playerModal").addEventListener("click", e => {
  if (e.target === $("playerModal")) closePlayer();
});

$("searchInput").addEventListener("input", e => {
  const query = e.target.value.toLocaleLowerCase("sr");
  showView("channels");
  $("allChannels").innerHTML = channels
    .filter(c => (c.name + " " + c.desc).toLocaleLowerCase("sr").includes(query))
    .map(channelCard).join("");
  if (!$("allChannels").innerHTML) {
    $("allChannels").innerHTML = '<p class="muted">Nema pronađenih kanala.</p>';
  }
});

$("year").textContent = new Date().getFullYear();
render();

/*
  Dodavanje dozvoljenog izvora:
  U željenom kanalu iznad promenite src:"" u:
  src:"https://adresa-izvora/video.m3u8"  (HLS)
  ili src:"https://adresa-izvora/video.mp4" (MP4)
  Koristite samo izvore za koje imate dozvolu za emitovanje.
*/
