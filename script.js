/* ===== CONFIGURAÇÃO: troque pelos dados da cliente ===== */
const CONFIG = {
  whatsapp: '5500000000000',                 // DDI + DDD + número, só dígitos
  instagram: 'https://instagram.com/SEU_USUARIO'
};

const SERVICES = [
  ['Manicure tradicional', 'Unhas bem feitas, sempre.', 'assets/frascos.png'],
  ['Alongamento de unhas', 'Mais durabilidade e elegância.', 'assets/mao.png'],
  ['Esmaltação em gel', 'Brilho intenso por muito mais tempo.', 'assets/vinho.png'],
  ['Spa das mãos', 'Cuidado completo para suas mãos.', 'assets/nude.png']
];

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const wa = `https://wa.me/${CONFIG.whatsapp}`;
['fbWa', 'ftWa'].forEach(id => $('#' + id).href = wa);
['fbIg', 'ftIg'].forEach(id => $('#' + id).href = CONFIG.instagram);

$('#cards').innerHTML = SERVICES.map(([t, d, im], i) => `<a class="card" href="#contato" data-s="${t}" style="--i:${i}"><img src="${im}" alt="" loading="lazy"><h3>${t}</h3><p>${d}</p><span class="go">&rarr;</span></a>`).join('');
$('#chips').innerHTML = SERVICES.map(([t]) => `<label><input type="checkbox" name="servico" value="${t}"><span>${t}</span></label>`).join('');

/* Clicar no serviço já marca no formulário */
$$('.card').forEach(c => {
  c.addEventListener('click', () => { const i = $(`input[value="${c.dataset.s}"]`); if (i) i.checked = true; });
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px');
    c.style.setProperty('--my', e.clientY - r.top + 'px');
  });
});

/* Menu */
const nav = $('#nav'), par = $$('[data-p]');
let tick = false;
const onScroll = () => {
  nav.classList.toggle('solid', scrollY > 30);
  par.forEach(el => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--py', ((r.top + r.height / 2 - innerHeight / 2) * -el.dataset.p).toFixed(1));
  });
  tick = false;
};
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();
$$('.nav nav a').forEach(a => a.addEventListener('click', () => $('#mn').checked = false));

/* Entrada suave ao rolar */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
$$('.rv,.card').forEach(el => io.observe(el));

/* Carrossel */
const car = $('#carousel'), figs = $$('figure', car);
let idx = 0;
const mark = () => {
  const l = car.scrollLeft;
  let best = 0, dist = Infinity;
  figs.forEach((f, i) => { const d = Math.abs(f.offsetLeft - car.offsetLeft - l); if (d < dist) { dist = d; best = i; } });
  idx = best;
  figs.forEach((f, i) => f.classList.toggle('on', i === best));
};
const goTo = i => {
  idx = (i + figs.length) % figs.length;
  car.scrollTo({ left: figs[idx].offsetLeft - car.offsetLeft, behavior: 'smooth' });
};
car.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
$('#prev').onclick = () => goTo(idx - 1);
$('#next').onclick = () => goTo(idx + 1);
car.addEventListener('keydown', e => { if (e.key === 'ArrowRight') goTo(idx + 1); if (e.key === 'ArrowLeft') goTo(idx - 1); });
let down = false, sx = 0, sl = 0;
car.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = car.scrollLeft; car.classList.add('drag'); });
addEventListener('pointermove', e => { if (down) car.scrollLeft = sl - (e.clientX - sx); });
addEventListener('pointerup', () => { if (!down) return; down = false; car.classList.remove('drag'); mark(); goTo(idx); });
mark();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let t = setInterval(() => goTo(idx + 1), 4500);
  car.addEventListener('mouseenter', () => clearInterval(t));
  car.addEventListener('mouseleave', () => t = setInterval(() => goTo(idx + 1), 4500));
}

/* Envio para o WhatsApp */
const field = $('#nome').closest('.field');
$('#nome').addEventListener('input', () => field.classList.remove('bad'));
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const nome = $('#nome').value.trim();
  if (!nome) { field.classList.add('bad'); $('#nome').focus(); return; }
  const sv = $$('input[name=servico]:checked').map(i => i.value);
  const msg = $('#msg').value.trim();
  const l = ['*Pedido de agendamento*', `Nome: ${nome}`];
  if (sv.length) l.push(`Serviços: ${sv.join(', ')}`);
  if (msg) l.push(`Mensagem: ${msg}`);
  const btn = $('#send');
  btn.innerHTML = 'Abrindo o WhatsApp...';
  $('#ok').textContent = 'Pronto! Falta só tocar em enviar no WhatsApp.';
  window.open(`${wa}?text=${encodeURIComponent(l.join('\n'))}`, '_blank', 'noopener');
  setTimeout(() => btn.innerHTML = 'Agendar pelo WhatsApp &nbsp;&rarr;', 2500);
});
