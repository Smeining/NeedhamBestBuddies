{
  const $ = id => document.getElementById(id), all = s => document.querySelectorAll(s);
  const usd = n => "$" + n.toLocaleString("en-US");
  const pct = Math.min(100, SITE.raised / SITE.goal * 100);
  $("raised").textContent = usd(SITE.raised);
  $("raisedLabel").textContent = SITE.raisedLabel;
  $("goal").textContent = usd(SITE.goal);
  $("togo").textContent = usd(Math.max(0, SITE.goal - SITE.raised));
  $("fill").style.width = pct + "%";
  $("meter").setAttribute("aria-label", `${usd(SITE.raised)} of ${usd(SITE.goal)}`);
  all("[data-ig]").forEach(a => a.href = SITE.instagram);
  const contact = SITE.email ? "mailto:" + SITE.email : SITE.instagram;
  all("[data-contact]").forEach(a => a.href = contact);
  if (SITE.email) {
    const a = document.createElement("a");
    a.href = contact; a.textContent = SITE.email;
    $("mail").append(a); $("mail").hidden = false;
  }
  if (SITE.giveLink) {
    all("[data-give]").forEach(a => a.href = SITE.giveLink);
    $("giveBtn").href = SITE.giveLink;
    $("giveBtn").hidden = $("open").hidden = false;
    $("closed").hidden = $("contactBtn").hidden = true;
  }
}
