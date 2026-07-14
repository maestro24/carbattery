/*
 * 배터리규격 — 쿠팡 파트너스 상품 CTA 설정
 * ------------------------------------------------------------------
 * 기본값은 로켓 자동차용품 카테고리 추적 딥링크(fnEjrMTPIi, trackingCode AF8748009).
 * 배터리 브랜드/규격별 전용 딥링크를 만들려면:
 *   1) 쿠팡 파트너스(partners.coupang.com)에서 해당 상품/검색 페이지의 "딥링크" 생성
 *   2) 발급된 https://link.coupang.com/a/XXXXXX 주소를 아래 값에 붙여넣기 (null → 기본값 사용)
 * ※ 존재하지 않는 /a/XXXX 코드를 임의로 지어내지 말 것. 반드시 파트너스에서 발급받은 실제 링크만 사용.
 *
 * "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다." (고지문 필수)
 */
(function () {
  var DEFAULT = 'https://link.coupang.com/a/fnEjrMTPIi'; // 로켓 자동차용품 카테고리 추적 딥링크

  // 배터리 브랜드키 → 전용 딥링크 (미설정 시 null → 기본값 사용). TODO: 파트너스 딥링크로 교체.
  var LINKS = {
    _default: DEFAULT,
    rocket: null,  // TODO: 로케트(Rocket) 배터리
    delkor: null,  // TODO: 델코(Delkor) 배터리
    atlas: null,   // TODO: 아트라스(Atlas) 배터리
    agm: null      // TODO: AGM/EFB 배터리
  };

  function linkFor(key) {
    return (key && LINKS[key]) ? LINKS[key] : LINKS._default;
  }

  // 전역 노출 (모듈/인라인 양쪽에서 사용)
  window.coupangLinkFor = linkFor;

  // data-coupang-key 를 가진 정적 CTA 링크의 href 를 설정값으로 덮어씀
  function applyStaticLinks() {
    document.querySelectorAll('a[data-coupang-key]').forEach(function (a) {
      a.href = linkFor(a.getAttribute('data-coupang-key'));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyStaticLinks);
  } else {
    applyStaticLinks();
  }
})();
