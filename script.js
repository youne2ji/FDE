(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. 수식 입력줄: 스크롤 중인 셀 참조 & 미리보기 갱신 ---------- */
  var cellRefBox = document.getElementById('cellRefBox');
  var fxPreview = document.getElementById('fxPreview');

  // 큰 단위(챕터) 트래킹용
  var chapterTargets = Array.prototype.slice.call(document.querySelectorAll('[data-cellref]'));
  // 세부 단위(개별 질문 셀) 트래킹용 — 더 정확한 참조 표시
  var qaTargets = Array.prototype.slice.call(document.querySelectorAll('.qa-row[data-ref]'));

  function setFormulaBar(ref, preview) {
    if (!cellRefBox || !fxPreview) return;
    if (cellRefBox.textContent !== ref) {
      cellRefBox.textContent = ref;
    }
    fxPreview.textContent = preview;
  }

  var lastChapterState = { ref: 'A1', preview: '개발자가 마케팅팀에 소속됐을 때' };

  if ('IntersectionObserver' in window) {
    var chapterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var ref = entry.target.getAttribute('data-cellref');
            var preview = entry.target.getAttribute('data-preview');
            lastChapterState = { ref: ref, preview: preview };
            setFormulaBar(ref, preview);
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    chapterTargets.forEach(function (el) { chapterObserver.observe(el); });

    // 수식 입력줄 갱신용 (화면 중앙에 걸린 셀을 "현재 셀"로 인식)
    var qaFormulaObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var ref = entry.target.getAttribute('data-ref');
            var qEl = entry.target.querySelector('.qa-q');
            var preview = qEl ? qEl.textContent.trim() : '';
            setFormulaBar(ref, preview);
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    qaTargets.forEach(function (el) { qaFormulaObserver.observe(el); });

    // 리빌 애니메이션용 (뷰포트 하단에 살짝만 들어와도 바로 페이드인 — 읽기 전에 미리 보이도록)
    var qaRevealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            qaRevealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.01 }
    );
    qaTargets.forEach(function (el) { qaRevealObserver.observe(el); });
  } else {
    // IntersectionObserver 미지원 환경: 모두 즉시 표시
    qaTargets.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- 2. 하단 시트 탭: 클릭 시 스크롤 + 활성 탭 동기화 ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.sheet-tabs .tab'));
  var tabSectionMap = {};
  tabs.forEach(function (tab) {
    var targetId = tab.getAttribute('data-target');
    var targetEl = document.getElementById(targetId);
    if (targetEl) tabSectionMap[targetId] = { tab: tab, el: targetEl };

    tab.addEventListener('click', function () {
      if (targetEl) {
        var offset = 64; // 수식 입력줄 높이만큼 보정
        var top = targetEl.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    });
  });

  function setActiveTab(id) {
    tabs.forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-target') === id);
    });
  }

  if ('IntersectionObserver' in window) {
    var sectionIds = Object.keys(tabSectionMap);
    var tabObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveTab(entry.target.id);
          }
        });
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0 }
    );
    sectionIds.forEach(function (id) { tabObserver.observe(tabSectionMap[id].el); });
  }
})();
