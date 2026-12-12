var CNPTV_CONF = {
  siteName: "CnpTV Live",

  build: "32",
  heroSlideDuration: 4000,   /* hero auto-slides every 4 seconds */
  maxHeroMatches: 8,
  heroFeedUrl: "",
  eventRefreshMs: 300000,

  /* ---- Hero Watch Now button (config-controlled) ---------------------
     Change bg / text here and every hero poster button follows.
     Values must be valid CSS colors (hex, rgb(), named...). */
  heroButton: {
    bg: "#ffffff",
    text: "#0c0e12"
  },

  /* ---- Match card neon accents ---------------------------------------
     Each match card on the home page gets its own colour field from
     this palette, in order (cyan, orange, green, purple, pink, blue,
     gold, teal, red, lime). Reorder / recolour freely — the border,
     poster glow, type line and hover light all follow the card colour. */
  cardAccents: [
    "#38dcff", "#ff943c", "#34d399", "#a78bfa", "#f472b6",
    "#60a5fa", "#fbbf24", "#2dd4bf", "#f87171", "#a3e635"
  ],

  apis: {
    football:            "https://sonujson-v5.pages.dev/Data/events/football.json",
    cricket:             "https://sonujson-v5.pages.dev/Data/events/cricket.json",
    willow:              "https://sonujson-v7.pages.dev/Data/willow.json",
    willowLive:          "https://sonujson-v7.pages.dev/Data/willow.json",
    willowSnapshot:      "https://sonujson-v5.pages.dev/Data/willow.json",
    fancode:             "https://raw.githubusercontent.com/kajju027/Fancode-Events-Json/refs/heads/main/fancode.json",
    fanCode:             "https://raw.githubusercontent.com/kajju027/Fancode-Events-Json/refs/heads/main/fancode.json",
    fancodeSnapshot:     "",
    fanCodeSnapshot:     "",
    otherSports:         "https://sonujson-v6.pages.dev/Data/events/allinone.json",
    otherSportsSnapshot: "",
    sonyLiv:             "https://raw.githubusercontent.com/kajju027/SonyLiv-Events-Json/refs/heads/main/sonyliv.json",
    sony:                "https://raw.githubusercontent.com/kajju027/SonyLiv-Events-Json/refs/heads/main/sonyliv.json"
  },

  sections: {
    football:    { link: "/watch/football/",   idMode: "param", idKey: "id", viewAllLink: "/watch/football/"  },
    cricket:     { link: "/watch/cricket/",    idMode: "param", idKey: "id", viewAllLink: "/watch/cricket/"   },
    willow:      { link: "/watch/willow/",     idMode: "param", idKey: "", viewAllLink: "/watch/willow/"      },
    fancode:     { link: "/watch/fancode/pz/", idMode: "param", idKey: "id", viewAllLink: "/watch/fancode/"   },
    otherSports: { link: "/watch/others/",     idMode: "param", idKey: "id", viewAllLink: "/watch/others/"    },
    sonyLiv:     { link: "/watch/sliv/",       idMode: "param", idKey: "id", viewAllLink: "/watch/sliv/"      }
  },

  /* Other Sports Events: values of the "cat" field that must be removed.
     Comparison is done after trimming whitespace and lower-casing. */
  otherSportsExclude: ["cricket", "football"],

  cardLimit: 10,
  upcomingClickable: true,

  siteBase: "",

  labels: {
    watchNow:   "Watch Now",
    comingSoon: "Coming Soon",
    viewAll:    "View All Events"
  },

  /* ---- Button theme --------------------------------------------------
     Watch Now = white background, black text. Coming Soon = the exact
     opposite (black button, white text). The eventColors palette below
     is kept for backward compatibility only — scripts no longer apply
     it to match-card buttons. */
  eventColors: {
    red:    { bg: "#e03131", text: "#ffffff" },
    blue:   { bg: "#1971c2", text: "#ffffff" },
    green:  { bg: "#2f9e44", text: "#ffffff" },
    orange: { bg: "#ff943c", text: "#2a1200" },
    purple: { bg: "#7048e8", text: "#ffffff" },
    black:  { bg: "#111318", text: "#ffffff" },
    white:  { bg: "#ffffff", text: "#111318" }
  },
  defaultEventColor: "white",

  playerBase: "",

  routes: {
    willowPlayer:  "/watch/willow/",
    fancodePlayer: "/watch/fancode/pz/",
    sonyPlayer:    "/watch/sliv/"
  },

  willowPlayerMode: "stream",

  heroMatches: []
};

window.CNPTV_CONFIG      = CNPTV_CONF;
window.MATCHDEKHO_CONFIG = CNPTV_CONF;

/* ---- Per-card neon accents (shared by every card script) ------------
   Every match card on the home page carries its own glowing colour
   field, in the spirit of the footer "Join Telegram" button: border,
   poster glow, logo rings, type line and hover light all follow it.
   Usage (any card script):
     style="' + window.CnpTVAccents.vars(index) + '"        // inline vars
   Colour order is configured in CNPTV_CONF.cardAccents above. */
window.CnpTVAccents = (function () {
  var DEFAULTS = ['#38dcff', '#ff943c', '#34d399', '#a78bfa', '#f472b6',
                  '#60a5fa', '#fbbf24', '#2dd4bf', '#f87171', '#a3e635'];

  function hexToRgba(hex, alpha) {
    var clean = String(hex || '').replace('#', '').trim();
    if (clean.length === 3) clean = clean.replace(/(.)/g, '$1$1');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '';
    return 'rgba(' + parseInt(clean.slice(0, 2), 16) + ',' +
      parseInt(clean.slice(2, 4), 16) + ',' +
      parseInt(clean.slice(4, 6), 16) + ',' + alpha + ')';
  }

  function accentAt(index) {
    var cfg = window.CNPTV_CONFIG || window.MATCHDEKHO_CONFIG || {};
    var list = Array.isArray(cfg.cardAccents) && cfg.cardAccents.length ? cfg.cardAccents : DEFAULTS;
    var value = list[(Number(index) || 0) % list.length];
    return String(value && /^#?[0-9a-fA-F]{3,6}$/.test(String(value).trim()) ? String(value).trim() : list[0]);
  }

  /* soft = background washes, mid = poster glow, glow = logo rings /
     strong accents, line = card borders. */
  function vars(index) {
    var accent = accentAt(index);
    return '--card-accent:' + accent + ';' +
      '--card-accent-soft:' + hexToRgba(accent, 0.13) + ';' +
      '--card-accent-mid:' + hexToRgba(accent, 0.34) + ';' +
      '--card-accent-glow:' + hexToRgba(accent, 0.55) + ';' +
      '--card-accent-line:' + hexToRgba(accent, 0.30) + ';';
  }

  return { vars: vars, accentAt: accentAt, hexToRgba: hexToRgba };
})();

window.CnpTVHelper = (function () {
  function buildUrl(sectionCfg, eventId) {
    var cfg = window.CNPTV_CONFIG || window.MATCHDEKHO_CONFIG || {};
    var siteBase = String(cfg.siteBase || "").replace(/\/+$/, "");
    var base = String(sectionCfg && sectionCfg.link || "");
    if (!base) return "";
    var resolved = (base.indexOf("://") === -1 && siteBase) ? (siteBase + base) : base;
    if (!eventId) return resolved;
    var mode = String(sectionCfg.idMode || "param");
    var key  = String(sectionCfg.idKey  || "id");
    if (mode === "path") {
      return resolved.replace(/\/$/, "") + "/" + encodeURIComponent(eventId);
    }
    var sep = resolved.indexOf("?") > -1 ? "&" : "?";
    return resolved + sep + encodeURIComponent(key) + "=" + encodeURIComponent(eventId);
  }

  function extractId(item) {
    if (!item || typeof item !== "object") return "";
    return String(item.id || item.matchId || item.match_id || item.matchID || item.stream_id || "");
  }

  function toTitleCase(str) {
    return String(str || "").replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  return { buildUrl: buildUrl, extractId: extractId, toTitleCase: toTitleCase };
})();

/* ---- Legacy event color resolver (unused by match-card buttons, kept
   for backward compatibility with other pages) -----------------------
   Usage (any script):
     var pair = window.CnpTVColors.resolve(item);   // { bg, text }
   Accepts item.colors / item.color as a palette name, a hex value or
   { bg, text }. Falls back to the site default (orange). The text
   color is derived automatically from background luminance when only
   a color name/hex is given. */
window.CnpTVColors = (function () {
  function hexToRgb(hex) {
    var clean = String(hex || "").replace("#", "").trim();
    if (clean.length === 3) clean = clean.replace(/(.)/g, "$1$1");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function readableText(rgb) {
    if (!rgb) return "#ffffff";
    /* WCAG relative luminance — dark backgrounds get white text. */
    var luminance = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
    return luminance > 0.62 ? "#111318" : "#ffffff";
  }

  function resolve(item) {
    var cfg = window.CNPTV_CONFIG || window.MATCHDEKHO_CONFIG || {};
    var palette = cfg.eventColors || {};
    var fallbackName = cfg.defaultEventColor || "orange";
    var requested = item && (item.colors || item.color || item.colour);

    if (requested && typeof requested === "object" && !Array.isArray(requested) && (requested.bg || requested.background)) {
      var customBg = String(requested.bg || requested.background);
      var rgbCustom = hexToRgb(customBg);
      return { bg: customBg, text: String(requested.text || requested.fg || readableText(rgbCustom)) };
    }

    var name = String(requested == null ? fallbackName : requested).trim().toLowerCase();
    var fromPalette = palette[name];
    if (fromPalette && fromPalette.bg) {
      return { bg: String(fromPalette.bg), text: String(fromPalette.text || readableText(hexToRgb(fromPalette.bg))) };
    }

    var rgbNamed = hexToRgb(name);
    if (rgbNamed) return { bg: name, text: readableText(rgbNamed) };

    var fallbackPair = palette[fallbackName] || { bg: "#ff943c", text: "#2a1200" };
    return { bg: String(fallbackPair.bg), text: String(fallbackPair.text || readableText(hexToRgb(fallbackPair.bg))) };
  }

  return { resolve: resolve, readableText: readableText, hexToRgb: hexToRgb };
})();

if (typeof CNPTV_CONF !== "undefined" && CNPTV_CONF) {
  CNPTV_CONF.heroMatches = [
    {
      "tournament": "International League T20 2026",
      "homeTeam": {
        "name": "ILT20",
        "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLPb2DPj3zNmfruRqU6BXsmrMIYosxxZA0efvdkBZ_4Q&s=10"
      },
      "awayTeam": {
        "name": "ILT20",
        "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLPb2DPj3zNmfruRqU6BXsmrMIYosxxZA0efvdkBZ_4Q&s=10"
      },
      "poster": "https://images.fancode.com/skillup-uploads/cms-media/4251067_53162_ADKR_GG_FC-APP.jpg",
      "date": "4TH December 2026 - 8:00 PM",
      "status": "live",
      "venue": "Dubai International Stadium",
      "colors": "blue",
      "watchUrl": "/home/live/ilt20.html"
    },
    {
      "tournament": "Bangladesh tour of South Africa 2026",
      "homeTeam": {
        "name": "South Africa",
        "logo": "https://flagpedia.net/data/flags/w1160/za.webp"
      },
      "awayTeam": {
        "name": "Bangladesh",
        "logo": "https://flagpedia.net/data/flags/w1160/bd.webp"
      },
      "poster": "https://images.fancode.com/skillup-uploads/cms-media/SA_vs_BAN_ODI_2026_FC-App.jpg",
      "date": "04 December 2026, 05:00 PM",
      "status": "upcoming",
      "venue": "",
      "colors": "green",
      "watchUrl": "/home/live/sa-vs-ban.html"
    }
  ];
}

if(typeof CNPTV_CONF!=='undefined'&&CNPTV_CONF){
  CNPTV_CONF.heroMatches = [
    {
      "tournament": "International League T20 2026",
      "homeTeam": {
        "name": "Desert Vipers",
        "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLPb2DPj3zNmfruRqU6BXsmrMIYosxxZA0efvdkBZ_4Q&s=10"
      },
      "awayTeam": {
        "name": "Abu Dhabi Knight Riders",
        "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLPb2DPj3zNmfruRqU6BXsmrMIYosxxZA0efvdkBZ_4Q&s=10"
      },
      "poster": "https://images.fancode.com/skillup-uploads/cms-media/4251075_53162_DV_ADKR_FC-APP.jpg",
      "date": "12 December 2026 - 7:30 PM",
      "colors": {
        "bg": "#2dd4bf",
        "text": "#06231f"
      },
      "watchUrl": "/home/live/ilt20.html"
    },
    {
      "tournament": "Men's Big Bash League 2026",
      "homeTeam": {
        "name": "Melbourne",
        "logo": "https://img.sofascore.com/api/v1/unique-tournament/11162/image/dark"
      },
      "awayTeam": {
        "name": "Perth",
        "logo": "https://img.sofascore.com/api/v1/unique-tournament/11162/image/dark"
      },
      "poster": "https://imgh.in/host/t4i7rv",
      "date": "12 December 2026, 03:00 PM",
      "colors": {
        "bg": "#ff943c",
        "text": "#111318"
      },
      "watchUrl": "/home/live/bbl.html"
    },
    {
      "tournament": "New Zealand tour of Australia, 2026-27",
      "homeTeam": {
        "name": "Australia",
        "logo": "https://flagpedia.net/data/flags/w1160/au.webp"
      },
      "awayTeam": {
        "name": "New Zealand",
        "logo": "https://flagpedia.net/data/flags/w1160/nz.webp"
      },
      "poster": "https://imgh.in/host/nfj8gf",
      "date": "13 December 2026 - 7:30 AM",
      "colors": "green",
      "watchUrl": "/home/live/aus-vs-nz.html"
    },
    {
      "tournament": "Bangladesh Tour Of SouthAfrica 2026",
      "homeTeam": {
        "name": "South Africa",
        "logo": "https://flagpedia.net/data/flags/w1160/za.webp"
      },
      "awayTeam": {
        "name": "Bangladesh",
        "logo": "https://flagpedia.net/data/flags/w1160/bd.webp"
      },
      "poster": "https://images.fancode.com/skillup-uploads/cms-media/Cricket_FC-App-v2123.png",
      "date": "12 December 2026, 09:00 PM",
      "colors": {
        "bg": "#38dcff",
        "text": "#04222b"
      },
      "watchUrl": "/home/live/sa-vs-ban.html"
    }
  ];
}
