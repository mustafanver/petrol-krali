// =====================================================================
// PETROL KRALI — SUNUCU (Cloudflare Worker)
// Gerekli ayarlar (Cloudflare panelinde):
//   • D1 veritabanı bağlantısı ........ adı: DB
//   • Secret  BOT_TOKEN ............... BotFather'ın verdiği token
//   • Secret  ADMIN_KEY ............... kendin uydurduğun uzun bir şifre
//   • Text    WEBAPP_URL .............. https://mustafanver.github.io/petrol-krali/
//   • Text    CHANNEL (isteğe bağlı) .. @kanaladi  (bot kanalda yönetici olmalı)
//   • Text    SUPPORT_CONTACT (isteğe bağlı) .. @kullaniciadin
//   • Cron Trigger .................... */10 * * * *   (10 dakikada bir)
// Kurulumdan sonra bir kez aç:  https://<worker-adresin>/admin/setup?key=ADMIN_KEY
// =====================================================================

const VERSION = "6";
const TZ_OFFSET_MIN = 180;   // panel günleri Türkiye saatine göre (UTC+3)
const ADMIN_HTML = "<!doctype html>\n<html lang=\"tr\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<meta name=\"robots\" content=\"noindex\">\n<title>Petrol Kralı · Yönetim</title>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n<link href=\"https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700;800&display=swap\" rel=\"stylesheet\">\n<style>\n:root{\n  --bg:#1a0f09; --surface:#24160e; --surface2:#2e1c12; --line:#4a3020; --line2:#6b4428;\n  --text:#fff4e6; --muted:#c9a888; --dim:#8c6a52;\n  --gold:#ffc94d; --bar:#e9a52b; --green:#2fc96f; --red:#ef5b5f; --teal:#23c0b4;\n}\n*{box-sizing:border-box;margin:0;padding:0}\nbody{font-family:\"Rubik\",system-ui,-apple-system,\"Segoe UI\",sans-serif;background:var(--bg);color:var(--text);min-height:100vh;font-size:14px}\nbutton,input,textarea{font-family:inherit;font-size:inherit;color:inherit}\n.wrap{max-width:1100px;margin:0 auto;padding:16px 16px 60px}\nheader{display:flex;align-items:center;gap:12px;margin-bottom:14px}\nheader h1{font-size:19px;font-weight:800;color:#ffe2b0;flex:1}\nheader h1 small{display:block;font-size:12px;font-weight:500;color:var(--muted)}\n.btn{border:1px solid var(--line2);background:var(--surface2);border-radius:10px;padding:9px 14px;font-weight:700;cursor:pointer;white-space:nowrap}\n.btn:hover{border-color:var(--gold)}\n.btn.primary{background:linear-gradient(180deg,#ffd76a,var(--bar));color:#2a1606;border-color:#ffd76a}\n.btn.danger{border-color:#7a2a2a;color:#ffb0b0}\n.btn.sm{padding:6px 10px;font-size:12px;border-radius:8px}\n.btn:disabled{opacity:.5;cursor:default}\nnav.tabs{display:flex;gap:6px;overflow-x:auto;margin-bottom:16px;padding-bottom:2px}\nnav.tabs button{border:1px solid var(--line);background:transparent;border-radius:999px;padding:8px 14px;font-weight:700;color:var(--muted);cursor:pointer;white-space:nowrap}\nnav.tabs button.on{background:var(--gold);color:#2a1606;border-color:var(--gold)}\n.card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px}\n.card h2{font-size:13px;font-weight:800;letter-spacing:.4px;color:var(--gold);margin-bottom:10px;text-transform:uppercase}\n.grid{display:grid;gap:12px}\n.kpis{grid-template-columns:repeat(4,1fr)}\n.kpi .k{font-size:12px;color:var(--muted);font-weight:600}\n.kpi .v{font-size:26px;font-weight:800;margin-top:4px;font-variant-numeric:tabular-nums}\n.kpi .s{font-size:11px;color:var(--dim);margin-top:2px}\n.charts{grid-template-columns:repeat(3,1fr);margin-top:12px}\n.two{grid-template-columns:1fr 1fr;margin-top:12px}\n@media (max-width:820px){.kpis{grid-template-columns:repeat(2,1fr)}.charts,.two{grid-template-columns:1fr}}\n.chart{position:relative}\n.chart .total{font-size:12px;color:var(--muted);margin:-4px 0 8px}\n.chart svg{width:100%;height:150px;display:block;overflow:visible}\n.tip{position:absolute;pointer-events:none;background:#0f0905;border:1px solid var(--line2);border-radius:8px;padding:6px 8px;font-size:12px;white-space:nowrap;transform:translate(-50%,-110%);display:none;z-index:5}\n.tip b{color:var(--gold)}\ntable{width:100%;border-collapse:collapse}\nth,td{text-align:left;padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:middle}\nth{font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:.3px}\ntd.num,th.num{text-align:right;font-variant-numeric:tabular-nums}\ntr.click{cursor:pointer}\ntr.click:hover td{background:var(--surface2)}\n.tbl{overflow-x:auto}\n.pill{display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;border:1px solid var(--line2);color:var(--muted)}\n.pill.ok{color:#8ff0b5;border-color:#2c6a44}.pill.bad{color:#ffb0b0;border-color:#7a2a2a}\n.muted{color:var(--muted)}.dim{color:var(--dim);font-size:12px}\n.row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}\ninput[type=text],input[type=password],input[type=number],textarea{background:var(--bg);border:1px solid var(--line2);border-radius:10px;padding:10px 12px;outline:none;width:100%}\ninput:focus,textarea:focus{border-color:var(--gold)}\ntextarea{min-height:130px;resize:vertical;line-height:1.45}\n.login{max-width:380px;margin:12vh auto 0;text-align:center}\n.login h1{font-size:24px;color:#ffe2b0;margin:8px 0 4px}\n.login p{color:var(--muted);margin-bottom:16px}\n.login .crown{font-size:46px}\n.err{color:#ffb0b0;font-size:13px;margin-top:8px;min-height:18px}\n.detail{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 14px}\n@media (max-width:620px){.detail{grid-template-columns:repeat(2,1fr)}}\n.detail > div{background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:8px 10px}\n.detail .k{font-size:11px;color:var(--muted)}.detail .v{font-weight:700;margin-top:2px;word-break:break-word}\n.progress{height:10px;border-radius:10px;background:var(--bg);border:1px solid var(--line);overflow:hidden;margin-top:10px}\n.progress i{display:block;height:100%;width:0;background:var(--bar);transition:width .2s}\n.toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#0f0905;border:1px solid var(--gold);padding:10px 16px;border-radius:10px;font-weight:600;display:none;z-index:20;max-width:90%}\n.hidden{display:none!important}\n.empty{color:var(--dim);text-align:center;padding:24px 8px}\npre{background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px;font-size:12px;overflow:auto;max-height:320px;white-space:pre-wrap}\n</style>\n</head>\n<body>\n\n<div class=\"login\" id=\"login\">\n  <div class=\"crown\">👑</div>\n  <h1>Petrol Kralı · Yönetim</h1>\n  <p>Cloudflare'e girdiğin ADMIN_KEY şifresini yaz.</p>\n  <input type=\"password\" id=\"keyIn\" placeholder=\"ADMIN_KEY\" autocomplete=\"current-password\">\n  <div class=\"row\" style=\"margin-top:10px;justify-content:center\"><button class=\"btn primary\" id=\"loginBtn\" style=\"width:100%\">Giriş</button></div>\n  <div class=\"err\" id=\"loginErr\"></div>\n</div>\n\n<div class=\"wrap hidden\" id=\"app\">\n  <header>\n    <h1>👑 Petrol Kralı · Yönetim<small id=\"updated\">–</small></h1>\n    <button class=\"btn sm\" id=\"refresh\">↻ Yenile</button>\n    <button class=\"btn sm\" id=\"logout\">Çıkış</button>\n  </header>\n  <nav class=\"tabs\" id=\"tabs\">\n    <button data-t=\"ozet\" class=\"on\">Özet</button>\n    <button data-t=\"oyuncular\">Oyuncular</button>\n    <button data-t=\"odemeler\">Ödemeler</button>\n    <button data-t=\"duyuru\">Duyuru</button>\n    <button data-t=\"ayarlar\">Ayarlar</button>\n  </nav>\n\n  <!-- ÖZET -->\n  <section id=\"t-ozet\">\n    <div class=\"grid kpis\" id=\"kpis\"></div>\n    <div class=\"grid charts\">\n      <div class=\"card chart\"><h2>Yeni oyuncular</h2><div class=\"total\" id=\"c1t\"></div><svg id=\"c1\"></svg><div class=\"tip\"></div></div>\n      <div class=\"card chart\"><h2>Günlük aktif oyuncu</h2><div class=\"total\" id=\"c2t\"></div><svg id=\"c2\"></svg><div class=\"tip\"></div></div>\n      <div class=\"card chart\"><h2>Stars geliri</h2><div class=\"total\" id=\"c3t\"></div><svg id=\"c3\"></svg><div class=\"tip\"></div></div>\n    </div>\n    <div class=\"grid two\">\n      <div class=\"card\"><h2>En iyi oyuncular (tüm zamanlar)</h2><div class=\"tbl\"><table id=\"topAll\"></table></div></div>\n      <div class=\"card\"><h2>Bu haftanın liderleri</h2><div class=\"tbl\"><table id=\"topWeek\"></table></div></div>\n    </div>\n    <p class=\"dim\" style=\"margin-top:10px\">Günlük aktif oyuncu grafiği bu panelin kurulduğu günden itibaren dolmaya başlar. Günler Türkiye saatine göredir.</p>\n  </section>\n\n  <!-- OYUNCULAR -->\n  <section id=\"t-oyuncular\" class=\"hidden\">\n    <div class=\"card\">\n      <div class=\"row\"><input type=\"text\" id=\"q\" placeholder=\"İsim, @kullanıcı adı veya Telegram ID ara…\" style=\"flex:1;min-width:200px\">\n        <button class=\"btn\" id=\"qBtn\">Ara</button></div>\n      <div class=\"row\" style=\"margin-top:8px\"><span class=\"dim\">Sırala:</span>\n        <button class=\"btn sm\" data-sort=\"recent\">Son girenler</button><button class=\"btn sm\" data-sort=\"top\">En çok kazanan</button><button class=\"btn sm\" data-sort=\"new\">En yeniler</button></div>\n      <div class=\"tbl\" style=\"margin-top:10px\"><table id=\"players\"></table></div>\n    </div>\n    <div class=\"card hidden\" id=\"pDetail\" style=\"margin-top:12px\"></div>\n  </section>\n\n  <!-- ÖDEMELER -->\n  <section id=\"t-odemeler\" class=\"hidden\">\n    <div class=\"card\">\n      <h2>Son ödemeler</h2>\n      <p class=\"dim\" style=\"margin-bottom:8px\">İade edilen ödemede Stars oyuncuya geri döner, satın aldığı şey de hesabından geri alınır.</p>\n      <div class=\"tbl\"><table id=\"payments\"></table></div>\n    </div>\n  </section>\n\n  <!-- DUYURU -->\n  <section id=\"t-duyuru\" class=\"hidden\">\n    <div class=\"card\">\n      <h2>Tüm oyunculara duyuru</h2>\n      <p class=\"dim\" style=\"margin-bottom:10px\">Mesaj, bota mesaj atma izni olan <b id=\"notifyCount\">–</b> oyuncuya gönderilir. Kalın yazı için &lt;b&gt;metin&lt;/b&gt; kullanabilirsin.</p>\n      <textarea id=\"bcText\" placeholder=\"Örn: 🛢 Hafta sonu etkinliği başladı! Bugün satılan her petrol daha çok altın getiriyor.\"></textarea>\n      <div class=\"row\" style=\"margin-top:10px\"><label class=\"row\"><input type=\"checkbox\" id=\"bcBtn\" checked> Altına \"🛢 Oyna\" butonu ekle</label></div>\n      <div class=\"row\" style=\"margin-top:12px\"><button class=\"btn\" id=\"bcTest\">Önce bana gönder (test)</button><button class=\"btn primary\" id=\"bcSend\">Herkese gönder</button></div>\n      <div class=\"progress hidden\" id=\"bcProg\"><i></i></div>\n      <div class=\"dim\" id=\"bcStatus\" style=\"margin-top:8px\"></div>\n    </div>\n  </section>\n\n  <!-- AYARLAR -->\n  <section id=\"t-ayarlar\" class=\"hidden\">\n    <div class=\"card\">\n      <h2>Bot ve sunucu</h2>\n      <div id=\"whInfo\" class=\"dim\">–</div>\n      <div class=\"row\" style=\"margin-top:12px\"><input type=\"text\" id=\"myId\" placeholder=\"Kendi Telegram ID'n (test mesajları için)\" style=\"flex:1;min-width:220px\"><button class=\"btn\" id=\"saveId\">Kaydet</button></div>\n      <p class=\"dim\" style=\"margin-top:6px\">ID'ni Oyuncular sekmesinde kendi adını aratarak bulabilirsin.</p>\n      <div class=\"row\" style=\"margin-top:14px\"><button class=\"btn\" id=\"setupBtn\">Kurulumu yenile (webhook, komutlar, açıklama)</button></div>\n      <pre id=\"setupOut\" class=\"hidden\" style=\"margin-top:10px\"></pre>\n    </div>\n    <div class=\"card\" style=\"margin-top:12px;border-color:#7a2a2a\">\n      <h2 style=\"color:#ffb0b0\">Yeni sezon</h2>\n      <p class=\"dim\" style=\"margin-bottom:10px\">Bütün oyuncuların seviyesi, altını, petrolü, geliştirmeleri ve sıralama puanı sıfırlanır. Stars ile alınan pompa görünümleri ve davet sayıları korunur. <b>Geri alınamaz.</b></p>\n      <div class=\"row\"><input type=\"text\" id=\"resetConfirm\" placeholder=\"Onaylamak için SIFIRLA yaz\" style=\"max-width:260px\"><button class=\"btn danger\" id=\"resetAllBtn\">Herkesi sıfırla</button></div>\n    </div>\n  </section>\n</div>\n<div class=\"toast\" id=\"toast\"></div>\n\n<script>\nconst $ = id => document.getElementById(id);\nconst esc = s => String(s == null ? \"\" : s).replace(/[&<>\"']/g, c => ({ \"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\" }[c]));\nconst nf = n => Math.round(Number(n) || 0).toLocaleString(\"tr-TR\");\nconst ITEM = { pack_s: \"Altın kesesi\", pack_m: \"Altın sandığı\", pack_l: \"Altın kasası\", boost: \"2X üretim\", gold: \"Altın pompa\", pass: \"👑 Kral Pass\", energy: \"Enerji Fırtınası\" };\nconst PREM = { turbo: \"Turbo Pompa\", diamond: \"Elmas Matkap\", bigtank: \"Dev Tank\" };\nconst itemName = x => { const m = /^([a-z]+)@(\\d+)$/.exec(x || \"\"); return m ? (PREM[m[1]] || m[1]) + \" sv\" + m[2] : (ITEM[x] || x); };\nlet KEY = \"\"; try { KEY = localStorage.getItem(\"pk_admin\") || \"\"; } catch (e) {}\nlet MYID = \"\"; try { MYID = localStorage.getItem(\"pk_myid\") || \"\"; } catch (e) {}\nfunction toast(m) { const t = $(\"toast\"); t.textContent = m; t.style.display = \"block\"; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = \"none\", 2600); }\nfunction ago(ms) {\n  if (!ms) return \"–\"; const s = (Date.now() - ms) / 1000;\n  if (s < 60) return \"az önce\"; if (s < 3600) return Math.floor(s / 60) + \" dk önce\"; if (s < 86400) return Math.floor(s / 3600) + \" sa önce\";\n  return Math.floor(s / 86400) + \" gün önce\";\n}\nconst dt = ms => ms ? new Date(ms).toLocaleString(\"tr-TR\", { day: \"2-digit\", month: \"2-digit\", hour: \"2-digit\", minute: \"2-digit\" }) : \"–\";\nasync function api(path, body) {\n  const r = await fetch(\"/admin/api/\" + path, { method: body ? \"POST\" : \"GET\", headers: { \"x-admin-key\": KEY, \"content-type\": \"application/json\" }, body: body ? JSON.stringify(body) : undefined });\n  const j = await r.json().catch(() => ({}));\n  if (r.status === 403) { logout(); throw new Error(\"Şifre yanlış\"); }\n  if (!r.ok) throw new Error(j.error || (\"HTTP \" + r.status));\n  return j;\n}\n\n/* giriş */\nasync function login() {\n  KEY = $(\"keyIn\").value.trim() || KEY; $(\"loginErr\").textContent = \"\";\n  try { await api(\"overview\").then(renderOverview); try { localStorage.setItem(\"pk_admin\", KEY); } catch (e) {} $(\"login\").classList.add(\"hidden\"); $(\"app\").classList.remove(\"hidden\"); }\n  catch (e) { $(\"loginErr\").textContent = e.message === \"Şifre yanlış\" ? \"Şifre yanlış.\" : \"Bağlanılamadı: \" + e.message; }\n}\nfunction logout() { KEY = \"\"; try { localStorage.removeItem(\"pk_admin\"); } catch (e) {} $(\"app\").classList.add(\"hidden\"); $(\"login\").classList.remove(\"hidden\"); }\n$(\"loginBtn\").onclick = login; $(\"keyIn\").onkeydown = e => { if (e.key === \"Enter\") login(); };\n$(\"logout\").onclick = logout;\n\n/* sekmeler */\nlet tab = \"ozet\";\n$(\"tabs\").onclick = e => { const b = e.target.closest(\"button\"); if (!b) return; tab = b.dataset.t;\n  document.querySelectorAll(\"#tabs button\").forEach(x => x.classList.toggle(\"on\", x === b));\n  document.querySelectorAll(\"section[id^=t-]\").forEach(s => s.classList.toggle(\"hidden\", s.id !== \"t-\" + tab)); load(); };\n$(\"refresh\").onclick = () => load();\nfunction load() {\n  const p = { ozet: () => api(\"overview\").then(renderOverview), oyuncular: () => loadPlayers(), odemeler: () => api(\"payments\").then(renderPayments),\n    duyuru: () => api(\"overview\").then(o => $(\"notifyCount\").textContent = nf(o.kpi.notify)), ayarlar: () => api(\"webhook\").then(renderWebhook) }[tab];\n  p().catch(e => toast(\"Hata: \" + e.message));\n}\n\n/* özet */\nfunction renderOverview(o) {\n  $(\"updated\").textContent = \"Güncellendi: \" + new Date().toLocaleTimeString(\"tr-TR\", { hour: \"2-digit\", minute: \"2-digit\" });\n  const k = o.kpi;\n  const cards = [[\"Toplam oyuncu\", nf(k.total), \"+\" + nf(k.new24) + \" son 24 saatte\"], [\"Aktif (24 saat)\", nf(k.active24), nf(k.active7) + \" oyuncu son 7 günde\"],\n    [\"Davetle gelen\", nf(k.invited), k.total ? Math.round(k.invited / k.total * 100) + \"% tüm oyuncuların\" : \"–\"], [\"Bildirim açık\", nf(k.notify), \"duyuru gönderilebilir\"],\n    [\"Toplam Stars\", \"⭐ \" + nf(k.stars), nf(k.payments) + \" ödeme\"], [\"Bugünkü Stars\", \"⭐ \" + nf(k.starsToday), \"Türkiye saatiyle\"],\n    [\"İade edilen\", nf(k.refunds), \"ödeme\"], [\"Toplam satılan petrol\", nf(k.totalScore), \"tüm oyuncular, altın değeri\"]];\n  $(\"kpis\").innerHTML = cards.map(([a, b, c]) => `<div class=\"card kpi\"><div class=\"k\">${a}</div><div class=\"v\">${b}</div><div class=\"s\">${c}</div></div>`).join(\"\");\n  bars(\"c1\", o.days, o.series.newUsers, v => nf(v) + \" yeni oyuncu\"); $(\"c1t\").textContent = \"Son 14 gün: \" + nf(sum(o.series.newUsers));\n  bars(\"c2\", o.days, o.series.dau, v => nf(v) + \" aktif oyuncu\"); $(\"c2t\").textContent = \"Bugün: \" + nf(o.series.dau[o.series.dau.length - 1]);\n  bars(\"c3\", o.days, o.series.stars, v => \"⭐ \" + nf(v)); $(\"c3t\").textContent = \"Son 14 gün: ⭐ \" + nf(sum(o.series.stars));\n  const tbl = (rows, key) => rows.length ? `<tr><th>#</th><th>Oyuncu</th><th class=\"num\">Altın</th></tr>` + rows.map((r, i) => `<tr class=\"click\" data-id=\"${r.id}\"><td>${i + 1}</td><td>${esc(r.name)}</td><td class=\"num\">${nf(r[key])}</td></tr>`).join(\"\") : `<tr><td class=\"empty\">Henüz veri yok</td></tr>`;\n  $(\"topAll\").innerHTML = tbl(o.topAll, \"total_score\"); $(\"topWeek\").innerHTML = tbl(o.topWeek, \"week_score\");\n  document.querySelectorAll(\"#topAll tr.click, #topWeek tr.click\").forEach(tr => tr.onclick = () => { $(\"tabs\").querySelector('[data-t=oyuncular]').click(); openPlayer(tr.dataset.id); });\n}\nconst sum = a => a.reduce((x, y) => x + y, 0);\n/* basit çubuk grafik: tek seri, altın renk, üzerine gelince değer */\nfunction bars(id, days, vals, fmtTip) {\n  const svg = $(id), W = svg.clientWidth || 300, H = 150, padB = 18, padT = 6, n = vals.length;\n  const max = Math.max(1, ...vals), nice = niceMax(max), gap = 2, bw = Math.max(3, (W - gap * (n - 1)) / n);\n  let g = \"\";\n  [0.5, 1].forEach(f => { const y = padT + (H - padB - padT) * (1 - f); g += `<line x1=\"0\" x2=\"${W}\" y1=\"${y}\" y2=\"${y}\" stroke=\"#3a2618\" stroke-width=\"1\"/><text x=\"${W}\" y=\"${y - 3}\" text-anchor=\"end\" font-size=\"10\" fill=\"#8c6a52\">${nf(nice * f)}</text>`; });\n  vals.forEach((v, i) => {\n    const h = v ? Math.max(2, (H - padB - padT) * v / nice) : 0, x = i * (bw + gap), y = H - padB - h;\n    if (h) g += `<path d=\"M${x},${H - padB} V${y + Math.min(4, h)} q0,-${Math.min(4, h)} ${Math.min(4, bw / 2)},-${Math.min(4, h)} H${x + bw - Math.min(4, bw / 2)} q${Math.min(4, bw / 2)},0 ${Math.min(4, bw / 2)},${Math.min(4, h)} V${H - padB} Z\" fill=\"#e9a52b\"/>`;\n    g += `<rect x=\"${x - gap / 2}\" y=\"0\" width=\"${bw + gap}\" height=\"${H}\" fill=\"transparent\" data-i=\"${i}\"/>`;\n    if (i === 0 || i === n - 1 || i === Math.floor(n / 2)) g += `<text x=\"${x + bw / 2}\" y=\"${H - 4}\" text-anchor=\"middle\" font-size=\"10\" fill=\"#8c6a52\">${days[i].slice(5).split(\"-\").reverse().join(\".\")}</text>`;\n  });\n  g += `<line x1=\"0\" x2=\"${W}\" y1=\"${H - padB}\" y2=\"${H - padB}\" stroke=\"#4a3020\" stroke-width=\"1\"/>`;\n  svg.setAttribute(\"viewBox\", `0 0 ${W} ${H}`); svg.innerHTML = g;\n  const tip = svg.parentElement.querySelector(\".tip\");\n  svg.onmousemove = svg.ontouchstart = e => {\n    const r = e.target.closest(\"rect[data-i]\"); if (!r) { tip.style.display = \"none\"; return; }\n    const i = +r.dataset.i, d = days[i].split(\"-\");\n    tip.innerHTML = `<b>${d[2]}.${d[1]}</b> · ${fmtTip(vals[i])}`; tip.style.display = \"block\";\n    const cr = svg.parentElement.getBoundingClientRect(), sr = svg.getBoundingClientRect(), sc = sr.width / W;\n    const h = vals[i] ? (H - padB - padT) * vals[i] / nice : 0;\n    tip.style.left = (sr.left - cr.left + (i * (bw + gap) + bw / 2) * sc) + \"px\";\n    tip.style.top = (sr.top - cr.top + (H - padB - h) * (sr.height / H) - 4) + \"px\";\n    tip.style.transform = `translate(${i > n * 0.75 ? -100 : i < n * 0.25 ? 0 : -50}%, -110%)`;   // kenarlarda taşmasın\n  };\n  svg.onmouseleave = () => tip.style.display = \"none\";\n}\nfunction niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(v))); for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p; return 10 * p; }\n\n/* oyuncular */\nlet sort = \"recent\";\ndocument.querySelectorAll(\"[data-sort]\").forEach(b => b.onclick = () => { sort = b.dataset.sort; $(\"q\").value = \"\"; loadPlayers(); });\n$(\"qBtn\").onclick = () => loadPlayers(); $(\"q\").onkeydown = e => { if (e.key === \"Enter\") loadPlayers(); };\nasync function loadPlayers() {\n  const q = $(\"q\").value.trim();\n  document.querySelectorAll(\"[data-sort]\").forEach(b => b.classList.toggle(\"primary\", !q && b.dataset.sort === sort));\n  const j = await api(\"players?q=\" + encodeURIComponent(q) + \"&sort=\" + sort);\n  $(\"players\").innerHTML = j.list.length ? `<tr><th>Oyuncu</th><th class=\"num\">Seviye</th><th class=\"num\">Kazanılan altın</th><th>Son giriş</th></tr>` +\n    j.list.map(p => `<tr class=\"click\" data-id=\"${p.id}\"><td><b>${esc(p.name)}</b> ${p.username ? `<span class=\"dim\">@${esc(p.username)}</span>` : \"\"}${p.ref_by ? ' <span class=\"pill\">davetli</span>' : \"\"}</td><td class=\"num\">${p.level || 1}</td><td class=\"num\">${nf(p.total_score)}</td><td class=\"dim\">${ago(p.last_seen)}</td></tr>`).join(\"\")\n    : `<tr><td class=\"empty\">Oyuncu bulunamadı</td></tr>`;\n  document.querySelectorAll(\"#players tr.click\").forEach(tr => tr.onclick = () => openPlayer(tr.dataset.id));\n}\nasync function openPlayer(id) {\n  const j = await api(\"player?id=\" + encodeURIComponent(id)); const p = j.player, s = j.state || {};\n  const box = $(\"pDetail\"); box.classList.remove(\"hidden\");\n  const f = (k, v) => `<div><div class=\"k\">${k}</div><div class=\"v\">${v}</div></div>`;\n  box.innerHTML = `<div class=\"row\" style=\"justify-content:space-between\"><h2 style=\"margin:0\">${esc(p.name)} ${p.username ? `<span class=\"dim\">@${esc(p.username)}</span>` : \"\"}</h2><button class=\"btn sm\" id=\"pClose\">Kapat</button></div>\n    <div class=\"detail\">\n      ${f(\"Telegram ID\", p.id)}${f(\"Seviye\", s.level || 1)}${f(\"Altın\", nf(s.coins))}\n      ${f(\"Güç\", nf(j.power))}${f(\"Toplam satış (XP)\", nf(p.total_score))}${f(\"Bu hafta\", nf(p.week_score))}\n      ${f(\"Sahalar\", esc((s.fields || []).join(\", \")))}${f(\"Dokunuş\", nf(s.taps))}${f(\"Seri\", (s.streak || 0) + \"/7\")}\n      ${f(\"Davet ettiği\", nf(j.invited))}${f(\"Davet eden\", p.ref_by ? `<a href=\"#\" data-open=\"${p.ref_by}\" style=\"color:var(--gold)\">${p.ref_by}</a>` : \"–\")}${f(\"Bildirim\", p.blocked ? '<span class=\"pill bad\">botu engelledi</span>' : p.can_notify ? '<span class=\"pill ok\">açık</span>' : '<span class=\"pill\">kapalı</span>')}\n      ${f(\"Katıldı\", dt(p.created_at))}${f(\"Son giriş\", ago(p.last_seen))}${f(\"Ödemeler\", j.payments.length ? j.payments.map(x => itemName(x.item) + \" ⭐\" + x.stars + (x.refunded ? \" (iade)\" : \"\")).join(\"<br>\") : \"–\")}\n    </div>\n    <div class=\"row\"><input type=\"number\" id=\"giftN\" placeholder=\"Altın miktarı\" min=\"1\" style=\"width:160px\"><button class=\"btn\" id=\"giftBtn\">🎁 Altın hediye et</button></div>\n    <div class=\"row\" style=\"margin-top:8px\"><input type=\"text\" id=\"msgT\" placeholder=\"Bu oyuncuya bot üzerinden mesaj…\" style=\"flex:1;min-width:200px\"><button class=\"btn\" id=\"msgBtn\">Mesaj gönder</button></div>\n    <div class=\"row\" style=\"margin-top:8px\"><button class=\"btn sm danger\" id=\"resetP\">Bu oyuncunun ilerlemesini sıfırla</button></div>`;\n  $(\"pClose\").onclick = () => box.classList.add(\"hidden\");\n  box.querySelectorAll(\"[data-open]\").forEach(a => a.onclick = e => { e.preventDefault(); openPlayer(a.dataset.open); });\n  $(\"giftBtn\").onclick = async () => { const n = Math.floor(+$(\"giftN\").value); if (!(n > 0)) return toast(\"Geçerli bir miktar yaz.\");\n    if (!confirm(nf(n) + \" altın \" + p.name + \" adlı oyuncuya hediye edilsin mi?\")) return;\n    try { await api(\"gift\", { id: p.id, coins: n }); toast(\"Hediye gönderildi. Oyuncu oyunu açınca hesabına eklenecek.\"); } catch (e) { toast(\"Hata: \" + e.message); } };\n  $(\"resetP\").onclick = async () => {\n    if (!confirm(p.name + \" adlı oyuncunun seviyesi, altını ve geliştirmeleri sıfırlansın mı? Geri alınamaz.\")) return;\n    try { await api(\"resetPlayer\", { id: p.id }); toast(\"Sıfırlandı.\"); openPlayer(p.id); } catch (e) { toast(\"Hata: \" + e.message); }\n  };\n  $(\"msgBtn\").onclick = async () => { const t = $(\"msgT\").value.trim(); if (!t) return;\n    try { const r = await api(\"message\", { id: p.id, text: t }); toast(r.ok ? \"Mesaj gönderildi.\" : \"Gönderilemedi: \" + r.error); if (r.ok) $(\"msgT\").value = \"\"; } catch (e) { toast(\"Hata: \" + e.message); } };\n  box.scrollIntoView({ behavior: \"smooth\", block: \"start\" });\n}\n\n/* ödemeler */\nfunction renderPayments(j) {\n  $(\"payments\").innerHTML = j.list.length ? `<tr><th>Tarih</th><th>Oyuncu</th><th>Ürün</th><th class=\"num\">Stars</th><th></th></tr>` +\n    j.list.map(x => `<tr><td class=\"dim\">${dt(x.created_at)}</td><td>${esc(x.name || x.user_id)}</td><td>${esc(itemName(x.item))}</td><td class=\"num\">⭐ ${nf(x.stars)}</td>\n      <td class=\"num\">${x.refunded ? '<span class=\"pill bad\">iade edildi</span>' : `<button class=\"btn sm danger\" data-refund=\"${esc(x.charge_id)}\">İade et</button>`}</td></tr>`).join(\"\")\n    : `<tr><td class=\"empty\">Henüz ödeme yok</td></tr>`;\n  document.querySelectorAll(\"[data-refund]\").forEach(b => b.onclick = async () => {\n    if (!confirm(\"Bu ödeme iade edilsin mi? Stars oyuncuya geri döner, satın aldığı şey hesabından alınır.\")) return;\n    b.disabled = true;\n    try { const r = await api(\"refund\", { charge_id: b.dataset.refund }); toast(r.ok ? \"İade edildi.\" : \"İade olmadı: \" + r.error); api(\"payments\").then(renderPayments); }\n    catch (e) { toast(\"Hata: \" + e.message); b.disabled = false; }\n  });\n}\n\n/* duyuru */\n$(\"bcTest\").onclick = async () => {\n  const text = $(\"bcText\").value.trim(); if (!text) return toast(\"Önce mesajı yaz.\");\n  if (!MYID) { toast(\"Ayarlar sekmesinden kendi Telegram ID'ni kaydet.\"); return; }\n  try { const r = await api(\"message\", { id: MYID, text, button: $(\"bcBtn\").checked }); toast(r.ok ? \"Test mesajı sana gönderildi.\" : \"Gönderilemedi: \" + r.error); } catch (e) { toast(\"Hata: \" + e.message); }\n};\n$(\"bcSend\").onclick = async () => {\n  const text = $(\"bcText\").value.trim(); if (!text) return toast(\"Önce mesajı yaz.\");\n  if (!confirm(\"Bu duyuru bildirimi açık TÜM oyunculara gönderilecek. Emin misin?\")) return;\n  $(\"bcSend\").disabled = true; $(\"bcProg\").classList.remove(\"hidden\");\n  let after = 0, sent = 0, failed = 0, total = 0;\n  try {\n    while (true) {\n      const r = await api(\"broadcast\", { text, button: $(\"bcBtn\").checked, after });\n      sent += r.sent; failed += r.failed; total = r.total; after = r.next;\n      $(\"bcProg\").querySelector(\"i\").style.width = (total ? Math.min(100, (sent + failed) / total * 100) : 100) + \"%\";\n      $(\"bcStatus\").textContent = `Gönderildi: ${nf(sent)} · Ulaşmadı: ${nf(failed)} · Toplam: ${nf(total)}`;\n      if (!r.next) break;\n      await new Promise(res => setTimeout(res, 1100));     // Telegram hız sınırına takılmamak için\n    }\n    toast(\"Duyuru tamamlandı.\");\n  } catch (e) { toast(\"Durdu: \" + e.message); }\n  $(\"bcSend\").disabled = false;\n};\n\n/* ayarlar */\nfunction renderWebhook(j) {\n  const w = j.webhook || {};\n  $(\"whInfo\").innerHTML = `Webhook: ${w.url ? '<span class=\"pill ok\">bağlı</span>' : '<span class=\"pill bad\">bağlı değil</span>'} · Bekleyen güncelleme: ${nf(w.pending_update_count)}` +\n    (w.last_error_message ? `<br><span style=\"color:#ffb0b0\">Son hata (${dt((w.last_error_date || 0) * 1000)}): ${esc(w.last_error_message)}</span>` : \"\") +\n    `<br>Bot: @${esc(j.bot || \"?\")} · Sunucu sürümü: ${esc(j.version)}`;\n  $(\"myId\").value = MYID;\n}\n$(\"saveId\").onclick = () => { MYID = $(\"myId\").value.trim(); try { localStorage.setItem(\"pk_myid\", MYID); } catch (e) {} toast(\"Kaydedildi.\"); };\n$(\"resetAllBtn\").onclick = async () => {\n  if ($(\"resetConfirm\").value.trim() !== \"SIFIRLA\") return toast(\"Önce kutuya SIFIRLA yaz.\");\n  if (!confirm(\"TÜM oyuncuların ilerlemesi sıfırlanacak. Emin misin?\")) return;\n  try { const r = await api(\"resetAll\", { confirm: \"SIFIRLA\" }); toast(nf(r.count) + \" oyuncu sıfırlandı. Yeni sezon başladı!\"); $(\"resetConfirm\").value = \"\"; } catch (e) { toast(\"Hata: \" + e.message); }\n};\n$(\"setupBtn\").onclick = async () => { try { const r = await api(\"setup\", {}); $(\"setupOut\").classList.remove(\"hidden\"); $(\"setupOut\").textContent = JSON.stringify(r, null, 2); toast(\"Kurulum yenilendi.\"); } catch (e) { toast(\"Hata: \" + e.message); } };\n\nif (KEY) login();\n</script>\n</body>\n</html>\n";

/* =====================================================================
   OYUN ÇEKİRDEĞİ — oyun (index.html) ve sunucu (worker.js) AYNI kodu kullanır.
   Ekonomiyi değiştirmek istersen burayı değiştir, sonra iki dosyayı da güncelle.
   ===================================================================== */
const ECON = {
  CYCLE_SECONDS: 12 * 60 * 60,     // bir üretim döngüsü: 12 saat
  START_POWER: 1000,               // başlangıç gücü
  OIL_PER_POWER_PER_HOUR: 0.025,   // 1000 güç = saatte 25 petrol
  OIL_TO_COIN: 1,                  // 1 petrol = 1 altın (piyasa çarpanından önce)
  ENERGY_MAX: 100,                 // dokunma enerjisi
  ENERGY_REGEN_SEC: 6,             // 6 saniyede 1 enerji (100 enerji 10 dakikada dolar)
  CRIT_CHANCE: 0.04,               // dokunuşta %4 "fışkırma"
  CRIT_MULT: 10,                   // fışkırma = 10 kat
  MARKET_SLOT_MIN: 5,              // petrol fiyatı 5 dakikada bir değişir
  BARREL_MIN_GAP_SEC: 150,         // iki fıçı arasında en az 2,5 dk
  BARREL_PER_DAY: 30,              // günde en fazla 30 fıçı
  BARREL_MINUTES: 4,               // fıçı = 4 dakikalık pompa üretimi
  REF_BONUS_NEW: 2500,             // davetle gelen oyuncuya
  REF_BONUS_INVITER: 5000,         // davet edene
  MAX_LEVEL: 50,
  LEVEL_REWARD: 50,                // seviye atlayınca: 50 × seviye altın
  TAP_RATE_MAX: 20,                // saniyede en fazla 20 dokunuş (otomatik tıklayıcıya karşı)
  PASS_DAYS: 7,                    // Kral Pass süresi
  PASS_MULT: 1.35,                 // Pass: üretim ve dokunuş ×1,35
  ENERGY_RUSH_MIN: 30,             // Enerji Fırtınası: 30 dk sınırsız enerji
  BIGTANK_HOURS: 2,                // Dev Tank: her seviye döngüye +2 saat
};

/* Geliştirmeler (altınla). kind: power = güç, tap = dokunuş, energy = enerji deposu */
const UPGRADES = [
  { id: "motor",  kind: "power",  power: 250,   base: 100,    mult: 1.3 },
  { id: "drill",  kind: "power",  power: 1500,  base: 1200,   mult: 1.32 },
  { id: "refine", kind: "power",  power: 8000,  base: 11000,  mult: 1.34 },
  { id: "rig",    kind: "power",  power: 40000, base: 100000, mult: 1.36 },
  { id: "hands",  kind: "tap",    base: 250, mult: 1.6, max: 20 },   // her seviye dokunuş +1
  { id: "tank",   kind: "energy", base: 400, mult: 1.7, max: 10 },   // her seviye +20 enerji
];

/* Sahalar: her saha tüm üretimi ve dokunuşu katlar, sahne görünümü değişir */
const FIELDS = [
  { id: "desert", mult: 1,   cost: 0,      level: 1 },
  { id: "sea",    mult: 2,   cost: 80000,   level: 10 },
  { id: "arctic", mult: 4,   cost: 3000000, level: 25 },
];

/* Pompa görünümleri */
const SKINS = [
  { id: "classic", main: "#c23a3a", base: "#e9a52b" },
  { id: "ocean",   main: "#2a7fd4", base: "#7fd0ff", unlockLevel: 5 },   // 5 geliştirme
  { id: "gold",    main: "#ffc94d", base: "#fff1b0", stars: 100 },
];

/* Telegram Stars ile satılanlar (tek yönlü: Stars → oyun içi) */
const STARS_ITEMS = {
  pass:   { stars: 150 },                          // 7 gün Kral Pass
  boost:  { stars: 50 },                           // 24 saat 2X üretim
  energy: { stars: 15 },                           // 30 dk sınırsız enerji
  gold:   { stars: 100 },                          // altın pompa görünümü
  pack_s: { stars: 25,  coins: 3000,  hours: 4 },  // en az 3.000 ya da 4 saatlik üretim (hangisi büyükse)
  pack_m: { stars: 100, coins: 15000, hours: 20 },
  pack_l: { stars: 250, coins: 45000, hours: 60 },
};
/* Kalıcı premium geliştirmeler (Stars ile, seviyeli). Fiyat: base + step × (seviye − 1) */
const PREMIUM = [
  { id: "turbo",   max: 10, base: 20, step: 15 },   // her seviye pompa üretimi +%8
  { id: "diamond", max: 8,  base: 15, step: 10 },   // her seviye dokunuş +%25
  { id: "bigtank", max: 6,  base: 30, step: 20 },   // her seviye döngü +2 saat (tank da büyür)
];

/* 7 günlük seri */
const STREAK = [150, 250, 400, 600, 900, 1300, 2000];

/* Görevler */
const TASKS = [
  { id: "first",    goal: 1,     reward: 100,   prog: S => Math.min(S.cycles, 1) },
  { id: "tap100",   goal: 100,   reward: 200,   prog: S => S.taps },
  { id: "barrel3",  goal: 3,     reward: 600,   prog: S => S.barrels },
  { id: "sell500",  goal: 500,   reward: 300,   prog: S => S.totalSold },
  { id: "trader",   goal: 1,     reward: 1000,  prog: S => (S.bestPrice >= 1.3 ? 1 : 0) },
  { id: "lvl5",     goal: 5,     reward: 800,   prog: S => totalLevels(S) },
  { id: "channel",  goal: 1,     reward: 1500,   prog: S => (S.flags.channel ? 1 : 0), link: true },
  { id: "sell5k",   goal: 5000,  reward: 2500,  prog: S => S.totalSold },
  { id: "tap1000",  goal: 1000,  reward: 3000,  prog: S => S.taps },
  { id: "power10k", goal: 10000, reward: 4000,  prog: S => powerOf(S) },
  { id: "sea",      goal: 1,     reward: 5000,  prog: S => (S.fields.includes("sea") ? 1 : 0) },
  { id: "ref1",     goal: 1,     reward: 3000,  prog: S => S.refCount, ref: true },
  { id: "ref3",     goal: 3,     reward: 10000, prog: S => S.refCount, ref: true },
  { id: "ref10",    goal: 10,    reward: 50000, prog: S => S.refCount, ref: true },
];

/* ---------- yardımcılar ---------- */
function weekKey(now) { return Math.floor((now / 864e5 + 3) / 7); }   // pazartesi başlayan hafta no
function lvlOf(S, id) { return (S.lvl && S.lvl[id]) || 0; }
function costOf(S, u) { return Math.round(u.base * Math.pow(u.mult, lvlOf(S, u.id))); }
function totalLevels(S) { return UPGRADES.reduce((a, u) => a + lvlOf(S, u.id), 0); }
function powerOf(S) { return UPGRADES.reduce((a, u) => a + (u.kind === "power" ? lvlOf(S, u.id) * u.power : 0), ECON.START_POWER); }
function bestField(S) { let f = FIELDS[0]; for (const x of FIELDS) if (S.fields.includes(x.id)) f = x; return f; }
function fieldMult(S) { return bestField(S).mult; }
function boosted(S, now) { return now < (S.boostUntil || 0); }
function passActive(S, now) { return now < (S.passUntil || 0); }
function energyRush(S, now) { return now < (S.energyUntil || 0); }
function premLvl(S, id) { return (S.prem && S.prem[id]) || 0; }
function premPrice(p, L) { return p.base + p.step * (L - 1); }
function parseItem(item) {                                   // "turbo@3" → 3. seviye Turbo Pompa
  const m = /^([a-z]+)@(\d+)$/.exec(String(item || "")); if (!m) return null;
  const p = PREMIUM.find(x => x.id === m[1]), L = Number(m[2]);
  return p && L >= 1 && L <= p.max ? { p, L } : null;
}
function starsPriceOf(item) { const pi = parseItem(item); if (pi) return premPrice(pi.p, pi.L); const it = STARS_ITEMS[item]; return it ? it.stars : 0; }
function cycleSec(S) { return ECON.CYCLE_SECONDS + 3600 * ECON.BIGTANK_HOURS * premLvl(S, "bigtank"); }
function baseRate(S) { return powerOf(S) * ECON.OIL_PER_POWER_PER_HOUR / 3600 * fieldMult(S) * (1 + 0.08 * premLvl(S, "turbo")); }
function ratePerSec(S, now) { return baseRate(S) * (boosted(S, now) ? 2 : 1) * (passActive(S, now) ? ECON.PASS_MULT : 1); }
function capacity(S, now) { return ratePerSec(S, now) * cycleSec(S); }
function packCoins(S, item) { const it = STARS_ITEMS[item]; return Math.max(it.coins, Math.round(baseRate(S) * 3600 * it.hours)) * (S.firstPack ? 1 : 2); }
function energyMax(S) { return ECON.ENERGY_MAX + 20 * lvlOf(S, "tank"); }
function energyNow(S, now) { if (energyRush(S, now)) return energyMax(S); return Math.min(energyMax(S), S.energy + Math.max(0, now - S.energyAt) / 1000 / ECON.ENERGY_REGEN_SEC); }
function tapValue(S, now) {
  return Math.round((1 + lvlOf(S, "hands")) * fieldMult(S) * (1 + 0.25 * premLvl(S, "diamond")) * (boosted(S, now) ? 2 : 1) * (passActive(S, now) ? ECON.PASS_MULT : 1));   // güçten bağımsız
}
function running(S, now) { return S.startTime != null && now < S.startTime + cycleSec(S) * 1000; }
function finished(S, now) { return S.startTime != null && !running(S, now); }
function tankFull(S, now) { return S.oil >= capacity(S, now) * 0.999; }
function slotAt(now) { return Math.floor(now / (ECON.MARKET_SLOT_MIN * 60e3)); }
/* Herkes için aynı fiyat: zamana bağlı, 0,60x – 1,60x */
function marketMult(slot) {
  const n = Math.abs((Math.sin(slot * 12.9898) * 43758.5453) % 1);
  const m = 1 + 0.28 * Math.sin(slot * 0.7) + 0.16 * Math.sin(slot * 1.9 + 2) + 0.18 * (n - 0.5);
  return Math.round(Math.min(1.6, Math.max(0.6, m)) * 100) / 100;
}
function xpNeed(level) { return level <= 1 ? 0 : Math.round(20 * Math.pow(level - 1, 4.3)); }
function nextStreakDay(S, now) { return (!S.streak || now - S.lastDaily > 2 * 864e5) ? 1 : (S.streak % 7) + 1; }
function skinOwned(S, k) { return S.ownedSkins.includes(k.id) || (!!k.unlockLevel && totalLevels(S) >= k.unlockLevel); }

function newState(now) {
  return {
    v: 2, coins: 0, oil: 0, startTime: null, lastTick: null,
    lvl: {}, fields: ["desert"], xp: 0, level: 1,
    totalSold: 0, weekScore: 0, weekId: weekKey(now),
    lastDaily: 0, streak: 0, boostUntil: 0,
    skin: "classic", ownedSkins: ["classic"],
    claimed: {}, flags: {}, cycles: 0,
    energy: ECON.ENERGY_MAX, energyAt: now,
    taps: 0, barrels: 0, lastBarrel: 0, barrelDay: 0, barrelsToday: 0, bestPrice: 0,
    prem: {}, passUntil: 0, energyUntil: 0, firstPack: false, lastTapAt: 0,
    refCount: 0, tutorial: 0, created: now, savedAt: now,
  };
}
/* Eksik alanları tamamlar, haftalık puanı sıfırlar */
function normalize(S, now) {
  const d = newState(now);
  for (const k in d) if (S[k] === undefined || S[k] === null && d[k] !== null) S[k] = d[k];
  if (S.lvl.field && !S.lvl.rig) { S.lvl.rig = S.lvl.field; delete S.lvl.field; }   // eski kayıt
  if (!S.fields.includes("desert")) S.fields.unshift("desert");
  if (S.weekId !== weekKey(now)) { S.weekId = weekKey(now); S.weekScore = 0; }
  return S;
}
/* Pompa üretimi: son hesaplamadan bu yana geçen süre kadar petrol ekler (tank dolunca durur) */
function produce(S, now) {
  if (S.startTime == null) return;
  for (let guard = 0; guard < 500; guard++) {
    const cycEnd = S.startTime + cycleSec(S) * 1000;
    const end = Math.min(now, cycEnd);
    const from = S.lastTick == null ? S.startTime : S.lastTick;
    if (end > from) {
      const cap = capacity(S, now);
      if (S.oil < cap) S.oil = Math.min(S.oil + (end - from) / 1000 * ratePerSec(S, now), cap);
      S.lastTick = end;
    }
    if (now >= cycEnd && passActive(S, cycEnd)) { S.startTime = cycEnd; S.lastTick = cycEnd; S.cycles++; continue; }   // Kral Pass: otomatik yeniden başlat
    break;
  }
}
function levelUps(S) {
  const got = [];
  while (S.level < ECON.MAX_LEVEL && S.xp >= xpNeed(S.level + 1)) { S.level++; S.coins += ECON.LEVEL_REWARD * S.level; got.push(S.level); }
  return got;
}
/* Stars ile alınan bir ürünü oyuncuya verir */
function grant(S, item, now) {
  normalize(S, now);
  const pi = parseItem(item);
  if (pi) { produce(S, now); S.prem[pi.p.id] = Math.max(premLvl(S, pi.p.id), pi.L); return { ok: true }; }
  const it = STARS_ITEMS[item]; if (!it) return null;
  if (it.coins) { const c = packCoins(S, item); S.coins += c; S.firstPack = true; return { ok: true, coins: c }; }
  produce(S, now);
  if (item === "boost") S.boostUntil = Math.max(now, S.boostUntil || 0) + 864e5;
  if (item === "pass") S.passUntil = Math.max(now, S.passUntil || 0) + ECON.PASS_DAYS * 864e5;
  if (item === "energy") S.energyUntil = Math.max(now, S.energyUntil || 0) + ECON.ENERGY_RUSH_MIN * 60e3;
  if (item === "gold") { if (!S.ownedSkins.includes("gold")) S.ownedSkins.push("gold"); S.skin = "gold"; }
  return { ok: true };
}
/* İade edilen ürünü geri alır */
function revoke(S, item, now) {
  normalize(S, now); produce(S, now);
  const pi = parseItem(item);
  if (pi) { S.prem[pi.p.id] = Math.min(premLvl(S, pi.p.id), pi.L - 1); return true; }
  const it = STARS_ITEMS[item]; if (!it) return false;
  if (it.coins) S.coins = Math.max(0, S.coins - it.coins);
  if (item === "boost") S.boostUntil = Math.max(now, (S.boostUntil || 0) - 864e5);
  if (item === "pass") S.passUntil = Math.max(now, (S.passUntil || 0) - ECON.PASS_DAYS * 864e5);
  if (item === "energy") S.energyUntil = now;
  if (item === "gold") { S.ownedSkins = S.ownedSkins.filter(x => x !== "gold"); if (S.skin === "gold") S.skin = "classic"; }
  return true;
}

/* ---------- AKSİYONLAR: oyuncunun yapabileceği her şey buradan geçer ----------
   Sunucu aynı fonksiyonu kendi saatiyle çalıştırır; böylece hile yapılamaz.     */
function apply(S, a, now, opts) {
  opts = opts || {};
  normalize(S, now);
  const ok = x => Object.assign({ ok: true }, x || {});
  const err = e => ({ ok: false, err: e });
  switch (a && a.type) {
    case "start": {
      produce(S, now);
      if (running(S, now)) return err("running");
      if (S.oil >= capacity(S, now) * 0.999) return err("tankFull");
      S.startTime = now; S.lastTick = now; S.cycles++;
      return ok();
    }
    case "taps": {
      let n = Math.max(0, Math.floor(Number(a.n) || 0));
      const rush = energyRush(S, now), en = energyNow(S, now);
      n = Math.min(n, Math.floor(Math.max(0, now - (S.lastTapAt || 0)) / 1000 * ECON.TAP_RATE_MAX) + 30);   // insan hızı sınırı
      if (!rush) n = Math.min(n, Math.floor(en + 1e-6));
      if (n <= 0) return err("noEnergy");
      const c = Math.min(Math.max(0, Math.floor(Number(a.crits) || 0)), Math.floor(n * 0.12) + 1, n);
      produce(S, now);
      const cap = capacity(S, now);
      if (S.oil >= cap * 0.999) return err("tankFull");          // tank dolu: önce satmalı
      if (!rush) { S.energy = en - n; S.energyAt = now; }
      S.lastTapAt = now;
      const v = tapValue(S, now);
      const gain = Math.min(v * (n - c) + v * ECON.CRIT_MULT * c, cap - S.oil);   // tank taşmaz
      S.oil += gain; S.taps += n;
      return ok({ gain });
    }
    case "sell": {
      produce(S, now);
      const amt = Math.floor(S.oil);
      if (amt <= 0) return err("nothingToSell");
      const price = marketMult(slotAt(now));
      const gain = Math.round(amt * ECON.OIL_TO_COIN * price);
      S.oil -= amt; S.coins += gain; S.totalSold += amt; S.weekScore += gain; S.xp += gain;
      S.bestPrice = Math.max(S.bestPrice || 0, price);
      return ok({ gain, price, amt, levels: levelUps(S) });
    }
    case "buy": {
      const u = UPGRADES.find(x => x.id === a.id); if (!u) return err("bad");
      if (u.max && lvlOf(S, u.id) >= u.max) return err("maxed");
      const c = costOf(S, u); if (S.coins < c) return err("noCoins");
      produce(S, now);                            // eski hızla biriken petrolü önce hesapla
      S.coins -= c; S.lvl[u.id] = lvlOf(S, u.id) + 1;
      return ok();
    }
    case "field": {
      const f = FIELDS.find(x => x.id === a.id); if (!f) return err("bad");
      if (S.fields.includes(f.id)) return err("owned");
      if (S.level < f.level) return err("needLevel");
      if (S.coins < f.cost) return err("noCoins");
      produce(S, now);
      S.coins -= f.cost; S.fields.push(f.id);
      return ok();
    }
    case "daily": {
      if (now - S.lastDaily < 864e5) return err("notYet");
      const d = nextStreakDay(S, now), gain = STREAK[d - 1] * (passActive(S, now) ? 2 : 1);
      S.streak = d; S.lastDaily = now; S.coins += gain;
      return ok({ gain, day: d });
    }
    case "task": {
      const t = TASKS.find(x => x.id === a.id); if (!t) return err("bad");
      if (S.claimed[t.id]) return err("claimed");
      if (t.prog(S) < t.goal) return err("notDone");
      S.claimed[t.id] = true; S.coins += t.reward;
      return ok({ gain: t.reward });
    }
    case "visit": {
      if (a.id === "channel" && opts.trustVisit) S.flags.channel = true;
      return ok();
    }
    case "barrel": {
      if (now - S.lastBarrel < ECON.BARREL_MIN_GAP_SEC * 1000) return err("tooSoon");
      const day = Math.floor(now / 864e5);
      if (S.barrelDay !== day) { S.barrelDay = day; S.barrelsToday = 0; }
      if (S.barrelsToday >= ECON.BARREL_PER_DAY * (passActive(S, now) ? 2 : 1)) return err("tooSoon");
      const gain = Math.max(20, Math.round(ratePerSec(S, now) * 60 * ECON.BARREL_MINUTES));
      S.coins += gain; S.barrels++; S.barrelsToday++; S.lastBarrel = now;
      return ok({ gain });
    }
    case "skin": {
      const k = SKINS.find(x => x.id === a.id); if (!k) return err("bad");
      if (!skinOwned(S, k)) return err("locked");
      S.skin = k.id; return ok();
    }
    case "tutorial": { S.tutorial = Math.max(S.tutorial || 0, Math.floor(Number(a.step) || 0)); return ok(); }
    case "reset": {
      const keep = { refCount: S.refCount, ownedSkins: S.ownedSkins, created: S.created, tutorial: S.tutorial };
      for (const k of Object.keys(S)) delete S[k];
      Object.assign(S, newState(now), keep, { skin: "classic" });
      return ok();
    }
  }
  return err("bad");
}


/* ---------------- metinler ---------------- */
const TXT = {
  tr: {
    welcome: "👑 <b>Petrol Kralı</b>'na hoş geldin!\n\nPompanı çalıştır, petrol çıkar, fiyat yükselince sat ve sahanı büyüt. Arkadaşlarını davet et, birlikte zengin olun! 🛢",
    play: "🛢 Oyna",
    tankFull: "🛢 Tankın doldu! Petrolünü sat ve pompanı yeniden başlat.",
    refJoined: "🎉 {name} davetinle oyuna katıldı! +{bonus} altın hesabına eklendi.",
    thanks: "✅ Satın alma tamamlandı, teşekkürler! Oyunu açınca hesabına eklenmiş olacak.",
    support: "🛟 Ödeme desteği\n\nBir satın alma ile ilgili sorun yaşadıysan bize yaz: {contact}\nMesajına ödeme tarihini ve aldığın ürünü ekle. En kısa sürede dönüş yapacağız.",
    help: "Petrol Kralı bir Telegram oyunudur. Oynamak için aşağıdaki butona bas.\n\n/paysupport — ödeme desteği",
    descLong: "👑 Petrol Kralı'na hoş geldin!\n\n🛢 Pompanı çalıştır, petrol çıkar\n📈 Fiyat yükselince sat\n🏗 Pompanı geliştir, deniz ve kutup sahalarını aç\n👥 Arkadaşlarınla yarış\n\nBaşlamak için BAŞLAT'a bas!",
    descShort: "Petrol çıkar, sat, sahanı büyüt ve Petrol Kralı ol! 🛢👑",
    cmdStart: "Oyunu başlat", cmdHelp: "Yardım", cmdPay: "Ödeme desteği",
    items: {
      pass: ["👑 Kral Pass · 7 gün", "+%35 üretim ve dokunuş, pompa kendi kendine yeniden başlar, günlük ödül ×2, iki kat fıçı."],
      boost: ["2X Üretim · 24 saat", "Pompan 24 saat boyunca iki kat hızlı çalışır."],
      energy: ["Enerji Fırtınası · 30 dk", "30 dakika boyunca enerjin bitmez, istediğin kadar dokun."],
      gold: ["Altın Pompa", "Pompana parıltılı altın görünüm."],
      pack_s: ["Altın Kesesi", "Kese dolusu altın."],
      pack_m: ["Altın Sandığı", "Sandık dolusu altın."],
      pack_l: ["Altın Kasası", "Kasa dolusu altın."],
      turbo: ["Turbo Pompa", "Kalıcı: pompa üretimi +%8."],
      diamond: ["Elmas Matkap", "Kalıcı: dokunuş başına petrol +%25."],
      bigtank: ["Dev Tank", "Kalıcı: üretim döngüsü ve tank +2 saat."],
      level: "Seviye",
    },
  },
  en: {
    welcome: "👑 Welcome to <b>Oil King</b>!\n\nRun your pump, drill oil, sell when the price is high and grow your field. Invite friends and get rich together! 🛢",
    play: "🛢 Play",
    tankFull: "🛢 Your tank is full! Sell your oil and restart the pump.",
    refJoined: "🎉 {name} joined with your invite! +{bonus} gold added.",
    thanks: "✅ Purchase complete, thank you! It will be in your account when you open the game.",
    support: "🛟 Payment support\n\nIf you had a problem with a purchase, write to us: {contact}\nInclude the date and the item you bought. We'll get back to you soon.",
    help: "Oil King is a Telegram game. Tap the button below to play.\n\n/paysupport — payment support",
    descLong: "👑 Welcome to Oil King!\n\n🛢 Run your pump, drill oil\n📈 Sell when the price is high\n🏗 Upgrade, unlock offshore and arctic fields\n👥 Compete with friends\n\nTap START to begin!",
    descShort: "Drill oil, sell it, grow your field and become the Oil King! 🛢👑",
    cmdStart: "Start the game", cmdHelp: "Help", cmdPay: "Payment support",
    items: {
      pass: ["👑 King Pass · 7 days", "+35% production and taps, pump restarts by itself, daily reward ×2, double barrels."],
      boost: ["2X Production · 24h", "Your pump works twice as fast for 24 hours."],
      energy: ["Energy Storm · 30 min", "Unlimited energy for 30 minutes, tap as much as you want."],
      gold: ["Golden Pump", "A shiny golden look for your pump."],
      pack_s: ["Gold Pouch", "A pouch of gold."],
      pack_m: ["Gold Chest", "A chest of gold."],
      pack_l: ["Gold Vault", "A vault of gold."],
      turbo: ["Turbo Pump", "Permanent: pump production +8%."],
      diamond: ["Diamond Drill", "Permanent: oil per tap +25%."],
      bigtank: ["Giant Tank", "Permanent: production cycle and tank +2 hours."],
      level: "Level",
    },
  },
};
const L = lang => (String(lang || "").startsWith("tr") ? TXT.tr : TXT.en);
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? ""));

/* ---------------- yardımcılar ---------------- */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
};
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", ...CORS } });

async function tgApi(env, method, body) {
  try {
    const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
    });
    return await r.json();
  } catch (e) { return { ok: false, description: String(e) }; }
}
async function sha256hex(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("");
}
const webhookSecret = async env => (await sha256hex("wh:" + env.BOT_TOKEN)).slice(0, 48);
const playButton = (env, lang) => ({ inline_keyboard: [[{ text: L(lang).play, web_app: { url: env.WEBAPP_URL } }]] });

/* Telegram Mini App initData doğrulama (resmi yöntem: HMAC-SHA256) */
async function verifyInitData(initData, botToken) {
  if (!initData || typeof initData !== "string") return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash"); if (!hash) return null;
  params.delete("hash");
  const pairs = [...params.entries()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const dcs = pairs.map(([k, v]) => `${k}=${v}`).join("\n");
  const enc = new TextEncoder();
  const k1 = await crypto.subtle.importKey("raw", enc.encode("WebAppData"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const secret = await crypto.subtle.sign("HMAC", k1, enc.encode(botToken));
  const k2 = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k2, enc.encode(dcs));
  const hex = [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, "0")).join("");
  if (hex !== hash) return null;
  const authDate = Number(params.get("auth_date")) * 1000;
  if (!authDate || Date.now() - authDate > 2 * 864e5) return null;      // 2 günden eski oturum geçersiz
  let user = null; try { user = JSON.parse(params.get("user") || "null"); } catch (e) {}
  if (!user || !user.id) return null;
  return { user, startParam: params.get("start_param") || "" };
}
const displayName = u => String(u.first_name || u.username || "Oyuncu").slice(0, 24);

/* ---------------- veritabanı ---------------- */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
     id INTEGER PRIMARY KEY, name TEXT, username TEXT, lang TEXT, data TEXT NOT NULL,
     week_id INTEGER DEFAULT 0, week_score INTEGER DEFAULT 0, total_score INTEGER DEFAULT 0,
     ref_by INTEGER, ref_count INTEGER DEFAULT 0, can_notify INTEGER DEFAULT 0, blocked INTEGER DEFAULT 0,
     cycle_end INTEGER DEFAULT 0, notified_for INTEGER DEFAULT 0, created_at INTEGER, last_seen INTEGER)`,
  `CREATE INDEX IF NOT EXISTS idx_week ON users(week_id, week_score DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_total ON users(total_score DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_ref ON users(ref_by)`,
  `CREATE INDEX IF NOT EXISTS idx_notify ON users(can_notify, cycle_end)`,
  `CREATE TABLE IF NOT EXISTS grants (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, kind TEXT, value TEXT, created_at INTEGER)`,
  `CREATE INDEX IF NOT EXISTS idx_grants ON grants(user_id)`,
  `CREATE TABLE IF NOT EXISTS payments (charge_id TEXT PRIMARY KEY, user_id INTEGER, item TEXT, stars INTEGER, created_at INTEGER)`,
  `CREATE TABLE IF NOT EXISTS activity (day INTEGER, user_id INTEGER, PRIMARY KEY (day, user_id))`,
];
async function ensureSchema(env) {
  await env.DB.batch(SCHEMA.map(s => env.DB.prepare(s)));
  try { await env.DB.prepare("ALTER TABLE payments ADD COLUMN refunded INTEGER DEFAULT 0").run(); } catch (e) {}   // zaten varsa sorun değil
}
let schemaReady = false;
async function ensureSchemaOnce(env) { if (!schemaReady) { await ensureSchema(env); schemaReady = true; } }
const dayKey = ms => Math.floor(((ms || 0) + TZ_OFFSET_MIN * 60000) / 864e5);
const dayLabel = k => new Date(k * 864e5).toISOString().slice(0, 10);

/* Oyuncuyu yükler; bekleyen ödülleri (satın alma, davet) uygular */
async function loadUser(env, uid, now) {
  const row = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(uid).first();
  if (!row) return null;
  let S; try { S = JSON.parse(row.data); } catch (e) { S = newState(now); }
  normalize(S, now);
  const g = await env.DB.prepare("SELECT id, kind, value FROM grants WHERE user_id=? ORDER BY id").bind(uid).all();
  let maxGrant = 0; const granted = [];
  for (const x of g.results || []) {
    maxGrant = x.id;
    if (x.kind === "item") { const g = grant(S, x.value, now); if (g) granted.push(x.value + (g.coins ? ":" + g.coins : "")); }
    else if (x.kind === "coins") { S.coins += Number(x.value) || 0; granted.push("coins:" + x.value); }
    else if (x.kind === "gift") { S.coins += Number(x.value) || 0; granted.push("gift:" + x.value); }
    else if (x.kind === "revoke") { if (revoke(S, x.value, now)) granted.push("revoke:" + x.value); }
    else if (x.kind === "welcome") { S.coins += Number(x.value) || 0; S.refBy = 1; granted.push("welcome:" + x.value); }
    else if (x.kind === "ref") { S.refCount = (S.refCount || 0) + 1; }
  }
  return { row, S, maxGrant, granted };
}
async function saveUser(env, uid, S, now, maxGrant, user, row) {
  S.savedAt = now;
  const cycleEnd = S.startTime ? S.startTime + cycleSec(S) * 1000 : 0;
  let sql = "UPDATE users SET data=?, week_id=?, week_score=?, total_score=?, cycle_end=?, last_seen=?";
  const args = [JSON.stringify(S), S.weekId, Math.floor(S.weekScore), Math.floor(S.xp), cycleEnd, now];
  if (user) { sql += ", name=?, username=?, lang=?"; args.push(displayName(user), user.username || null, user.language_code || null); }
  sql += " WHERE id=?"; args.push(uid);
  const stmts = [env.DB.prepare(sql).bind(...args)];
  if (maxGrant) stmts.push(env.DB.prepare("DELETE FROM grants WHERE user_id=? AND id<=?").bind(uid, maxGrant));
  if (row && (dayKey(row.last_seen) !== dayKey(now) || row.created_at === row.last_seen)) {
    stmts.push(env.DB.prepare("INSERT OR IGNORE INTO activity (day, user_id) VALUES (?,?)").bind(dayKey(now), uid));   // günde bir kez
  }
  await env.DB.batch(stmts);
}
/* Yeni oyuncu kaydı (yoksa) */
async function createUser(env, user, now, canNotify) {
  const S = newState(now);
  const ins = await env.DB.prepare(
    "INSERT OR IGNORE INTO users (id,name,username,lang,data,week_id,created_at,last_seen,can_notify) VALUES (?,?,?,?,?,?,?,?,?)"
  ).bind(user.id, displayName(user), user.username || null, user.language_code || null, JSON.stringify(S), S.weekId, now, now, canNotify ? 1 : 0).run();
  return !!(ins.meta && ins.meta.changes);
}
/* Davet: oyuncu ilk 2 günü içinde bir davet bağlantısıyla geldiyse iki tarafa da ödül.
   Daha önce botta BAŞLAT'a basmış olsa ya da davet eden henüz oyunu açmamış olsa bile çalışır. */
async function applyReferral(env, user, startParam, now) {
  const m = /^ref_(\d+)$/.exec(startParam || "");
  const inviter = m ? Number(m[1]) : 0;
  if (!inviter || inviter === user.id) return false;
  const me = await env.DB.prepare("SELECT ref_by, created_at FROM users WHERE id=?").bind(user.id).first();
  if (!me || me.ref_by) return false;                                        // zaten davetli
  if (now - (me.created_at || now) > 2 * 864e5) return false;                // sadece yeni oyuncular
  const inv = await env.DB.prepare("SELECT id, ref_by, can_notify, blocked, lang FROM users WHERE id=?").bind(inviter).first();
  if (inv && inv.ref_by === user.id) return false;                           // karşılıklı davet olmaz
  const upd = await env.DB.prepare("UPDATE users SET ref_by=? WHERE id=? AND ref_by IS NULL").bind(inviter, user.id).run();
  if (!upd.meta || !upd.meta.changes) return false;
  const G = "INSERT INTO grants (user_id,kind,value,created_at) VALUES (?,?,?,?)";
  await env.DB.batch([
    env.DB.prepare(G).bind(user.id, "welcome", String(ECON.REF_BONUS_NEW), now),
    env.DB.prepare(G).bind(inviter, "coins", String(ECON.REF_BONUS_INVITER), now),
    env.DB.prepare(G).bind(inviter, "ref", "1", now),
    env.DB.prepare("UPDATE users SET ref_count=ref_count+1 WHERE id=?").bind(inviter),
  ]);
  if (!inv || (inv.can_notify && !inv.blocked)) {
    await tgApi(env, "sendMessage", { chat_id: inviter, text: fill(L(inv ? inv.lang : user.language_code).refJoined, { name: displayName(user), bonus: ECON.REF_BONUS_INVITER.toLocaleString("tr-TR") }) });
  }
  return true;
}

/* ---------------- oyun API ---------------- */
async function auth(env, body) {
  const v = await verifyInitData(body && body.initData, env.BOT_TOKEN);
  return v;
}
async function apiState(env, body) {
  const v = await auth(env, body); if (!v) return json({ error: "auth" }, 401);
  const now = Date.now();
  const isNew = await createUser(env, v.user, now, false);
  if (v.startParam) await applyReferral(env, v.user, v.startParam, now);
  const L1 = await loadUser(env, v.user.id, now);
  await saveUser(env, v.user.id, L1.S, now, L1.maxGrant, v.user, L1.row);
  return json({ ok: true, now, state: L1.S, granted: L1.granted, isNew, channel: env.CHANNEL ? String(env.CHANNEL).trim() : "" });
}
async function apiSync(env, body) {
  const v = await auth(env, body); if (!v) return json({ error: "auth" }, 401);
  const now = Date.now();
  const L1 = await loadUser(env, v.user.id, now);
  if (!L1) return json({ error: "nouser" }, 404);
  const S = L1.S;
  const actions = Array.isArray(body.actions) ? body.actions.slice(0, 200) : [];
  const results = [];
  for (const a of actions) {
    if (!a || typeof a.type !== "string") { results.push({ ok: false, err: "bad" }); continue; }
    if (a.type === "visit" && a.id === "channel") {
      let member = true;
      if (env.CHANNEL) {
        const r = await tgApi(env, "getChatMember", { chat_id: env.CHANNEL, user_id: v.user.id });
        member = !!(r.ok && ["member", "administrator", "creator", "restricted"].includes(r.result && r.result.status));
      }
      if (member) S.flags.channel = true;
      results.push(member ? { ok: true } : { ok: false, err: "notMember" });
      continue;
    }
    results.push(apply(S, a, now, { trustVisit: false }));
  }
  await saveUser(env, v.user.id, S, now, L1.maxGrant, null, L1.row);
  return json({ ok: true, now, state: S, results, granted: L1.granted });
}
async function apiTop(env, body) {
  const v = await auth(env, body); if (!v) return json({ error: "auth" }, 401);
  const now = Date.now(), wk = weekKey(now);
  const all = body.mode === "all";
  const q = all
    ? env.DB.prepare("SELECT id, name, total_score AS score FROM users ORDER BY total_score DESC LIMIT 50")
    : env.DB.prepare("SELECT id, name, week_score AS score FROM users WHERE week_id=? AND week_score>0 ORDER BY week_score DESC LIMIT 50").bind(wk);
  const rows = (await q.all()).results || [];
  const me = await env.DB.prepare("SELECT week_id, week_score, total_score FROM users WHERE id=?").bind(v.user.id).first();
  const myScore = me ? (all ? me.total_score : (me.week_id === wk ? me.week_score : 0)) : 0;
  const rk = all
    ? await env.DB.prepare("SELECT COUNT(*) AS c FROM users WHERE total_score>?").bind(myScore).first()
    : await env.DB.prepare("SELECT COUNT(*) AS c FROM users WHERE week_id=? AND week_score>?").bind(wk, myScore).first();
  return json({ ok: true, list: rows.map(r => ({ name: r.name, score: r.score, me: r.id === v.user.id })), myScore, myRank: (rk ? rk.c : 0) + 1 });
}
async function apiFriends(env, body) {
  const v = await auth(env, body); if (!v) return json({ error: "auth" }, 401);
  const rows = (await env.DB.prepare("SELECT name, total_score AS score FROM users WHERE ref_by=? ORDER BY created_at DESC LIMIT 100").bind(v.user.id).all()).results || [];
  const c = await env.DB.prepare("SELECT COUNT(*) AS c FROM users WHERE ref_by=?").bind(v.user.id).first();
  return json({ ok: true, count: c ? c.c : 0, list: rows });
}
async function apiInvoice(env, body) {
  const v = await auth(env, body); if (!v) return json({ error: "auth" }, 401);
  const item = String(body.item || ""), price = starsPriceOf(item), pi = parseItem(item);
  if (!price) return json({ error: "bad item" }, 400);
  if (pi) {                                                   // seviyeli ürün: sıradaki seviye mi?
    const row = await env.DB.prepare("SELECT data FROM users WHERE id=?").bind(v.user.id).first();
    let S = {}; try { S = JSON.parse(row.data); } catch (e) {}
    if (premLvl(S, pi.p.id) + 1 !== pi.L) return json({ error: "level" }, 409);
  }
  const T = L(v.user.language_code), name = T.items[pi ? pi.p.id : item];
  const title = pi ? `${name[0]} · ${T.items.level} ${pi.L}` : name[0], description = name[1];
  const r = await tgApi(env, "createInvoiceLink", {
    title, description, payload: `${v.user.id}:${item}:${Date.now()}`,
    currency: "XTR", prices: [{ label: title, amount: price }],
  });
  if (!r.ok) return json({ error: r.description || "invoice" }, 502);
  return json({ ok: true, link: r.result });
}
async function apiNotify(env, body) {
  const v = await auth(env, body); if (!v) return json({ error: "auth" }, 401);
  if (body.allowed) await env.DB.prepare("UPDATE users SET can_notify=1, blocked=0 WHERE id=?").bind(v.user.id).run();
  return json({ ok: true });
}

/* ---------------- Telegram webhook ---------------- */
async function onUpdate(env, u) {
  const now = Date.now();
  if (u.pre_checkout_query) {
    const q = u.pre_checkout_query; const [uid, item] = String(q.invoice_payload || "").split(":");
    let good = starsPriceOf(item) > 0 && Number(uid) === q.from.id && q.total_amount === starsPriceOf(item);
    const pi = parseItem(item);
    if (good && pi) {                                         // aynı seviye iki kez alınmasın
      const row = await env.DB.prepare("SELECT data FROM users WHERE id=?").bind(q.from.id).first();
      let S = {}; try { S = JSON.parse(row.data); } catch (e) {}
      good = premLvl(S, pi.p.id) < pi.L;
    }
    await tgApi(env, "answerPreCheckoutQuery", good ? { pre_checkout_query_id: q.id, ok: true }
      : { pre_checkout_query_id: q.id, ok: false, error_message: "Ürün bulunamadı / Item not found" });
    return;
  }
  if (u.my_chat_member) {
    const st = u.my_chat_member.new_chat_member && u.my_chat_member.new_chat_member.status;
    const id = u.my_chat_member.from.id;
    if (st === "kicked") await env.DB.prepare("UPDATE users SET blocked=1 WHERE id=?").bind(id).run();
    if (st === "member") await env.DB.prepare("UPDATE users SET blocked=0, can_notify=1 WHERE id=?").bind(id).run();
    return;
  }
  const m = u.message; if (!m || !m.from || m.chat.type !== "private") return;
  const lang = m.from.language_code;
  if (m.refunded_payment) {
    await markRefunded(env, m.refunded_payment.telegram_payment_charge_id, now);
    return;
  }
  if (m.successful_payment) {
    const p = m.successful_payment; const [uid, item] = String(p.invoice_payload || "").split(":");
    const ins = await env.DB.prepare("INSERT OR IGNORE INTO payments (charge_id,user_id,item,stars,created_at) VALUES (?,?,?,?,?)")
      .bind(p.telegram_payment_charge_id, Number(uid), item, p.total_amount, now).run();
    if (ins.meta && ins.meta.changes) {
      await env.DB.prepare("INSERT INTO grants (user_id,kind,value,created_at) VALUES (?,?,?,?)").bind(Number(uid), "item", item, now).run();
    }
    await tgApi(env, "sendMessage", { chat_id: m.chat.id, text: L(lang).thanks, reply_markup: playButton(env, lang) });
    return;
  }
  const text = String(m.text || "");
  if (text.startsWith("/start")) {
    const param = text.split(" ")[1] || "";
    const created = await createUser(env, m.from, now, true);
    if (!created) await env.DB.prepare("UPDATE users SET can_notify=1, blocked=0 WHERE id=?").bind(m.from.id).run();
    if (param) await applyReferral(env, m.from, param, now);
    await tgApi(env, "sendMessage", { chat_id: m.chat.id, text: L(lang).welcome, parse_mode: "HTML", reply_markup: playButton(env, lang) });
    return;
  }
  if (text.startsWith("/paysupport")) {
    await tgApi(env, "sendMessage", { chat_id: m.chat.id, text: fill(L(lang).support, { contact: env.SUPPORT_CONTACT || "—" }) });
    return;
  }
  await tgApi(env, "sendMessage", { chat_id: m.chat.id, text: L(lang).help, reply_markup: playButton(env, lang) });
}

/* ---------------- yönetim ---------------- */
async function adminSetup(env, origin) {
  const out = {};
  try { await ensureSchema(env); out.database = "ok"; } catch (e) { out.database = "HATA: " + e; }
  out.webhook = await tgApi(env, "setWebhook", {
    url: origin + "/webhook", secret_token: await webhookSecret(env),
    allowed_updates: ["message", "pre_checkout_query", "my_chat_member"], drop_pending_updates: true,
  });
  for (const lc of ["tr", ""]) {
    const T = lc ? TXT.tr : TXT.en; const extra = lc ? { language_code: lc } : {};
    out["commands_" + (lc || "default")] = await tgApi(env, "setMyCommands", {
      commands: [{ command: "start", description: T.cmdStart }, { command: "help", description: T.cmdHelp }, { command: "paysupport", description: T.cmdPay }], ...extra,
    });
    out["description_" + (lc || "default")] = await tgApi(env, "setMyDescription", { description: T.descLong, ...extra });
    out["short_" + (lc || "default")] = await tgApi(env, "setMyShortDescription", { short_description: T.descShort, ...extra });
  }
  out.webhookInfo = await tgApi(env, "getWebhookInfo", {});
  return out;
}
async function adminStats(env) {
  const now = Date.now(); const one = q => env.DB.prepare(q).first();
  return {
    oyuncu_toplam: (await one("SELECT COUNT(*) c FROM users")).c,
    aktif_24_saat: (await env.DB.prepare("SELECT COUNT(*) c FROM users WHERE last_seen>?").bind(now - 864e5).first()).c,
    aktif_7_gun: (await env.DB.prepare("SELECT COUNT(*) c FROM users WHERE last_seen>?").bind(now - 7 * 864e5).first()).c,
    yeni_24_saat: (await env.DB.prepare("SELECT COUNT(*) c FROM users WHERE created_at>?").bind(now - 864e5).first()).c,
    davetle_gelen: (await one("SELECT COUNT(*) c FROM users WHERE ref_by IS NOT NULL")).c,
    bildirim_acik: (await one("SELECT COUNT(*) c FROM users WHERE can_notify=1 AND blocked=0")).c,
    odeme_sayisi: (await one("SELECT COUNT(*) c FROM payments")).c,
    toplam_stars: (await one("SELECT COALESCE(SUM(stars),0) s FROM payments")).s,
    en_iyi_5: (await env.DB.prepare("SELECT name, total_score FROM users ORDER BY total_score DESC LIMIT 5").all()).results,
  };
}

/* ---------------- bildirimler (Cron, 10 dakikada bir) ---------------- */
async function notifyTanks(env) {
  const now = Date.now();
  const rows = (await env.DB.prepare(
    "SELECT id, lang, cycle_end FROM users WHERE can_notify=1 AND blocked=0 AND cycle_end>0 AND cycle_end<=? AND cycle_end>? AND notified_for<>cycle_end LIMIT 25"
  ).bind(now, now - 864e5).all()).results || [];
  const upd = [];
  for (const r of rows) {
    const res = await tgApi(env, "sendMessage", { chat_id: r.id, text: L(r.lang).tankFull, reply_markup: playButton(env, r.lang) });
    const blocked = !res.ok && res.error_code === 403;
    upd.push(env.DB.prepare("UPDATE users SET notified_for=?, blocked=? WHERE id=?").bind(r.cycle_end, blocked ? 1 : 0, r.id));
  }
  if (upd.length) await env.DB.batch(upd);
  return rows.length;
}

/* ---------------- yönetim paneli API ---------------- */
async function markRefunded(env, chargeId, now) {
  const p = await env.DB.prepare("SELECT user_id, item FROM payments WHERE charge_id=?").bind(chargeId).first();
  if (!p) return false;
  const u = await env.DB.prepare("UPDATE payments SET refunded=1 WHERE charge_id=? AND COALESCE(refunded,0)=0").bind(chargeId).run();
  if (!u.meta || !u.meta.changes) return false;
  await env.DB.prepare("INSERT INTO grants (user_id,kind,value,created_at) VALUES (?,?,?,?)").bind(p.user_id, "revoke", p.item, now).run();
  return true;
}
async function adminApi(env, path, url, body, origin) {
  const now = Date.now(), one = (q, ...a) => env.DB.prepare(q).bind(...a).first(), all = async (q, ...a) => (await env.DB.prepare(q).bind(...a).all()).results || [];
  const off = TZ_OFFSET_MIN * 60000;
  switch (path) {
    case "overview": {
      const today = dayKey(now), from = today - 13, fromMs = from * 864e5 - off;
      const days = Array.from({ length: 14 }, (_, i) => dayLabel(from + i));
      const fill14 = rows => { const m = {}; rows.forEach(x => m[x.d] = x.c); return Array.from({ length: 14 }, (_, i) => m[from + i] || 0); };
      const kpi = {
        total: (await one("SELECT COUNT(*) c FROM users")).c,
        new24: (await one("SELECT COUNT(*) c FROM users WHERE created_at>?", now - 864e5)).c,
        active24: (await one("SELECT COUNT(*) c FROM users WHERE last_seen>?", now - 864e5)).c,
        active7: (await one("SELECT COUNT(*) c FROM users WHERE last_seen>?", now - 7 * 864e5)).c,
        invited: (await one("SELECT COUNT(*) c FROM users WHERE ref_by IS NOT NULL")).c,
        notify: (await one("SELECT COUNT(*) c FROM users WHERE can_notify=1 AND blocked=0")).c,
        payments: (await one("SELECT COUNT(*) c FROM payments WHERE COALESCE(refunded,0)=0")).c,
        stars: (await one("SELECT COALESCE(SUM(stars),0) c FROM payments WHERE COALESCE(refunded,0)=0")).c,
        starsToday: (await one("SELECT COALESCE(SUM(stars),0) c FROM payments WHERE COALESCE(refunded,0)=0 AND created_at>=?", today * 864e5 - off)).c,
        refunds: (await one("SELECT COUNT(*) c FROM payments WHERE refunded=1")).c,
        totalScore: (await one("SELECT COALESCE(SUM(total_score),0) c FROM users")).c,
      };
      const series = {
        newUsers: fill14(await all("SELECT CAST((created_at+?)/86400000 AS INTEGER) d, COUNT(*) c FROM users WHERE created_at>=? GROUP BY d", off, fromMs)),
        dau: fill14(await all("SELECT day d, COUNT(*) c FROM activity WHERE day>=? GROUP BY day", from)),
        stars: fill14(await all("SELECT CAST((created_at+?)/86400000 AS INTEGER) d, SUM(stars) c FROM payments WHERE COALESCE(refunded,0)=0 AND created_at>=? GROUP BY d", off, fromMs)),
      };
      const topAll = await all("SELECT id, name, total_score FROM users ORDER BY total_score DESC LIMIT 5");
      const topWeek = await all("SELECT id, name, week_score FROM users WHERE week_id=? AND week_score>0 ORDER BY week_score DESC LIMIT 5", weekKey(now));
      return { kpi, days, series, topAll, topWeek };
    }
    case "players": {
      const q = (url.searchParams.get("q") || "").trim().replace(/^@/, ""), sort = url.searchParams.get("sort");
      const order = sort === "top" ? "total_score DESC" : sort === "new" ? "created_at DESC" : "last_seen DESC";
      const cols = "id, name, username, total_score, last_seen, created_at, ref_by, json_extract(data,'$.level') AS level";
      const list = !q ? await all(`SELECT ${cols} FROM users ORDER BY ${order} LIMIT 50`)
        : /^\d+$/.test(q) ? await all(`SELECT ${cols} FROM users WHERE id=? OR name LIKE ? ORDER BY ${order} LIMIT 50`, Number(q), "%" + q + "%")
        : await all(`SELECT ${cols} FROM users WHERE name LIKE ? OR username LIKE ? ORDER BY ${order} LIMIT 50`, "%" + q + "%", "%" + q + "%");
      return { list };
    }
    case "player": {
      const id = Number(url.searchParams.get("id"));
      const player = await one("SELECT id, name, username, lang, data, week_id, week_score, total_score, ref_by, can_notify, blocked, created_at, last_seen FROM users WHERE id=?", id);
      if (!player) throw new Error("Oyuncu bulunamadı");
      let state = {}; try { state = normalize(JSON.parse(player.data), now); } catch (e) {}
      delete player.data; if (player.week_id !== weekKey(now)) player.week_score = 0;
      return { player, state, power: powerOf(state), invited: (await one("SELECT COUNT(*) c FROM users WHERE ref_by=?", id)).c,
        payments: await all("SELECT item, stars, created_at, refunded FROM payments WHERE user_id=? ORDER BY created_at DESC LIMIT 20", id) };
    }
    case "payments":
      return { list: await all("SELECT p.charge_id, p.user_id, p.item, p.stars, p.created_at, p.refunded, u.name FROM payments p LEFT JOIN users u ON u.id=p.user_id ORDER BY p.created_at DESC LIMIT 100") };
    case "refund": {
      const p = await one("SELECT user_id, charge_id, refunded FROM payments WHERE charge_id=?", String(body.charge_id || ""));
      if (!p) return { ok: false, error: "Ödeme bulunamadı" };
      if (p.refunded) return { ok: false, error: "Zaten iade edilmiş" };
      const r = await tgApi(env, "refundStarPayment", { user_id: p.user_id, telegram_payment_charge_id: p.charge_id });
      if (!r.ok && !/ALREADY_REFUNDED/i.test(r.description || "")) return { ok: false, error: r.description || "Telegram iadeyi kabul etmedi" };
      await markRefunded(env, p.charge_id, now);
      return { ok: true };
    }
    case "gift": {
      const id = Number(body.id), n = Math.floor(Number(body.coins));
      if (!id || !(n > 0) || n > 10000000) throw new Error("Geçersiz miktar");
      await env.DB.prepare("INSERT INTO grants (user_id,kind,value,created_at) VALUES (?,?,?,?)").bind(id, "gift", String(n), now).run();
      const u = await one("SELECT can_notify, blocked, lang FROM users WHERE id=?", id);
      if (u && u.can_notify && !u.blocked) await tgApi(env, "sendMessage", { chat_id: id, text: (String(u.lang || "").startsWith("tr") ? "🎁 Hediye: +" : "🎁 Gift: +") + n.toLocaleString("tr-TR") + (String(u.lang || "").startsWith("tr") ? " altın! Oyunu açınca hesabında." : " gold! It's in your account when you open the game."), reply_markup: playButton(env, u.lang) });
      return { ok: true };
    }
    case "message": {
      const id = Number(body.id), text = String(body.text || "").slice(0, 4000);
      if (!id || !text) throw new Error("Eksik bilgi");
      const u = await one("SELECT lang FROM users WHERE id=?", id);
      const r = await tgApi(env, "sendMessage", { chat_id: id, text, parse_mode: "HTML", ...(body.button !== false ? { reply_markup: playButton(env, u && u.lang) } : {}) });
      if (!r.ok && r.error_code === 403) await env.DB.prepare("UPDATE users SET blocked=1 WHERE id=?").bind(id).run();
      return r.ok ? { ok: true } : { ok: false, error: r.description || "gönderilemedi" };
    }
    case "broadcast": {
      const text = String(body.text || "").slice(0, 4000), after = Number(body.after) || 0;
      if (!text) throw new Error("Mesaj boş");
      const total = (await one("SELECT COUNT(*) c FROM users WHERE can_notify=1 AND blocked=0")).c;
      const rows = await all("SELECT id, lang FROM users WHERE can_notify=1 AND blocked=0 AND id>? ORDER BY id LIMIT 25", after);
      let sent = 0, failed = 0, last = after; const blocked = [];
      for (const u of rows) {
        const r = await tgApi(env, "sendMessage", { chat_id: u.id, text, parse_mode: "HTML", ...(body.button ? { reply_markup: playButton(env, u.lang) } : {}) });
        if (!r.ok && r.error_code === 429) break;                          // hız sınırı: kaldığı yerden devam edilir
        if (r.ok) sent++; else { failed++; if (r.error_code === 403) blocked.push(u.id); }
        last = u.id;
      }
      if (blocked.length) await env.DB.batch(blocked.map(id => env.DB.prepare("UPDATE users SET blocked=1 WHERE id=?").bind(id)));
      const more = rows.length === 25 || last !== (rows.length ? rows[rows.length - 1].id : after);
      return { sent, failed, total, next: more ? (last || -1) : 0 };
    }
    case "resetPlayer":
    case "resetAll": {
      // İlerlemeyi sıfırlar. Satın alınan görünümler, davet sayısı ve tanıtımın görülmüş olması korunur.
      if (path === "resetAll" && body.confirm !== "SIFIRLA") throw new Error("Onay için SIFIRLA yazmalısın");
      const rows = path === "resetAll" ? await all("SELECT id, data FROM users") : await all("SELECT id, data FROM users WHERE id=?", Number(body.id));
      const stmts = rows.map(r => {
        let old = {}; try { old = JSON.parse(r.data); } catch (e) {}
        const S = newState(now);
        S.refCount = old.refCount || 0; S.ownedSkins = old.ownedSkins || ["classic"]; S.tutorial = old.tutorial || 0; S.created = old.created || now;
        if (S.ownedSkins.includes(old.skin)) S.skin = old.skin;
        return env.DB.prepare("UPDATE users SET data=?, week_id=?, week_score=0, total_score=0, cycle_end=0 WHERE id=?").bind(JSON.stringify(S), S.weekId, r.id);
      });
      for (let i = 0; i < stmts.length; i += 50) await env.DB.batch(stmts.slice(i, i + 50));
      return { ok: true, count: rows.length };
    }
    case "webhook": {
      const w = await tgApi(env, "getWebhookInfo", {}), me = await tgApi(env, "getMe", {});
      return { webhook: w.result || {}, bot: me.result && me.result.username, version: VERSION };
    }
    case "setup": return await adminSetup(env, origin);
  }
  throw new Error("bilinmeyen istek");
}

/* ---------------- giriş noktası ---------------- */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    try {
      if (env.DB && (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin") || url.pathname === "/webhook")) await ensureSchemaOnce(env);
      if (url.pathname === "/admin" || url.pathname === "/admin/") {
        return new Response(ADMIN_HTML, { headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "no-store" } });
      }
      if (url.pathname.startsWith("/admin/api/")) {
        if (!env.ADMIN_KEY || request.headers.get("x-admin-key") !== env.ADMIN_KEY) return json({ error: "yetkisiz" }, 403);
        const body = request.method === "POST" ? await request.json().catch(() => ({})) : {};
        try { return json(await adminApi(env, url.pathname.slice(11), url, body, url.origin)); }
        catch (e) { return json({ error: String(e && e.message || e) }, 400); }
      }
      if (url.pathname === "/webhook" && request.method === "POST") {
        if (request.headers.get("X-Telegram-Bot-Api-Secret-Token") !== await webhookSecret(env)) return new Response("forbidden", { status: 403 });
        const u = await request.json();
        ctx.waitUntil(onUpdate(env, u).catch(e => console.log("update error", e)));
        return new Response("ok");
      }
      if (url.pathname.startsWith("/api/") && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        switch (url.pathname) {
          case "/api/state": return await apiState(env, body);
          case "/api/sync": return await apiSync(env, body);
          case "/api/top": return await apiTop(env, body);
          case "/api/friends": return await apiFriends(env, body);
          case "/api/invoice": return await apiInvoice(env, body);
          case "/api/notify": return await apiNotify(env, body);
        }
        return json({ error: "not found" }, 404);
      }
      if (url.pathname.startsWith("/admin/")) {
        if (!env.ADMIN_KEY || url.searchParams.get("key") !== env.ADMIN_KEY) return json({ error: "yetkisiz" }, 403);
        if (url.pathname === "/admin/setup") return json(await adminSetup(env, url.origin));
        if (url.pathname === "/admin/stats") return json(await adminStats(env));
        if (url.pathname === "/admin/notify") return json({ gonderilen: await notifyTanks(env) });
      }
      const miss = ["BOT_TOKEN", "ADMIN_KEY", "WEBAPP_URL"].filter(k => !env[k]).concat(env.DB ? [] : ["DB (D1)"]);
      return new Response("Petrol Kralı sunucusu çalışıyor 🛢 (sürüm " + VERSION + ")\n" + (miss.length ? "Eksik ayarlar: " + miss.join(", ") : "Tüm ayarlar tamam."), {
        headers: { "content-type": "text/plain; charset=utf-8", ...CORS },
      });
    } catch (e) {
      console.log("error", e && e.stack || e);
      return json({ error: "server", detail: String(e && e.message || e) }, 500);
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(ensureSchemaOnce(env).then(() => notifyTanks(env)).catch(e => console.log("cron error", e)));
  },
};
