// Adapted from the supplied GESP C++ level 4 handbook illustrations.
export function drawHero(canvas, index, level) {
  const characters = level === 2;
  const names = characters ? ["'0'", "'A'", "'a'"] : ['a[0]', 'a[1]', 'a[2]'];
  const values = characters ? [48, 65, 97] : [10, 20, 30];
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas.getBoundingClientRect();
  if (!ctx || !width || !height) return;
  const selected = [0, 1, 2].includes(Number(index)) ? Number(index) : 1;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const scale = Math.min(width / 460, height / 225);
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale,
    dpr * (width - 460 * scale) / 2, dpr * (height - 225 * scale) / 2);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const purple = { top: '#b79dff', left: '#845cde', right: '#6442b4', ink: '#473467', text: '#ffffff' };
  const lilac = { top: '#e1d6f6', left: '#c1ade3', right: '#a695ca', ink: '#5b506b', text: '#3f334a' };
  const mint = { top: '#ceefdf', left: '#a4d9be', right: '#84baa6', ink: '#4f645e', text: '#314f46' };
  const centres = [[97, 120], [230, 100], [363, 80]];

  function shape(points, fill, stroke, weight = 1.5) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }

  // A few faint circuit traces sit behind the cells, on the grid plane.
  const traces = [
    [[19, 160], [34, 167], [45, 162]],
    [[75, 199], [96, 209], [175, 173], [192, 181], [215, 170]],
    [[276, 151], [304, 164], [352, 142]],
    [[390, 151], [429, 133], [439, 137]]
  ];
  for (const line of traces) {
    shape(line, null, '#b4a8cf', 1.15);
    const [x, y] = line[0];
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = '#eeeaf8';
    ctx.fill();
    ctx.stroke();
  }

  let idle = 0;
  for (let i = 0; i < centres.length; ++i) {
    const [x, y] = centres[i];
    const c = i === selected ? purple : (idle++ === 0 ? lilac : mint);
    ctx.save();
    ctx.translate(x, y);
    const shadow = ctx.createRadialGradient(0, 0, 2, 0, 0, 66);
    shadow.addColorStop(0, '#6d5c804a');
    shadow.addColorStop(0.6, '#6d5c802b');
    shadow.addColorStop(1, '#6d5c8000');
    ctx.save();
    ctx.translate(4, 66);
    ctx.scale(1.1, 0.32);
    ctx.fillStyle = shadow;
    ctx.fillRect(-67, -67, 134, 134);
    ctx.restore();

    shape([[-58,0],[0,26],[0,75],[-58,49]], c.left, c.ink);
    shape([[0,26],[58,0],[58,49],[0,75]], c.right, c.ink);
    shape([[0,-26],[58,0],[0,26],[-58,0]], c.top, c.ink);
    // The narrow upper bevel and lower seam give each block a physical edge.
    shape([[-55,2],[-2,26]], null, '#ffffff91', 1.1);
    shape([[-57,43],[0,69],[57,43]], null, c.ink, 0.9);
    shape([[-49,-1],[0,-23],[42,-4]], null, '#ffffff94', 1.0);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.save();
    ctx.transform(1, -0.32, 0.38, 0.78, 0, -1);
    ctx.font = 'bold 18px Consolas, monospace';
    ctx.fillStyle = i === selected ? '#382659' : c.text;
    ctx.fillText(names[i], 0, 0);
    ctx.restore();
    ctx.save();
    ctx.transform(1, 26 / 58, 0, 1, -29, 32);
    ctx.fillStyle = c.text;
    ctx.font = 'bold 28px Consolas, monospace';
    ctx.fillText(String(values[i]), 0, 0);
    ctx.restore();
    // Four vertical contacts follow the right face in perspective.
    for (let j = 0; j < 4; ++j) {
      const dx = 13 + j * 7;
      const dy = 44 - dx * 26 / 58;
      shape([[dx,dy],[dx,dy + 10]], null, c.ink, 2);
    }
    ctx.restore();
  }

  const [targetX, targetY] = centres[selected];
  const arrowY = targetY - 30;
  const orange = '#a95123';
  const route = selected === 0
    ? [[targetX, 43], [targetX, arrowY - 6]]
    : [[122, 30], [targetX - 8, 30], [targetX, 37], [targetX, arrowY - 6]];
  shape(route, null, '#fff5e9', 4.3);
  shape(route, null, orange, 2.0);
  shape([[targetX - 4.2, arrowY - 7], [targetX + 4.2, arrowY - 7], [targetX, arrowY]],
    '#ea8c54', orange, 1.0);

  ctx.fillStyle = '#fff1df';
  ctx.strokeStyle = orange;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(29, 16, 94, 28, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8b421c';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px Consolas, monospace';
  ctx.fillText((characters ? 'ASCII ' : '*p = ') + values[selected], 76, 30.5);
}

export function drawTopicArt(canvas, id) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas.getBoundingClientRect();
  if (!ctx || !width || !height) return;

  const ratio = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const themes = {
    pointers:   ['#ebe8fa', '#b8a5f2', '#d9cffb', '#8f79cf', '#434052'],
    functions:  ['#e0f4ea', '#79c5a5', '#bae6ce', '#5b9c83', '#2f4943'],
    structs:    ['#fff0db', '#f8bc70', '#ffe0aa', '#dd9b5a', '#54483c'],
    scope:      ['#e7effa', '#9db8e5', '#c9d9f4', '#779acb', '#374957'],
    arrays:     ['#f6e6ed', '#dfa3ba', '#f3cddd', '#be829e', '#51434f'],
    recurrence: ['#e4f2ec', '#90c9aa', '#c9e7d4', '#72a98c', '#384d46'],
    sorting:    ['#fceada', '#efb382', '#fbd8ac', '#ca916c', '#53483f'],
    complexity: ['#eee9fa', '#b9a3e6', '#d9cdef', '#957ac2', '#494153'],
    files:      ['#e2eff4', '#93c4d5', '#c4e4e9', '#70a3b4', '#374d53'],
    exceptions: ['#faf0d8', '#eac16e', '#f8e3a7', '#c8a154', '#50493a']
  };
  const levelTwoPalettes = {
    computer: 'scope', network: 'files', languages: 'exceptions', flowcharts: 'recurrence',
    characters: 'pointers', conversions: 'functions', expressions: 'structs', branches: 'exceptions',
    loops: 'recurrence', 'nested-loops': 'arrays', 'math-functions': 'complexity', applications: 'sorting',
  };
  const palette = themes[id] || themes[levelTwoPalettes[id]];
  if (!palette) return;
  const [bg, face, light, side, ink] = palette;
  const paper = '#fffdf5';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.18;
  ctx.beginPath();
  for (let y = 7; y < height; y += 12) {
    for (let x = 7; x < width; x += 12) {
      ctx.moveTo(x + 0.72, y);
      ctx.arc(x, y, 0.72, 0, Math.PI * 2);
    }
  }
  ctx.fill();
  ctx.globalAlpha = 1;
  const narrow = width < 150;
  const scale = Math.min(width / (narrow ? 200 : 310), height / 114);
  ctx.translate(width / 2 - (narrow ? 180 : 160) * scale, (height - 116 * scale) / 2);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  function shape(points, fill, stroke = ink, lineWidth = 1.6, closed = true) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
    if (closed) ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lineWidth; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function line(points, color = ink, weight = 1.6) {
    shape(points, null, color, weight, false);
  }
  function label(text, x, y, size = 13, color = ink) {
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.font = '600 ' + size + 'px Consolas, Menlo, monospace';
    ctx.fillText(text, x, y);
  }
  function block(x, y, w, h, front = face, top = light, right = side, depth = 6) {
    shape([[x,y],[x+depth,y-depth],[x+w+depth,y-depth],[x+w,y]], top);
    shape([[x+w,y],[x+w+depth,y-depth],[x+w+depth,y+h-depth],[x+w,y+h]], right);
    shape([[x,y],[x+w,y],[x+w,y+h],[x,y+h]], front);
  }
  function arrow(points, color = ink) {
    line(points, color, 1.9);
    const [x, y] = points[points.length-1];
    const [px, py] = points[points.length-2];
    const angle = Math.atan2(y-py, x-px);
    const dx = Math.cos(angle), dy = Math.sin(angle);
    line([[x-5*dx+3*dy,y-5*dy-3*dx],[x,y],[x-5*dx-3*dy,y-5*dy+3*dx]], color, 1.9);
  }
  function dot(x,y,r,fill,outline = false) {
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle = fill; ctx.fill();
    if (outline) { ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  function shadow(x,y,w,h) {
    ctx.fillStyle = ink; ctx.globalAlpha = 0.085;
    ctx.beginPath(); ctx.ellipse(x,y,w,h,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  switch (id) {
    case 'pointers': {
      shadow(182,88,67,5);
      block(91,62,31,24,face,light,side,5);
      label('p',106,74,17);
      arrow([[121,76],[146,76],[146,68],[204,68],[204,60]]);
      const cells = ['8','42','7'];
      cells.forEach((n, i) => {
        const x = 153 + i*33;
        block(x,33,33,22,i === 1 ? face : paper,i === 1 ? light : '#f6f2ff',i === 1 ? side : light,6);
        label(n,x+16.5,44,13);
      });
      dot(123,76,2.5,ink);
      break;
    }
    case 'functions':
      shadow(178,87,49,5);
      block(148,38,56,39,face,light,side,8);
      label('f(x)',176,59,19);
      block(94,48,25,20,paper,light,side,4);
      label('3',106,58,13);
      arrow([[123,57],[143,57]]);
      arrow([[211,57],[231,57]]);
      block(235,48,25,20,paper,light,side,4);
      label('9',248,58,13);
      break;
    case 'structs': {
      shadow(177,90,60,5);
      block(129,62,86,21,paper,light,side,6);
      block(137,45,86,21,light,light,side,6);
      block(145,28,86,21,face,light,side,6);
      label('Point',181,38,14);
      label('x',152,55,13);
      label('y',143,74,13);
      line([[168,55],[198,55]],ink,1.2);
      line([[159,74],[189,74]],ink,1.2);
      break;
    }
    case 'scope':
      shadow(179,89,66,5);
      block(106,27,132,55,paper,light,side,5);
      label('{',118,54,27);
      label('}',226,54,27);
      block(135,45,74,26,face,light,side,5);
      label('{ x }',172,58,15);
      line([[134,36],[154,36]],ink,1.7);
      break;
    case 'arrays': {
      shadow(179,91,61,5);
      const cell = (x, y, fill, edge) => {
        shape([[x-17,y],[x,y-9],[x+17,y],[x,y+9]],fill);
        shape([[x-17,y],[x,y+9],[x,y+15],[x-17,y+6]],edge);
        shape([[x,y+9],[x+17,y],[x+17,y+6],[x,y+15]],side);
      };
      for (let row=0; row<3; ++row) {
        for (let col=0; col<4; ++col) {
          const active = row===1 && col===2;
          cell(170+(col-row)*18,29+(col+row)*9.5,active?side:light,active?face:paper);
          if (active) dot(170+(col-row)*18,29+(col+row)*9.5,2.4,paper);
        }
      }
      break;
    }
    case 'recurrence': {
      shadow(176,91,65,5);
      const steps = [[117,66,'2'],[159,48,'3'],[201,30,'5']];
      steps.forEach(([x,y,n],i) => {
        block(x,y,32,20,i === 2 ? face : paper,light,side,5);
        label(n,x+16,y+10,14);
      });
      arrow([[131,61],[131,48],[152,48]]);
      arrow([[173,43],[173,30],[194,30]]);
      break;
    }
    case 'sorting': {
      shadow(180,88,78,5);
      [28,48,15,38].forEach((h,i)=>block(92+i*14,79-h,10,h,paper,light,side,4));
      arrow([[153,59],[181,59]]);
      [15,28,38,48].forEach((h,i)=>block(191+i*14,79-h,10,h,face,light,side,4));
      break;
    }
    case 'complexity': {
      shadow(176,90,67,4);
      arrow([[119,82],[119,25]]);
      arrow([[119,82],[242,82]]);
      [145,172,199,226].forEach(x=>line([[x,82],[x,85]],ink,1.2));
      line([[120,81],[214,48]],ink,2);
      ctx.beginPath(); ctx.moveTo(120,81); ctx.quadraticCurveTo(184,82,214,25);
      ctx.strokeStyle=side; ctx.lineWidth=3; ctx.stroke();
      dot(214,25,3.2,face,true);
      label('n²',231,25,12);
      label('n',226,47,12);
      break;
    }
    case 'files':
      shadow(179,89,67,5);
      shape([[117,28],[146,28],[158,40],[158,76],[117,76]],paper);
      shape([[146,28],[146,40],[158,40]],light);
      [[127,48,148],[127,55,148],[127,62,141]].forEach(([x,y,x2])=>line([[x,y],[x2,y]],ink,1.5));
      arrow([[165,57],[190,57]]);
      shape([[197,57],[206,37],[228,37],[233,43],[250,43],[240,70],[197,70]],light);
      shape([[190,52],[209,52],[214,57],[242,57],[237,80],[194,80]],face);
      line([[200,73],[216,73]],ink,1.35);
      break;
    case 'computer':
      shadow(177, 90, 72, 5);
      block(118, 64, 115, 19, paper, light, side);
      block(130, 45, 91, 18, light, paper, side);
      block(143, 26, 65, 17);
      label('Cache', 175, 34, 12);
      label('RAM', 176, 54, 12);
      label('SSD', 176, 73, 12);
      break;
    case 'network':
      shadow(177, 88, 72, 4);
      block(101, 49, 32, 24, paper);
      label('PC', 117, 61, 12);
      block(153, 42, 50, 34);
      label('LAN', 178, 59, 13);
      block(223, 36, 33, 22, paper);
      label('IP', 240, 47, 12);
      arrow([[136, 60], [150, 60]]);
      arrow([[207, 51], [220, 51]]);
      break;
    case 'languages':
      shadow(177, 87, 64, 4);
      block(104, 39, 52, 36, paper);
      block(200, 39, 52, 36);
      label('C++', 130, 57, 15);
      label('0101', 226, 57, 14);
      arrow([[159, 56], [195, 56]]);
      break;
    case 'flowcharts':
      shadow(176, 87, 70, 5);
      block(106, 38, 36, 25, paper, light, side, 4);
      label('n', 124, 50, 14);
      arrow([[147, 50], [157, 50]]);
      shape([[177, 26], [199, 50], [177, 74], [155, 50]], face);
      label('?', 177, 50, 17);
      arrow([[200, 49], [221, 30]]);
      arrow([[200, 51], [221, 70]]);
      label('Y', 234, 29, 14);
      label('N', 234, 72, 14);
      break;
    case 'characters':
      shadow(177, 88, 65, 4);
      block(110, 33, 49, 42);
      block(195, 33, 49, 42, paper);
      label("'A'", 134, 54, 17);
      label('65', 219, 54, 17);
      arrow([[163, 54], [191, 54]]);
      break;
    case 'conversions':
      shadow(179, 88, 71, 4);
      block(88, 39, 66, 34, paper);
      label('3.75', 121, 56, 15);
      arrow([[158, 57], [201, 57]]);
      label('int', 180, 44, 12);
      block(205, 36, 49, 38);
      label('3', 230, 55, 18);
      break;
    case 'expressions':
      shadow(177, 88, 69, 4);
      block(96, 43, 42, 29, paper);
      block(153, 34, 47, 40);
      block(216, 43, 35, 28, paper);
      label('x>0', 116, 57, 12);
      label('&&', 176, 54, 16);
      label('ok', 234, 57, 12);
      line([[142, 55], [151, 55]]);
      line([[205, 55], [214, 55]]);
      break;
    case 'branches':
      shadow(180, 90, 71, 4);
      shape([[130, 27], [151, 48], [130, 69], [109, 48]], face);
      label('if', 130, 48, 15);
      arrow([[153, 44], [178, 30], [191, 30]]);
      arrow([[153, 52], [178, 72], [191, 72]]);
      block(195, 22, 45, 19, paper, light, side, 4);
      block(195, 64, 45, 19, light, paper, side, 4);
      label('yes', 217, 31, 11);
      label('else', 217, 73, 11);
      break;
    case 'loops':
      shadow(177, 90, 68, 4);
      block(105, 42, 38, 29, paper);
      block(158, 42, 38, 29);
      block(211, 42, 38, 29, paper);
      [1, 2, 3].forEach((value, index) => label(value, 124 + 53 * index, 56, 15));
      arrow([[146, 55], [155, 55]]);
      arrow([[199, 55], [208, 55]]);
      arrow([[233, 33], [233, 22], [124, 22], [124, 36]]);
      break;
    case 'nested-loops':
      shadow(180, 89, 68, 4);
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
          const x = 120 + col * 29;
          const y = 25 + row * 19;
          shape([[x, y], [x + 25, y], [x + 25, y + 16], [x, y + 16]], col <= row ? face : paper);
        }
      }
      label('i', 106, 53, 13);
      label('j', 174, 15, 13);
      break;
    case 'math-functions':
      shadow(177, 87, 70, 5);
      block(102, 42, 36, 26, paper);
      block(156, 33, 48, 41);
      block(223, 42, 31, 26, paper);
      label('-7', 120, 55, 14);
      label('abs', 181, 54, 15);
      label('7', 239, 55, 14);
      arrow([[141, 53], [153, 53]]);
      arrow([[207, 53], [220, 53]]);
      break;
    case 'applications':
      shadow(178, 89, 69, 4);
      [7, 0, 2, 5].forEach((value, index) => {
        const x = 107 + index * 36;
        block(x, 40, 30, 34, index === 3 ? face : paper, light, side, 4);
        label(value, x + 15, 57, 16);
      });
      label('% 10', 230, 26, 13);
      break;
    case 'exceptions':
      shadow(180,90,71,5);
      block(98,30,34,23,paper,light,side,4);
      label('try',115,42,12);
      arrow([[139,41],[154,41]]);
      shape([[174,22],[191,41],[174,60],[157,41]],face);
      label('!',174,42,15);
      arrow([[194,41],[226,41]]);
      dot(235,41,7.5,light,true);
      line([[231.5,41],[234.2,43.5],[239,38]],ink,1.5);
      arrow([[174,63],[174,76],[192,76]]);
      block(197,67,42,19,light,paper,side,4);
      label('catch',218,77,11);
      break;
  }
}
