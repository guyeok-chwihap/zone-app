/**
 * 구역 취합 · 설치용 앱 껍데기
 * 구글 웹앱을 화면 가득 띄우고, 설치할 수 있는 기기에서는 [설치] 버튼을 보여 준다.
 *   안드로이드 크롬 · PC 크롬: [설치] → 확인 한 번이면 앱으로 설치
 *   아이폰 사파리: 공유 → 홈 화면에 추가 (사파리는 설치 버튼을 막아 두어서 안내만 보여 줌)
 */
const WEB_APP = 'https://script.google.com/macros/s/AKfycbyR_A-069KO1QhUF4ghxWJ2sZM6Hg44BMD2ytGbsJFHN9z88sNL2wu8rVvdM-iUe3Hf/exec';

const $ = (id) => document.getElementById(id);
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** 웹앱 띄우기. app=1 이면 웹앱 쪽 "앱으로 설치" 버튼이 숨는다. */
function openWebApp() {
  const params = new URLSearchParams(document.body.dataset.params || '');
  params.set('app', '1');
  $('app').src = `${WEB_APP}?${params}`;
}

function showBar(html) {
  $('barText').innerHTML = html;
  $('bar').hidden = false;
}

/** 설치 버튼 (크롬이 설치할 수 있다고 알려 줄 때만) */
function setUpInstall() {
  if (isInstalled()) return;
  let prompt = null;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    prompt = e;
    $('barBtn').hidden = false;
    showBar('📲 앱으로 설치하면 바로 열 수 있어요.');
  });
  $('barBtn').onclick = async () => {
    if (!prompt) return;
    prompt.prompt();
    await prompt.userChoice;
    prompt = null;
    $('bar').hidden = true;
  };
  addEventListener('appinstalled', () => { $('bar').hidden = true; });
  if (isIos()) showBar('📲 아래 <b>공유</b> → <b>홈 화면에 추가</b>를 누르면 앱으로 설치돼요.');
}

$('barClose').onclick = () => { $('bar').hidden = true; };
if ('serviceWorker' in navigator) navigator.serviceWorker.register(document.body.dataset.sw || 'sw.js');
openWebApp();
setUpInstall();
