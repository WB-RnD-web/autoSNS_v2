/* 유튜브 스튜디오 댓글 도우미 v4 — 좋아요 + 하트 + 추천 답글(있으면 먼저) / 띠·년생 맞춤 답글
 *
 * 쓰는 법
 *   1) 스튜디오 → 커뮤니티 → 댓글 ('응답 상태: 응답 없음' 필터 권장 — 없어도 이미 한 것은 건너뛴다)
 *   2) F12 → Console 에 이 파일을 통째로 붙여넣고 Enter (막히면 allow pasting 입력 후 다시)
 *      맨 아래 줄이 실제 실행이다. 연습(아무것도 안 누름)만 하려면  studioComments({ DRY_RUN: true })
 *   멈추기: 화면 위 초록 상태 칸을 클릭하거나, 콘솔에 window.__studioStop = true
 *
 * v4 (2026-11-19) — "너무 느리다 · 하트를 잘 안 누른다 · 추천 답글이 있는데 지나친다(특히 더 불러온 뒤)"
 *   - 빨라짐: 댓글마다 한 번만 스크롤해서 좋아요·하트·답글을 한꺼번에 한다(전엔 댓글마다 세 번씩 불러왔다).
 *     이미 다 된 댓글은 스크롤도 안 한다. 기다림: 좋아요·하트 뒤 0.4~0.9초(전 0.7~1.6초 × 2번), 답글 뒤 2.5~5초(전 5~10초).
 *   - 하트: v2 는 하트가 기본으로 꺼져 있었다(HEART_IF_NO_REPLY:false) → 부정·스팸이 아닌 댓글엔 좋아요와 하트를 같이.
 *   - 답글이 끊기던 이유 두 가지
 *       ① 답글 하나가 '올라갔는지 확인 안 됨'이면 그 뒤 답글을 전부 멈췄다 → 두 번 연속 실패할 때만 멈춘다.
 *       ② 한 번 실행에 30개 한도 → 댓글은 11개씩 불러와서 세 묶음쯤 지나면 끊겼다 → 300개.
 *   - 추천 답글: 화면의 추천 칩은 댓글 데이터의 smartReplies 로 그린다(스튜디오 코드에서 확인).
 *     목록 데이터와 화면 칸 데이터를 둘 다 본다(화면 칸은 댓글 ID 가 같을 때만 — 옆 댓글 것 섞임 방지).
 *     같은 문구는 한 번만 쓰던 걸 세 번까지(SAME_TEXT_MAX) — '감사합니다' 같은 짧은 추천이 막혀 지나치던 것.
 *
 * 그대로인 것: 좋아요·하트는 다시 누르면 취소된다 → 이미 눌린 건(데이터·버튼 둘 다 확인) 절대 안 누른다.
 *   부정·스팸은 아무것도 안 하고 '직접 볼 것' 표로. 질문·죽음/병 이야기는 좋아요·하트만 하고 답글은 사람이.
 */
window.studioComments = async function (opts = {}) {
  const C = Object.assign({
    DRY_RUN: false,           // true = 아무것도 안 누름(계획만 표로)
    LIKE: true,               // 안 누른 좋아요 누르기
    HEART: true,              // 부정 아닌 댓글에 하트도
    REPLY_SUGGESTED: true,    // 스튜디오 추천 답글이 있으면 그것부터
    REPLY_TEMPLATE: true,     // 없으면 띠·년생·순위·점수 맞춤 답글(못 읽으면 답글 안 함)
    TRUST_NUMBERS: false,     // true 면 댓글에 없는 숫자가 든 추천 문구도 쓴다
    SAME_TEXT_MAX: 3,         // 같은 답글 문구를 한 번 실행에 몇 번까지 쓸지
    MAX_LIKES: 1000,
    MAX_HEARTS: 1000,
    MAX_REPLIES: 300,         // 한 번 실행에 올릴 답글 한도
    ACT_GAP: [400, 900],      // 좋아요·하트 뒤(ms)
    REPLY_GAP: [2500, 5000],  // 답글 뒤(ms) — 너무 빠르면 스팸으로 볼 수 있어 사람 속도로
    WAIT_USER_SCROLL: 60,     // 끝에서 다음 묶음이 안 불러와지면 휠 스크롤을 기다리는 초(0 이면 안 기다림)
    NEG_EXTRA: [],            // 부정·스팸으로 볼 낱말 추가 예) ['노잼', '광고']
  }, opts);
  window.__studioStop = false;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const gap = ([a, b]) => sleep(a + Math.random() * (b - a));
  const stop = () => window.__studioStop === true;
  const T0 = Date.now();

  const L = document.querySelector('tp-yt-iron-list#iron-list');
  if (!L || !Array.isArray(L.items)) { console.warn('댓글 목록을 못 찾았어요 — 스튜디오 → 커뮤니티 → 댓글 화면에서 실행해 주세요.'); return; }
  const sec = document.querySelector('ytcp-comments-section');
  const scroller = document.querySelector('ytcp-activity-section');
  const thr = document.querySelector('iron-scroll-threshold#threshold');

  // ── 상태 칸(클릭하면 멈춤) ──
  let bar = document.getElementById('__studio_bar');
  if (!bar) { bar = document.createElement('div'); bar.id = '__studio_bar'; document.body.appendChild(bar); }
  Object.assign(bar.style, { position: 'fixed', top: '8px', left: '50%', transform: 'translateX(-50%)', zIndex: 99999, background: '#1e7e34',
    color: '#fff', padding: '8px 14px', borderRadius: '8px', font: '14px/1.4 sans-serif', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,.3)' });
  bar.onclick = () => { window.__studioStop = true; bar.textContent = '멈추는 중…'; };
  const status = (s) => { bar.textContent = (C.DRY_RUN ? '[연습] ' : '') + s + '  — 클릭하면 멈춤'; };

  // ── 데이터 읽기 ──
  const runsText = (t) => (t && (t.simpleText || (t.runs || []).map((r) => r.text).join(''))) || '';
  const heartOf = (c) => (((c.actionButtons || {}).commentActionButtonsRenderer || {}).creatorHeart || {}).creatorHeartRenderer || {};
  const smartOf = (c) => ((c && c.smartReplies) || []).map((s) => (s && (s.content || runsText(s.text))) || '')
    .map((s) => String(s).trim()).filter(Boolean);
  const info = (it) => {
    const r = (it && it.commentThreadRenderer) || {};
    const c = (r.comment && (r.comment.commentRenderer || r.comment)) || {};
    const reps = ((r.replies && r.replies.commentRepliesRenderer && r.replies.commentRepliesRenderer.contents) || [])
      .map((x) => x.commentRenderer || {});
    return { id: c.commentId, text: runsText(c.contentText).replace(/\s+/g, ' ').trim(), isLiked: c.isLiked === true || c.voteStatus === 'LIKE',
      isHearted: heartOf(c).isHearted === true, owner: !!c.authorIsChannelOwner, ownerReplied: reps.some((x) => x.authorIsChannelOwner),
      smart: smartOf(c) };
  };
  const topOf = (t) => (t && t.querySelector('ytcp-comment#comment')) || null;          // 스레드의 원댓글(답글 말고)
  const dataOf = (t) => (topOf(t) || {}).data || {};
  const threadOf = (id) => { for (const t of document.querySelectorAll('ytcp-comment-thread')) if (dataOf(t).commentId === id) return t; return null; };
  const label = (el) => ((el && el.getAttribute('aria-label')) || '');
  const likeBtn = (t) => (topOf(t) || t).querySelector('ytcp-comment-toggle-button#like-button ytcp-icon-button');
  const heartBtn = (t) => (topOf(t) || t).querySelector('ytcp-comment-creator-heart ytcp-icon-button');
  const domLiked = (t) => { const d = dataOf(t); const lb = (topOf(t) || t).querySelector('ytcp-comment-toggle-button#like-button');
    return d.isLiked === true || d.voteStatus === 'LIKE' || !!(lb && ((lb.data && lb.data.isToggled) || lb.isToggled)) || /취소|unlike/i.test(label(likeBtn(t))); };
  const domHearted = (t) => { const h = (topOf(t) || t).querySelector('ytcp-comment-creator-heart');
    return !!((h && h.data && h.data.isHearted) || heartOf(dataOf(t)).isHearted || /삭제|remove/i.test(label(heartBtn(t)))); };
  const visibleToasts = () => [...document.querySelectorAll('tp-yt-paper-toast, ytcp-toast, #toast')]
    .filter((e) => e.offsetParent !== null).map((e) => (e.innerText || '').trim()).filter(Boolean);
  const isErr = (s) => /(못했|실패|오류|문제가|다시 시도|try again|error|couldn)/i.test(s);
  async function waitFor(fn, ms = 4000, step = 100) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = fn(); if (v) return v; await sleep(step); } return fn() || null; }

  async function bring(id, hint) {                           // 가상 목록에서 그 댓글을 화면 칸으로(이미 있으면 스크롤 안 함)
    let t = threadOf(id); if (t) return t;
    const idx = hint != null && L.items[hint] && info(L.items[hint]).id === id ? hint : L.items.findIndex((it) => info(it).id === id);
    if (idx < 0) return null;
    L.scrollToIndex(idx);
    t = await waitFor(() => threadOf(id), 1500, 60);
    if (!t && scroller) { scroller.scrollTop = Math.max(0, scroller.scrollTop - 300); t = await waitFor(() => threadOf(id), 1000, 60); }
    if (!t) { L.scrollToIndex(idx); t = await waitFor(() => threadOf(id), 1500, 60); }
    if (t) await sleep(120);                                  // 칸이 새 댓글로 다 바뀔 틈
    return threadOf(id);
  }

  // ── 분류: 부정·스팸(아무것도 X) / 질문·마음 쓰이는 글(좋아요·하트 O, 답글은 직접) ──
  // ★병신(丙申)생·병신년은 간지라 욕이 아니다 · '장사 잘되게', '수익 났으면' 같은 바람 글도 있어 그런 낱말은 넣지 않는다
  const NEG_BASE = /(https?:|www\.|\.com|open\.kakao|오픈\s*채팅|카톡\s*(아이디|친구|추가|문의)|텔레그램|리딩\s*방|투자\s*방|부업|씨발|시발|ㅅㅂ|병신(?!\s*(생|년|일|월|띠|일주))|ㅂㅅ|개새|좆|존나|닥쳐|꺼져|또라이|쓰레기|사기|엉터리|거짓|구라|헛소리|미신|광고|홍보|어그로|짱깨|중국|틀렸|틀린|실망|짜증|노잼|재미없|보기\s*싫|구독\s*취소|신고)/i;
  const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const NEG = C.NEG_EXTRA.length ? new RegExp(NEG_BASE.source.slice(0, -1) + '|' + C.NEG_EXTRA.map(esc).join('|') + ')', 'i') : NEG_BASE;
  const ASK = /[?？]|(맞나요|인가요|뭔가요|어떻게|언제|왜\s|음력이|양력이|알려\s*주|궁금)/;
  // 죽음·병·슬픔 이야기엔 '축하드려요' 같은 정해진 문구가 상처가 된다 → 좋아요·하트만, 답글은 사람이
  const SAD = /(죽|돌아가|세상\s*떠|아프|아파|병원|투병|암\s|암이|암환|환자|치매|요양|수술|입원|힘들|우울|슬프|외로|눈물|장례|기일|하늘나라)/;

  // ── 답글 문구 ──
  const used = new Map();                                     // 문구 → 쓴 횟수
  const canUse = (s) => (used.get(s) || 0) < C.SAME_TEXT_MAX;
  const useText = (s) => used.set(s, (used.get(s) || 0) + 1);
  const nums = (s) => (s.match(/\d+/g) || []);
  const DDI = { 쥐: '쥐', 소: '소', 호랑이: '호랑이', 범: '호랑이', 토끼: '토끼', 용: '용', 뱀: '뱀', 말: '말', 양: '양', 원숭이: '원숭이', 닭: '닭', 탉: '닭', 개: '개', 돼지: '돼지' };
  const T = {
    ddiScore: ['{d}띠 {n}점이시네요! 오늘 하루 웃을 일 가득하세요 😊', '{d}띠 {n}점, 기분 좋은 하루 되시겠어요! 늘 건강하세요 🍀',
               '{n}점 {d}띠님 반가워요! 좋은 기운 듬뿍 받으세요 ✨', '{d}띠 {n}점 축하드려요! 오늘도 편안한 하루 보내세요 🙏',
               '{d}띠님 {n}점이면 든든하네요! 웃음 가득한 하루 되세요 😊'],
    ddiRank:  ['{d}띠 {n}{u} 축하드려요! 좋은 기운 가득 받으세요 ✨', '{n}{u} {d}띠님, 오늘 반가운 일 생기시길 바라요 😊', '{d}띠 {n}{u}네요! 기분 좋은 하루 되세요 🍀',
               '{d}띠님 {n}{u}! 오늘 하루 술술 풀리시길 바라요 🙏', '{n}{u} {d}띠님 반가워요! 늘 건강하세요 😊', '{d}띠 {n}{u}, 좋은 일만 가득하시길 빌어요 🍀'],
    yearDdi:  ['{y}년생 {d}띠님 반가워요! 오늘도 편안한 하루 보내세요 😊', '{y}년생 {d}띠님, 늘 건강하시고 좋은 일만 가득하세요 🙏',
               '{y}년생 {d}띠님 봐주셔서 감사해요! 행복한 하루 되세요 🍀'],
    year:     ['{y}년생님 반가워요! 오늘도 편안한 하루 보내세요 😊', '{y}년생님 늘 건강하시고 좋은 일만 가득하세요 🙏', '{y}년생님 봐주셔서 감사해요! 행복한 하루 되세요 🍀',
               '{y}년생님, 오늘 반가운 소식 있으시길 바라요 ✨', '{y}년생님 함께해 주셔서 고마워요! 웃음 가득한 하루 되세요 😊'],
    ddi:      ['{d}띠님 반가워요! 오늘 좋은 일만 있으시길 바라요 🙏', '{d}띠님 늘 건강하세요! 웃음 가득한 하루 되세요 😊', '{d}띠님 봐주셔서 감사해요! 좋은 기운 가득 받으세요 ✨',
               '{d}띠님, 오늘 하루 술술 풀리시길 바라요 🍀', '{d}띠님 함께해 주셔서 고마워요! 편안한 하루 보내세요 😊'],
    score:    ['{n}점이시네요! 오늘 하루 웃을 일 가득하세요 😊', '{n}점, 기분 좋은 하루 되시겠어요! 늘 건강하세요 🍀', '{n}점 축하드려요! 좋은 기운 가득 받으세요 ✨'],
    rank:     ['{n}{u} 축하드려요! 좋은 기운 가득 받으세요 ✨', '{n}{u}이시네요! 오늘 반가운 일 생기시길 바라요 😊', '{n}{u}! 기분 좋은 하루 되세요 🍀',
               '{n}{u} 반가워요! 오늘 하루 술술 풀리시길 바라요 🙏'],
    wish:     ['꼭 좋은 소식 있으시길 함께 빌어요! 🍀', '바라시는 일 꼭 이루어지시길 응원해요 🙏', '좋은 소식 기다릴게요! 늘 건강하세요 😊',
               '그 바람 꼭 이루어지길 함께 빌게요 ✨', '행운이 꼭 찾아가길 응원할게요! 🍀', '좋은 기운이 꼭 닿기를 바라요 🙏'],
    wishYear: ['{y}년생님, 꼭 좋은 소식 있으시길 함께 빌어요! 🍀', '{y}년생님 바라시는 일 꼭 이루어지시길 응원해요 🙏', '{y}년생님께 행운이 꼭 찾아가길 바라요 ✨'],
    wishDdi:  ['{d}띠님, 꼭 좋은 소식 있으시길 함께 빌어요! 🍀', '{d}띠님 바라시는 일 꼭 이루어지시길 응원해요 🙏', '{d}띠님께 행운이 꼭 찾아가길 바라요 ✨'],
    thanks:   ['봐주셔서 감사해요! 늘 건강하시고 좋은 일 가득하세요 😊', '따뜻한 말씀 감사해요! 오늘도 편안한 하루 보내세요 🙏', '함께해 주셔서 고마워요! 행복한 하루 되세요 🍀',
               '좋게 봐주셔서 고마워요! 웃음 가득한 하루 되세요 😊', '감사합니다! 오늘 하루 좋은 일만 있으시길 바라요 ✨', '늘 함께해 주셔서 든든해요! 건강하세요 🙏'],
  };
  const pick = (arr, v) => {                                  // 아직 안 쓴 문구 먼저, 다 썼으면 SAME_TEXT_MAX 안에서
    const all = arr.map((s) => s.replace('{d}', v.d || '').replace('{n}', v.n || '').replace('{u}', v.u || '위').replace('{y}', v.y || ''))
      .sort(() => Math.random() - 0.5);
    return all.find((s) => !used.get(s)) || all.find(canUse) || null;
  };
  function template(txt) {
    const dm = txt.match(/(쥐|소|호랑이|범|토끼|용|뱀|말|양|원숭이|닭|탉|개|돼지)\s*[띠티]/); const d = dm ? DDI[dm[1]] : null;
    const ym = txt.match(/(?:^|[^\d])(\d{2})\s*년\s*생?/); const y = ym ? ym[1] : null; const yOk = y && +y >= 30 && +y <= 99;
    const sm = txt.match(/(\d{2,3})\s*점/);                    // 점은 '점'이 붙은 것만 — '양띠86'은 점인지 년생인지 몰라 숫자 없이 답한다
    const rm = txt.match(/(?:^|[^\d])(\d{1,2})\s*(위|등|순위)/);   // '2번'은 순위인지 몰라 숫자로 답하지 않는다
    const u = rm ? (rm[2] === '순위' ? '위' : rm[2]) : '';
    const wish = /(로또|당첨|대박|소원|기원|기도|빌어|이루어)/.test(txt);
    if (wish && yOk) return pick(T.wishYear, { y });
    if (wish && d) return pick(T.wishDdi, { d });
    if (wish) return pick(T.wish, {});
    if (d && sm) return pick(T.ddiScore, { d, n: sm[1] });
    if (d && rm) return pick(T.ddiRank, { d, n: rm[1], u });
    if (d && yOk) return pick(T.yearDdi, { y, d });
    if (yOk) return pick(T.year, { y });
    if (d) return pick(T.ddi, { d });
    if (sm) return pick(T.score, { n: sm[1] });
    if (rm) return pick(T.rank, { n: rm[1], u });
    if (/(감사|고맙|고마워|좋아요|잘\s*봤|최고)/.test(txt)) return pick(T.thanks, {});
    return null;
  }
  function chooseText(inf, d) {                               // d = 화면 칸의 댓글 데이터(ID 가 같을 때만 씀)
    if (C.REPLY_SUGGESTED) {
      const cand = [...new Set([...inf.smart, ...(d && d.commentId === inf.id ? smartOf(d) : [])])];
      const ok = cand.filter((s) => (C.TRUST_NUMBERS || nums(s).every((n) => inf.text.includes(n))) && canUse(s));
      if (ok.length) return { text: ok[Math.floor(Math.random() * ok.length)], how: '추천' };
    }
    if (C.REPLY_TEMPLATE) { const s = template(inf.text); if (s) return { text: s, how: '맞춤' }; }
    return null;
  }

  // ── 동작 ──
  let likes = 0, replies = 0, hearts = 0, failStreak = 0, blocked = false, untouched = 0;
  const log = [], flagged = [];

  async function like(id, row) {
    const t = threadOf(id); if (!t) { row.like = '못 불러옴'; return; }
    if (domLiked(t)) { row.like = '이미 눌림'; return; }              // 누르기 직전 화면 상태 다시
    const btn = likeBtn(t); if (!btn) { row.like = '버튼 없음'; return; }
    btn.click(); likes++;
    row.like = (await waitFor(() => { const x = threadOf(id); return x && domLiked(x); }, 2500, 80)) ? '누름' : '누름(확인 안 됨 — 다시 안 누름)';
  }

  async function heart(id, row) {
    const t = threadOf(id); if (!t) { row.heart = '못 불러옴'; return; }
    if (domHearted(t)) { row.heart = '이미 하트'; return; }
    const hb = heartBtn(t); if (!hb) { row.heart = '버튼 없음'; return; }
    hb.click(); hearts++;
    row.heart = (await waitFor(() => { const x = threadOf(id); return x && domHearted(x); }, 2500, 80)) ? '하트' : '하트(확인 안 됨 — 다시 안 누름)';
  }

  const openBox = (t) => [...t.querySelectorAll('ytcp-commentbox')].find((b) => b.offsetParent !== null) || null;
  const replyShown = (id, text) => { const x = threadOf(id); return !!x && [...x.querySelectorAll('ytcp-comment')]
    .some((c) => c.id !== 'comment' && ((c.innerText || '').replace(/\s+/g, ' ').includes(text.slice(0, 12)))); };

  async function reply(inf, text, how, row) {
    let t = threadOf(inf.id) || await bring(inf.id); if (!t) { row.reply = '못 불러옴'; return false; }
    const old = openBox(t); if (old) { old.querySelector('#cancel-button button')?.click(); await sleep(400); }   // 이미 열린 칸은 닫고
    (topOf(t) || t).querySelector('ytcp-comment-button#reply-button')?.click();
    const box = await waitFor(() => { const x = threadOf(inf.id); return x && openBox(x); }, 5000, 80);
    if (!box) { row.reply = '답글 칸 안 열림'; return false; }
    t = threadOf(inf.id) || t;
    const ta = box.querySelector('textarea'); const ag = box.querySelector('tp-yt-iron-autogrow-textarea');
    if (!ta) { row.reply = '입력 칸 없음'; return false; }
    if (ag) ag.value = text; ta.value = text;
    ta.dispatchEvent(new Event('input', { bubbles: true })); ta.dispatchEvent(new Event('change', { bubbles: true }));
    await sleep(250);
    const cancel = () => box.querySelector('#cancel-button button')?.click();
    if (dataOf(t).commentId !== inf.id) { cancel(); row.reply = '댓글이 바뀜 — 취소'; return false; }   // 올리기 직전 ID 재확인
    const pc = box.polymerController && box.polymerController.__data;
    const inner = pc && typeof pc.trimmedInputValue === 'string' ? pc.trimmedInputValue : (ta.value || '').trim();
    if (inner !== text) { cancel(); row.reply = '문구 안 들어감 — 취소'; return false; }
    const sub = box.querySelector('#submit-button button');
    if (!sub || sub.disabled || sub.getAttribute('aria-disabled') === 'true') { cancel(); row.reply = '답글 버튼 꺼짐 — 취소'; return false; }
    const before = new Set(visibleToasts());
    sub.click();
    const ok = await waitFor(() => box.offsetParent === null || !box.isConnected || !(ta.value || '').trim() || replyShown(inf.id, text), 12000, 200);
    const err = visibleToasts().find((s) => !before.has(s) && isErr(s));
    if (err) { blocked = true; row.reply = `오류 알림 '${err.slice(0, 30)}' — 답글 멈춤`; return false; }
    if (!ok && !(await waitFor(() => replyShown(inf.id, text), 4000, 400))) {
      failStreak++; row.reply = `올라갔는지 확인 안 됨(${failStreak}번째) — ${text}`;
      if (failStreak >= 2) { blocked = true; row.reply += ' · 두 번 연속이라 답글 멈춤'; }
      return false;
    }
    failStreak = 0; useText(text); replies++; row.reply = `${how}: ${text}`;
    await gap(C.REPLY_GAP);
    return true;
  }

  async function loadMore() {                                 // 끝에 닿았을 때 다음 묶음(한 번에 11개쯤)
    const n0 = L.items.length;
    for (let k = 0; k < 3 && L.items.length === n0; k++) {
      L.scrollToIndex(n0 - 1);
      if (scroller) scroller.scrollTop = scroller.scrollHeight;
      try { thr && thr.clearTriggers && thr.clearTriggers(); thr && thr.checkScrollThresholds && thr.checkScrollThresholds(); } catch (e) {}
      try { sec && sec.onReachingScrollTarget && sec.onReachingScrollTarget(); } catch (e) {}
      await waitFor(() => L.items.length > n0, 3000, 150);
    }
    if (L.items.length > n0 || !C.WAIT_USER_SCROLL) return L.items.length > n0;
    status(`⬇ 다음 댓글을 불러오려면 마우스 휠로 맨 아래를 조금 더 내려 주세요 (${C.WAIT_USER_SCROLL}초 기다림)`);
    console.log('⬇ 마우스 휠로 맨 아래를 조금 더 내려 주세요 — 새 댓글이 불러와지면 이어서 합니다.');
    return !!(await waitFor(() => L.items.length > n0 || stop(), C.WAIT_USER_SCROLL * 1000, 500)) && L.items.length > n0;
  }

  // 목록을 처음부터 다시 훑지 않고 이어서 본다(앞에서 몇 개 빠져도 되게 20칸 뒤부터) · 못 찾으면 한 번만 처음부터
  const seen = new Set();
  let pos = 0;
  function next(full) {
    const items = L.items || [];
    for (let i = full ? 0 : Math.max(0, pos - 20); i < items.length; i++) {
      const inf = info(items[i]);
      if (inf.id && !seen.has(inf.id)) { pos = i + 1; return { inf, idx: i }; }
    }
    return null;
  }

  const cnt = (re) => log.filter((r) => re.test(r.reply)).length;
  const perMin = () => { const m = (Date.now() - T0) / 60000; return m > 0.2 ? Math.round(seen.size / m) : '-'; };
  while (!stop()) {
    const nx = next(false) || next(true);
    if (!nx) { if (await loadMore()) continue; break; }
    const { inf, idx } = nx; seen.add(inf.id);
    const row = { 댓글: inf.text.slice(0, 40), like: '', heart: '', reply: '' };
    log.push(row);
    status(`${seen.size}/${L.items.length}번째 · 좋아요 ${likes} · 하트 ${hearts} · 답글 ${C.DRY_RUN ? cnt(/^(추천|맞춤):/) : replies} · 분당 ${perMin()}개`);
    if (inf.owner) { row.reply = '내 댓글'; continue; }
    if (NEG.test(inf.text)) { row.like = '안 함'; row.heart = '안 함'; row.reply = '⚠ 부정·스팸 — 직접 볼 것'; flagged.push({ 댓글: inf.text.slice(0, 60), 이유: (inf.text.match(NEG) || [])[0] }); continue; }

    let why = '';                                             // 답글 안 하는 이유(스크롤 전에 알 수 있는 것)
    if (inf.ownerReplied) why = '이미 답함';
    else if (ASK.test(inf.text)) { why = '직접 답할 것(질문)'; flagged.push({ 댓글: inf.text.slice(0, 60), 이유: '질문' }); }
    else if (SAD.test(inf.text)) { why = '직접 답할 것(마음 쓰이는 글)'; flagged.push({ 댓글: inf.text.slice(0, 60), 이유: '죽음·병·슬픔' }); }
    else if (blocked) why = '멈춤(앞에서 두 번 실패)';
    else if (replies >= C.MAX_REPLIES) why = '한도';
    else if (!C.REPLY_SUGGESTED && !C.REPLY_TEMPLATE) why = '답글 끔';
    const wantReply = !why;
    const needLike = C.LIKE && !inf.isLiked && likes < C.MAX_LIKES;
    const needHeart = C.HEART && !inf.isHearted && hearts < C.MAX_HEARTS;
    if (inf.isLiked) row.like = '이미 눌림';
    if (inf.isHearted) row.heart = '이미 하트';
    if (!wantReply) row.reply = why;
    if (!needLike && !needHeart && !wantReply) { untouched++; continue; }   // 할 게 없으면 스크롤도 안 한다

    if (C.DRY_RUN) {
      if (needLike) { row.like = '누를 예정'; likes++; }
      if (needHeart) { row.heart = '하트 예정'; hearts++; }
      if (wantReply) { const p = chooseText(inf, dataOf(threadOf(inf.id))); if (p) useText(p.text);
        row.reply = p ? `${p.how}: ${p.text}` : '답글 안 함(못 읽음 — 좋아요·하트만)'; }
      continue;
    }

    const t = await bring(inf.id, idx);
    if (!t) { if (needLike) row.like = '못 불러옴'; if (needHeart) row.heart = '못 불러옴'; if (wantReply) row.reply = '못 불러옴'; continue; }
    if (needLike) await like(inf.id, row);
    if (needHeart) { if (needLike) await sleep(150 + Math.random() * 200); await heart(inf.id, row); }
    if (needLike || needHeart) await gap(C.ACT_GAP);
    if (wantReply && !stop()) {
      const p = chooseText(inf, dataOf(threadOf(inf.id)));      // 화면 칸 데이터의 추천도 본다
      if (!p) row.reply = '답글 안 함(못 읽음 — 좋아요·하트만)';
      else await reply(inf, p.text, p.how, row);
    }
  }

  console.table(log);
  if (flagged.length) { console.log('── 직접 볼 것(부정·스팸·질문·마음 쓰이는 글) ──'); console.table(flagged); }
  window.__studioLog = log; window.__studioFlagged = flagged;
  const mins = ((Date.now() - T0) / 60000).toFixed(1);
  const fails = cnt(/확인 안 됨|안 열림|안 들어감|버튼 꺼짐|바뀜|오류|못 불러옴/);
  const sum = `${C.DRY_RUN ? '[연습 — 아무것도 안 누름] ' : ''}댓글 ${log.length}개(${mins}분) · 좋아요 ${likes}${C.DRY_RUN ? ' 예정' : ''} · 하트 ${hearts}${C.DRY_RUN ? ' 예정' : ''} · 답글 ${C.DRY_RUN ? cnt(/^(추천|맞춤):/) + ' 예정' : replies}(추천 ${cnt(/^추천:/)}) · 이미 다 됨 ${untouched}${fails ? ' · 실패 ' + fails + '개(표 reply 칸에 이유)' : ''} · 직접 볼 것 ${flagged.length}개${blocked ? ' · ⚠ 답글 도중 멈춤' : ''}`;
  console.log(sum + (C.DRY_RUN ? '\n괜찮으면 →  studioComments({ DRY_RUN: false })' : ''));
  bar.textContent = sum + '  (클릭하면 닫힘)'; bar.onclick = () => bar.remove();
  return sum;
};
studioComments({ DRY_RUN: false });
