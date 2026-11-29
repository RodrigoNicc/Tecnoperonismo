const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let scWidget = null;
let scPlaying = false;
let reproducirAlCargarSC = false;
let papelitos = [];
// ==========================================
// PORTADA LIBRO 3D Y CONTROL DE MARCHA
// ==========================================
function abrirLibroManifiesto(irAlArcade) {
const overlay = document.getElementById('cover-overlay');
const app = document.getElementById('main-app');
if (!overlay || !app) return;
reproducirAlCargarSC = true;
if (scWidget) {
try { scWidget.play(); } catch (e) {}
}
overlay.classList.add('opening');
setTimeout(function() {
overlay.classList.add('fade-out');
app.classList.remove('hidden-app');
app.classList.add('app-visible');
setTimeout(function() {
overlay.style.display = 'none';
if (irAlArcade) {
const secArcade = document.getElementById('arcade');
if (secArcade) secArcade.scrollIntoView({ behavior: 'smooth' });
}
}, 550);
}, 450);
}
document.addEventListener('DOMContentLoaded', function() {
const bookWrapper = document.getElementById('book-wrapper');
const btnOpen = document.getElementById('btn-open-book');
const btnDirecto = document.getElementById('btn-directo-arcade');
const btnToggleSC = document.getElementById('btn-toggle-sc');
if (bookWrapper) {
bookWrapper.addEventListener('click', function() { abrirLibroManifiesto(false); });
}
if (btnOpen) {
btnOpen.addEventListener('click', function(e) {
e.stopPropagation();
abrirLibroManifiesto(false);
});
}
if (btnDirecto) {
btnDirecto.addEventListener('click', function(e) {
e.stopPropagation();
abrirLibroManifiesto(true);
});
}
if (btnToggleSC) {
btnToggleSC.addEventListener('click', function() {
if (!scWidget) return;
if (scPlaying) {
scWidget.pause();
} else {
scWidget.play();
}
});
}
});
// ==========================================
// MODO PANTALLA COMPLETA + LANDSCAPE MÓVIL
// ==========================================
let arcadeEnFullscreen = false;
function esCelularOTablet() {
return window.innerWidth <= 900 || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
}
function actualizarOrientacionForzada() {
const box = document.getElementById('arcade-box');
if (!box) return;
const esPortrait = window.innerHeight > window.innerWidth;
if (arcadeEnFullscreen && esCelularOTablet() && esPortrait) {
box.classList.add('forzar-rotacion');
} else {
box.classList.remove('forzar-rotacion');
}
}
async function entrarPantallaCompletaArcade() {
const box = document.getElementById('arcade-box');
const btn = document.getElementById('btn-fullscreen-arcade');
if (!box) return;
arcadeEnFullscreen = true;
document.body.classList.add('juego-fullscreen-activo');
box.classList.add('modo-fullscreen');
if (btn) btn.textContent = '✕ SALIR';
try {
if (box.requestFullscreen) {
await box.requestFullscreen();
} else if (box.webkitRequestFullscreen) {
await box.webkitRequestFullscreen();
}
} catch (e) {}
try {
if (screen.orientation && screen.orientation.lock) {
await screen.orientation.lock('landscape');
}
} catch (e) {}
actualizarOrientacionForzada();
}
async function salirPantallaCompletaArcade() {
const box = document.getElementById('arcade-box');
const btn = document.getElementById('btn-fullscreen-arcade');
if (!box) return;
arcadeEnFullscreen = false;
document.body.classList.remove('juego-fullscreen-activo');
box.classList.remove('modo-fullscreen', 'forzar-rotacion');
if (btn) btn.textContent = '⛶ PANTALLA COMPLETA';
try {
if (screen.orientation && screen.orientation.unlock) {
screen.orientation.unlock();
}
} catch (e) {}
try {
if (document.fullscreenElement || document.webkitFullscreenElement) {
if (document.exitFullscreen) {
await document.exitFullscreen();
} else if (document.webkitExitFullscreen) {
await document.webkitExitFullscreen();
}
}
} catch (e) {}
}
function togglePantallaCompletaArcade(e) {
if (e) {
e.preventDefault();
e.stopPropagation();
if (e.target && e.target.blur) e.target.blur();
}
if (arcadeEnFullscreen) {
salirPantallaCompletaArcade();
} else {
entrarPantallaCompletaArcade();
}
}
document.addEventListener('DOMContentLoaded', function() {
const btnFS = document.getElementById('btn-fullscreen-arcade');
if (btnFS) {
btnFS.addEventListener('click', togglePantallaCompletaArcade);
}
});
window.addEventListener('resize', actualizarOrientacionForzada);
window.addEventListener('orientationchange', actualizarOrientacionForzada);
document.addEventListener('fullscreenchange', function() {
if (!document.fullscreenElement && arcadeEnFullscreen) {
salirPantallaCompletaArcade();
} else {
actualizarOrientacionForzada();
}
});
// ==========================================
// CONFIGURACIÓN DE NIVELES Y DIÁLOGOS
// ==========================================
const NIVELES = [
{
num: 1, jefe: 'MACRI',
desc: 'NIVEL 1: ESQUIVÁ LAS REPOSERAS Y LLEGÁ A LA COMUNIDAD ORGANIZADA',
intervalo: 170, vel: 2.2, maxObj: 3,
frases: [
'¡NO SE INUNDA MÁS!',
'Veníamos bien, pero pasaron cosas',
'¿Y tu vieja qué opina? Preguntale a ella',
'¿Tu mujer anda bien? Mandale saludos'
]
},
{
num: 2, jefe: 'BREGMAN',
desc: 'NIVEL 2: ESQUIVÁ LOS MANIFIESTOS Y LLEGÁ A LA COMUNIDAD ORGANIZADA',
intervalo: 140, vel: 2.6, maxObj: 4,
frases: [
'El peronismo hoy es una experiencia histórica acabada',
'Hay que votar en blanco',
'Son lo mismo'
]
},
{
num: 3, jefe: 'BULLRICH',
desc: 'NIVEL 3: ESQUIVÁ LOS VINITOS Y LLEGÁ A LA COMUNIDAD ORGANIZADA',
intervalo: 115, vel: 3.0, maxObj: 5,
frases: [
'Ya lo vas a entender',
'¿Por qué no nos dieron el pin?',
'Es una filosofía muy interesante'
]
},
{
num: 4, jefe: 'MILEI',
desc: 'FINAL: ESQUIVÁ LOS PAÑALES Y LLEGÁ AL SILLÓN',
intervalo: 98, vel: 3.4, maxObj: 5,
frases: [
'Masterclass',
'O sea, digamos...',
'Wasca en la cara',
'¡NO HAY PLATA!',
'¡¡VIVA LA LIBERTAD CARAJO!!'
]
}
];
let nivelIdx = 0, score = 0, lives = 3, estado = 'INICIO';
let transicionTimer = 0, spawnTimer = 0;
let fraseIdx = 0, fraseTimer = 0, fraseEstado = 'SILENCIO', fraseDuracionActual = 0;
let frasesDisponibles = [];
let cartelTimer = 0;
const CARTEL_DURACION = 150;
function prepararSilencioInicial() {
fraseEstado = 'SILENCIO';
fraseDuracionActual = Math.floor(150 + Math.random() * 120);
fraseTimer = 0;
actualizarSubtituloMovil();
}
function actualizarSubtituloMovil() {
const sub = document.getElementById('subtitulo-movil');
if (!sub) return;
if (fraseEstado === 'HABLANDO' && estado === 'JUGANDO') {
const jefe = NIVELES[nivelIdx].jefe;
const frase = NIVELES[nivelIdx].frases[fraseIdx];
sub.innerHTML = '[' + jefe + ']: "' + frase + '"';
sub.classList.add('visible');
} else {
sub.classList.remove('visible');
}
}
function obtenerSiguienteFrase() {
const frases = NIVELES[nivelIdx].frases;
if (!frasesDisponibles || frasesDisponibles.length === 0) {
frasesDisponibles = frases.map(function(_, i) { return i; });
for (let i = frasesDisponibles.length - 1; i > 0; i--) {
const j = Math.floor(Math.random() * (i + 1));
const temp = frasesDisponibles[i];
frasesDisponibles[i] = frasesDisponibles[j];
frasesDisponibles[j] = temp;
}
if (frases.length > 1 && frasesDisponibles[0] === fraseIdx) {
const swap = frasesDisponibles.pop();
frasesDisponibles.unshift(swap);
}
}
fraseIdx = frasesDisponibles.shift();
fraseEstado = 'HABLANDO';
fraseDuracionActual = Math.floor(270 + Math.random() * 90);
fraseTimer = 0;
actualizarSubtituloMovil();
}
const plataformas = [
{ x: 20,  y: 485, w: 720, h: 14 },
{ x: 20,  y: 395, w: 615, h: 14 },
{ x: 125, y: 305, w: 615, h: 14 },
{ x: 20,  y: 215, w: 615, h: 14 },
{ x: 125, y: 125, w: 615, h: 14 }
];
const escaleras = [
{ x: 575, yTop: 395, yBot: 485 },
{ x: 165, yTop: 305, yBot: 395 },
{ x: 575, yTop: 215, yBot: 305 },
{ x: 165, yTop: 125, yBot: 215 }
];
const player = { x: 55, y: 445, w: 26, h: 40, vx: 0, vy: 0, speed: 3.6, jumpPower: -8.8, onGround: false, onLadder: false };
const boss = { x: 148, y: 73, w: 34, h: 52 };
const meta = { x: 636, y: 64, w: 68, h: 62 };
let proyectiles = [];
const keys = {};
// ==========================================
// VIRALIZACIÓN, COMPARTIR Y TROFEO
// ==========================================
function mostrarCajaCompartirVictoria() {
const box = document.getElementById('victoria-share-box');
const txt = document.getElementById('victoria-score-text');
if (txt) {
txt.innerHTML = '¡Conquistaste la Soberanía Algorítmica con ' + score + ' puntos!';
}
if (box) {
box.classList.add('visible');
}
}
function ocultarCajaCompartirVictoria() {
const box = document.getElementById('victoria-share-box');
if (box) box.classList.remove('visible');
}
function compartirResultadoX() {
const url = window.location.href;
const texto = '🕹️ Acabo de conquistar la Soberanía Algorítmica con ' + score + ' puntos en el Manifiesto Tecnoperonista 8-Bits 🇦🇷✨\n\n¿Podés llegar al balcón? Jugá acá:\n' + url;
const twitterUrl = 'twitter.com' + encodeURIComponent(texto);
window.open(twitterUrl, '_blank', 'noopener,noreferrer');
}
function compartirResultadoWA() {
const url = window.location.href;
const texto = '🕹️ ¡Conquisté la Soberanía Algorítmica con ' + score + ' puntos en el Manifiesto Tecnoperonista 8-Bits! 🇦🇷 Recuperé la Patria y llegué al balcón. Jugalo acá: ' + url;
const waUrl = 'whatsapp.com' + encodeURIComponent(texto);
window.open(waUrl, '_blank', 'noopener,noreferrer');
}
function descargarPlacaVictoria() {
const cardCanvas = document.createElement('canvas');
cardCanvas.width = 1080;
cardCanvas.height = 1350;
const c = cardCanvas.getContext('2d');
c.fillStyle = '#0d0b0a';
c.fillRect(0, 0, 1080, 1350);
c.strokeStyle = '#e8a838';
c.lineWidth = 14;
c.strokeRect(30, 30, 1020, 1290);
c.strokeStyle = '#6ab7d6';
c.lineWidth = 4;
c.strokeRect(50, 50, 980, 1250);
c.fillStyle = '#e8a838';
c.font = 'bold 36px Courier New';
c.textAlign = 'center';
c.fillText('☀ MANIFIESTO TECNOPERONISTA ☀', 540, 140);
c.fillStyle = '#6ab7d6';
c.font = 'bold 50px Courier New';
c.fillText('¡SOBERANÍA ALGORÍTMICA!', 540, 220);
try {
c.drawImage(canvas, 160, 280, 760, 520);
c.strokeStyle = '#e8a838';
c.lineWidth = 6;
c.strokeRect(160, 280, 760, 520);
} catch (e) {}
c.fillStyle = '#f2ebe1';
c.font = 'bold 44px Courier New';
c.fillText('PUNTAJE NACIONAL: ' + score + ' PTS', 540, 880);
c.fillStyle = '#e8a838';
c.font = 'bold 32px Courier New';
c.fillText('★ MISIÓN CUMPLIDA // EL CONDUCTOR EN EL BALCÓN ★', 540, 950);
c.fillStyle = '#b8afa6';
c.font = 'italic 28px Courier New';
c.fillText('"Mejor que decir es hacer, mejor que prometer es realizar."', 540, 1030);
c.fillStyle = '#1c1815';
c.fillRect(160, 1100, 760, 120);
c.strokeStyle = '#6ab7d6';
c.lineWidth = 3;
c.strokeRect(160, 1100, 760, 120);
c.fillStyle = '#6ab7d6';
c.font = 'bold 30px Courier New';
c.fillText('MANIFIESTO TECNOPERONISTA // 8-BITS', 540, 1150);
c.fillStyle = '#e8a838';
c.font = 'bold 24px Courier New';
c.fillText('EMANCIPACIÓN DIGITAL O DEPENDENCIA', 540, 1190);
const link = document.createElement('a');
link.download = 'trofeo-tecnoperonista-' + score + 'pts.png';
link.href = cardCanvas.toDataURL('image/png');
link.click();
}
function alternarPanelDifusion() {
const panel = document.getElementById('panel-difusion');
if (panel) {
panel.classList.toggle('visible');
}
}
function difundirEnX() {
const url = window.location.href;
const texto = '🇦🇷 Leé el Manifiesto Tecnoperonista: Una Política para la Soberanía Algorítmica y la Emancipación Digital (incluye Arcade 8-Bits) 🕹️✨\n' + url;
window.open('twitter.com' + encodeURIComponent(texto), '_blank', 'noopener,noreferrer');
}
function difundirEnWA() {
const url = window.location.href;
const texto = '🇦🇷 Leé el Manifiesto Tecnoperonista: Una Política para la Soberanía Algorítmica y la Emancipación Digital. ¡Incluye juego arcade 8-bits! 🕹️ ' + url;
window.open('whatsapp.com' + encodeURIComponent(texto), '_blank', 'noopener,noreferrer');
}
function difundirEnFB() {
const url = window.location.href;
window.open('facebook.com' + encodeURIComponent(url), '_blank', 'noopener,noreferrer');
}
function copiarLinkManifiesto(btn) {
const url = window.location.href;
navigator.clipboard.writeText(url).then(function() {
if (btn) {
const original = btn.innerHTML;
btn.innerHTML = '✓ ¡Copiado!';
setTimeout(function() { btn.innerHTML = original; }, 2000);
} else {
alert('¡Enlace copiado al portapapeles!');
}
});
}
function descargarPlacaManifiestoIG() {
const cardCanvas = document.createElement('canvas');
cardCanvas.width = 1080;
cardCanvas.height = 1920;
const c = cardCanvas.getContext('2d');
c.fillStyle = '#0d0b0a';
c.fillRect(0, 0, 1080, 1920);
c.strokeStyle = '#e8a838';
c.lineWidth = 14;
c.strokeRect(36, 36, 1008, 1848);
c.strokeStyle = '#6ab7d6';
c.lineWidth = 4;
c.strokeRect(54, 54, 972, 1812);
c.fillStyle = '#6ab7d6'; c.fillRect(90, 130, 900, 16);
c.fillStyle = '#f2ebe1'; c.fillRect(90, 146, 900, 16);
c.fillStyle = '#6ab7d6'; c.fillRect(90, 162, 900, 16);
c.fillStyle = '#e8a838'; c.fillRect(520, 136, 40, 36);
c.fillStyle = '#e8a838';
c.font = 'bold 56px Courier New';
c.textAlign = 'center';
c.fillText('MANIFIESTO TECNOPERONISTA', 540, 270);
c.fillStyle = '#6ab7d6';
c.font = 'bold 36px Courier New';
c.fillText('SOBERANÍA ALGORÍTMICA // 8-BITS', 540, 335);
const portadaImg = document.querySelector('.libro-contenedor img');
if (portadaImg && portadaImg.complete) {
try {
c.drawImage(portadaImg, 290, 410, 500, 680);
c.strokeStyle = '#e8a838';
c.lineWidth = 6;
c.strokeRect(290, 410, 500, 680);
} catch (e) {}
}
c.fillStyle = '#1c1815';
c.fillRect(90, 1140, 900, 340);
c.strokeStyle = '#6ab7d6';
c.lineWidth = 3;
c.strokeRect(90, 1140, 900, 340);
c.fillStyle = '#f2ebe1';
c.font = 'bold 38px Courier New';
c.fillText('«El algoritmo debe servir al pueblo,', 540, 1220);
c.fillText('no a los monopolios extranjeros.»', 540, 1280);
c.fillStyle = '#e8a838';
c.font = 'bold 30px Courier New';
c.fillText('— DOCTRINA COMPUTACIONAL POPULAR —', 540, 1390);
c.fillStyle = '#1c1815';
c.fillRect(90, 1530, 900, 260);
c.strokeStyle = '#e8a838';
c.lineWidth = 3;
c.strokeRect(90, 1530, 900, 260);
c.fillStyle = '#6ab7d6';
c.font = 'bold 44px Courier New';
c.fillText('🕹️ INCLUYE JUEGO ARCADE 8-BITS', 540, 1625);
c.fillStyle = '#f2ebe1';
c.font = 'bold 32px Courier New';
c.fillText('Entrá a leer y jugar en el navegador', 540, 1710);
cardCanvas.toBlob(function(blob) {
if (navigator.canShare && navigator.canShare({ files: [new File([blob], 'manifiesto-stories.png', { type: 'image/png' })] })) {
const file = new File([blob], 'manifiesto-tecnoperonista-stories.png', { type: 'image/png' });
navigator.share({
files: [file],
title: 'Manifiesto Tecnoperonista',
text: 'Manifiesto Tecnoperonista // 8-Bits ' + window.location.href
}).catch(function() {
descargarArchivoBlob(blob);
});
} else {
descargarArchivoBlob(blob);
}
}, 'image/png');
}
function descargarArchivoBlob(blob) {
const url = URL.createObjectURL(blob);
const link = document.createElement('a');
link.download = 'manifiesto-tecnoperonista-stories.png';
link.href = url;
link.click();
setTimeout(function() { URL.revokeObjectURL(url); }, 2000);
}
function compartirManifiesto() {
alternarPanelDifusion();
}
function descargarPlacaVerdadIG(hexTexto, verdadTexto, verdadCuerpo) {
const cardCanvas = document.createElement('canvas');
cardCanvas.width = 1080;
cardCanvas.height = 1920;
const c = cardCanvas.getContext('2d');
c.fillStyle = '#0d0b0a';
c.fillRect(0, 0, 1080, 1920);
c.strokeStyle = '#e8a838';
c.lineWidth = 14;
c.strokeRect(36, 36, 1008, 1848);
c.strokeStyle = '#6ab7d6';
c.lineWidth = 4;
c.strokeRect(56, 56, 968, 1808);
c.fillStyle = '#6ab7d6'; c.fillRect(100, 140, 880, 16);
c.fillStyle = '#f2ebe1'; c.fillRect(100, 156, 880, 16);
c.fillStyle = '#6ab7d6'; c.fillRect(100, 172, 880, 16);
c.fillStyle = '#e8a838'; c.fillRect(520, 146, 40, 36);
c.fillStyle = '#e8a838';
c.font = 'bold 44px Courier New';
c.textAlign = 'center';
c.fillText('MANIFIESTO TECNOPERONISTA', 540, 260);
c.fillStyle = '#6ab7d6';
c.font = 'bold 34px Courier New';
c.fillText(hexTexto, 540, 320);
c.fillStyle = '#1c1815';
c.fillRect(100, 390, 880, 1000);
c.strokeStyle = '#e8a838';
c.lineWidth = 3;
c.strokeRect(100, 390, 880, 1000);
function envolverTexto(ctx2d, txt, x, y, maxWidth, lineHeight) {
const palabras = txt.split(' ');
let linea = '';
let currY = y;
for (let n = 0; n < palabras.length; n++) {
const testLine = linea + palabras[n] + ' ';
const metrics = ctx2d.measureText(testLine);
if (metrics.width > maxWidth && n > 0) {
ctx2d.fillText(linea, x, currY);
linea = palabras[n] + ' ';
currY += lineHeight;
} else {
linea = testLine;
}
}
ctx2d.fillText(linea, x, currY);
return currY + lineHeight;
}
c.fillStyle = '#f2ebe1';
c.font = 'bold 36px Courier New';
let nextY = envolverTexto(c, '«' + verdadTexto + '»', 540, 490, 800, 52);
if (verdadCuerpo) {
c.fillStyle = '#b8afa6';
c.font = '26px Courier New';
envolverTexto(c, verdadCuerpo, 540, nextY + 30, 800, 42);
}
c.fillStyle = '#1c1815';
c.fillRect(100, 1480, 880, 260);
c.strokeStyle = '#6ab7d6';
c.lineWidth = 3;
c.strokeRect(100, 1480, 880, 260);
c.fillStyle = '#e8a838';
c.font = 'bold 32px Courier New';
c.fillText('FILOSOFÍA POLÍTICA & TECNOLOGÍA', 540, 1560);
c.fillStyle = '#6ab7d6';
c.font = 'bold 28px Courier New';
c.fillText('MANIFIESTO TECNOPERONISTA // 8-BITS', 540, 1620);
c.fillStyle = '#f2ebe1';
c.font = 'bold 24px Courier New';
c.fillText('Leelo completo y jugalo en la web', 540, 1680);
const link = document.createElement('a');
link.download = 'verdad-' + hexTexto.replace(/[^a-zA-Z0-9]/g, '_') + '.png';
link.href = cardCanvas.toDataURL('image/png');
link.click();
}
document.addEventListener('DOMContentLoaded', function() {
document.querySelectorAll('.truth-block').forEach(function(block) {
const title = block.querySelector('.truth-title');
const hex = block.querySelector('.hex-code');
const desc = block.querySelector('.truth-text');
if (!title || !hex) return;
const wrapper = document.createElement('div');
wrapper.className = 'truth-actions-wrap';
const btnCopy = document.createElement('button');
btnCopy.type = 'button';
btnCopy.className = 'btn-micro-share';
btnCopy.innerHTML = '📋 Citar';
btnCopy.title = 'Copiar como cita';
btnCopy.onclick = function(e) {
e.stopPropagation();
const cita = '«' + title.textContent.trim() + '» (' + hex.textContent.trim() + ' — Manifiesto Tecnoperonista) ' + window.location.href;
navigator.clipboard.writeText(cita).then(function() {
btnCopy.innerHTML = '✓ Copiado';
setTimeout(function() { btnCopy.innerHTML = '📋 Citar'; }, 2000);
});
};
const btnX = document.createElement('button');
btnX.type = 'button';
btnX.className = 'btn-micro-share';
btnX.innerHTML = '🐦 X';
btnX.title = 'Tuitear esta verdad';
btnX.onclick = function(e) {
e.stopPropagation();
const tweet = '«' + title.textContent.trim() + '» (' + hex.textContent.trim() + ' — Manifiesto Tecnoperonista)\n\n' + window.location.href;
window.open('twitter.com' + encodeURIComponent(tweet), '_blank', 'noopener,noreferrer');
};
const btnIG = document.createElement('button');
btnIG.type = 'button';
btnIG.className = 'btn-micro-share';
btnIG.innerHTML = '📸 Stories';
btnIG.title = 'Descargar placa para Stories';
btnIG.onclick = function(e) {
e.stopPropagation();
descargarPlacaVerdadIG(hex.textContent.trim(), title.textContent.trim(), desc ? desc.textContent.trim() : '');
};
wrapper.appendChild(btnCopy);
wrapper.appendChild(btnX);
wrapper.appendChild(btnIG);
block.appendChild(wrapper);
});
});
function inicializarPapelitos() {
papelitos = [];
const colores = ['#6ab7d6', '#f2ebe1', '#e8a838', '#ffffff', '#38bdf8'];
for (let i = 0; i < 70; i++) {
papelitos.push({
x: Math.random() * 760,
y: Math.random() * 520,
w: 4 + Math.random() * 5,
h: 5 + Math.random() * 7,
vy: 1.2 + Math.random() * 2.2,
vx: (Math.random() - 0.5) * 1.5,
color: colores[Math.floor(Math.random() * colores.length)],
oscilacion: Math.random() * Math.PI * 2,
velOsc: 0.04 + Math.random() * 0.06
});
}
}
function actualizarYDibujarPapelitos() {
for (let p of papelitos) {
p.y += p.vy;
p.oscilacion += p.velOsc;
p.x += Math.sin(p.oscilacion) * 1.2 + p.vx;
if (p.y > 525) {
p.y = -10;
p.x = Math.random() * 760;
}
if (p.x < 0) p.x = 760;
if (p.x > 760) p.x = 0;
ctx.fillStyle = p.color;
ctx.fillRect(p.x, p.y, p.w, p.h);
}
}
// ==========================================
// CONTROLES DE TECLADO Y MULTI-TOUCH TÁCTIL
// ==========================================
window.addEventListener('keydown', function(e) {
if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur();
e.preventDefault();
}
keys[e.code] = true;
});
window.addEventListener('keyup', function(e) { keys[e.code] = false; });
function vincularControlesTactiles() {
const botonesTactiles = document.querySelectorAll('[data-key]');
const toquesActivos = new Map();
function recalcularTeclasTactiles() {
botonesTactiles.forEach(function(btn) {
const code = btn.getAttribute('data-key');
let activo = false;
toquesActivos.forEach(function(keyCode) {
if (keyCode === code) activo = true;
});
keys[code] = activo;
if (activo) {
btn.classList.add('pressed');
} else {
btn.classList.remove('pressed');
}
});
}
botonesTactiles.forEach(function(btn) {
const code = btn.getAttribute('data-key');
btn.addEventListener('touchstart', function(e) {
e.preventDefault();
for (let i = 0; i < e.changedTouches.length; i++) {
toquesActivos.set(e.changedTouches[i].identifier, code);
}
recalcularTeclasTactiles();
}, { passive: false });
btn.addEventListener('touchmove', function(e) {
e.preventDefault();
for (let i = 0; i < e.changedTouches.length; i++) {
const t = e.changedTouches[i];
const elDebajo = document.elementFromPoint(t.clientX, t.clientY);
const btnDebajo = elDebajo ? elDebajo.closest('[data-key]') : null;
if (btnDebajo) {
toquesActivos.set(t.identifier, btnDebajo.getAttribute('data-key'));
} else {
toquesActivos.delete(t.identifier);
}
}
recalcularTeclasTactiles();
}, { passive: false });
function soltarToque(e) {
e.preventDefault();
for (let i = 0; i < e.changedTouches.length; i++) {
toquesActivos.delete(e.changedTouches[i].identifier);
}
recalcularTeclasTactiles();
}
btn.addEventListener('touchend', soltarToque, { passive: false });
btn.addEventListener('touchcancel', soltarToque, { passive: false });
btn.addEventListener('mousedown', function() {
keys[code] = true;
btn.classList.add('pressed');
});
btn.addEventListener('mouseup', function() {
keys[code] = false;
btn.classList.remove('pressed');
});
btn.addEventListener('mouseleave', function() {
keys[code] = false;
btn.classList.remove('pressed');
});
});
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', vincularControlesTactiles);
} else {
vincularControlesTactiles();
}
function actualizarHUD() {
const cfg = NIVELES[nivelIdx];
document.getElementById('hud-level').textContent = cfg.num + '/4 (' + cfg.jefe + ')';
document.getElementById('hud-score').textContent = String(score).padStart(4, '0');
document.getElementById('hud-lives').textContent = '❤'.repeat(Math.max(0, lives));
document.getElementById('hud-msg').textContent = cfg.desc;
}
function resetearPosicionJugador() {
player.x = 55;
player.y = 445;
player.vx = 0;
player.vy = 0;
player.onGround = false;
player.onLadder = false;
proyectiles = [];
spawnTimer = 60;
}
function reiniciarJuego(e) {
if (e) { e.stopPropagation(); e.target.blur(); }
ocultarCajaCompartirVictoria();
const pantalla = document.getElementById('pantalla-inicio');
if (pantalla) {
pantalla.classList.remove('visible');
pantalla.style.display = 'none';
}
nivelIdx = 0;
score = 0;
lives = 3;
frasesDisponibles = [];
prepararSilencioInicial();
estado = 'CARTEL';
cartelTimer = CARTEL_DURACION;
mostrarCartelNivel(NIVELES[0].desc);
resetearPosicionJugador();
actualizarHUD();
}
function lanzarProyectil() {
const cfg = NIVELES[nivelIdx];
if (proyectiles.length >= cfg.maxObj) return;
proyectiles.push({
x: boss.x + 38,
y: boss.y + 24,
w: 28,
h: 22,
vx: -cfg.vel,
vy: 0,
tipo: nivelIdx,
puntuado: false
});
}
function mostrarCartelNivel(texto) {
const cartel = document.getElementById('nivel-cartel');
if (!cartel) return;
cartel.textContent = texto;
cartel.classList.add('visible');
}
function ocultarCartelNivel() {
const cartel = document.getElementById('nivel-cartel');
if (!cartel) return;
cartel.classList.remove('visible');
actualizarSubtituloMovil();
}
function iniciarPartidaDesdePantalla(e) {
if (e) {
e.preventDefault();
e.stopPropagation();
if (e.target && e.target.blur) e.target.blur();
}
ocultarCajaCompartirVictoria();
const pantalla = document.getElementById('pantalla-inicio');
if (pantalla) {
pantalla.classList.remove('visible');
pantalla.style.display = 'none';
}
if (esCelularOTablet() && !arcadeEnFullscreen) {
entrarPantallaCompletaArcade();
}
frasesDisponibles = [];
prepararSilencioInicial();
estado = 'CARTEL';
cartelTimer = CARTEL_DURACION;
mostrarCartelNivel(NIVELES[0].desc);
resetearPosicionJugador();
actualizarHUD();
}
function vincularBotonIniciar() {
const btn = document.getElementById('btn-iniciar');
if (btn) {
btn.onclick = iniciarPartidaDesdePantalla;
btn.ontouchend = iniciarPartidaDesdePantalla;
}
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', vincularBotonIniciar);
} else {
vincularBotonIniciar();
}
function actualizarJuego() {
if (estado === 'INICIO') return;
if (estado === 'CARTEL') {
cartelTimer--;
if (cartelTimer <= 0) {
ocultarCartelNivel();
estado = 'JUGANDO';
}
return;
}
if (estado === 'TRANSICION') {
transicionTimer--;
if (transicionTimer <= 0) {
nivelIdx++;
frasesDisponibles = [];
prepararSilencioInicial();
estado = 'CARTEL';
cartelTimer = CARTEL_DURACION;
mostrarCartelNivel(NIVELES[nivelIdx].desc);
resetearPosicionJugador();
actualizarHUD();
}
return;
}
if (estado !== 'JUGANDO') return;
const cfg = NIVELES[nivelIdx];
fraseTimer++;
if (fraseTimer >= fraseDuracionActual) {
if (fraseEstado === 'HABLANDO') {
fraseEstado = 'SILENCIO';
fraseDuracionActual = Math.floor(120 + Math.random() * 150);
fraseTimer = 0;
actualizarSubtituloMovil();
} else {
obtenerSiguienteFrase();
}
}
spawnTimer++;
if (spawnTimer >= cfg.intervalo) {
lanzarProyectil();
spawnTimer = 0;
}
if (keys['ArrowLeft'] || keys['KeyA']) player.vx = -player.speed;
else if (keys['ArrowRight'] || keys['KeyD']) player.vx = player.speed;
else player.vx = 0;
let enEscalera = false;
for (let esc of escaleras) {
const cx = player.x + player.w / 2;
if (Math.abs(cx - (esc.x + 14)) < 18 && player.y + player.h >= esc.yTop && player.y + player.h <= esc.yBot + 8) {
enEscalera = true;
if (keys['ArrowUp'] || keys['KeyW']) {
player.onLadder = true;
player.vy = -3.2;
} else if (keys['ArrowDown'] || keys['KeyS']) {
player.onLadder = true;
player.vy = 3.2;
} else if (player.onLadder) {
player.vy = 0;
}
break;
}
}
if (!enEscalera) player.onLadder = false;
if (keys['Space'] && player.onGround && !player.onLadder) {
player.vy = player.jumpPower;
player.onGround = false;
}
if (!player.onLadder) player.vy += 0.45;
player.x += player.vx;
player.y += player.vy;
if (player.x < 20) player.x = 20;
if (player.x + player.w > 740) player.x = 740 - player.w;
player.onGround = false;
if (!player.onLadder && player.vy >= 0) {
for (let plat of plataformas) {
if (player.x + player.w - 4 > plat.x && player.x + 4 < plat.x + plat.w) {
const prevBottom = player.y + player.h - player.vy;
const currBottom = player.y + player.h;
if (prevBottom <= plat.y + 6 && currBottom >= plat.y) {
player.y = plat.y - player.h;
player.vy = 0;
player.onGround = true;
}
}
}
}
for (let i = proyectiles.length - 1; i >= 0; i--) {
let p = proyectiles[i];
p.vy += 0.42;
p.x += p.vx;
p.y += p.vy;
for (let plat of plataformas) {
if (p.x + p.w > plat.x && p.x < plat.x + plat.w) {
const prevB = p.y + p.h - p.vy;
const currB = p.y + p.h;
if (prevB <= plat.y + 8 && currB >= plat.y) {
p.y = plat.y - p.h;
p.vy = 0;
}
}
}
if (p.x <= 20 && p.y >= 460) {
proyectiles.splice(i, 1);
continue;
}
if (p.x <= 20) { p.x = 20; p.vx = Math.abs(p.vx); }
if (p.x + p.w >= 740) { p.x = 740 - p.w; p.vx = -Math.abs(p.vx); }
if (!p.puntuado && !player.onGround && Math.abs((player.x + player.w/2) - (p.x + p.w/2)) < 25 && player.y + player.h < p.y) {
p.puntuado = true;
score += 100;
actualizarHUD();
}
if (player.x + 4 < p.x + p.w - 3 && player.x + player.w - 4 > p.x + 3 &&
player.y + 4 < p.y + p.h - 3 && player.y + player.h - 4 > p.y + 3) {
lives--;
actualizarHUD();
if (lives <= 0) {
estado = 'GAMEOVER';
document.getElementById('hud-msg').textContent = 'GAME OVER — APRETÁ REINICIAR';
} else {
resetearPosicionJugador();
}
return;
}
if (p.y > 530) proyectiles.splice(i, 1);
}
if (player.x + player.w > meta.x && player.x < meta.x + meta.w &&
player.y + player.h > meta.y && player.y < meta.y + meta.h) {
score += 500;
actualizarHUD();
if (nivelIdx < 3) {
estado = 'TRANSICION';
transicionTimer = 90;
} else {
estado = 'VICTORIA_FINAL';
inicializarPapelitos();
document.getElementById('hud-msg').textContent = '¡VICTORIA NACIONAL! EL GENERAL EN EL BALCÓN';
mostrarCajaCompartirVictoria();
}
}
}
function dibujarGloboBunker(x, y, color) {
ctx.fillStyle = color;
ctx.fillRect(x + 3, y, 10, 12);
ctx.fillRect(x + 1, y + 2, 14, 8);
ctx.fillRect(x + 6, y + 12, 4, 2);
ctx.strokeStyle = 'rgba(255,255,255,0.25)';
ctx.lineWidth = 1;
ctx.beginPath();
ctx.moveTo(x + 8, y + 14);
ctx.lineTo(x + 8, y + 34);
ctx.stroke();
}
function dibujarBusto(x, y, tipo) {
ctx.fillStyle = '#4b5563';
ctx.fillRect(x + 4, y + 36, 28, 22);
ctx.fillStyle = '#6b7280';
ctx.fillRect(x + 2, y + 54, 32, 4);
ctx.fillStyle = '#9ca3af';
ctx.fillRect(x + 6, y + 24, 24, 12);
ctx.fillStyle = '#d1d5db';
ctx.fillRect(x + 10, y + 8, 16, 16);
if (tipo === 'lenin') {
ctx.fillStyle = '#6b7280';
ctx.fillRect(x + 9, y + 12, 2, 5);
ctx.fillRect(x + 25, y + 12, 2, 5);
ctx.fillRect(x + 14, y + 21, 8, 5);
} else {
ctx.fillStyle = '#4b5563';
ctx.fillRect(x + 9, y + 4, 18, 6);
ctx.fillRect(x + 12, y + 13, 4, 3);
ctx.fillRect(x + 20, y + 13, 4, 3);
ctx.fillRect(x + 15, y + 21, 6, 6);
}
}
function dibujarPolicia(x, y) {
ctx.fillStyle = '#1e3a8a';
ctx.fillRect(x + 8, y + 2, 16, 8);
ctx.fillStyle = '#93c5fd';
ctx.fillRect(x + 10, y + 8, 12, 4);
ctx.fillStyle = '#172554';
ctx.fillRect(x + 6, y + 13, 20, 22);
ctx.fillRect(x + 8, y + 35, 6, 15);
ctx.fillRect(x + 18, y + 35, 6, 15);
ctx.fillStyle = 'rgba(147, 197, 253, 0.35)';
ctx.fillRect(x + 20, y + 10, 12, 34);
ctx.strokeStyle = '#60a5fa';
ctx.lineWidth = 1.5;
ctx.strokeRect(x + 20, y + 10, 12, 34);
}
function dibujarTrump(x, y) {
ctx.fillStyle = '#1e293b'; ctx.fillRect(x + 6, y + 15, 22, 35);
ctx.fillStyle = '#dc2626'; ctx.fillRect(x + 15, y + 16, 4, 18);
ctx.fillStyle = '#fdba74'; ctx.fillRect(x + 9, y + 4, 16, 11);
ctx.fillStyle = '#fde047'; ctx.fillRect(x + 7, y, 20, 5);
}
function dibujarNetanyahu(x, y) {
ctx.fillStyle = '#111827'; ctx.fillRect(x + 6, y + 15, 22, 35);
ctx.fillStyle = '#3b82f6'; ctx.fillRect(x + 15, y + 16, 4, 15);
ctx.fillStyle = '#f3c6a5'; ctx.fillRect(x + 9, y + 4, 16, 11);
ctx.fillStyle = '#9ca3af'; ctx.fillRect(x + 8, y + 1, 18, 4);
}
function dibujarGloboDialogo(texto) {
const esMovil = window.innerWidth <= 850;
ctx.font = esMovil ? 'bold 13px Courier New' : 'bold 11px Courier New';
const paddingX = esMovil ? 12 : 10;
const textW = ctx.measureText(texto).width;
const boxW = Math.min(500, Math.max(120, textW + paddingX * 2));
const boxH = esMovil ? 30 : 26;
const bx = boss.x + 20;
const by = esMovil ? boss.y - 38 : boss.y - 34;
ctx.fillStyle = '#f2ebe1';
ctx.fillRect(bx, by, boxW, boxH);
ctx.strokeStyle = '#14110f';
ctx.lineWidth = 2;
ctx.strokeRect(bx, by, boxW, boxH);
ctx.fillStyle = '#f2ebe1';
ctx.beginPath();
ctx.moveTo(bx + 10, by + boxH);
ctx.lineTo(bx + 6, by + boxH + 7);
ctx.lineTo(bx + 18, by + boxH);
ctx.fill();
ctx.fillStyle = '#14110f';
ctx.fillText(texto, bx + paddingX, by + (esMovil ? 20 : 17), boxW - paddingX * 2);
}
function dibujarFondoTematico() {
if (nivelIdx === 0) {
ctx.fillStyle = '#18150c';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#facc15';
ctx.beginPath();
ctx.arc(380, 275, 52, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = '#18150c';
ctx.font = 'bold 26px Courier New';
ctx.textAlign = 'center';
ctx.fillText('PRO', 380, 284);
ctx.textAlign = 'left';
dibujarGloboBunker(110, 155, '#facc15');
dibujarGloboBunker(135, 168, '#6ab7d6');
dibujarGloboBunker(640, 155, '#f2ebe1');
dibujarGloboBunker(668, 165, '#facc15');
dibujarGloboBunker(280, 335, '#facc15');
dibujarGloboBunker(485, 335, '#6ab7d6');
} else if (nivelIdx === 1) {
ctx.fillStyle = '#1f0b0b';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#facc15';
ctx.font = 'bold 46px Courier New';
ctx.textAlign = 'center';
ctx.fillText('☭', 380, 286);
ctx.textAlign = 'left';
dibujarBusto(245, 247, 'lenin');
dibujarBusto(485, 247, 'trotsky');
} else if (nivelIdx === 2) {
ctx.fillStyle = '#0b101d';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
ctx.fillRect(180, 215, 200, 90);
ctx.fillStyle = 'rgba(220, 38, 38, 0.22)';
ctx.fillRect(380, 215, 200, 90);
ctx.strokeStyle = '#60a5fa';
ctx.lineWidth = 2;
ctx.strokeRect(230, 228, 300, 68);
ctx.fillStyle = '#93c5fd';
ctx.font = 'bold 15px Courier New';
ctx.textAlign = 'center';
ctx.fillText('MINISTERIO DE SEGURIDAD', 380, 258);
ctx.fillStyle = '#f87171';
ctx.font = 'bold 11px Courier New';
ctx.fillText('PROTOCOLO ANTI-PIQUETE', 380, 282);
ctx.textAlign = 'left';
dibujarPolicia(270, 345);
dibujarPolicia(455, 345);
} else {
ctx.fillStyle = '#120e1c';
ctx.fillRect(0, 0, canvas.width, canvas.height);
const kx = 195, ky = 75;
ctx.fillStyle = '#1e1b4b'; ctx.fillRect(kx + 6, ky + 14, 18, 36);
ctx.fillStyle = '#f3c6a5'; ctx.fillRect(kx + 8, ky + 3, 14, 11);
ctx.fillStyle = '#fde047'; ctx.fillRect(kx + 5, ky, 20, 22);
ctx.fillStyle = '#f3c6a5'; ctx.fillRect(kx + 9, ky + 4, 12, 10);
const cx = 230, cy = 97;
ctx.fillStyle = '#d97706';
ctx.fillRect(cx, cy + 8, 26, 13);
ctx.fillRect(cx + 20, cy + 1, 11, 11);
ctx.fillRect(cx + 2, cy + 21, 4, 7);
ctx.fillRect(cx + 20, cy + 21, 4, 7);
dibujarTrump(285, 255);
dibujarNetanyahu(435, 255);
}
ctx.fillStyle = '#e8a838';
ctx.beginPath();
ctx.arc(65, 52, 22, 0, Math.PI * 2);
ctx.fill();
for (let plat of plataformas) {
ctx.fillStyle = '#6ab7d6'; ctx.fillRect(plat.x, plat.y, plat.w, 5);
ctx.fillStyle = '#f2ebe1'; ctx.fillRect(plat.x, plat.y + 5, plat.w, 4);
ctx.fillStyle = '#6ab7d6'; ctx.fillRect(plat.x, plat.y + 9, plat.w, 5);
}
ctx.fillStyle = '#e8a838';
for (let esc of escaleras) {
ctx.fillRect(esc.x, esc.yTop, 4, esc.yBot - esc.yTop);
ctx.fillRect(esc.x + 24, esc.yTop, 4, esc.yBot - esc.yTop);
for (let y = esc.yTop + 10; y < esc.yBot; y += 14) {
ctx.fillRect(esc.x, y, 28, 3);
}
}
}
function dibujarPeron(x, y, brazosArriba) {
ctx.fillStyle = '#1b365d';
ctx.fillRect(x + 6, y + 26, 6, 14);
ctx.fillRect(x + 14, y + 26, 6, 14);
ctx.fillStyle = '#090909';
ctx.fillRect(x + 4, y + 37, 8, 3);
ctx.fillRect(x + 14, y + 37, 8, 3);
ctx.fillStyle = '#23477a';
ctx.fillRect(x + 4, y + 13, 18, 15);
ctx.fillStyle = '#f2ebe1';
ctx.fillRect(x + 11, y + 13, 4, 8);
ctx.fillStyle = '#111';
ctx.fillRect(x + 12, y + 14, 2, 7);
ctx.fillStyle = '#23477a';
if (brazosArriba) {
ctx.fillRect(x - 1, y + 2, 5, 14);
ctx.fillRect(x + 22, y + 2, 5, 14);
ctx.fillStyle = '#f1c29b';
ctx.fillRect(x - 1, y - 2, 5, 4);
ctx.fillRect(x + 22, y - 2, 5, 4);
} else {
ctx.fillRect(x + 1, y + 14, 4, 11);
ctx.fillRect(x + 21, y + 14, 4, 11);
}
ctx.fillStyle = '#f1c29b';
ctx.fillRect(x + 7, y + 3, 12, 10);
ctx.fillStyle = '#1a1a1a';
ctx.fillRect(x + 7, y, 12, 4);
ctx.fillStyle = '#cfd6de';
ctx.fillRect(x + 6, y + 3, 2, 4);
ctx.fillRect(x + 18, y + 3, 2, 4);
ctx.fillStyle = '#ffffff';
ctx.fillRect(x + 10, y + 10, 6, 2);
}
function dibujarJefe() {
const x = boss.x, y = boss.y;
if (nivelIdx === 0) {
ctx.fillStyle = '#1f2937'; ctx.fillRect(x + 8, y + 32, 18, 20);
ctx.fillStyle = '#7dd3fc'; ctx.fillRect(x + 5, y + 14, 24, 19);
ctx.fillStyle = '#f3c6a5'; ctx.fillRect(x + 9, y + 3, 16, 12);
ctx.fillStyle = '#3b2f2f'; ctx.fillRect(x + 8, y, 18, 4);
ctx.fillStyle = '#38bdf8'; ctx.fillRect(x + 12, y + 7, 3, 2); ctx.fillRect(x + 19, y + 7, 3, 2);
} else if (nivelIdx === 1) {
ctx.fillStyle = '#111827'; ctx.fillRect(x + 8, y + 33, 18, 19);
ctx.fillStyle = '#dc2626'; ctx.fillRect(x + 7, y + 14, 20, 19);
ctx.fillStyle = '#f3c6a5';
ctx.fillRect(x + 27, y - 4, 4, 20);
ctx.fillRect(x + 26, y - 7, 6, 5);
ctx.fillStyle = '#facc15';
ctx.fillRect(x + 6, y + 1, 22, 16);
ctx.fillStyle = '#f3c6a5';
ctx.fillRect(x + 10, y + 4, 14, 10);
ctx.fillStyle = '#eab308';
ctx.fillRect(x + 10, y + 2, 14, 3);
} else if (nivelIdx === 2) {
ctx.fillStyle = '#1e293b'; ctx.fillRect(x + 8, y + 32, 18, 20);
ctx.fillStyle = '#881337'; ctx.fillRect(x + 5, y + 14, 24, 19);
ctx.fillStyle = '#f3c6a5'; ctx.fillRect(x + 9, y + 3, 16, 12);
ctx.fillStyle = '#6b2d26'; ctx.fillRect(x + 7, y, 20, 9);
ctx.fillStyle = '#f3c6a5'; ctx.fillRect(x + 10, y + 4, 14, 9);
} else {
ctx.fillStyle = '#111'; ctx.fillRect(x + 8, y + 32, 18, 20);
ctx.fillStyle = '#1c1917'; ctx.fillRect(x + 4, y + 14, 26, 19);
ctx.fillStyle = '#f3c6a5'; ctx.fillRect(x + 9, y + 4, 16, 11);
ctx.fillStyle = '#3b2416';
ctx.fillRect(x + 5, y - 2, 24, 7);
ctx.fillRect(x + 6, y + 4, 4, 10);
ctx.fillRect(x + 24, y + 4, 4, 10);
}
if (fraseEstado === 'HABLANDO') {
const fraseActual = NIVELES[nivelIdx].frases[fraseIdx];
dibujarGloboDialogo(fraseActual);
}
}
function dibujarMeta() {
const x = meta.x, y = meta.y;
if (nivelIdx < 3) {
ctx.fillStyle = '#6ab7d6'; ctx.fillRect(x + 2, y + 2, 58, 58);
ctx.fillStyle = '#f2ebe1'; ctx.fillRect(x + 2, y + 2, 8, 58);
ctx.strokeStyle = '#e8a838'; ctx.lineWidth = 2;
ctx.strokeRect(x + 10, y + 5, 47, 52);
ctx.fillStyle = '#14110f'; ctx.font = 'bold 8px Courier New';
ctx.fillText('LA', x + 16, y + 20);
ctx.fillText('COMUNIDAD', x + 13, y + 32);
ctx.fillText('ORGANIZADA', x + 12, y + 44);
} else {
ctx.fillStyle = '#e8a838'; ctx.fillRect(x + 8, y + 10, 38, 34);
ctx.fillStyle = '#991b1b'; ctx.fillRect(x + 12, y + 14, 30, 26);
ctx.fillStyle = '#e8a838';
ctx.fillRect(x + 4, y + 36, 46, 10);
ctx.fillRect(x + 8, y + 46, 6, 14);
ctx.fillRect(x + 40, y + 46, 6, 14);
}
}
function dibujarProyectiles() {
for (let p of proyectiles) {
if (p.tipo === 0) {
ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
ctx.beginPath();
ctx.moveTo(p.x + 4, p.y + 4);
ctx.lineTo(p.x + 12, p.y + 18);
ctx.lineTo(p.x + 26, p.y + 18);
ctx.stroke();
} else if (p.tipo === 1) {
ctx.fillStyle = '#dc2626'; ctx.fillRect(p.x + 4, p.y + 2, 20, 22);
ctx.fillStyle = '#facc15'; ctx.font = 'bold 11px Courier New';
ctx.fillText('☭', p.x + 8, p.y + 17);
} else if (p.tipo === 2) {
ctx.fillStyle = '#14532d'; ctx.fillRect(p.x + 9, p.y + 8, 12, 16);
ctx.fillRect(p.x + 12, p.y + 2, 6, 6);
ctx.fillStyle = '#991b1b'; ctx.fillRect(p.x + 10, p.y + 12, 10, 7);
} else {
ctx.fillStyle = '#f8fafc';
ctx.fillRect(p.x + 3, p.y + 4, 22, 10);
ctx.fillRect(p.x + 6, p.y + 14, 16, 6);
ctx.fillStyle = '#38bdf8';
ctx.fillRect(p.x + 1, p.y + 5, 4, 4);
ctx.fillRect(p.x + 23, p.y + 5, 4, 4);
}
}
}
function dibujarPantallaVictoriaBalcon() {
ctx.fillStyle = '#0d1520'; ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#d98a8c'; ctx.fillRect(140, 140, 480, 380);
ctx.fillStyle = '#b86b6d'; ctx.fillRect(140, 130, 480, 16);
ctx.fillStyle = '#2b1d1e';
ctx.fillRect(190, 200, 60, 90);
ctx.fillRect(510, 200, 60, 90);
ctx.fillRect(330, 190, 100, 110);
ctx.fillStyle = '#6ab7d6'; ctx.fillRect(265, 195, 45, 9);
ctx.fillStyle = '#f2ebe1'; ctx.fillRect(265, 204, 45, 9);
ctx.fillStyle = '#6ab7d6'; ctx.fillRect(265, 213, 45, 9);
ctx.fillStyle = '#6ab7d6'; ctx.fillRect(450, 195, 45, 9);
ctx.fillStyle = '#f2ebe1'; ctx.fillRect(450, 204, 45, 9);
ctx.fillStyle = '#6ab7d6'; ctx.fillRect(450, 213, 45, 9);
dibujarPeron(367, 252, true);
ctx.fillStyle = '#f2ebe1'; ctx.fillRect(310, 286, 140, 24);
ctx.strokeStyle = '#e8a838'; ctx.lineWidth = 2;
ctx.strokeRect(310, 286, 140, 24);
ctx.fillStyle = 'rgba(20, 17, 15, 0.88)';
ctx.fillRect(110, 30, 540, 82);
ctx.strokeStyle = '#e8a838';
ctx.strokeRect(110, 30, 540, 82);
ctx.fillStyle = '#e8a838';
ctx.font = 'bold 20px Courier New';
ctx.textAlign = 'center';
ctx.fillText('¡SOBERANÍA NACIONAL CONQUISTADA!', 380, 62);
ctx.fillStyle = '#6ab7d6';
ctx.font = 'bold 14px Courier New';
ctx.fillText('EL CONDUCTOR EN EL BALCÓN // PUNTOS: ' + score, 380, 90);
ctx.textAlign = 'left';
actualizarYDibujarPapelitos();
}
function loop() {
actualizarJuego();
if (estado === 'VICTORIA_FINAL') {
dibujarPantallaVictoriaBalcon();
} else {
dibujarFondoTematico();
dibujarMeta();
dibujarJefe();
dibujarPeron(player.x, player.y, false);
dibujarProyectiles();
if (estado === 'TRANSICION') {
ctx.fillStyle = 'rgba(20, 17, 15, 0.88)';
ctx.fillRect(140, 190, 480, 120);
ctx.strokeStyle = '#6ab7d6';
ctx.strokeRect(140, 190, 480, 120);
ctx.fillStyle = '#e8a838';
ctx.font = 'bold 20px Courier New';
ctx.textAlign = 'center';
ctx.fillText('¡NIVEL ' + (nivelIdx + 1) + ' SUPERADO!', 380, 238);
ctx.fillStyle = '#f2ebe1';
ctx.font = '14px Courier New';
ctx.fillText('PREPARANDO SIGUIENTE ETAPA...', 380, 272);
ctx.textAlign = 'left';
} else if (estado === 'GAMEOVER') {
ctx.fillStyle = 'rgba(20, 17, 15, 0.88)';
ctx.fillRect(140, 190, 480, 120);
ctx.strokeStyle = '#dc2626';
ctx.strokeRect(140, 190, 480, 120);
ctx.fillStyle = '#dc2626';
ctx.font = 'bold 24px Courier New';
ctx.textAlign = 'center';
ctx.fillText('FIN DE LA PARTIDA', 380, 238);
ctx.fillStyle = '#f2ebe1';
ctx.font = '14px Courier New';
ctx.fillText('PRESIONÁ "REINICIAR" ARRIBA', 380, 272);
ctx.textAlign = 'left';
}
}
requestAnimationFrame(loop);
}
actualizarHUD();
loop();
(function() {
var iframe = document.getElementById('sc-widget');
if (!iframe) return;
var dom = atob('dy5zb3VuZGNsb3VkLmNvbQ==');
var tema = atob('aHR0cHM6Ly9zb3VuZGNsb3VkLmNvbS9mbG9yZXNhcnVsZXMvbWFyY2hhLXBlcm9uaXN0YS04LWJpdA==');
iframe.src = 'https://' + dom + '/player/?url=' + encodeURIComponent(tema) + '&color=%23e8a838&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false';
var s = document.createElement('script');
s.src = 'https://' + dom + '/player/api.js';
s.onload = function() {
if (window.SC) {
scWidget = SC.Widget(iframe);
function activarYReproducir() {
if (typeof reproducirAlCargarSC !== 'undefined' && reproducirAlCargarSC) {
try {
scWidget.play();
} catch (e) {}
}
}
scWidget.bind(SC.Widget.Events.READY, activarYReproducir);
setTimeout(activarYReproducir, 600);
setTimeout(activarYReproducir, 1500);
scWidget.bind(SC.Widget.Events.PLAY, function() {
scPlaying = true;
var b = document.getElementById('btn-toggle-sc');
if (b) b.textContent = '❚❚ FRENAR MARCHA';
});
scWidget.bind(SC.Widget.Events.PAUSE, function() {
scPlaying = false;
var b = document.getElementById('btn-toggle-sc');
if (b) b.textContent = '▶ REANUDAR MARCHA';
});
scWidget.bind(SC.Widget.Events.FINISH, function() {
scWidget.seekTo(0);
scWidget.play();
});
}
};
document.body.appendChild(s);
})();
// ¡Viva Perón!