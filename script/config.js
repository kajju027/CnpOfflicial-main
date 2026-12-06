var CNPTV_CONF = {
  siteName: "CnpTV Live",

  build: "28",
  heroSlideDuration: 10000,
  maxHeroMatches: 8,
  heroFeedUrl: "",
  eventRefreshMs: 300000,

  apis: {
    football:            "https://sonujson-v5.pages.dev/Data/events/football.json",
    cricket:             "https://sonujson-v5.pages.dev/Data/events/cricket.json",
    willow:              "https://sonujson-v5.pages.dev/Data/willow.json",
    willowLive:          "https://sonujson-v5.pages.dev/Data/willow.json",
    willowSnapshot:      "",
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
      "watchUrl": "/home/live/sa-vs-ban.html"
    }
  ];
}

if(typeof CNPTV_CONF!=='undefined'&&CNPTV_CONF){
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
      "poster": "https://images.fancode.com/skillup-uploads/cms-media/4251068_53162_MIE_SW_FC-APP.jpg?hash=eyJrZXkiOiJza2lsbHVwLXVwbG9hZHMvY21zLW1lZGlhLzQyNTEwNjhfNTMxNjJfTUlFX1NXX0ZDLUFQUC5qcGciLCJlZGl0cyI6eyJyZXNpemUiOnsiZml0IjoiY292ZXIiLCJ3aWR0aCI6ODAwLCJoZWlnaHQiOjEwMDB9LCJ3ZWJwIjp7InF1YWxpdHkiOjYwLCJsb3NzbGVzcyI6ZmFsc2V9fSwib3V0cHV0Rm9ybWF0Ijoid2VicCJ9",
      "date": "6TH December 2026 - 3:00 PM",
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
      "watchUrl": "/home/live/sa-vs-ban.html"
    }
  ];
}
