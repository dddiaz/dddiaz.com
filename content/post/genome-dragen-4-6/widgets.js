// Small interactive illustrations for this post. No dependencies.
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, text) {
    var svg = /^(svg|g|circle|path|line|text)$/.test(tag);
    var node = svg
      ? document.createElementNS(NS, tag)
      : document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      node.setAttribute(k, attrs[k]);
    });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function buttons(parent, labels, onPick, initial) {
    var box = el("div", { class: "gx-controls" });
    var all = labels.map(function (label, i) {
      var b = el("button", { type: "button", class: "gx-btn" }, label);
      b.addEventListener("click", function () {
        pick(i);
      });
      box.appendChild(b);
      return b;
    });
    function pick(i) {
      all.forEach(function (b, j) {
        b.setAttribute("aria-pressed", j === i ? "true" : "false");
      });
      onPick(i);
    }
    parent.appendChild(box);
    return function () {
      pick(initial || 0);
    };
  }

  // ---- 1. Who carries the variant: 1,000 gene copies per population ----
  function carriers(root) {
    // Allele frequencies from gnomAD for rs140226575, matching the table
    // in the post. Each dot is one copy of the gene, so the number of lit
    // dots is the allele frequency itself.
    var pops = [
      { name: "Admixed American", p: 0.059 },
      { name: "African", p: 0.0024 },
      { name: "European (non-Finnish)", p: 0.0002 },
      { name: "East or South Asian", p: 0 },
    ];
    var COLS = 50,
      ROWS = 20,
      N = COLS * ROWS;

    root.appendChild(
      el("p", { class: "gx-title" }, "Out of 1,000 copies of the gene, how many have the variant?")
    );
    var svg = el("svg", {
      viewBox: "0 0 " + COLS * 10 + " " + ROWS * 10,
      role: "img",
    });
    var dots = [];
    for (var i = 0; i < N; i++) {
      var c = el("circle", {
        class: "gx-dot",
        cx: (i % COLS) * 10 + 5,
        cy: Math.floor(i / COLS) * 10 + 5,
        r: 3.4,
      });
      svg.appendChild(c);
      dots.push(c);
    }
    // Fixed pseudo-random order so highlighted dots look scattered
    // but stay the same on every visit.
    var order = dots.map(function (_, i) {
      return i;
    });
    var seed = 7;
    for (var k = N - 1; k > 0; k--) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      var j = seed % (k + 1);
      var t = order[k];
      order[k] = order[j];
      order[j] = t;
    }
    var readout = el("p", { class: "gx-readout", "aria-live": "polite" });

    var start = buttons(
      root,
      pops.map(function (p) {
        return p.name;
      }),
      function (i) {
        var pop = pops[i];
        var rate = pop.p;
        var lit = Math.round(rate * N);
        // Everyone has two copies, so the share of people with at least
        // one variant copy is 1 - (1 - p)^2, roughly double.
        var people = 1 - Math.pow(1 - rate, 2);
        order.forEach(function (idx, rank) {
          dots[idx].classList.toggle("on", rank < lit);
        });
        var msg;
        if (rate === 0) {
          msg = "Essentially <strong>nobody</strong>: it is absent in this dataset.";
        } else if (lit === 0) {
          msg =
            "<strong>Fewer than 1</strong> in 1,000 copies (about 1 in " +
            (Math.round(1 / rate / 100) * 100).toLocaleString() +
            "). That works out to about 1 in " +
            (Math.round(1 / people / 100) * 100).toLocaleString() +
            " people carrying it.";
        } else {
          msg =
            "About <strong>" +
            lit +
            "</strong> in 1,000 copies. Since everyone has two copies, " +
            "about 1 in " +
            Math.round(1 / people) +
            " people carry at least one.";
        }
        readout.innerHTML = pop.name + ": " + msg;
        svg.setAttribute("aria-label", readout.textContent);
      }
    );
    root.appendChild(svg);
    root.appendChild(readout);
    root.appendChild(
      el(
        "p",
        { class: "gx-note" },
        "Each dot is one copy of the ARRB1 gene. Frequencies from gnomAD genomes. " +
          "Everyone has two copies, so the share of people who carry the " +
          "variant is roughly double the share of copies."
      )
    );
    start();
  }

  // Shared: a labelled horizontal bar row.
  function barRow(parent, label) {
    var row = el("div", { class: "gx-row" });
    var track = el("div", { class: "gx-track" });
    var value = el("span", { class: "gx-value" });
    row.appendChild(el("span", { class: "gx-rowlabel" }, label));
    row.appendChild(track);
    row.appendChild(value);
    parent.appendChild(row);
    return { track: track, value: value };
  }

  // ---- 2. Slow enzyme: how much of a dose is left over time ----
  function metab(root) {
    // Illustrative half-lives in hours, not real drug data.
    var HALF = { typical: 4, slow: 12 },
      HOURS = 24;
    root.appendChild(
      el("p", { class: "gx-title" }, "Same dose. How much is still in the body?")
    );
    var controls = el("div", { class: "gx-controls" });
    var play = el("button", { type: "button", class: "gx-btn" }, "▶ Play");
    var id = "gx-metab-time";
    var clock = el("label", { for: id, class: "gx-clock" });
    var slider = el("input", {
      type: "range",
      id: id,
      min: 0,
      max: HOURS,
      step: 0.25,
      value: 12,
    });
    controls.appendChild(play);
    controls.appendChild(clock);
    controls.appendChild(slider);
    root.appendChild(controls);

    var rows = [
      ["Typical enzyme", "gx-bg-normal", HALF.typical],
      ["Slow enzyme (me)", "gx-bg-slow", HALF.slow],
    ].map(function (d) {
      var r = barRow(root, d[0]);
      r.fill = el("div", { class: "gx-fill " + d[1] });
      r.track.appendChild(r.fill);
      r.half = d[2];
      return r;
    });
    var readout = el("p", { class: "gx-readout", "aria-live": "off" });
    root.appendChild(readout);
    root.appendChild(
      el(
        "p",
        { class: "gx-note" },
        "Illustration only. The speeds are made up to show the idea; " +
          "they are not measurements of any real drug or of me."
      )
    );

    function left(half, t) {
      return Math.round(100 * Math.pow(0.5, t / half));
    }
    function show(t) {
      var pct = rows.map(function (r) {
        var p = left(r.half, t);
        r.fill.style.width = p + "%";
        r.value.textContent = p + "% left";
        return p;
      });
      var h = Math.round(t);
      clock.textContent = h + (h === 1 ? " hour" : " hours") + " after the dose";
      readout.innerHTML =
        t < 0.5
          ? "Both start with the full dose."
          : "With a typical enzyme, " +
            pct[0] +
            "% of the dose is left. With the slow enzyme, <strong>" +
            pct[1] +
            "%</strong> is still there.";
    }

    var frame = null;
    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = null;
      play.textContent = "▶ Play";
    }
    play.addEventListener("click", function () {
      if (frame) return stop();
      var t0 = null,
        DURATION = 7000;
      play.textContent = "❚❚ Pause";
      function tick(now) {
        if (t0 === null) t0 = now;
        var t = Math.min(((now - t0) / DURATION) * HOURS, HOURS);
        slider.value = t;
        show(t);
        if (t < HOURS) frame = requestAnimationFrame(tick);
        else stop();
      }
      frame = requestAnimationFrame(tick);
    });
    slider.addEventListener("input", function () {
      stop();
      show(parseFloat(slider.value));
    });
    show(12);
  }

  // ---- 3. HbA1c: typical drop vs with the variant ----
  function hba1c(root) {
    var TYPICAL = 1,
      PER_COPY = 0.25,
      SCALE = 1.6;
    root.appendChild(
      el("p", { class: "gx-title" }, "How much extra effect is that?")
    );
    var typical = barRow(root, "Typical person");
    var carrier = barRow(root, "With the variant");
    function seg(row, cls) {
      var s = el("div", { class: "gx-fill gx-animate " + cls });
      row.track.appendChild(s);
      return s;
    }
    seg(typical, "gx-bg-normal").style.width = (TYPICAL / SCALE) * 100 + "%";
    typical.value.textContent = "−" + TYPICAL.toFixed(2);
    seg(carrier, "gx-bg-normal").style.width = (TYPICAL / SCALE) * 100 + "%";
    var extra = seg(carrier, "gx-bg-slow");
    var readout = el("p", { class: "gx-readout", "aria-live": "polite" });

    var start = buttons(
      root,
      ["No copies", "One copy (me)", "Two copies"],
      function (copies) {
        var more = PER_COPY * copies;
        extra.style.width = (more / SCALE) * 100 + "%";
        carrier.value.textContent = "−" + (TYPICAL + more).toFixed(2);
        readout.innerHTML = copies
          ? "An extra <strong>" +
            more.toFixed(2) +
            " percentage points</strong>, about " +
            Math.round((more / TYPICAL) * 100) +
            "% more effect than typical."
          : "No copies of the variant: the typical response.";
      },
      1
    );
    root.appendChild(readout);
    root.appendChild(
      el(
        "p",
        { class: "gx-note" },
        "Bars show the drop in HbA1c (percentage points) after starting " +
          "a GLP-1 drug. Study averages in Type 2 Diabetes (Dawed et al., " +
          "2023), assuming a typical drop of 1 percentage point. Not a prediction " +
          "for any one person, including me."
      )
    );
    start();
  }

  function mount(id, fn) {
    var root = document.getElementById(id);
    if (root && !root.childNodes.length) fn(root);
  }
  function init() {
    mount("gx-carriers", carriers);
    mount("gx-metab", metab);
    mount("gx-hba1c", hba1c);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
