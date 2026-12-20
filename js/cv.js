/* ==========================================================================
   CV builder. The CV is NOT a separate file: it is built from this page's own
   text (education, roles, projects, talks, contact details) and from
   js/publications-data.js every time "Download CV" is pressed. Change the
   website, and the next CV already has the change. It needs no server, so it
   works the same on any host and when index.html is opened from a folder.
   ========================================================================== */
(function () {
  "use strict";
  var doc = document;
  var sheet = doc.getElementById("cv-sheet");
  if (!sheet) return;

  function $(id) { return doc.getElementById(id); }
  function t(node) { return node ? node.textContent.replace(/\s+/g, " ").trim() : ""; }
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function strong(text) { return el("strong", "", text); }
  function ownText(li) {
    var s = "";
    [].forEach.call(li.childNodes, function (c) { if (c.nodeType === 3) s += c.nodeValue; });
    return s.replace(/\s+/g, " ").trim();
  }
  function section(title) {
    var sec = el("section", "cv-sec");
    sec.appendChild(el("h2", "", title));
    return sec;
  }
  function bullets(items) {
    var ul = el("ul", "cv-list");
    items.forEach(function (x) { ul.appendChild(x); });
    return ul;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  /* Everything is read from the visible website, not from the CV scaffold itself */
  function q(sel) { return doc.querySelector(sel); }
  function qa(sel) { return [].slice.call(doc.querySelectorAll(sel)); }

  var MAIL = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

  function buildHead() {
    var name = t(q(".site-footer .footer-name"));
    var role = t(q(".site-footer .footer-role"));
    var affil = q(".hero-affil");
    if (name) $("cv-name").textContent = name;
    if (role) $("cv-title").textContent = role;
    var org = $("cv-org");
    clear(org);
    if (affil) {
      var link = affil.querySelector("a");
      if (link) {
        var a = el("a", "", t(link));
        a.href = link.getAttribute("href");
        org.appendChild(a);
        org.appendChild(doc.createTextNode(t(affil).slice(t(link).length)));
      } else org.textContent = t(affil);
    }

    var ul = $("cv-contact");
    clear(ul);
    qa(".site-footer .footer-grid [data-email]").forEach(function (a) {
      var p = a.getAttribute("data-email").split("|");
      var addr = p[0] + "@" + p[1];
      var li = el("li");
      li.innerHTML = MAIL;
      var l = el("a", "", addr);
      l.href = "mailto:" + addr;
      li.appendChild(l);
      ul.appendChild(li);
    });
    var order = ["LinkedIn", "ORCID", "Google Scholar", "ResearchGate", "Web of Science"];
    var found = {};
    qa(".site-footer .social-link").forEach(function (a) { found[a.getAttribute("aria-label")] = a; });
    order.concat(Object.keys(found).filter(function (k) { return order.indexOf(k) < 0; })).forEach(function (label) {
      var src = found[label];
      if (!src) return;
      var href = src.getAttribute("href");
      var li = el("li");
      var svg = src.querySelector("svg");
      if (svg) {
        var c = svg.cloneNode(true);
        c.setAttribute("class", "ic");
        li.appendChild(c);
      }
      var shown = (label === "LinkedIn" || label === "ORCID")
        ? href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")
        : label + " profile";
      var l = el("a", "", shown);
      l.href = href;
      li.appendChild(l);
      ul.appendChild(li);
    });
  }

  function buildBody() {
    var body = doc.createDocumentFragment();

    /* Education */
    var rows = qa("#education .timeline > li");
    if (rows.length) {
      var sec = section("Education");
      var ul = el("ul", "cv-list cv-dated");
      rows.forEach(function (r) {
        var li = el("li");
        li.appendChild(el("span", "d", t(r.querySelector(".year"))));
        var d = el("div");
        d.appendChild(strong(t(r.querySelector("h3"))));
        var where = t(r.querySelector(".where"));
        if (where) d.appendChild(doc.createTextNode(", " + where + "."));
        var note = t(r.querySelector(".note"));
        if (note) d.appendChild(doc.createTextNode(" " + note));
        li.appendChild(d);
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      body.appendChild(sec);
    }

    /* Research interests and expertise */
    var interests = qa("#research .interest-list li").map(t);
    var skills = qa("#research .chips li").map(t);
    if (interests.length || skills.length) {
      var rs = section("Research interests and expertise");
      if (interests.length) {
        var p1 = el("p");
        p1.appendChild(strong("Interests:"));
        p1.appendChild(doc.createTextNode(" " + interests.join("; ") + "."));
        rs.appendChild(p1);
      }
      if (skills.length) {
        var p2 = el("p");
        p2.appendChild(strong("Expertise:"));
        p2.appendChild(doc.createTextNode(" " + skills.join("; ") + "."));
        rs.appendChild(p2);
      }
      body.appendChild(rs);
    }

    /* Roles and service */
    var blocks = qa("#roles .role-block");
    if (blocks.length) {
      var roles = section("Roles and service");
      blocks.forEach(function (b) {
        roles.appendChild(el("h3", "", t(b.querySelector("h3"))));
        roles.appendChild(bullets([].map.call(b.querySelectorAll("li"), function (li) {
          var main = ownText(li);
          var sub = t(li.querySelector(".sub"));
          return el("li", "", main + (sub ? ", " + sub : ""));
        })));
      });
      body.appendChild(roles);
    }

    /* Projects */
    var projects = qa("#projects .project");
    if (projects.length) {
      var ps = section("Projects");
      ps.appendChild(bullets(projects.map(function (p) {
        var li = el("li");
        li.appendChild(strong(t(p.querySelector("h3")) + "."));
        var st = t(p.querySelector(".status"));
        if (st) li.appendChild(doc.createTextNode(" " + st));
        return li;
      })));
      body.appendChild(ps);
    }

    /* Teaching, invited lectures and session chairing */
    var panels = qa("#teaching [role=tabpanel]");
    if (panels.length) {
      var ts = section("Teaching, invited lectures and session chairing");
      panels.forEach(function (panel) {
        ts.appendChild(el("h3", "", t(panel.querySelector(".panel-title"))));
        ts.appendChild(bullets([].map.call(panel.querySelectorAll(".row"), function (r) {
          var li = el("li");
          li.appendChild(strong(t(r.querySelector("h4")) + "."));
          var role = t(r.querySelector(".row-role"));
          var date = t(r.querySelector(".row-date"));
          var head = [role, date].filter(Boolean).join(", ");
          var para = t(r.querySelector("p"));
          li.appendChild(doc.createTextNode(" " + [head ? head + "." : "", para].filter(Boolean).join(" ")));
          return li;
        })));
      });
      body.appendChild(ts);
    }

    var target = $("cv-body");
    clear(target);
    target.appendChild(body);
  }

  /* Publications grouped by type, newest first, numbered */
  var groups = [
    ["journal", "Journal articles"],
    ["conference", "Conference papers"],
    ["book", "Books and chapters"],
    ["other", "Datasets and other"]
  ];

  function pubLine(p) {
    var li = el("li");
    if (p.authors) li.appendChild(doc.createTextNode(p.authors + ". "));
    li.appendChild(el("span", "t", p.title + ". "));
    li.appendChild(el("em", "", p.venue + (p.year ? ", " + p.year : "") + "."));
    if (p.doi) {
      li.appendChild(doc.createTextNode(" "));
      var a = el("a", "", "doi:" + p.doi);
      a.href = "https://doi.org/" + p.doi;
      li.appendChild(a);
    } else if (p.url) {
      li.appendChild(doc.createTextNode(" "));
      var u = el("a", "", "View online");
      u.href = p.url;
      li.appendChild(u);
    }
    return li;
  }

  function buildPubs() {
    var box = $("cv-pub-groups");
    clear(box);
    var all = window.PUBLICATIONS || [];
    var n = 0;
    groups.forEach(function (g) {
      var items = all
        .map(function (p, i) { return { p: p, i: i }; })
        .filter(function (x) { return (x.p.type || "other") === g[0]; })
        .sort(function (a, b) { return (b.p.year || 0) - (a.p.year || 0) || a.i - b.i; });
      if (!items.length) return;
      box.appendChild(el("h3", "", g[1] + " (" + items.length + ")"));
      var ol = el("ol", "cv-pubs-list");
      ol.start = n + 1;
      items.forEach(function (x) { n++; ol.appendChild(pubLine(x.p)); });
      box.appendChild(ol);
    });

    /* The note about datasets and patents is taken from the website too */
    var note = qa("main p").filter(function (p) { return /^Also:/.test(t(p)); })[0];
    var noteEl = $("cv-note");
    noteEl.textContent = note ? t(note) : "";
    noteEl.hidden = !note;
  }

  function build() {
    buildHead();
    buildBody();
    buildPubs();
    $("cv-date").textContent = "Updated " + new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  }

  var printing = false;
  function printCv() {
    if (printing) return;
    printing = true;
    var oldTitle = doc.title;
    build();
    doc.title = "Anupama-Jawale-CV"; /* the saved PDF is named after the page title */
    doc.body.classList.add("printing-cv");
    function done() {
      doc.body.classList.remove("printing-cv");
      doc.title = oldTitle;
      clear($("cv-body"));
      printing = false;
      window.removeEventListener("afterprint", done);
    }
    window.addEventListener("afterprint", done);
    window.print();
  }

  /* "Download CV" buttons */
  [].forEach.call(doc.querySelectorAll("[data-cv-download]"), function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); printCv(); });
  });

  /* index.html?download (used by the Publications page) prints straight away */
  if (/[?&]download\b/.test(window.location.search)) {
    window.addEventListener("load", function () { setTimeout(printCv, 500); });
  }
})();
