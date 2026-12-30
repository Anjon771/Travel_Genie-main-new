// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The wall slides past while the board keeps changing its mind
  function scene(p) {
    const K = [[0, 2], [0.23, 6], [0.29, 6], [0.49, 0], [0.55, 0], [0.76, 6], [1, 6]]; let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const t = part(p, K[i][0], K[i + 1][0]), e = t * t * (3 - 2 * t), w = K[i][1] + (K[i + 1][1] - K[i][1]) * e, dir = p > 0.27 && p < 0.52 ? -1 : 1, run = K[i + 1][1] === K[i][1] ? 0 : Math.sin(t * Math.PI);
    $("wl").setAttribute("transform", `translate(${300 - w * 330} 0)`); $("fm").setAttribute("transform", `translate(${-((w * 330) % 100)} 0)`); $("gu").setAttribute("transform", `translate(300 ${520 - Math.abs(Math.sin(w * 13)) * 24 * run}) scale(${dir} 1) rotate(${run * 9 + (p > 0.85 ? Math.sin(p * 60) * 1.5 : 0)})`); $("sp").setAttribute("transform", `translate(${300 - dir * 116} 380) scale(${dir} 1)`); $("sp").style.opacity = run > 0.4 && i > 0 ? 1 : 0;
    const s = p < 0.27 ? "GATE 42" : p < 0.53 ? "NOW GATE 7" : p < 0.8 ? "SORRY, 42" : "DELAYED 4 H"; if ($("bd").textContent !== s) $("bd").textContent = s; const n = Math.min(...[0.27, 0.53, 0.8].map((q) => Math.abs(p - q))); $("bd").setAttribute("transform", `translate(0 ${64 - 64 * Math.min(1, 0.1 + n * 60)}) scale(1 ${Math.min(1, 0.1 + n * 60)})`);
  }
  const AT = [0, 0.27, 0.53, 0.8]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
