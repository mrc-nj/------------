/**
 * app.js —— 页面交互逻辑
 * 主要功能：分类筛选、关键词搜索、排序、收藏管理（localStorage 持久化）、
 *          详情弹窗、星级评分、评价表单验证与提交、Toast 提示。
 */
(function () {
  'use strict';

  /* ============ 1. 全局状态 ============ */
  var STORAGE_FAV = 'campus_drinks_favs_v1';
  var STORAGE_REVIEW = 'campus_drinks_reviews_v1';

  var state = {
    category: 'all',
    keyword: '',
    sort: 'default',
    onlyFav: false,
    favs: loadJSON(STORAGE_FAV, []),      // 收藏的饮品编号数组
    userReviews: loadJSON(STORAGE_REVIEW, {}) // { 饮品编号: [评价对象...] }
  };

  var currentDrinkId = null;   // 当前详情弹窗展示的饮品
  var pendingScore = 0;        // 评价表单中已选择的星级

  /* ============ 2. 工具函数 ============ */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* 隐私模式下写入失败时静默降级，不影响页面使用 */
    }
  }

  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, function (s) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s];
    });
  }

  function formatDate(date) {
    var y = date.getFullYear();
    var m = ('0' + (date.getMonth() + 1)).slice(-2);
    var d = ('0' + date.getDate()).slice(-2);
    return y + '-' + m + '-' + d;
  }

  /* 生成五角星评分展示（支持半星取整显示） */
  function starHTML(score) {
    var full = Math.floor(score);
    var half = score - full >= 0.5;
    var html = '';
    for (var i = 0; i < 5; i++) {
      if (i < full) html += '<i class="star on">★</i>';
      else if (i === full && half) html += '<i class="star half">★</i>';
      else html += '<i class="star">★</i>';
    }
    return html;
  }

  /* 用内联 SVG 绘制饮品杯插画，避免依赖外部图片资源 */
  function cupSVG(drink, extraClass) {
    var c1 = drink.colors[0];
    var c2 = drink.colors[1];
    var gid = 'cup-grad-' + drink.id + (extraClass ? '-' + extraClass : '');
    var pearls = '';
    if (drink.category === 'milktea' || drink.category === 'yogurt') {
      var dots = [[50, 108], [64, 112], [58, 100], [70, 103], [46, 118], [66, 120]];
      for (var i = 0; i < dots.length; i++) {
        pearls += '<circle cx="' + dots[i][0] + '" cy="' + dots[i][1] + '" r="4.5" fill="rgba(60,38,24,.55)"/>';
      }
    }
    var bubbles = '';
    if (drink.ice) {
      bubbles = '<rect x="42" y="58" width="14" height="14" rx="4" fill="rgba(255,255,255,.45)" transform="rotate(-12 49 65)"/>' +
                '<rect x="66" y="70" width="12" height="12" rx="4" fill="rgba(255,255,255,.38)" transform="rotate(18 72 76)"/>' +
                '<rect x="52" y="82" width="11" height="11" rx="3" fill="rgba(255,255,255,.3)" transform="rotate(-6 57 87)"/>';
    }
    return '' +
      '<svg class="cup-svg ' + (extraClass || '') + '" viewBox="0 0 120 148" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="' + gid + '" x1="0" y1="0" x2="0.25" y2="1">' +
            '<stop offset="0%" stop-color="' + c2 + '"/>' +
            '<stop offset="100%" stop-color="' + c1 + '"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<ellipse cx="60" cy="138" rx="33" ry="6" fill="rgba(74,48,32,.13)"/>' +
        '<g transform="rotate(15 76 30)">' +
          '<rect x="72" y="4" width="9" height="50" rx="4.5" fill="#f2b3a3"/>' +
        '</g>' +
        '<path d="M30 42 h60 l-7.5 84 q-0.8 9 -9 9 h-27 q-8.2 0 -9 -9 z" fill="url(#' + gid + ')"/>' +
        pearls + bubbles +
        '<path d="M40 56 q3 34 5.5 62" stroke="rgba(255,255,255,.5)" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
        '<rect x="24" y="30" width="72" height="13" rx="5.5" fill="#fffdf8" stroke="rgba(126,96,68,.2)"/>' +
      '</svg>';
  }

  /* Toast 轻提示 */
  var toastTimer = null;
  function toast(message) {
    var el = $('#toast');
    el.textContent = message;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-show');
    }, 2200);
  }

  /* ============ 3. 数据加工 ============ */
  function getDrinkById(id) {
    for (var i = 0; i < DRINKS.length; i++) {
      if (DRINKS[i].id === id) return DRINKS[i];
    }
    return null;
  }

  /* 合并初始评价与用户新增评价 */
  function getReviews(drink) {
    var added = state.userReviews[drink.id] || [];
    return added.concat(drink.reviews);
  }

  /* 计算实时平均分（含用户新增评价） */
  function getScore(drink) {
    var extra = state.userReviews[drink.id] || [];
    if (!extra.length) return drink.rating;
    var total = drink.rating * drink.ratingCount;
    var count = drink.ratingCount;
    extra.forEach(function (r) { total += r.rating; count += 1; });
    return Math.round((total / count) * 10) / 10;
  }

  function getScoreCount(drink) {
    return drink.ratingCount + (state.userReviews[drink.id] || []).length;
  }

  function isFav(id) { return state.favs.indexOf(id) > -1; }

  /* 按当前筛选条件取出要渲染的数据 */
  function getVisibleDrinks() {
    var keyword = state.keyword.trim().toLowerCase();
    var list = DRINKS.filter(function (drink) {
      var okCat = state.category === 'all' || drink.category === state.category;
      var okFav = !state.onlyFav || isFav(drink.id);
      var text = (drink.name + drink.shop + drink.tags.join('') + drink.desc).toLowerCase();
      var okKey = !keyword || text.indexOf(keyword) > -1;
      return okCat && okFav && okKey;
    });

    list.sort(function (a, b) {
      switch (state.sort) {
        case 'rating': return getScore(b) - getScore(a);
        case 'priceAsc': return a.price - b.price;
        case 'priceDesc': return b.price - a.price;
        default: return 0;
      }
    });
    return list;
  }

  /* ============ 4. 渲染 ============ */
  function renderCategories() {
    var html = CATEGORIES.map(function (cat) {
      var count = cat.key === 'all'
        ? DRINKS.length
        : DRINKS.filter(function (d) { return d.category === cat.key; }).length;
      return '<li><button class="chip' + (state.category === cat.key ? ' is-active' : '') + '" ' +
        'type="button" data-cat="' + cat.key + '">' + cat.name +
        '<span class="chip-count">' + count + '</span></button></li>';
    }).join('');
    $('#catList').innerHTML = html;
  }

  function drinkCard(drink) {
    var fav = isFav(drink.id);
    var score = getScore(drink);
    return '' +
      '<article class="drink-card" data-id="' + drink.id + '">' +
        '<div class="card-media" style="--c1:' + drink.colors[0] + ';--c2:' + drink.colors[1] + '">' +
          '<button class="btn-fav' + (fav ? ' is-fav' : '') + '" type="button" data-id="' + drink.id + '" ' +
            'aria-label="' + (fav ? '取消收藏' : '收藏') + drink.name + '" aria-pressed="' + fav + '">♥</button>' +
          '<span class="card-tag">' + drink.categoryName + '</span>' +
          cupSVG(drink, 'card-cup') +
        '</div>' +
        '<div class="card-body">' +
          '<h3 class="card-title">' + escapeHTML(drink.name) + '</h3>' +
          '<p class="card-shop">' + escapeHTML(drink.shop) + '</p>' +
          '<div class="card-rating">' + starHTML(score) +
            '<span class="score">' + score.toFixed(1) + '</span>' +
            '<span class="score-count">(' + getScoreCount(drink) + ')</span>' +
          '</div>' +
          '<ul class="card-tags">' + drink.tags.map(function (t) {
            return '<li>' + escapeHTML(t) + '</li>';
          }).join('') + '</ul>' +
          '<div class="card-foot">' +
            '<p class="card-price"><span>￥</span>' + drink.price + '</p>' +
            '<button class="btn-detail" type="button" data-id="' + drink.id + '">查看详情</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function render() {
    var list = getVisibleDrinks();

    $('#drinkGrid').innerHTML = list.map(drinkCard).join('');
    $('#emptyState').hidden = list.length > 0;
    $('#drinkGrid').hidden = list.length === 0;

    $('#resultCount').textContent = list.length;

    var tip = '';
    if (state.category !== 'all') {
      var cat = CATEGORIES.filter(function (c) { return c.key === state.category; })[0];
      if (cat) tip += ' · 分类：' + cat.name;
    }
    if (state.keyword.trim()) tip += ' · 关键词：“' + escapeHTML(state.keyword.trim()) + '”';
    if (state.onlyFav) tip += ' · 仅看收藏';
    $('#filterTip').textContent = tip;

    renderFavMeta();
    renderCategories();
  }

  /* 收藏角标、统计、抽屉列表 */
  function renderFavMeta() {
    var count = state.favs.length;
    $('#favCount').textContent = count;
    $('#statFav').textContent = count;
    $('#favEntry').classList.toggle('has-fav', count > 0);

    var total = 0;
    var html = state.favs.map(function (id) {
      var drink = getDrinkById(id);
      if (!drink) return '';
      total += drink.price;
      return '<li class="fav-item">' +
        '<span class="fav-dot" style="background:' + drink.colors[0] + '"></span>' +
        '<div class="fav-info">' +
          '<p class="fav-name">' + escapeHTML(drink.name) + '</p>' +
          '<p class="fav-shop">' + escapeHTML(drink.shop) + ' · ￥' + drink.price + '</p>' +
        '</div>' +
        '<button class="fav-view" type="button" data-view="' + drink.id + '">详情</button>' +
        '<button class="fav-remove" type="button" data-remove="' + drink.id + '" aria-label="移出收藏">×</button>' +
      '</li>';
    }).join('');

    $('#favList').innerHTML = html || '<li class="fav-empty">还没有收藏，点卡片右上角的 ♥ 试试吧。</li>';
    $('#favTotal').textContent = '￥' + total;
  }

  function updateStats() {
    var shops = {};
    DRINKS.forEach(function (d) { shops[d.shop] = 1; });
    $('#statShops').textContent = Object.keys(shops).length;
    $('#statDrinks').textContent = DRINKS.length;
  }

  /* ============ 5. 收藏操作 ============ */
  function toggleFav(id) {
    var drink = getDrinkById(id);
    if (!drink) return;
    var index = state.favs.indexOf(id);
    if (index > -1) {
      state.favs.splice(index, 1);
      toast('已取消收藏「' + drink.name + '」');
    } else {
      state.favs.push(id);
      toast('已收藏「' + drink.name + '」');
    }
    saveJSON(STORAGE_FAV, state.favs);
    render();
    if (currentDrinkId === id) syncModalFavBtn();
  }

  /* ============ 6. 详情弹窗 ============ */
  function openDetail(id) {
    var drink = getDrinkById(id);
    if (!drink) return;
    currentDrinkId = id;
    pendingScore = 0;

    var reviews = getReviews(drink);
    var score = getScore(drink);

    $('#modalBody').innerHTML = '' +
      '<div class="detail-top">' +
        '<div class="detail-media" style="--c1:' + drink.colors[0] + ';--c2:' + drink.colors[1] + '">' +
          cupSVG(drink, 'detail-cup') +
        '</div>' +
        '<div class="detail-info">' +
          '<p class="detail-shop">' + escapeHTML(drink.shop) + '</p>' +
          '<h2 id="modalTitle">' + escapeHTML(drink.name) + '</h2>' +
          '<div class="detail-rating">' + starHTML(score) +
            '<b>' + score.toFixed(1) + '</b>' +
            '<span>共 ' + getScoreCount(drink) + ' 条评价</span>' +
          '</div>' +
          '<p class="detail-price">￥' + drink.price + '<span>参考价 / 中杯</span></p>' +
          '<p class="detail-desc">' + escapeHTML(drink.desc) + '</p>' +
          '<dl class="detail-meta">' +
            '<div><dt>店铺位置</dt><dd>' + escapeHTML(drink.place) + '</dd></div>' +
            '<div><dt>主要配料</dt><dd>' + drink.ingredients.join('、') + '</dd></div>' +
            '<div><dt>点单建议</dt><dd>' + drink.recommend + '</dd></div>' +
          '</dl>' +
          '<button class="btn-fav-lg' + (isFav(id) ? ' is-fav' : '') + '" id="modalFavBtn" type="button">' +
            (isFav(id) ? '♥ 已收藏' : '♡ 加入收藏') +
          '</button>' +
        '</div>' +
      '</div>' +
      '<section class="review-area">' +
        '<h3 class="review-title">学生评价 <em>（' + reviews.length + '）</em></h3>' +
        '<ul class="review-list">' + (reviews.length ? reviews.map(function (r) {
          return '<li class="review-item">' +
            '<div class="review-head"><b>' + escapeHTML(r.user) + '</b>' +
              '<span class="review-stars">' + starHTML(r.rating) + '</span>' +
              '<time>' + escapeHTML(r.date) + '</time>' +
            '</div>' +
            '<p>' + escapeHTML(r.content) + '</p>' +
          '</li>';
        }).join('') : '<li class="review-empty">还没有评价，来做第一个吧。</li>') + '</ul>' +
      '</section>' +
      '<section class="review-form-wrap">' +
        '<h3 class="review-title">写一条评价</h3>' +
        '<form class="review-form" id="reviewForm" novalidate>' +
          '<div class="field">' +
            '<label for="reviewName">你的昵称</label>' +
            '<input type="text" id="reviewName" maxlength="10" placeholder="如：计算机 2406 李同学">' +
            '<p class="err" id="errName"></p>' +
          '</div>' +
          '<div class="field">' +
            '<span class="field-label">总体评分</span>' +
            '<div class="star-input" id="starInput" role="radiogroup" aria-label="总体评分">' +
              [1, 2, 3, 4, 5].map(function (n) {
                return '<button type="button" class="star-btn" data-score="' + n + '" ' +
                  'role="radio" aria-checked="false" aria-label="' + n + ' 星">★</button>';
              }).join('') +
            '</div>' +
            '<p class="score-hint" id="scoreHint">点击星星进行评分</p>' +
            '<p class="err" id="errRating"></p>' +
          '</div>' +
          '<div class="field">' +
            '<label for="reviewText">评价内容</label>' +
            '<textarea id="reviewText" rows="3" maxlength="80" placeholder="说说口味、甜度、出杯速度和性价比……（不少于 5 个字）"></textarea>' +
            '<p class="counter"><span id="textCount">0</span>/80</p>' +
            '<p class="err" id="errText"></p>' +
          '</div>' +
          '<div class="form-foot">' +
            '<button class="btn-primary" type="submit">提交评价</button>' +
            '<button class="btn-ghost" type="reset" id="resetForm">重填</button>' +
          '</div>' +
        '</form>' +
      '</section>';

    bindModalEvents(drink);
    openLayer('#modalMask');
    $('#modalMask .modal').scrollTop = 0;
  }

  function bindModalEvents(drink) {
    $('#modalFavBtn').addEventListener('click', function () {
      toggleFav(drink.id);
    });

    /* 星级选择 */
    var starBtns = $$('#starInput .star-btn');
    function paintStars(n) {
      starBtns.forEach(function (btn, i) {
        btn.classList.toggle('on', i < n);
        btn.setAttribute('aria-checked', String(i + 1 === n));
      });
    }
    starBtns.forEach(function (btn) {
      btn.addEventListener('mouseenter', function () { paintStars(Number(btn.dataset.score)); });
      btn.addEventListener('click', function () {
        pendingScore = Number(btn.dataset.score);
        paintStars(pendingScore);
        $('#scoreHint').textContent = ['', '很不满意', '不太满意', '一般般', '比较满意', '非常满意'][pendingScore];
        $('#errRating').textContent = '';
        $('#starInput').classList.remove('is-error');
      });
    });
    $('#starInput').addEventListener('mouseleave', function () { paintStars(pendingScore); });

    /* 字数统计 */
    var textarea = $('#reviewText');
    textarea.addEventListener('input', function () {
      $('#textCount').textContent = textarea.value.length;
      if (textarea.value.trim().length >= 5) $('#errText').textContent = '';
    });

    /* 表单提交 */
    $('#reviewForm').addEventListener('submit', function (e) {
      e.preventDefault();
      submitReview(drink);
    });

    $('#reviewForm').addEventListener('reset', function () {
      pendingScore = 0;
      paintStars(0);
      $('#scoreHint').textContent = '点击星星进行评分';
      $('#textCount').textContent = '0';
      ['#errName', '#errRating', '#errText'].forEach(function (sel) { $(sel).textContent = ''; });
    });
  }

  /* ============ 7. 评价表单校验与提交 ============ */
  function submitReview(drink) {
    var nameInput = $('#reviewName');
    var textInput = $('#reviewText');
    var name = nameInput.value.trim();
    var content = textInput.value.trim();
    var valid = true;

    if (!name) {
      $('#errName').textContent = '请填写昵称';
      valid = false;
    } else if (name.length < 2) {
      $('#errName').textContent = '昵称至少 2 个字';
      valid = false;
    } else {
      $('#errName').textContent = '';
    }

    if (!pendingScore) {
      $('#errRating').textContent = '请点击星星选择 1-5 星评分';
      $('#starInput').classList.add('is-error');
      valid = false;
    } else {
      $('#errRating').textContent = '';
      $('#starInput').classList.remove('is-error');
    }

    if (!content) {
      $('#errText').textContent = '请填写评价内容';
      valid = false;
    } else if (content.length < 5) {
      $('#errText').textContent = '评价内容不少于 5 个字，当前 ' + content.length + ' 个';
      valid = false;
    } else {
      $('#errText').textContent = '';
    }

    if (!valid) {
      toast('表单还有 ' + $$('.err').filter(function (el) { return el.textContent; }).length + ' 处需要修改');
      return;
    }

    var review = {
      user: name,
      rating: pendingScore,
      content: content,
      date: formatDate(new Date())
    };

    var added = state.userReviews[drink.id] || [];
    added.unshift(review);
    state.userReviews[drink.id] = added;
    saveJSON(STORAGE_REVIEW, state.userReviews);

    closeLayer('#modalMask');
    render();
    toast('评价提交成功，感谢你的分享！');
  }

  /* ============ 8. 弹窗与抽屉控制 ============ */
  function openLayer(sel) {
    var el = $(sel);
    el.hidden = false;
    document.body.classList.add('no-scroll');
    requestAnimationFrame(function () { el.classList.add('is-open'); });
  }

  function closeLayer(sel) {
    var el = $(sel);
    el.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    setTimeout(function () { el.hidden = true; }, 180);
  }

  function syncModalFavBtn() {
    var btn = $('#modalFavBtn');
    if (!btn) return;
    var fav = isFav(currentDrinkId);
    btn.classList.toggle('is-fav', fav);
    btn.textContent = fav ? '♥ 已收藏' : '♡ 加入收藏';
  }

  /* ============ 9. 事件绑定 ============ */
  function bindGlobalEvents() {
    /* 分类切换（事件委托） */
    $('#catList').addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) return;
      state.category = btn.dataset.cat;
      render();
    });

    /* 搜索 */
    $('#searchForm').addEventListener('submit', function (e) {
      e.preventDefault();
      state.keyword = $('#searchInput').value;
      render();
    });
    $('#searchInput').addEventListener('input', function () {
      state.keyword = this.value;
      render();
    });

    /* 排序 */
    $('#sortSelect').addEventListener('change', function () {
      state.sort = this.value;
      render();
    });

    /* 只看收藏 */
    $('#onlyFav').addEventListener('change', function () {
      state.onlyFav = this.checked;
      render();
    });

    /* 卡片内的按钮：收藏 / 详情 */
    $('#drinkGrid').addEventListener('click', function (e) {
      var favBtn = e.target.closest('.btn-fav');
      var detailBtn = e.target.closest('.btn-detail');
      if (favBtn) {
        e.stopPropagation();
        toggleFav(Number(favBtn.dataset.id));
        return;
      }
      if (detailBtn) {
        openDetail(Number(detailBtn.dataset.id));
        return;
      }
      var card = e.target.closest('.drink-card');
      if (card) openDetail(Number(card.dataset.id));
    });

    /* 空状态重置 */
    $('#resetBtn').addEventListener('click', function () {
      state.category = 'all';
      state.keyword = '';
      state.onlyFav = false;
      state.sort = 'default';
      $('#searchInput').value = '';
      $('#onlyFav').checked = false;
      $('#sortSelect').value = 'default';
      render();
      toast('已重置筛选条件');
    });

    /* 收藏抽屉 */
    $('#favEntry').addEventListener('click', function () {
      openLayer('#drawerMask');
      this.setAttribute('aria-expanded', 'true');
    });
    $('#drawerClose').addEventListener('click', function () {
      closeLayer('#drawerMask');
      $('#favEntry').setAttribute('aria-expanded', 'false');
    });
    $('#favList').addEventListener('click', function (e) {
      var viewBtn = e.target.closest('[data-view]');
      var removeBtn = e.target.closest('[data-remove]');
      if (viewBtn) {
        closeLayer('#drawerMask');
        setTimeout(function () { openDetail(Number(viewBtn.dataset.view)); }, 200);
      }
      if (removeBtn) toggleFav(Number(removeBtn.dataset.remove));
    });

    /* 关闭弹窗 */
    $('#modalClose').addEventListener('click', function () { closeLayer('#modalMask'); });
    $('#modalMask').addEventListener('click', function (e) {
      if (e.target === this) closeLayer('#modalMask');
    });
    $('#drawerMask').addEventListener('click', function (e) {
      if (e.target === this) closeLayer('#drawerMask');
    });

    /* ESC 关闭 */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('#modalMask').hidden) closeLayer('#modalMask');
      if (!$('#drawerMask').hidden) closeLayer('#drawerMask');
    });
  }

  /* ============ 10. 初始化 ============ */
  function init() {
    /* 为分类补充中文名，便于卡片角标展示 */
    DRINKS.forEach(function (drink) {
      var cat = CATEGORIES.filter(function (c) { return c.key === drink.category; })[0];
      drink.categoryName = cat ? cat.name.split(' ')[0] : '饮品';
    });

    /* 兼容已失效的收藏编号 */
    state.favs = state.favs.filter(function (id) { return !!getDrinkById(id); });

    updateStats();
    bindGlobalEvents();
    render();
  }

  document.addEventListener('DOMContentLoaded', init);
})();