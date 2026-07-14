/*
 * 배터리규격 — 메인 앱 (차종별 배터리 규격 조회 + 교체 시기 D-day)
 * 순수 정적 · Vanilla ES module · 서버 전송 없음.
 */
import { computeDday, ddayLabel, todayISO } from './dday.js';

var state = { makers: [], cars: [], byMaker: {}, byId: {}, disclaimerShort: '' };

/* ---------- 데이터 로드 ---------- */
async function loadCars() {
  var res = await fetch('./data/cars.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error('cars.json load failed: ' + res.status);
  var data = await res.json();
  state.makers = Array.isArray(data.makers) ? data.makers : [];
  state.cars = Array.isArray(data.cars) ? data.cars : [];
  state.terms = Array.isArray(data.terms) ? data.terms : [];
  state.disclaimerShort = data.disclaimerShort || '';
  state.byMaker = {};
  state.byId = {};
  state.cars.forEach(function (c) {
    state.byId[c.id] = c;
    (state.byMaker[c.maker] = state.byMaker[c.maker] || []).push(c);
  });
}

/* ---------- 유틸 ---------- */
function el(tag, attrs, children) {
  var e = document.createElement(tag);
  if (attrs) Object.keys(attrs).forEach(function (k) {
    if (k === 'class') e.className = attrs[k];
    else if (k === 'text') e.textContent = attrs[k];
    else if (k === 'html') e.innerHTML = attrs[k];
    else e.setAttribute(k, attrs[k]);
  });
  (children || []).forEach(function (c) { if (c) e.appendChild(c); });
  return e;
}
function makerName(key) {
  var m = state.makers.find(function (x) { return x.key === key; });
  return m ? (m.icon + ' ' + m.name) : key;
}

/* ---------- 규격 조회 ---------- */
var els = {};
function initLookup() {
  els.maker = document.getElementById('lk-maker');
  els.model = document.getElementById('lk-model');
  els.modelWrap = document.getElementById('lk-model-wrap');
  els.btn = document.getElementById('lk-btn');
  els.result = document.getElementById('lk-result');

  // 제조사 채우기
  var frag = document.createDocumentFragment();
  frag.appendChild(el('option', { value: '', text: '제조사를 선택하세요' }));
  state.makers.forEach(function (m) {
    frag.appendChild(el('option', { value: m.key, text: m.icon + ' ' + m.name }));
  });
  els.maker.innerHTML = '';
  els.maker.appendChild(frag);

  els.maker.addEventListener('change', onMakerChange);
  els.model.addEventListener('change', function () { els.result.classList.remove('show'); });
  els.btn.addEventListener('click', runLookup);
}

function onMakerChange() {
  var cars = state.byMaker[els.maker.value] || [];
  els.model.innerHTML = '';
  if (!cars.length) {
    els.modelWrap.style.display = 'none';
    els.result.classList.remove('show');
    return;
  }
  els.model.appendChild(el('option', { value: '', text: '차종을 선택하세요' }));
  cars.forEach(function (c) {
    els.model.appendChild(el('option', { value: c.id, text: c.model + ' · ' + c.variant }));
  });
  els.modelWrap.style.display = '';
  els.result.classList.remove('show');
}

function specRow(k, v, strong) {
  return el('div', { class: 'spec-row' }, [
    el('div', { class: 'spec-k', text: k }),
    el('div', { class: 'spec-v' + (strong ? ' strong' : ''), text: v })
  ]);
}

function runLookup() {
  var c = state.byId[els.model.value];
  if (!c) { els.model.focus(); return; }
  renderSpec(c);
}

function renderSpec(c) {
  var box = els.result;
  box.innerHTML = '';
  var buyLink = window.coupangLinkFor ? window.coupangLinkFor(c.agm ? 'agm' : 'rocket') : '#';

  box.appendChild(el('div', { class: 'spec-head' }, [
    el('div', { class: 'spec-title', text: makerName(c.maker) + ' ' + c.model }),
    el('div', { class: 'spec-variant', text: c.variant }),
    c.agm ? el('span', { class: 'badge soon', text: 'AGM/EFB 필요' }) : null
  ]));

  box.appendChild(el('div', { class: 'spec-grid' }, [
    specRow('규격 코드', c.code, true),
    specRow('규격 표준', c.standard),
    specRow('용량', c.capacity, true),
    specRow('단자 방향', c.terminal, true),
    specRow('CCA(냉간시동)', c.cca),
    specRow('폼팩터', c.formFactor)
  ]));

  if (c.note) box.appendChild(el('p', { class: 'spec-note', text: 'ℹ️ ' + c.note }));

  box.appendChild(el('p', { class: 'spec-warn', html:
    '⚠️ <strong>구매 전 반드시 현재 장착된 배터리 라벨의 규격을 확인하세요.</strong> ' +
    (state.disclaimerShort || '표시 규격은 연식·트림·옵션에 따라 달라질 수 있는 일반 기준입니다.') }));

  box.appendChild(el('p', { class: 'ad-notice', html:
    '📢 아래 <strong>‘구매하기’</strong> 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.' }));

  box.appendChild(el('div', { class: 'btn-row' }, [
    el('a', { class: 'btn btn-buy', href: buyLink, target: '_blank', rel: 'sponsored noopener', referrerpolicy: 'unsafe-url',
      text: '🔋 호환 배터리 구매하기' })
  ]));

  box.classList.add('show');
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ---------- 용어 해설표 ---------- */
function renderTerms() {
  var wrap = document.getElementById('terms-body');
  if (!wrap || !state.terms) return;
  var list = el('div', { class: 'terms-list' });
  state.terms.forEach(function (t) {
    list.appendChild(el('div', { class: 'term-card' }, [
      el('div', { class: 'term-h' }, [
        el('span', { class: 'term-icon', text: t.icon || '📘' }),
        el('span', { class: 'term-name', text: t.term })
      ]),
      el('p', { class: 'term-desc', text: t.desc })
    ]));
  });
  wrap.innerHTML = '';
  wrap.appendChild(list);
}

/* ---------- 교체 시기 D-day (선택 기능) ---------- */
function initDday() {
  var dateEl = document.getElementById('dd-date');
  var yearsEl = document.getElementById('dd-years');
  var btn = document.getElementById('dd-btn');
  var out = document.getElementById('dd-result');
  if (!dateEl || !btn) return;

  dateEl.max = todayISO();

  btn.addEventListener('click', function () {
    var years = parseInt(yearsEl.value || '4', 10);
    var cycleDays = Math.round((isFinite(years) && years > 0 ? years : 4) * 365);
    var r = computeDday(dateEl.value, cycleDays);
    out.innerHTML = '';
    if (!r.ok) {
      out.appendChild(el('p', { class: 'dd-err', text: r.error }));
      out.classList.add('show');
      return;
    }
    out.appendChild(el('div', { class: 'dday-hero' }, [
      el('div', { class: 'label', text: '권장 교체 주기 ' + years + '년 기준' }),
      el('div', { class: 'dday-big ' + r.status, text: ddayLabel(r.remaining) }),
      el('div', { class: 'dday-sub', text:
        r.remaining < 0 ? ('권장 교체 시점이 ' + Math.abs(r.remaining) + '일 지났어요. 배터리 상태 점검을 권장합니다.')
        : r.remaining === 0 ? '오늘이 권장 교체 시점입니다.'
        : ('다음 교체 권장일까지 ' + r.remaining + '일 남았습니다. (다음 권장일 ' + r.nextISO + ')') })
    ]));
    out.appendChild(el('p', { class: 'dd-note', text:
      '※ 배터리 수명은 주행 습관·기후·전장 부하에 따라 달라집니다. 시동이 늦거나 겨울철 시동이 약하면 주기와 무관하게 전압·CCA 점검을 받으세요.' }));
    out.classList.add('show');
  });
}

/* ---------- 부트 ---------- */
(async function boot() {
  try {
    await loadCars();
    initLookup();
    renderTerms();
    initDday();
  } catch (err) {
    console.error(err);
    var box = document.getElementById('lk-result');
    if (box) {
      box.classList.add('show');
      box.innerHTML = '<p style="color:var(--bad)">차종 데이터를 불러오지 못했습니다. 새로고침 해주세요.</p>';
    }
  }
})();
