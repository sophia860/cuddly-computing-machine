/* StockSignal — frontend interactions */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Animated counters ---------- */
  function animateCounter(el) {
    var end = parseInt(el.getAttribute('data-end'), 10) || 0;
    if (reduceMotion) {
      el.textContent = end.toLocaleString();
      return;
    }
    var duration = 1400;
    var start = performance.now();
    function tick(now) {
      var p = Math.min(1, (now - start) / duration);
      // easeOutCubic
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased).toLocaleString();
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  document.querySelectorAll('[data-counter]').forEach(animateCounter);

  /* ---------- Last report relative time ---------- */
  var reportEl = document.getElementById('last-report');
  if (reportEl) {
    var startedAt = Date.now();
    function fmtAgo(ms) {
      var s = Math.floor(ms / 1000);
      if (s < 5) return 'just now';
      if (s < 60) return s + 's ago';
      var m = Math.floor(s / 60);
      if (m < 60) return m + 'm ago';
      var h = Math.floor(m / 60);
      return h + 'h ago';
    }
    setInterval(function () {
      reportEl.textContent = fmtAgo(Date.now() - startedAt);
    }, 5000);
  }

  /* ---------- Ticker ---------- */
  var tickerData = [
    { name: 'CVS · Chelsea',         med: 'Vyvanse 30mg',      status: 'in'  },
    { name: 'Walgreens · Williamsburg', med: 'Adderall XR 20mg', status: 'low' },
    { name: 'Duane Reade · UWS',     med: 'Concerta 36mg',     status: 'out' },
    { name: 'Rite Aid · LES',        med: 'Vyvanse 50mg',      status: 'in'  },
    { name: 'CVS · Park Slope',      med: 'Adderall IR 10mg',  status: 'low' },
    { name: 'Walgreens · Astoria',   med: 'Focalin XR 20mg',   status: 'in'  },
    { name: 'CVS · Midtown East',    med: 'Vyvanse 40mg',      status: 'out' },
    { name: 'Duane Reade · FiDi',    med: 'Adderall XR 30mg',  status: 'in'  },
    { name: 'Rite Aid · Bushwick',   med: 'Strattera 40mg',    status: 'low' },
    { name: 'CVS · Harlem',          med: 'Vyvanse 20mg',      status: 'in'  }
  ];
  var track = document.getElementById('ticker-track');
  if (track) {
    function buildTickerHTML() {
      return tickerData.map(function (t) {
        return '<span class="ticker-item">' +
          '<span class="ticker-dot ' + t.status + '"></span>' +
          '<strong>' + t.name + '</strong>' +
          ' · ' + t.med +
          ' · ' + (t.status === 'in' ? 'In stock' : t.status === 'low' ? 'Low' : 'Out') +
          '</span>';
      }).join('');
    }
    // Duplicate content so the marquee loops seamlessly
    track.innerHTML = buildTickerHTML() + buildTickerHTML();
  }

  /* ---------- Map dots ---------- */
  var dotsLayer = document.getElementById('map-dots');
  if (dotsLayer) {
    var SVG_NS = 'http://www.w3.org/2000/svg';
    // Pseudo-locations across the borough shapes (x, y, status)
    var locations = [
      // Manhattan
      [283, 110, 'in'], [285, 160, 'low'], [288, 210, 'out'],
      [290, 260, 'in'], [292, 310, 'in'],  [294, 370, 'low'],
      [298, 420, 'out'],
      // Bronx
      [340, 80, 'in'],  [400, 95, 'low'],  [450, 85, 'out'],
      // Queens
      [470, 240, 'in'], [540, 260, 'low'], [610, 280, 'in'],
      [670, 300, 'out'],
      // Brooklyn
      [410, 400, 'in'], [470, 420, 'low'], [530, 430, 'out'],
      [580, 440, 'in']
    ];
    locations.forEach(function (loc, i) {
      var x = loc[0], y = loc[1], s = loc[2];
      var pulse = document.createElementNS(SVG_NS, 'circle');
      pulse.setAttribute('cx', x);
      pulse.setAttribute('cy', y);
      pulse.setAttribute('r', 5);
      pulse.setAttribute('class', 'map-dot ' + s + ' map-pulse');
      pulse.setAttribute('opacity', '0.5');
      pulse.style.animationDelay = (i * 0.15) + 's';
      var dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', y);
      dot.setAttribute('r', 5);
      dot.setAttribute('class', 'map-dot ' + s);
      dotsLayer.appendChild(pulse);
      dotsLayer.appendChild(dot);
    });
  }

  /* ---------- CTA form ---------- */
  var form = document.getElementById('alert-form');
  var note = document.getElementById('cta-note');
  if (form && note) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var med = (data.get('med') || '').toString().trim();
      var email = (data.get('email') || '').toString().trim();
      var validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!med || !validEmail) {
        note.textContent = 'Please enter a medication and a valid email.';
        note.style.color = 'var(--out)';
        return;
      }
      note.textContent = "You're on the list. We'll alert you the moment " + med + ' is back.';
      note.style.color = 'var(--in)';
      form.reset();
    });
  }

  /* ---------- Year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
