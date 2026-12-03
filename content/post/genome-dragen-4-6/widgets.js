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

  // ---- 1. Who carries the variant: 1,000 people per population ----
  function carriers(root) {
    // Allele frequencies from gnomAD for rs140226575. A person is a
    // carrier if either of their two copies has it: 1 - (1 - p)^2.
    var pops = [
      { name: "Admixed American", p: 0.059 },
      { name: "African", p: 0.0024 },
      { name: "European (non-Finnish)", p: 0.00018 },
      { name: "East or South Asian", p: 0 },
    ];
    var COLS = 50,
      ROWS = 20,
      N = COLS * ROWS;

    root.appendChild(
      el("p", { class: "gx-title" }, "Out of 1,000 people, how many carry it?")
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
        var rate = 1 - Math.pow(1 - pop.p, 2);
        var lit = Math.round(rate * N);
        order.forEach(function (idx, rank) {
          dots[idx].classList.toggle("on", rank < lit);
        });
        var msg;
        if (rate === 0) {
          msg = "Essentially <strong>nobody</strong>: it has not been seen.";
        } else if (lit === 0) {
          msg =
            "<strong>Fewer than 1</strong> in 1,000 (about 1 in " +
            (Math.round(1 / rate / 100) * 100).toLocaleString() +
            " people).";
        } else {
          msg =
            "About <strong>" +
            lit +
            "</strong> in 1,000 (roughly 1 in " +
            Math.round(1 / rate) +
            " people).";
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
        "Each dot is one person. Estimated from gnomAD frequencies; " +
          "a carrier has the variant on at least one of their two copies."
      )
    );
    start();
  }

  // ---- 2. Fast vs slow enzyme: drug level over time ----
  function simulate(mode, k) {
    // Simple illustrative model, not real drug data.
    var dt = 0.05,
      gut = 1,
      drug = 0,
      active = 0,
      out = [];
    for (var t = 0; t <= 24; t += dt) {
      var absorbed = 1.2 * gut * dt;
      gut -= absorbed;
      if (mode === 0) {
        drug += absorbed - k * drug * dt;
        out.push(drug);
      } else {
        var made = k * drug * dt;
        drug += absorbed - made - 0.15 * drug * dt;
        active += made - 0.3 * active * dt;
        out.push(active);
      }
    }
    return out;
  }

  function metab(root) {
    var W = 520,
      H = 230,
      L = 34,
      B = 30,
      T = 12,
      R = 10;
    var modes = [
      {
        label: "A drug the enzyme breaks down",
        y: "Drug in the body",
        text:
          "With the <strong>slow version</strong>, the drug climbs higher " +
          "and hangs around much longer from the same dose.",
      },
      {
        label: "A drug the enzyme has to switch on",
        y: "Active form in the body",
        text:
          "With the <strong>slow version</strong>, less of the working " +
          "form ever gets made, so the same dose does less.",
      },
    ];
    root.appendChild(
      el("p", { class: "gx-title" }, "Same dose, two different enzymes")
    );
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img" });
    svg.appendChild(
      el("path", {
        class: "gx-axis",
        d: "M" + L + " " + T + "V" + (H - B) + "H" + (W - R),
      })
    );
    svg.appendChild(
      el(
        "text",
        { class: "gx-label", x: W - R, y: H - 8, "text-anchor": "end" },
        "Time after taking a dose →"
      )
    );
    var yLabel = el("text", {
      class: "gx-label",
      x: 12,
      y: H - B,
      transform: "rotate(-90 12 " + (H - B) + ")",
    });
    svg.appendChild(yLabel);
    var lines = ["gx-normal", "gx-slow"].map(function (cls) {
      var p = el("path", { class: "gx-line " + cls, pathLength: 1 });
      svg.appendChild(p);
      return p;
    });
    var tags = [
      ["gx-fill-normal", "Typical enzyme"],
      ["gx-fill-slow", "Slow enzyme (mine)"],
    ].map(function (d) {
      var t = el("text", { class: "gx-text " + d[0] }, d[1]);
      svg.appendChild(t);
      return t;
    });
    var readout = el("p", { class: "gx-readout", "aria-live": "polite" });
    var current = 0;

    function draw(i) {
      current = i;
      var series = [simulate(i, 0.35), simulate(i, 0.1)];
      var max = Math.max.apply(null, series[0].concat(series[1])) * 1.08;
      series.forEach(function (s, n) {
        var d = "",
          peak = 0;
        s.forEach(function (v, idx) {
          var x = L + (idx / (s.length - 1)) * (W - L - R);
          var y = H - B - (v / max) * (H - B - T);
          d += (idx ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
          if (v > s[peak]) peak = idx;
        });
        var line = lines[n];
        line.classList.remove("draw");
        line.setAttribute("d", d);
        var px = L + (peak / (s.length - 1)) * (W - L - R);
        var py = H - B - (s[peak] / max) * (H - B - T);
        tags[n].setAttribute("x", Math.min(px + 40, W - 150));
        tags[n].setAttribute("y", Math.max(py + (n ? -8 : 34), T + 12));
      });
      yLabel.textContent = modes[i].y + " →";
      readout.innerHTML = modes[i].text;
      svg.setAttribute("aria-label", readout.textContent);
      // Force a reflow so the draw animation restarts.
      void svg.getBoundingClientRect();
      lines.forEach(function (l) {
        l.classList.add("draw");
      });
    }

    var start = buttons(
      root,
      modes.map(function (m) {
        return m.label;
      }),
      draw
    );
    var replay = el("button", { type: "button", class: "gx-btn" }, "Replay");
    replay.addEventListener("click", function () {
      draw(current);
    });
    root.lastChild.appendChild(replay);
    root.appendChild(svg);
    root.appendChild(readout);
    root.appendChild(
      el(
        "p",
        { class: "gx-note" },
        "Illustration only. The curves show the idea, not measurements " +
          "of any real drug or of me."
      )
    );
    start();
  }

  // ---- 3. HbA1c: typical response vs with the variant ----
  function hba1c(root) {
    var W = 520,
      H = 150,
      L = 20,
      R = 20,
      LO = 5,
      HI = 11;
    var copies = 1;
    root.appendChild(
      el("p", { class: "gx-title" }, "What a 0.25 point difference looks like")
    );
    var row = el("div", { class: "gx-controls" });
    var id = "gx-hba1c-start";
    row.appendChild(el("label", { for: id }, "Starting HbA1c"));
    var slider = el("input", {
      type: "range",
      id: id,
      min: 7,
      max: 11,
      step: 0.1,
      value: 8.5,
    });
    row.appendChild(slider);
    root.appendChild(row);

    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img" });
    function x(v) {
      return L + ((v - LO) / (HI - LO)) * (W - L - R);
    }
    svg.appendChild(
      el("line", { class: "gx-axis", x1: L, x2: W - R, y1: H - 28, y2: H - 28 })
    );
    for (var v = LO; v <= HI; v++) {
      svg.appendChild(
        el("line", {
          class: "gx-axis",
          x1: x(v),
          x2: x(v),
          y1: H - 28,
          y2: H - 23,
        })
      );
      svg.appendChild(
        el(
          "text",
          { class: "gx-label", x: x(v), y: H - 8, "text-anchor": "middle" },
          v + "%"
        )
      );
    }
    var marks = [
      ["gx-fill-dim", 24],
      ["gx-fill-normal", 58],
      ["gx-fill-slow", 92],
    ].map(function (d) {
      var dot = el("circle", { class: d[0], cy: d[1], r: 7 });
      var label = el("text", { class: "gx-text", y: d[1] + 4 });
      svg.appendChild(dot);
      svg.appendChild(label);
      return { dot: dot, label: label };
    });
    var readout = el("p", { class: "gx-readout", "aria-live": "polite" });

    function update() {
      var start = parseFloat(slider.value);
      var typical = start - 1;
      var variant = typical - 0.25 * copies;
      var rows = [
        [start, "Before: " + start.toFixed(1) + "%"],
        [typical, "Typical response: " + typical.toFixed(1) + "%"],
        [
          variant,
          "With " +
            copies +
            (copies === 1 ? " copy" : " copies") +
            " of the variant: " +
            variant.toFixed(2) +
            "%",
        ],
      ];
      rows.forEach(function (r, i) {
        marks[i].dot.setAttribute("cx", x(r[0]));
        var right = x(r[0]) < W * 0.5;
        marks[i].label.setAttribute("x", x(r[0]) + (right ? 14 : -14));
        marks[i].label.setAttribute("text-anchor", right ? "start" : "end");
        marks[i].label.textContent = r[1];
      });
      readout.innerHTML =
        "Starting at " +
        start.toFixed(1) +
        "%, the average person in the study would land near " +
        typical.toFixed(1) +
        "%. Carriers averaged <strong>" +
        (0.25 * copies).toFixed(2) +
        " points lower</strong>, near " +
        variant.toFixed(2) +
        "%.";
      svg.setAttribute("aria-label", readout.textContent);
    }
    slider.addEventListener("input", update);
    var start = buttons(
      root,
      ["One copy (me)", "Two copies"],
      function (i) {
        copies = i + 1;
        update();
      }
    );
    root.appendChild(svg);
    root.appendChild(readout);
    root.appendChild(
      el(
        "p",
        { class: "gx-note" },
        "Illustration of study averages in Type 2 Diabetes (Dawed et al., " +
          "2023), assuming a typical 1 point drop. Not a prediction for " +
          "any one person, including me."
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
