{
  const $ = id => document.getElementById(id), all = s => [...document.querySelectorAll(s)];
  const usd = n => "$" + n.toLocaleString("en-US");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BEAD = 500, beads = Math.round(SITE.goal / BEAD), filled = Math.min(beads, Math.floor(SITE.raised / BEAD));

  // Tabs
  const tabs = all("main > section"), links = all("nav a");
  const show = first => {
    const on = tabs.find(s => "#" + s.id === location.hash) || tabs[0];
    tabs.forEach(s => s.classList.toggle("on", s === on));
    links.forEach(a => {
      const me = a.hash === "#" + on.id;
      me ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
      if (me) a.parentNode.scrollTo({ left: a.offsetLeft - a.parentNode.offsetLeft - 60, behavior: first || calm ? "auto" : "smooth" });
    });
    scrollTo({ top: 0, behavior: "instant" });
  };
  addEventListener("hashchange", () => show());
  show(true);

  // Friendship bracelet: one bead for each $500
  const colors = ["#5a3f99", "#f47735", "#01a09e", "#5cc2e8"];
  all("[data-ring]").forEach(box => {
    let dots = "";
    for (let i = 0; i < beads; i++) {
      const t = i / beads * 2 * Math.PI - Math.PI / 2, on = i < filled;
      dots += `<circle class="${on ? "on" : "off"}" style="--i:${i};${on ? "fill:" + colors[i % colors.length] : ""}" cx="${(200 + 172 * Math.cos(t)).toFixed(1)}" cy="${(200 + 172 * Math.sin(t)).toFixed(1)}" r="12.5"/>`;
    }
    box.innerHTML = `<svg viewBox="0 0 400 400" role="img" aria-label="${usd(SITE.raised)} ${SITE.raisedLabel}, toward a goal of ${usd(SITE.goal)}"><circle class="cord" cx="200" cy="200" r="172"/>${dots}<text class="n" x="200" y="200">${usd(SITE.raised)}</text><text x="200" y="232">${SITE.raisedLabel}</text><text x="200" y="258">Goal: ${usd(SITE.goal)}</text></svg>`;
  });

  // Progress bar in the yellow header, on every tab
  const bar = $("bar"), pct = Math.min(100, SITE.raised / SITE.goal * 100);
  bar.querySelector("span").textContent = `${usd(SITE.raised)} ${SITE.raisedLabel}. Goal: ${usd(SITE.goal)}`;
  requestAnimationFrame(() => requestAnimationFrame(() => bar.querySelector("i").style.width = pct + "%"));

  // The number in the bracelet counts up as the beads go on
  const count = box => {
    const n = box.querySelector(".n"), t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / 1400), e = 1 - (1 - k) ** 3;
      n.textContent = usd(Math.round(SITE.raised * e / 50) * 50);
      k < 1 ? requestAnimationFrame(step) : n.textContent = usd(SITE.raised);
    };
    requestAnimationFrame(step);
  };

  // Gift picker
  const mail = subject => SITE.email ? "mailto:" + SITE.email + "?subject=" + encodeURIComponent(subject) : SITE.instagram;
  const pick = () => {
    const g = document.querySelector("[name=gift]:checked"), n = +g.value, add = Math.floor(n / BEAD);
    const each = BEAD / n, count = Math.ceil(each);
    $("says").textContent = g.dataset.name + ": " + (add > 1 ? `adds ${add} whole beads.` : add ? "adds a whole bead by itself." : `${Number.isInteger(each) ? "" : "about "}${count} gifts like this add one bead.`);
    all("#give .off").forEach((c, i) => c.classList.toggle("new", i < Math.max(1, add)));
    $("contactBtn").href = mail(`I'm interested in giving ${usd(n)} to Needham Best Buddies`);
  };
  all("[name=gift]").forEach(r => r.addEventListener("change", pick));
  pick();

  // Links from settings.js
  all("[data-ig]").forEach(a => a.href = SITE.instagram);
  all("[data-contact]").forEach(a => a.href = mail("Needham Best Buddies"));
  if (SITE.email) {
    const a = document.createElement("a");
    a.href = mail("Needham Best Buddies"); a.textContent = SITE.email;
    $("mail").append(a); $("mail").hidden = false;
  }
  if (SITE.giveLink) {
    $("giveBtn").href = SITE.giveLink;
    $("giveBtn").hidden = $("open").hidden = false;
    $("closed").hidden = $("contactBtn").hidden = true;
  }

  // Photo viewer
  const big = $("big");
  all(".pic").forEach(b => b.addEventListener("click", () => {
    const from = b.querySelector("img"), to = big.querySelector("img");
    to.src = from.src; to.alt = from.alt;
    big.querySelector("p").textContent = b.dataset.cap;
    big.showModal();
  }));
  big.addEventListener("click", e => { if (e.target.tagName !== "IMG") big.close(); });

  // Things roll in as they come into view
  const roll = all(".rise, .ring, .mast .photo, .hero .photo");
  if (calm || !("IntersectionObserver" in window)) roll.forEach(e => e.classList.add("in"));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); if (e.target.matches(".ring")) count(e.target); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: .05 });
    roll.forEach(e => {
      const sib = [...e.parentNode.children].filter(x => x.classList.contains("rise"));
      e.style.setProperty("--d", Math.max(0, sib.indexOf(e)) % 5 * 90 + "ms");
      io.observe(e);
    });
  }
}
