/**
 * 구역 취합 · 설치용 앱 껍데기
 * - 설치한 앱으로 열거나 컴퓨터에서 열면: 바로 구글 웹앱으로 넘어간다.
 * index.html 의 app.js / app.css 주소 끝 ?v= 숫자는 이 파일을 바꿀 때마다 올린다(휴대폰 캐시 무시용).
 * - 브라우저로 열면: 큰 [앱 설치] 버튼이 있는 첫 화면을 먼저 보여 준다.
 *   크롬 · 엣지 · 삼성 인터넷처럼 설치 창을 지원하는 브라우저는 버튼 → 확인 한 번으로 설치된다.
 *   설치 창이 없는 곳(아이폰, 파이어폭스, 카카오톡 등)은 그 브라우저에 맞는 방법을 보여 준다.
 */
const WEB_APP = 'https://script.google.com/macros/s/AKfycbyR_A-069KO1QhUF4ghxWJ2sZM6Hg44BMD2ytGbsJFHN9z88sNL2wu8rVvdM-iUe3Hf/exec';

const $ = (id) => document.getElementById(id);
const UA = navigator.userAgent;
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIos = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(UA);
const isDesktop = !isIos && !isAndroid; // 컴퓨터: 설치 화면 없이 바로 웹앱으로
const IN_APP = [[/KAKAOTALK/i, '카카오톡'], [/NAVER\(inapp/i, '네이버'], [/Instagram/, '인스타그램'],
  [/FBAN|FBAV/, '페이스북'], [/\bLine\//, '라인'], [/BAND\//, '밴드'], [/DaumApps/, '다음']]
  .find(([re]) => re.test(UA))?.[1] || '';

/**
 * 웹앱으로 넘어가기. 휴대폰 앱 안에서는 구글이 다른 페이지 속(iframe)에 웹앱 띄우기를 거부해서
 * (400 오류) 화면을 통째로 웹앱으로 옮긴다. app=1 이면 웹앱 쪽 "앱으로 설치" 버튼이 숨는다.
 */
function openWebApp() {
  const params = new URLSearchParams(document.body.dataset.params || '');
  params.set('app', '1');
  location.replace(`${WEB_APP}?${params}`);
}

/** 브라우저가 설치 확인 창을 못 띄울 때 보여 줄 방법 */
function manualSteps() {
  const here = location.href;
  if (IN_APP === '카카오톡') {
    const open = `kakaotalk://web/openExternal?url=${encodeURIComponent(here)}`;
    return `지금 <b>카카오톡</b> 안에서 열려서 설치가 안 돼요.<a class="big" href="${open}">인터넷 브라우저로 열기</a>`;
  }
  if (IN_APP && isAndroid) { // package를 정하지 않아서 휴대폰의 기본 브라우저로 열린다
    const open = `intent://${here.replace(/^https:\/\//, '')}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`;
    return `지금 <b>${IN_APP}</b> 안에서 열려서 설치가 안 돼요.<a class="big" href="${open}">인터넷 브라우저로 열기</a>`;
  }
  if (IN_APP) return `지금 <b>${IN_APP}</b> 안에서 열려서 설치가 안 돼요. 주소를 복사해 인터넷 브라우저에서 열어 주세요.`;
  if (isIos) return '<b>공유 버튼</b>(네모에 화살표, 안 보이면 <b>⋯</b> 먼저) → <b>홈 화면에 추가</b> → <b>추가</b>를 누르면 돼요. 사파리 · 크롬 · 엣지 모두 돼요.';
  if (/SamsungBrowser/.test(UA)) return '아래 <b>≡</b> 메뉴 → <b>현재 페이지 추가</b> → <b>홈 화면</b> → <b>추가</b>를 누르면 돼요.';
  if (/Firefox/.test(UA)) return '<b>⋮</b> 메뉴 → <b>앱 설치</b>(또는 <b>홈 화면에 추가</b>) → <b>추가</b>를 누르면 돼요.';
  if (isAndroid) return '브라우저 메뉴(<b>⋮</b> 또는 <b>≡</b>) → <b>앱 설치</b>(또는 <b>홈 화면에 추가</b>)를 누르면 돼요.';
  return '주소창 오른쪽 <b>설치 아이콘</b>(또는 <b>⋮</b> → <b>저장 및 공유</b> → <b>앱 설치</b>)을 누르면 돼요.';
}

function showLanding() {
  let installPrompt = null;
  $('landing').hidden = false;

  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installPrompt = e;
    $('howto').hidden = true;
  });
  addEventListener('appinstalled', () => {
    $('installBtn').hidden = true;
    $('howto').hidden = false;
    $('howto').innerHTML = '✅ 설치됐어요! 홈 화면의 <b>구역 취합</b> 아이콘으로 열어 주세요.';
  });

  $('installBtn').onclick = async () => {
    if (!installPrompt) {
      $('howto').innerHTML = manualSteps();
      $('howto').hidden = false;
      return;
    }
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
  };
  $('openWeb').onclick = (e) => { e.preventDefault(); openWebApp(); };

  // 설치 창이 없는 곳은 방법을 처음부터 보여 준다
  if (IN_APP || isIos || /Firefox/.test(UA)) {
    $('howto').innerHTML = manualSteps();
    $('howto').hidden = false;
  }
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register(document.body.dataset.sw || 'sw.js').catch(() => {});
if (isInstalled() || isDesktop) openWebApp();
else showLanding();
