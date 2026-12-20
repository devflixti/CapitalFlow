// CapitalFlow website: flow river, count-up numbers, what-if calculator, reveal on scroll.
// No tracking, no cookies, no external requests.
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");
  var lang = document.documentElement.lang || "de";
  var de = lang.indexOf("de") === 0;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function money(v, digits) {
    return new Intl.NumberFormat(de ? "de-DE" : "en-IE", {
      style: "currency", currency: "EUR",
      minimumFractionDigits: digits || 0, maximumFractionDigits: digits || 0
    }).format(v);
  }

  // App Store links
  document.querySelectorAll("[data-appstore]").forEach(function (a) {
    a.href = "https://apps.apple.com/app/id6775168401";
  });

  // Reveal on scroll
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 }) : null;
  document.querySelectorAll(".reveal").forEach(function (el, i) {
    el.style.transitionDelay = (el.dataset.delay || 0) + "ms";
    if (io && !reduce) io.observe(el); else el.classList.add("in");
  });

  // Count-up
  function countUp(el) {
    var target = parseFloat(el.dataset.count), dur = 1400, start = null;
    if (reduce) { el.textContent = money(target); return; }
    function step(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = money(target * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var countIO = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); countIO.unobserve(e.target); } });
  }, { threshold: 0.6 }) : null;
  document.querySelectorAll("[data-count]").forEach(function (el) {
    if (countIO) countIO.observe(el); else el.textContent = money(parseFloat(el.dataset.count));
  });

  // Flow river (SVG). Income on the left splits into four streams.
  function river(svg, parts, income) {
    var NS = "http://www.w3.org/2000/svg";
    var W = 1000, H = 420, x0 = 150, x1 = 690, gap = 14;
    var total = parts.reduce(function (s, p) { return s + p.value; }, 0);
    var scale = (H - 40 - gap * (parts.length - 1)) / total;
    var srcTop = (H - total * scale) / 2;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = "";
    var defs = document.createElementNS(NS, "defs");
    defs.innerHTML = '<filter id="glow' + svg.id + '" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    svg.appendChild(defs);
    // income bar
    var bar = document.createElementNS(NS, "rect");
    bar.setAttribute("x", x0 - 12); bar.setAttribute("y", srcTop); bar.setAttribute("width", 12);
    bar.setAttribute("height", total * scale); bar.setAttribute("rx", 6); bar.setAttribute("fill", "#7189FF");
    svg.appendChild(bar);
    var t1 = document.createElementNS(NS, "text");
    t1.setAttribute("x", 0); t1.setAttribute("y", H / 2 - 8); t1.setAttribute("class", "sub");
    t1.textContent = de ? "Einkommen" : "Income";
    var t2 = document.createElementNS(NS, "text");
    t2.setAttribute("x", 0); t2.setAttribute("y", H / 2 + 20); t2.setAttribute("class", "amount");
    t2.textContent = money(income);
    svg.appendChild(t1); svg.appendChild(t2);

    var s = srcTop, d = 20;
    parts.forEach(function (p, i) {
      var h = p.value * scale;
      var sy = s + h / 2, dy = d + h / 2;
      var grad = document.createElementNS(NS, "linearGradient");
      grad.id = "rg" + i + svg.id;
      grad.innerHTML = '<stop offset="0" stop-color="#7189FF" stop-opacity=".55"/><stop offset="1" stop-color="' + p.color + '" stop-opacity=".9"/>';
      defs.appendChild(grad);
      var path = "M" + x0 + "," + sy + " C" + (x0 + 270) + "," + sy + " " + (x1 - 270) + "," + dy + " " + x1 + "," + dy;
      var stream = document.createElementNS(NS, "path");
      stream.setAttribute("d", path); stream.setAttribute("class", "stream");
      stream.setAttribute("stroke", "url(#" + grad.id + ")"); stream.setAttribute("stroke-width", Math.max(2, h));
      svg.appendChild(stream);
      var line = document.createElementNS(NS, "path");
      line.setAttribute("d", path); line.setAttribute("class", "flowline");
      line.style.animationDuration = (1.2 + i * 0.25) + "s";
      svg.appendChild(line);
      if (!reduce) {
        var count = Math.max(3, Math.round(h / 18));
        for (var k = 0; k < count; k++) {
          var dot = document.createElementNS(NS, "circle");
          var off = (Math.random() - 0.5) * h * 0.8;
          dot.setAttribute("r", 1.6 + Math.random() * 2.2);
          dot.setAttribute("fill", p.color);
          dot.setAttribute("opacity", 0.55 + Math.random() * 0.45);
          dot.setAttribute("filter", "url(#glow" + svg.id + ")");
          var dur = (3.2 + Math.random() * 2.4).toFixed(2);
          dot.innerHTML = '<animateMotion dur="' + dur + 's" repeatCount="indefinite" begin="-' + (Math.random() * dur).toFixed(2) +
            's" path="M' + x0 + ',' + (sy + off) + ' C' + (x0 + 270) + ',' + (sy + off) + ' ' + (x1 - 270) + ',' + (dy + off) + ' ' + x1 + ',' + (dy + off) + '"/>';
          svg.appendChild(dot);
        }
      }
      var end = document.createElementNS(NS, "rect");
      end.setAttribute("x", x1); end.setAttribute("y", d); end.setAttribute("width", 8);
      end.setAttribute("height", Math.max(2, h)); end.setAttribute("rx", 4); end.setAttribute("fill", p.color);
      svg.appendChild(end);
      var l1 = document.createElementNS(NS, "text");
      l1.setAttribute("x", x1 + 26); l1.setAttribute("y", dy - 4); l1.setAttribute("class", "label");
      l1.textContent = p.label;
      var l2 = document.createElementNS(NS, "text");
      l2.setAttribute("x", x1 + 26); l2.setAttribute("y", dy + 22); l2.setAttribute("class", "amount");
      l2.textContent = money(p.value);
      svg.appendChild(l1); svg.appendChild(l2);
      s += h; d += h + gap;
    });
  }

  var riverSvg = document.getElementById("river");
  var base = { income: 3200, fixed: 1327, savings: 550, spent: 941 };
  function riverParts(fixed) {
    var free = base.income - fixed - base.savings - base.spent;
    return [
      { label: de ? "Fixkosten" : "Fixed costs", value: fixed, color: "#7189FF" },
      { label: de ? "Sparen & Anlegen" : "Saving & investing", value: base.savings, color: "#A990FF" },
      { label: de ? "Ausgegeben" : "Spent", value: base.spent, color: "#FFC357" },
      { label: de ? "Noch frei" : "Still free", value: free, color: "#35E2A9" }
    ];
  }
  if (riverSvg) river(riverSvg, riverParts(base.fixed), base.income);

  // What-if calculator
  var calc = document.getElementById("whatif");
  if (calc) {
    var boxes = calc.querySelectorAll("input[type=checkbox]");
    var outMonth = document.getElementById("wi-month");
    var outYear = document.getElementById("wi-year");
    var outTen = document.getElementById("wi-ten");
    var outDay = document.getElementById("wi-day");
    var rate = 0.05 / 12, n = 120;
    function update() {
      var saved = 0;
      boxes.forEach(function (b) {
        var row = b.closest(".contract");
        row.classList.toggle("off", !b.checked);
        if (!b.checked) saved += parseFloat(b.dataset.price);
      });
      var fv = saved * ((Math.pow(1 + rate, n) - 1) / rate);
      outMonth.textContent = money(saved, 2);
      outYear.textContent = money(saved * 12);
      outTen.textContent = money(fv);
      outDay.textContent = money(saved / 30.4, 2);
    }
    boxes.forEach(function (b) { b.addEventListener("change", update); });
    update();
  }
})();
