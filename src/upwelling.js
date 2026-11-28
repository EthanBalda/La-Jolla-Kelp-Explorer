(async () => {
  const svg = document.querySelector('#upwellingChart');
  const status = document.querySelector('#upwellingStatus');
  if (!svg) return;
  const add = (tag, attrs, text) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    svg.append(node);
    return node;
  };
  try {
    const response = await fetch('data/upwelling_uploaded.json');
    if (!response.ok) throw new Error('Could not load upwelling data');
    const data = await response.json();
    if (data.average.length !== 124 || data.anomaly.length !== 124) throw new Error('Incomplete quarterly record');
    const x = i => 65 + i / 123 * 870;
    const y = v => 330 - (v + 0.4) / 1.2 * 300;
    for (let tick = -0.4; tick <= 0.81; tick += 0.2) {
      add('line', {x1:65,x2:935,y1:y(tick),y2:y(tick),stroke:Math.abs(tick)<0.01?'#9bb5b5':'#294343'});
      add('text', {x:53,y:y(tick)+5,'text-anchor':'end',fill:'#b8cdcf','font-size':14},tick.toFixed(1));
    }
    for (let year = 1995; year <= 2025; year += 5) {
      add('text', {x:x((year-1995)*4),y:358,'text-anchor':'middle',fill:'#b8cdcf','font-size':14},year);
    }
    add('text',{x:65,y:18,fill:'#b8cdcf','font-size':14},'CUTI (m²/s)');
    for (const [key, label, color] of [['average','Quarterly average','#9bd7c3'],['anomaly','Seasonal anomaly','#f3b76b']]) {
      add('polyline',{points:data[key].map((v,i)=>`${x(i)},${y(v)}`).join(' '),fill:'none',stroke:color,'stroke-width':2});
      data[key].forEach((v,i) => {
        const detail = `${1995+Math.floor(i/4)} Q${i%4+1} · ${label}: ${v.toFixed(3)} m²/s`;
        const dot = add('circle',{cx:x(i),cy:y(v),r:3,fill:color,tabindex:0,'aria-label':detail});
        const title = document.createElementNS('http://www.w3.org/2000/svg','title');
        title.textContent=detail;dot.append(title);
        dot.addEventListener('focus',()=>{status.textContent=detail;});
        dot.addEventListener('pointerenter',()=>{status.textContent=detail;});
      });
    }
    status.textContent='124 quarters · 1995 Q1–2025 Q4';
  } catch (error) { status.textContent=error.message; }
})();
