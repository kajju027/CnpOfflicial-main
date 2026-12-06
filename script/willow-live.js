(function () {
  'use strict';

  var cfg          = window.CNPTV_CONFIG || window.MATCHDEKHO_CONFIG || {};
  var apis         = cfg.apis || {};
  var API_URL      = apis.willowLive || apis.willow || '';
  var ROUTES       = cfg.routes || {};
  var PLAYER_ROUTE = ROUTES.willowPlayer || '/watch/willow/';
  var PLAYER_BASE  = cfg.playerBase || '';
  var EAGER_CARDS  = 5;

  var track      = document.getElementById('willowLiveTrack');
  var arrowLeft  = document.getElementById('willowLiveArrowLeft');
  var arrowRight = document.getElementById('willowLiveArrowRight');

  if (!track) return;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function pick(obj, names) {
    if (!obj || typeof obj !== 'object') return '';
    var lower = {};
    for (var k in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, k)) lower[String(k).toLowerCase()] = obj[k];
    }
    for (var i = 0; i < names.length; i++) {
      var v = lower[String(names[i]).toLowerCase()];
      if (v !== undefined && v !== null && v !== '') return v;
    }
    return '';
  }

  function extractMatches(raw) {
    if (Array.isArray(raw)) return raw;
    if (!raw || typeof raw !== 'object') return [];
    var wanted = ['matches', 'events', 'data', 'results', 'list', 'items', 'content', 'response', 'streams', 'live'];
    var top = pick(raw, wanted);
    if (Array.isArray(top)) return top;
    for (var key in raw) {
      var v = raw[key];
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        var inner = pick(v, wanted);
        if (Array.isArray(inner)) return inner;
      }
    }
    return [];
  }

  function numericId(val) {
    return String(val || '').replace(/[^0-9]/g, '');
  }

  function buildPlayerUrl(matchId) {
    var cfgObj = window.CNPTV_CONFIG || window.MATCHDEKHO_CONFIG || {};
    var secCfg = ((cfgObj.sections || {}).willow) || {};
    var secLink = String(secCfg.link || '');
    var base;
    if (secLink) {
      base = secLink;
    } else {
      var routeBase = PLAYER_BASE ? String(PLAYER_BASE).replace(/\/+$/, '') : '';
      var route = PLAYER_ROUTE.charAt(0) === '/' ? PLAYER_ROUTE : '/' + PLAYER_ROUTE;
      base = routeBase + route;
    }
    var nid = numericId(matchId);
    if (!nid) return base;
    /* Redirect carries the match ID only — the player page picks its
       own default server and the user can switch servers there. */
    return base + '?CB' + nid;
  }

  function buildTitle(m) {
    var flat = pick(m, ['event_name', 'title', 'name', 'event', 'event_title', 'match_name', 'match_title', 'teams', 'description']);
    if (flat) return String(flat);
    var home = m.homeTeam || m.team1 || m.home_team || {};
    var away = m.awayTeam || m.team2 || m.away_team || {};
    var hn = (typeof home === 'object' ? home.name || home.shortName || home.abbr : home) || m.team_1 || m.home || '';
    var an = (typeof away === 'object' ? away.name || away.shortName || away.abbr : away) || m.team_2 || m.away || '';
    if (hn && an) return hn + ' vs ' + an;
    return hn || an || '';
  }

  function splitSeries(part) {
    return String(part == null ? '' : part)
      .split(/\s+[-\u2013\u2014]\s*|\s*[-\u2013\u2014]\s+/)
      .map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function parseMatchup(title) {
    var t = String(title == null ? '' : title).replace(/\s*\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!t) return null;
    var parts = t.split(/\s+vs\.?\s+/i);
    if (parts.length < 2) return null;
    var homePart = parts.length > 2 ? parts[parts.length - 2] : parts[0];
    var awayPart = parts[parts.length - 1];
    var homeSegs = splitSeries(homePart);
    var awaySegs = splitSeries(awayPart);
    var home = homeSegs.length ? homeSegs[homeSegs.length - 1] : String(homePart).trim();
    var away = awaySegs.length ? awaySegs[0] : String(awayPart).trim();
    if (!home || !away || home.length < 2 || away.length < 2) return null;
    return { home: home, away: away };
  }

  function tournamentOf(m, rawTitle) {
    var direct = pick(m, ['tournament', 'competition', 'series', 'league', 'category', 'sport', 'sport_display']);
    if (direct) return String(direct);
    var chunks = String(rawTitle || '').split(/\s+[---]\s+/);
    if (chunks.length > 1 && /vs\.?\s/i.test(chunks[chunks.length - 1])) {
      chunks.pop();
      var derived = chunks.join(' - ').trim();
      if (derived) return derived;
    }
    return '';
  }

  function statusInfo(raw) {
    var s = String(raw || 'UPCOMING').trim().toUpperCase();
    if (s === 'LIVE' || s === 'LIVE NOW' || s === 'IN PLAY')         return { label: 'Live',     className: 'live'     };
    if (['ENDED', 'FINISHED', 'COMPLETED', 'RESULT'].indexOf(s) > -1)   return { label: 'Ended',    className: 'ended'    };
    if (['CANCELLED', 'CANCELED', 'POSTPONED', 'ABANDONED'].indexOf(s) > -1) return { label: 'Cancelled', className: 'ended' };
    return { label: 'Coming Soon', className: 'upcoming' };
  }

  function updateSectionStatus(allMatches) {
    var el = document.getElementById('willowStatus');
    if (!el) return;
    var live = 0, upcoming = 0;
    for (var i = 0; i < allMatches.length; i++) {
      var cls = statusInfo(pick(allMatches[i], ['status', 'matchStatus', 'state', 'status_display'])).className;
      if (cls === 'live') live++;
      else if (cls === 'upcoming') upcoming++;
    }
    var text;
    if (live) text = live + (live === 1 ? ' Event Live' : ' Events Live');
    else if (upcoming) text = upcoming + (upcoming === 1 ? ' Event Coming Soon' : ' Events Coming Soon');
    else text = 'No Events Live';
    el.textContent = text;
  }

  function mdViewAllCard(link, label) {
    return '<a class="md-card md-view-all-card" href="' + escapeHtml(link) + '" aria-label="' + escapeHtml(label) + '">' +
      '<span class="view-all-plus" aria-hidden="true">+</span>' +
      '<span class="view-all-label">' + escapeHtml(label) + '</span>' +
      '</a>';
  }

  function renderSkeletons(n) {
    var html = '';
    for (var i = 0; i < n; i++) {
      html += '<div class="md-skeleton" aria-hidden="true">' +
        '<div class="md-skeleton-thumb"></div>' +
        '<div class="md-skeleton-info">' +
          '<div class="md-skeleton-line sm"></div>' +
          '<div class="md-skeleton-line lg"></div>' +
          '<div class="md-skeleton-line md"></div>' +
        '</div></div>';
    }
    track.innerHTML = html;
  }

  var FALLBACK = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">' +
    '<defs><linearGradient id="g" x1="0" x2="1" y1="1" y2="0">' +
    '<stop offset="0" stop-color="#0b1420"/><stop offset="1" stop-color="#112035"/>' +
    '</linearGradient></defs>' +
    '<rect width="960" height="540" fill="url(#g)"/>' +
    '<text x="480" y="288" fill="#fff" font-family="Arial,sans-serif" font-size="38" font-weight="700" text-anchor="middle">WILLOW CRICKET</text>' +
    '</svg>'
  );

  function renderMatches(matches) {
    var cfgObj = window.CNPTV_CONFIG || window.MATCHDEKHO_CONFIG || {};
    var cardLimit = Number(cfgObj.cardLimit) || 10;
    var labels = cfgObj.labels || {};
    var watchLabel = labels.watchNow || 'Watch Now';
    var comingSoonLabel = labels.comingSoon || 'Coming Soon';
    var viewAllLabel = labels.viewAll || 'View All Events';
    var secCfg = (cfgObj.sections || {}).willow || {};
    var viewAllLink = secCfg.viewAllLink || '/watch/willow/';
    var upcomingClickable = cfgObj.upcomingClickable !== false;
    var accents = window.CnpTVAccents && typeof window.CnpTVAccents.vars === 'function' ? window.CnpTVAccents : null;

    updateSectionStatus(matches);

    if (!matches || matches.length === 0) {
      track.innerHTML = '<div class="md-empty"><strong>No matches right now</strong>Check back soon.</div>';
      return;
    }

    var visible = matches.slice(0, cardLimit);
    var html = '';

    for (var i = 0; i < visible.length; i++) {
      var m = visible[i];
      var status     = statusInfo(pick(m, ['status', 'matchStatus', 'state', 'status_display']));
      var id         = String(pick(m, ['id', 'matchId', 'match_id', 'matchID', 'stream_id']));
      var rawTitle   = buildTitle(m);
      var matchup    = parseMatchup(rawTitle);
      var tournament = escapeHtml(tournamentOf(m, rawTitle));
      var imgSrc     = escapeHtml(pick(m, ['poster', 'image', 'thumbnail', 'cover', 'tvgLogo']) || FALLBACK);
      var imgAlt     = escapeHtml(rawTitle || 'Cricket match');
      var time       = escapeHtml(pick(m, ['time', 'startTime', 'date', 'matchTime', 'scheduled_time', 'start_time']));

      var isUpcoming = status.className === 'upcoming';
      var href = isUpcoming ? viewAllLink : (id ? buildPlayerUrl(id) : '');
      var canClick = href && (!isUpcoming || upcomingClickable);
      var safeHref = escapeHtml(href);
      var accentStyle = accents ? accents.vars(i) : '';

      var watchHtml = isUpcoming
        ? '<span class="md-watch-btn md-coming-soon">' + escapeHtml(comingSoonLabel) + '</span>'
        : id
          ? '<span class="md-watch-btn"><span class="md-watch-btn-icon" aria-hidden="true">&#9654;</span>' + escapeHtml(watchLabel) + '</span>'
          : '<span class="md-soon">Event details soon</span>';

      var matchupHtml = '';
      if (matchup) {
        matchupHtml = '<div class="md-matchup">' +
          '<span class="md-team">' + escapeHtml(matchup.home) + '</span>' +
          '<span class="md-vs">vs</span>' +
          '<span class="md-team away">' + escapeHtml(matchup.away) + '</span>' +
          '</div>';
      } else if (rawTitle) {
        matchupHtml = '<div class="md-event-title">' + escapeHtml(rawTitle) + '</div>';
      }

      /* Status pill on the poster, bottom-left; the whole card is one
         link that opens the event in a new tab. */
      var statusPill = status.className === 'live'
        ? '<span class="md-status md-live">' + escapeHtml(status.label) + '</span>'
        : status.className === 'upcoming'
          ? '<span class="md-status md-upcoming">' + escapeHtml(comingSoonLabel) + '</span>'
          : '';

      html += (canClick
        ? '<a class="md-card md-' + status.className + '" href="' + safeHref + '" target="_blank" rel="noopener"'
        : '<article class="md-card md-' + status.className + '"') +
        ' style="' + accentStyle + '" data-match-id="' + escapeHtml(id) + '" aria-label="' + imgAlt + '">' +
        '<div class="md-thumb">' +
          '<img src="' + imgSrc + '" alt="' + imgAlt + '" ' +
               (i < EAGER_CARDS ? 'loading="eager"' : 'loading="lazy"') + ' decoding="async" ' +
               'onerror="this.onerror=null;this.src=\'' + FALLBACK.replace(/'/g, '\\x27') + '\'">' +
          statusPill +
        '</div>' +
        '<div class="md-info">' +
          (tournament ? '<div class="md-tournament">' + tournament + '</div>' : '') +
          matchupHtml +
          '<div class="md-footer">' +
            (time ? '<time class="md-time">' + time + '</time>' : '<span class="md-time"></span>') +
            '<span class="md-actions">' + watchHtml + '</span>' +
          '</div>' +
        '</div>' +
        (canClick ? '</a>' : '</article>');
    }

    html += mdViewAllCard(viewAllLink, viewAllLabel);
    track.innerHTML = html;
  }

  var SNAPSHOT_URL = apis.willowSnapshot || '';

  /* Freshness parameter is per request: every refresh cycle asks the
     CDN for a brand-new copy instead of reusing the page-load stamp. */
  function stamp(url) {
    return url + (url.indexOf('?') > -1 ? '&' : '?') + '_ts=' + Date.now();
  }

  function getJSON(url, token) {
    return new Promise(function (resolve, reject) {
      var controller = typeof window.AbortController === 'function' ? new window.AbortController() : null;
      var options = { cache: 'no-store' };
      var settled = false;
      var timeout;
      if (controller) options.signal = controller.signal;
      function finish(error, payload) {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeout);
        if (error) reject(error); else resolve(payload);
      }
      timeout = window.setTimeout(function () {
        if (controller) controller.abort();
        finish(new Error('Request timed out'));
      }, 12000);
      fetch(stamp(url), options)
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (payload) {
          /* Race guard: a slow, older response must never replace a
             newer one that already rendered. */
          if (token && !token.isCurrent()) throw new Error('Superseded request');
          finish(null, payload);
        }, function (error) { finish(error); });
    });
  }

  var fetchSeq = 0;

  function fetchMatches() {
    if (!API_URL) {
      console.error('[Willow] No API URL configured (cfg.apis.willow / willowLive).');
      track.innerHTML = '<div class="md-error"><strong>Willow feed is not configured</strong>Check script/config.js</div>';
      return;
    }
    var seq = ++fetchSeq;
    var token = { isCurrent: function () { return seq === fetchSeq; } };
    if (!track.querySelector('.md-card')) renderSkeletons(6);
    getJSON(API_URL, token)
      .catch(function () {
        if (!SNAPSHOT_URL) throw new Error('no snapshot');
        return getJSON(SNAPSHOT_URL, token);
      })
      .then(function (data) {
        if (seq !== fetchSeq) return;
        /* Report the feed's own update time to the footer clock. */
        if (data && typeof data === 'object' && window.CnpTVDataTime) {
          window.CnpTVDataTime.report('willow', data.last_updated || data.updatedAt);
        }
        var matches = extractMatches(data).slice(0, 20);
        renderMatches(matches);
      })
      .catch(function (err) {
        if (seq !== fetchSeq) return;
        console.error('[Willow] fetch error:', err);
        if (!track.querySelector('.md-card')) {
          track.innerHTML = '<div class="md-error"><strong>Could not load matches</strong>Please refresh in a moment.</div>';
        }
      });
  }

  function scrollAmt() {
    var c = track.querySelector('.md-card,.md-skeleton');
    if (!c) return 320;
    return (c.getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap || 20)) * 2;
  }
  if (arrowLeft)  arrowLeft.addEventListener('click',  function (e) { e.stopPropagation(); track.scrollBy({ left: -scrollAmt(), behavior: 'smooth' }); });
  if (arrowRight) arrowRight.addEventListener('click', function (e) { e.stopPropagation(); track.scrollBy({ left:  scrollAmt(), behavior: 'smooth' }); });

  var loaded = false;
  var timer = null;

  function load() {
    if (loaded) return;
    loaded = true;
    fetchMatches();
    timer = window.setInterval(function () {
      if (!document.hidden) fetchMatches();
    }, 60000);
  }

  load();

  window.addEventListener('beforeunload', function () { if (timer) window.clearInterval(timer); });
})();