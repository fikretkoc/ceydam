// Configuration: list your image filenames from the folder
const imageFiles = [
  "20151116_182638.jpg",
  "20151128_131625.jpg",
  "20160107_180657~2.jpg",
  "20160131_152624.jpg",
  "20160312_215735.jpg",
  "20160921_161147.jpg",
  "20160922_114134.jpg",
  "20170419_145504.jpg",
  "20170430_235813.jpg",
  "20171216_142707.jpg",
  "20171216_152346.jpg",
  "20180217_162548.jpg",
  "FB_IMG_1448432652884.jpg",
  "IMG_20170219_165604_461.jpg",
];

// Personalized poems (Turkish). Names inserted.
const poems = [
  `Ceyda, gözlerin bir deniz, ben kıyısında Fikret;\n\nDalgaların fısıldar: "Kal, gitme…"\nGün batımında ellerin, gecede yıldız gibi.`,
  `Fikret'in kalbi yürür, Ceyda'nın adımlarıyla;\n\nYollar uzasa da aynı göğe bakarız.\nBir nefeslik sessizlikte bile adın çiçek açar.`,
  `Ceyda ile Fikret, iki nota aynı ezgide;\n\nRüzgârın saçlarına düğümlendiği yerde\nZaman, aşkı dinlemek için yavaşlar.`,
  `Adını fısıldayınca, Ceyda, dünya durur biraz;\n\nBir gül açılır içimde, kırılgan ve sahici.\nElini tuttukça tamamlanır eksiklerim.`,
  `Kahkahanda sabahlar var Ceyda,\n\nGözlerinde akşamüstü.\nFikret, her saati seninle güzel bil.`,
  `Ceyda, yağmur sonrası kokan toprak gibi ferah;\n\nFikret'in ellerinde ısınır akşamlar.\nBir gülüşüne sığar bütün umutlar.`,
  `İki isim, bir kalp: Ceyda ile Fikret;\n\nBazen rüzgâr olur, bazen sessiz bir şiir.\nAynı sayfada buluşan iki cümle gibi.`,
  `Ceyda, adın geçince göç eder yorgunluk;\n\nFikret, bir bakışınla toplanır göğsünde bahar.\nAşkınız, zamanı yavaşlatan bir sır.`,
];

const slideshowEl = document.querySelector('.slideshow');
const DEFAULT_MUSIC = './sar.mpeg';
const LAYER_A = document.querySelector('.layer-a');
const LAYER_B = document.querySelector('.layer-b');
const poemTextEl = document.getElementById('poemText');
const poemSignatureEl = document.getElementById('poemSignature');
const musicToggleBtn = document.getElementById('musicToggle');
const volumeSlider = document.getElementById('volume');
const musicStatus = document.getElementById('musicStatus');
const selectMusicBtn = document.getElementById('selectMusic');
const filePicker = document.getElementById('filePicker');
const bgm = document.getElementById('bgm');

let index = 0;
let activeOnA = true;
const SLIDE_MS = 6000; // time each slide is shown
const HEART_EVERY_MS = 700;

function setLayerBackground(layer, url, fitMode, panRight) {
  // reset animation and fit classes
  layer.classList.remove('kenburns-left');
  layer.classList.remove('kenburns-right');
  layer.classList.remove('contain-bg');
  // force reflow to restart animation
  void layer.offsetWidth;
  layer.style.backgroundImage = `url(${encodeURI(url)})`;
  if (fitMode === 'contain') {
    layer.classList.add('contain-bg');
  }
  layer.classList.add(panRight ? 'kenburns-right' : 'kenburns-left');
}

function showNextImage() {
  const nextFile = imageFiles[index % imageFiles.length];
  const url = `./${nextFile}`;
  const front = activeOnA ? LAYER_B : LAYER_A;
  const back = activeOnA ? LAYER_A : LAYER_B;

  const img = new Image();
  img.onload = () => {
    const aspect = img.width / img.height;
    const container = slideshowEl.getBoundingClientRect();
    const containerAspect = container.width / container.height;
    const tooTall = aspect < containerAspect * 0.7;
    const tooWide = aspect > containerAspect * 1.3;
    const fit = (tooTall || tooWide) ? 'contain' : 'cover';
    const panRight = index % 2 === 0;
    setLayerBackground(front, url, fit, panRight);

    // Crossfade
    front.classList.add('active');
    back.classList.remove('active');

    activeOnA = !activeOnA;
    index += 1;
  };
  img.src = url;
}

function startSlideshow() {
  if (!imageFiles.length) return;
  const firstUrl = `./${imageFiles[0]}`;
  const preload = new Image();
  preload.onload = () => {
    const container = slideshowEl.getBoundingClientRect();
    const containerAspect = container.width / container.height;
    const aspect = preload.width / preload.height;
    const tooTall = aspect < containerAspect * 0.7;
    const tooWide = aspect > containerAspect * 1.3;
    const fit = (tooTall || tooWide) ? 'contain' : 'cover';
    setLayerBackground(LAYER_A, firstUrl, fit, false);
    LAYER_A.classList.add('active');
    activeOnA = true;
    index = 1;
    setTimeout(() => {
      showNextImage();
      setInterval(showNextImage, SLIDE_MS);
    }, SLIDE_MS);
  };
  preload.src = firstUrl;
}

function rotatePoems() {
  let p = 0;
  const apply = () => {
    poemTextEl.classList.add('hide');
    setTimeout(() => {
      poemTextEl.textContent = poems[p % poems.length];
      poemTextEl.classList.remove('hide');
    }, 350);
    poemSignatureEl.textContent = '— Ceyda ❤ Fikret';
    p += 1;
  };
  apply();
  setInterval(apply, 9000);
}

function setupMusic() {
  // User gesture required in many browsers to start audio
  let playing = false;
  
  // Try to autoplay ONLY the default file user places in folder: music.mp3
  function tryAutoplayDefault() {
    // set source if empty or not an object URL
    if (!bgm.src || bgm.src.startsWith('blob:')) {
      bgm.src = DEFAULT_MUSIC;
    }
    bgm.volume = parseFloat(volumeSlider.value || '0.5');
    bgm.play().then(() => {
      musicStatus.textContent = '';
      musicToggleBtn.textContent = 'Durdur';
      playing = true;
    }).catch(() => {
      // Autoplay blocked or file missing. Attempt to start on first user interaction automatically.
      musicStatus.textContent = 'Otomatik çalma engellendi; ilk dokunuşta başlayacak.';
      const resume = () => {
        bgm.play().then(() => {
          musicStatus.textContent = '';
          musicToggleBtn.textContent = 'Durdur';
          playing = true;
        }).catch(() => {
          musicStatus.textContent = 'Müzik bulunamadı: sar.mpeg ekleyin';
        });
        window.removeEventListener('click', resume, { once: true });
        window.removeEventListener('touchstart', resume, { once: true });
      };
      window.addEventListener('click', resume, { once: true });
      window.addEventListener('touchstart', resume, { once: true });
    });
    // If the audio element errors (e.g., file missing), show message
    bgm.onerror = () => {
      musicStatus.textContent = 'Müzik bulunamadı: sar.mpeg ekleyin';
    };
  }
  musicToggleBtn.addEventListener('click', () => {
    if (!playing) {
      // No default source included. You can add an mp3 named "music.mp3" next to this file.
      if (!bgm.src) {
        bgm.src = DEFAULT_MUSIC;
      }
      bgm.volume = parseFloat(volumeSlider.value || '0.5');
      bgm.play().then(() => {
        musicStatus.textContent = '';
      }).catch((err) => {
        musicStatus.textContent = 'Müzik bulunamadı: sar.mpeg ekleyin';
        console.warn(err);
      });
      playing = true;
      musicToggleBtn.textContent = 'Durdur';
    } else {
      bgm.pause();
      playing = false;
      musicToggleBtn.textContent = 'Müziği Başlat';
    }
  });

  // Volume
  volumeSlider.addEventListener('input', () => {
    const v = parseFloat(volumeSlider.value);
    bgm.volume = isNaN(v) ? 0.5 : v;
  });

  // Choose music file from folder
  selectMusicBtn.addEventListener('click', () => filePicker.click());
  filePicker.addEventListener('change', () => {
    const file = filePicker.files && filePicker.files[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    bgm.src = objectUrl;
    bgm.play().then(() => {
      musicStatus.textContent = file.name;
      musicToggleBtn.textContent = 'Durdur';
      // mark state
      playing = true;
    }).catch((err) => {
      musicStatus.textContent = 'Dosya çalınamadı';
      console.warn(err);
    });
  });

  // Attempt autoplay default on load
  tryAutoplayDefault();
}

function spawnHearts() {
  const container = document.getElementById('hearts');
  if (!container) return;
  setInterval(() => {
    const h = document.createElement('div');
    h.className = 'heart';
    // Random position and duration
    const left = Math.random() * 100;
    const duration = 6000 + Math.random() * 4000;
    const size = 10 + Math.random() * 16;
    h.style.left = left + '%';
    h.style.bottom = '-20px';
    h.style.width = size + 'px';
    h.style.height = size + 'px';
    h.style.animationDuration = duration + 'ms';
    container.appendChild(h);
    setTimeout(() => container.removeChild(h), duration + 200);
  }, HEART_EVERY_MS);
}

window.addEventListener('DOMContentLoaded', () => {
  startSlideshow();
  rotatePoems();
  setupMusic();
  spawnHearts();

  // If viewport is narrow and very tall, switch to contain fit to avoid cropping
  function updateFitMode() {
    const portrait = window.matchMedia('(max-width: 520px)').matches;
    if (portrait) {
      slideshowEl.classList.add('contain-fit');
    } else {
      slideshowEl.classList.remove('contain-fit');
    }
  }
  updateFitMode();
  window.addEventListener('resize', updateFitMode);
});


