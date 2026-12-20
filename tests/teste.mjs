// Testes do buscador. Rode: node tests/teste.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
let src = scripts[scripts.length - 1][1].trimEnd();
src = src.slice(0, src.lastIndexOf('}')) + ';globalThis.__t={serieRyzen,opcoesFiltro,REGRAS,M,render,conferir,ler,setTipo:t=>{tipo=t}};}';

const els = {};
// Como no navegador, value é sempre texto.
const fake = id => els[id] ??= (() => { let v = id === 'max' ? '5000' : '0'; return {id, get value() { return v; }, set value(x) { v = String(x); },
  innerHTML: '', textContent: '', hidden: false, dataset: {}, addEventListener() {}, focus() {}, setAttribute() {}, firstChild: {textContent: ''}}; })();
globalThis.document = {getElementById: fake, querySelectorAll: () => []};
new Function(src)();
const T = globalThis.__t;

let n = 0;
const t = (nome, fn) => { try { fn(); n++; } catch (e) { console.error('FALHOU:', nome, '\n', e.message); process.exitCode = 1; } };
const vals = a => a.map(x => x[0]);

// Task 2: filtros por tipo
t('notebook cpu', () => assert.deepEqual(vals(T.opcoesFiltro('notebook').cpu), [0, 5]));
t('notebook tela', () => assert.deepEqual(vals(T.opcoesFiltro('notebook').tela), [0, 15, 16]));
t('tablet cpu tem topo', () => assert.ok(T.opcoesFiltro('tablet').cpu.some(([v, r]) => v === 7 && r === 'Topo de linha')));
t('tablet tela', () => assert.deepEqual(vals(T.opcoesFiltro('tablet').tela), [0, 11, 12]));
t('desktop tela', () => assert.deepEqual(vals(T.opcoesFiltro('desktop').tela), [0, 23.8]));
t('mínimo vem de REGRAS', () => assert.equal(T.opcoesFiltro('desktop').tela[0][1], 'Mínimo: 21,5"'));
t('troca de tipo zera opção inexistente', () => {
  T.setTipo('tablet'); els.tela.value = '12'; T.render();
  T.setTipo('notebook'); T.render();
  assert.equal(els.tela.value, '0');
  assert.ok(els.lista.innerHTML.includes('class="item"'));
});
t('desktop sem monitor aparece com filtro de tela', () => {
  T.setTipo('desktop'); T.render(); els.tela.value = '23.8'; els.max.value = '99999'; T.render();
  assert.ok(els.lista.innerHTML.includes('neo 30s'));
  els.max.value = '5000'; els.tela.value = '0';
});

// Task 3: série do Ryzen
for (const [txt, esp] of [['ryzen 5 5500u', 5000], ['ryzen 3 3200u', 3000], ['ryzen 5 7520u', 7000], ['ryzen 7 8640hs', 8000], ['ryzen ai 5 330', 330], ['ryzen 5', null], ['Ryzen 7 3700U', 3000]])
  t('serieRyzen ' + txt, () => assert.equal(T.serieRyzen(txt), esp));

// Task 4: WhatsApp e data
t('og:title', () => assert.match(html, /property="og:title"/));
t('botão compartilhar', () => assert.match(html, /id="compartilhar"/));
t('data dos preços no topo', () => assert.match(html, /pesquisados em dezembro de 2026/));


// Conferência com Ryzen (usa o DOM falso)
const conf = (campos) => {
  T.setTipo('notebook'); T.render();
  for (const k of ['proc','ger','ram','arm','cap','tela','res','cam','gar']) fake('c_' + k).value = campos[k] ?? '';
  globalThis.__t.conferir(); return els.veredito.innerHTML;
};
t('Ryzen série 3000 dá alerta', () => assert.match(conf({proc: 'Ryzen 5', ger: '3000'}), /Série 3000 do Ryzen: antiga/));
t('Ryzen série 2000 não serve', () => assert.match(conf({proc: 'Ryzen 5', ger: '2'}), /Não serve/));
t('Ryzen nome novo 220 serve', () => assert.match(conf({proc: 'Ryzen 5', ger: '220'}), /ainda tem suporte/));
t('serieRyzen ryzen 5 220', () => assert.equal(T.serieRyzen('ryzen 5 220'), 220));
t('Ryzen série 7000 serve', () => assert.match(conf({proc: 'Ryzen 5', ger: '7000'}), /Série 7000 do Ryzen: ainda tem suporte/));

// Correções da revisão
const cola = txt => {
  for (const k of ['proc','ger','ram','arm','cap','tela','res','cam','gar']) fake('c_' + k).value = '';
  fake('cola').value = txt; T.ler(); return els.veredito.innerHTML;
};
t('segundo anúncio não herda a geração do primeiro', () => {
  cola('Notebook Intel Core i5-8250U 8GB SSD 256GB 15,6" Full HD');
  fake('cola').value = 'Notebook Ryzen 5 8GB SSD 256GB 15,6" Full HD'; T.ler();
  assert.equal(fake('c_ger').value, '');
  assert.doesNotMatch(els.veredito.innerHTML, /Série 8000/);
});
t('símbolo ™ não atrapalha', () => {
  cola('Notebook AMD Ryzen™ 5 5500U 8GB SSD 256GB 15,6" Full HD');
  assert.equal(fake('c_proc').value, 'Ryzen 5'); assert.equal(fake('c_ger').value, '5000');
});
t('Core 5 120U é reconhecido e serve', () => {
  const v = cola('Notebook Dell Intel Core 5 120U 8GB SSD 512GB 15,6" Full HD');
  assert.equal(fake('c_proc').value, 'Core 3/5/7 (sem i)');
  assert.doesNotMatch(v, /Não serve|fica abaixo/);
});
t('opção Core sem i existe na lista', () => assert.match(html, /'Core 3\/5\/7 \(sem i\)'/));
t('512 GB não vira Ryzen novo', () => assert.equal(T.serieRyzen('notebook positivo ryzen 5 512 gb ssd'), null));
t('Ryzen PRO de 3 dígitos', () => assert.equal(T.serieRyzen('ryzen 5 pro 230'), 230));
t('campo mostra número real do Ryzen AI', () => assert.match(conf({proc: 'Ryzen 5', ger: '330'}), /Série 330 do Ryzen: ainda tem suporte/));
t('Ryzen série 4000 serve', () => assert.match(conf({proc: 'Ryzen 5', ger: '4000'}), /Série 4000 do Ryzen: ainda tem suporte/));
t('Ryzen com número de Intel não vira 12000', () => assert.doesNotMatch(conf({proc: 'Ryzen 5', ger: '12'}), /12000/));
t('Intel com número de Ryzen não vira 5000ª', () => assert.doesNotMatch(conf({proc: 'Core i5', ger: '5000'}), /5000ª/));
t('busca livre usa vírgula na tela', () => {
  T.setTipo('desktop'); T.render(); els.tela.value = '23.8'; T.render();
  assert.match(els.livre.innerHTML, /23%2C8%20polegadas/); els.tela.value = '0';
});
t('compartilhar sem pop-up depois de erro', () => assert.match(html, /location\.href=wa\b/));

// Segunda revisão
t('clicar de novo não apaga o que foi digitado', () => {
  cola('Notebook Ryzen 5 5500U 8GB SSD 512GB 15,6" Full HD webcam');
  fake('c_gar').value = '12'; T.ler();
  assert.equal(fake('c_gar').value, '12');
});
t('hexa core não vira Core 5', () => { cola('Notebook Ryzen 5 5600 Hexa Core 5600 MHz'); assert.equal(fake('c_proc').value, 'Ryzen 5'); });
t('Celeron quad core continua Celeron', () => { cola('Notebook Intel Celeron N4020 quad core 3 700 4GB'); assert.equal(fake('c_proc').value, 'Celeron, Pentium ou Athlon'); });
t('veredito do Core sem i sem ponto trocado', () => assert.match(conf({proc: 'Core 3/5/7 (sem i)'}), /Processador: Core 3\/5\/7 \(sem i\)/));
t('código do modelo Intel vira geração', () => assert.match(conf({proc: 'Core i5', ger: '1235'}), /Geração 12ª: ainda tem suporte/));
t('número estranho no Ryzen avisa', () => assert.match(conf({proc: 'Ryzen 5', ger: '55'}), /Não entendi/));
t('Ryzen AI Max+ é reconhecido', () => {
  cola('Notebook AMD Ryzen AI Max+ 395 32GB SSD 1TB 16" WUXGA');
  assert.equal(fake('c_proc').value, 'Ryzen 7 ou 9'); assert.equal(fake('c_ger').value, '395');
});

// Conferência com a minuta (Anexo Único)
const confTipo = (tp, campos) => {
  T.setTipo(tp); T.render();
  for (const k of ['proc','ger','ram','arm','cap','tela','res','cam','gar','usb','usb3','nuc','camT','camF','bat','hor']) fake('c_' + k).value = campos[k] ?? '';
  T.conferir(); return els.veredito.innerHTML;
};
const tabOk = {nuc: '8', ram: '6', cap: '128', tela: '11', camT: '8', camF: '5', gar: '12'};
t('tablet com 6500 mAh e 10 h serve', () => assert.match(confTipo('tablet', {...tabOk, bat: '6500', hor: '10'}), /<p class="vt"[^>]*>Serve</));
t('tablet com 6500 mAh e 6 h não serve', () => assert.match(confTipo('tablet', {...tabOk, bat: '6500', hor: '6'}), /Não serve/));
t('tablet com 7000 mAh completo serve sem pedir horas', () => assert.match(confTipo('tablet', {...tabOk, bat: '7000'}), /<p class="vt"[^>]*>Serve</));
t('tablet com 6500 mAh sem horas fica em alerta', () => assert.match(confTipo('tablet', {...tabOk, bat: '6500'}), /8 h/));
t('desktop com 1 USB 3.0 não serve', () => assert.match(confTipo('desktop', {usb: '4', usb3: '1'}), /USB 3\.0: 1 .*mínimo 2/));
t('lembrete do desktop: Wi-Fi por adaptador, sem Bluetooth', () => {
  const v = confTipo('desktop', {usb: '4', usb3: '2'});
  assert.match(v, /adaptador/); assert.doesNotMatch(v, /Bluetooth/); assert.match(v, /RJ-45/); assert.match(v, /22(&quot;|")/);
});
t('lembrete do notebook: ABNT ou ABNT2, USB 3.0, bivolt', () => {
  const v = confTipo('notebook', {ram: '8'});
  assert.match(v, /ABNT ou ABNT2/); assert.match(v, /USB 3\.0/); assert.match(v, /110 a 240/);
});
t('lembrete do tablet: Bluetooth 5.0 e atualizações', () => {
  const v = confTipo('tablet', {nuc: '8'});
  assert.match(v, /Bluetooth 5\.0/); assert.match(v, /atualizações de segurança/);
});
t('lê autonomia do anúncio de tablet', () => { cola('Tablet Samsung 11" 8GB 128GB bateria 6500mAh até 12 horas de uso'); assert.equal(fake('c_hor').value, '12'); });
t('lê USB 3.0 do anúncio de desktop', () => { cola('Computador All in One i5 12400 8GB SSD 256GB 23,8" Full HD 2x USB 3.2 4 USB'); assert.equal(fake('c_usb3').value, '2'); });
t('regras: contratados e termo de adesão', () => { assert.match(html, /contratados por tempo determinado/); assert.match(html, /Termo de Responsabilidade e Adesão/); });

// Terceira revisão
t('Wi-Fi 6 não vira 6 portas USB 3.0', () => { cola('All in one Core i5-12400 8GB SSD 256GB 23,8" Wi-Fi 6 USB 3.2 Gen 1'); assert.equal(fake('c_usb3').value, ''); });
t('Bluetooth 5.0 não vira 0 portas USB 3.0', () => { cola('All in one Core i5-12400 8GB SSD 256GB Bluetooth 5.0 USB 3.0 HDMI'); assert.equal(fake('c_usb3').value, ''); });
t('lê total e USB 3.0 em "4 USB (2 USB 3.0)"', () => { cola('Computador Core i5-12400 8GB SSD 256GB 4 USB (2 USB 3.0)'); assert.equal(fake('c_usb').value, '4'); assert.equal(fake('c_usb3').value, '2'); });
t('soma portas por versão', () => { cola('Computador Core i5-12400 8GB SSD 256GB 2x USB 2.0 2x USB 3.2'); assert.equal(fake('c_usb').value, '4'); assert.equal(fake('c_usb3').value, '2'); });
t('tablet com 6 núcleos fica em alerta, não reprova', () => {
  const v = confTipo('tablet', {...tabOk, nuc: '6', bat: '7000'});
  assert.match(v, /Serve, mas com risco/); assert.match(v, /arquitetura equivalente/);
});
t('iPad A16 com 5 núcleos na lista (Apple: CPU de 5 núcleos)', () => { assert.match(html, /A16 \(5 núcleos\)/); assert.doesNotMatch(html, /6 núcleos/); });
t('lê "Bateria: até 10 horas"', () => { cola('Tablet 11" 8GB 128GB Bateria: até 10 horas'); assert.equal(fake('c_hor').value, '10'); });
t('lembrete do notebook cita áudio', () => assert.match(confTipo('notebook', {ram: '8'}), /áudio/));
t('lembrete do tablet cita linha de fabricação', () => assert.match(confTipo('tablet', {nuc: '8'}), /linha de fabricação/));
t('regras: documento equivalente e quem fica de fora', () => { assert.match(html, /documento equivalente/); assert.match(html, /licença sem remuneração/); });

// Tablets da lista: câmeras e bateria conferidas nas fichas (dez/2026)
for (const m of T.M.filter(m => m.k === 'tablet')) {
  t('tablet da lista cumpre câmeras e bateria: ' + m.n, () => {
    const R = T.REGRAS.tablet;
    assert.ok(m.ct >= R.camT, 'câmera traseira'); assert.ok(m.cf >= R.camF, 'câmera frontal');
    assert.ok((m.b ?? 0) >= R.bat || (m.h ?? 0) >= R.horas, 'bateria');
  });
}
t('ficha do tablet aparece na lista', () => { T.setTipo('tablet'); T.render(); assert.match(els.lista.innerHTML, /câmeras 8 \+ 5 MP · bateria 8\.000 mAh/); });

// Revisão final
for (const [txt, tot, u3] of [['1x USB-C, 2x USB-A 3.0, 2x USB 2.0', '5', '2'], ['1 USB Tipo C, 3 USB 3.2, 2 USB 2.0', '6', '3'], ['2x USB-C 3.2 Gen 2, 2x USB 3.2 Gen 1, 2x USB 2.0', '6', '4'], ['8GB DDR4 2 USB 3.0 2 USB 2.0', '4', '2']])
  t('portas USB: ' + txt, () => { cola('Computador Core i5-12400 SSD 256GB ' + txt); assert.equal(fake('c_usb').value, tot); assert.equal(fake('c_usb3').value, u3); });
t('1 porta no singular', () => assert.match(confTipo('desktop', {usb: '1'}), /USB: 1 porta \(/));
t('texto sobre vermelho legível no modo escuro', () => { assert.match(html, /--on-red:light-dark\(#fff,#10191e\)/); assert.match(html, /\.tab\{[^}]*color:var\(--on-red\)/); assert.match(html, /\.ler\{[^}]*color:var\(--on-red\)/); });
t('prévia do WhatsApp com imagem e endereço', () => { assert.match(html, /og:image" content="https:\/\/rogefisica-commits\.github\.io\/auxilio-tecnologico\/og\.png"/); assert.match(html, /og:url/); });

// Garantia que o anúncio não informa
const nbOk = {proc: 'Core i5', ger: '13', ram: '8', arm: 'SSD', cap: '512', tela: '15.6', res: 'Full HD ou maior', cam: 'Sim, 720p ou melhor'};
t('sem garantia, o resto certo dá Serve com observação', () => {
  const v = confTipo('notebook', nbOk);
  assert.match(v, /<p class="vt"[^>]*>Serve</); assert.match(v, /ℹ Garantia: o anúncio não informa/); assert.doesNotMatch(v, /Preencha os outros/);
});
t('garantia preenchida com 3 meses continua Não serve', () => assert.match(confTipo('notebook', {...nbOk, gar: '3'}), /Não serve/));
t('garantia preenchida não mostra a observação', () => assert.doesNotMatch(confTipo('notebook', {...nbOk, gar: '12'}), /não informa/));
t('anúncio sem garantia não lista garantia em Não achei', () => {
  cola('Notebook Lenovo IdeaPad Slim 3i Core i5-13420H 8GB SSD 512GB 15,3" WUXGA webcam');
  assert.doesNotMatch(els.lido.innerHTML, /Não achei:[^.]*garantia/);
});
for (const [txt, esp] of [['12 meses de garantia', '12'], ['Garantia: 1 ano', '12'], ['1 ano de garantia do fabricante', '12'], ['garantia de um ano', '12'], ['Garantia 3 meses', '3']])
  t('lê garantia: ' + txt, () => { cola('Notebook Core i5-1335U 8GB SSD 512GB 15,6" Full HD ' + txt); assert.equal(fake('c_gar').value, esp); });

// Correções de dez/2026 (geração, ThinkCentre, iPad, modelos sem preço)
t('nenhum cartão exige 10ª geração', () => assert.doesNotMatch(html, /10ª geração ou mais nova|precisa ser 10ª/));
t('verificador explica que a geração é critério do site', () => assert.match(conf({proc: 'Core i5', ger: '12'}), /o decreto não fixa uma geração mínima/));
t('critério da geração não aparece sem geração', () => assert.doesNotMatch(conf({proc: 'Core i5', ram: '8'}), /não fixa uma geração/));
t('ThinkCentre 13DJ000BBO sem processador inventado', () => { const m = T.M.find(x => x.cod === '13DJ000BBO'); assert.equal(m.c, 'Confira o processador na ficha'); assert.equal(m.st, 'at'); });
t('iPad A16 depende da análise do órgão', () => { const m = T.M.find(x => /A16/.test(x.n)); assert.equal(m.st, 'at'); assert.match(m.o, /quem decide é o órgão/); });
const listaCom = (max, maxv = '') => { T.setTipo('notebook'); els.max.value = max; fake('maxv').value = maxv; T.render(); const h = els.lista.innerHTML; const i = h.indexOf('class="semp"'); return {antes: i < 0 ? h : h.slice(0, i), depois: i < 0 ? '' : h.slice(i), cont: els.cont.textContent}; };
for (const [max, maxv] of [['3000', ''], ['x', '2900'], ['5000', ''], ['99999', '']]) t('sem preço fica no bloco à parte: ' + max + maxv, () => {
  const {antes, depois, cont} = listaCom(max, maxv);
  for (const cod of ['X1504VA-NJ1746', 'A15-51M-54E6', '83NJ0002BR']) { assert.ok(!antes.includes(cod), cod + ' antes do bloco'); assert.ok(depois.includes(cod), cod + ' no bloco'); }
  assert.match(depois, /Sem preço de referência \(3\)/);
  const n = (antes.match(/class="item"/g) || []).length; assert.match(cont, new RegExp('^' + n + ' modelos?'));
  const lim = max === 'x' ? +maxv : +max; for (const [, v] of antes.matchAll(/class="preco">R\$\s?([\d.]+)/g)) assert.ok(+v.replace('.', '') <= lim, v + ' passa do limite');
});
t('R$ 3.000 mostra só os baratos e conta certo', () => { const {cont} = listaCom('3000'); assert.match(cont, /^3 modelos até R\$\s?3\.000.*\(e 3 sem preço, no fim\)/); });
els.max.value = '5000';
console.log(process.exitCode ? 'Há falhas' : `OK ${n} testes`);
