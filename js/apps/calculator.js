/* ===== apps/calculator.js — 计算器 ===== */
window.Apps = window.Apps || {};

(() => {
  const state = {
    winId: null,
    display: '0',
    prev: null,
    op: null,
    fresh: true,
    memory: 0,
    mode: 'basic', // basic | sci
    paren: null,
  };

  const OP_SYM = { '+': '+', '-': '−', '*': '×', '/': '÷', '^': 'xʸ' };
  const OP_CODE = { '÷': '/', '×': '*', '−': '-', '+': '+', '=': null };

  function fmt(n) {
    if (n === null || n === undefined) return '0';
    const s = typeof n === 'string' ? n : String(n);
    if (s === 'Error') return s;
    const num = parseFloat(s);
    if (isNaN(num)) return '0';
    if (Math.abs(num) > 1e15 || (Math.abs(num) < 1e-10 && num !== 0)) return num.toExponential(6);
    return num.toLocaleString('en-US', { maximumFractionDigits: 10 });
  }

  function compute(a, b, op) {
    a = parseFloat(a); b = parseFloat(b);
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b === 0 ? 'Error' : a / b;
      case '^': return Math.pow(a, b);
      default: return b;
    }
  }

  // 科学函数：对当前显示值立即作用
  function applyFn(name) {
    const v = parseFloat(state.display);
    let r;
    switch (name) {
      case 'x2': r = v * v; break;
      case 'x3': r = v * v * v; break;
      case 'sqrt': r = Math.sqrt(v); break;
      case 'cbrt': r = Math.cbrt(v); break;
      case 'inv': r = v === 0 ? 'Error' : 1 / v; break;
      case 'sin': r = Math.sin(v * Math.PI / 180); break;
      case 'cos': r = Math.cos(v * Math.PI / 180); break;
      case 'tan': r = Math.tan(v * Math.PI / 180); break;
      case 'ln': r = v <= 0 ? 'Error' : Math.log(v); break;
      case 'log': r = v <= 0 ? 'Error' : Math.log10(v); break;
      case 'exp': r = Math.exp(v); break;
      case 'fact': {
        r = 1;
        if (v < 0 || v !== Math.floor(v) || v > 170) r = 'Error';
        else for (let i = 2; i <= v; i++) r *= i;
        break;
      }
      case 'pi': r = Math.PI; state.fresh = true; break;
      case 'e': r = Math.E; state.fresh = true; break;
      case 'neg': r = -v; break;
      default: r = v;
    }
    state.display = String(typeof r === 'number' ? +r.toPrecision(12) : r);
    state.fresh = true;
    render();
    U.beep(520, .04, 'sine', .02);
  }

  function inputDigit(d) {
    if (state.display === 'Error') clear();
    if (state.fresh) {
      state.display = d === '.' ? '0.' : d;
      state.fresh = false;
    } else {
      if (d === '.' && state.display.includes('.')) return;
      state.display = state.display === '0' && d !== '.' ? d : state.display + d;
    }
    render();
  }

  function inputOp(op) {
    if (state.op && !state.fresh) {
      state.display = String(compute(state.prev, state.display, state.op));
    }
    state.prev = state.display;
    state.op = op;
    state.fresh = true;
    render();
  }

  function equals() {
    if (!state.op) return;
    const result = compute(state.prev, state.display, state.op);
    state.display = String(result);
    state.op = null;
    state.prev = null;
    state.fresh = true;
    U.beep(660, .05, 'sine', .03);
    render();
  }

  function clear() {
    state.display = '0'; state.prev = null; state.op = null; state.fresh = true;
    render();
  }

  function negate() {
    state.display = String(-parseFloat(state.display));
    render();
  }

  function percent() {
    state.display = String(parseFloat(state.display) / 100);
    render();
  }

  /* ---- 自适应字号：位数越多越小，避免溢出 ---- */
  function displayFont(text) {
    const n = String(text).length;
    if (n <= 7) return 52;
    if (n <= 9) return 44;
    if (n <= 11) return 37;
    if (n <= 14) return 31;
    if (n <= 18) return 26;
    return 22;
  }

  /* ---- 按键尺寸：根据窗口可用空间计算，保持圆形 ---- */
  function applyButtonSize() {
    const w = window.WM.windows.get(state.winId);
    if (!w) return;
    const wrap = w.body.querySelector('.calc-wrap');
    if (!wrap) return;
    const bw = w.body.clientWidth || 300;
    const bh = w.body.clientHeight || 440;
    const displayH = Math.max(72, Math.min(112, bh * 0.22));
    const modeH = 26, padB = 8, gap = 7;
    let availH = bh - displayH - modeH - padB;
    let sciSize = 0;
    if (state.mode === 'sci') {
      sciSize = Math.max(24, Math.min(40, Math.floor((bw - 24 - 5 * 6) / 6)));
      availH -= (4 * sciSize + 3 * 6 + 2);
    }
    const wCell = (bw - 24 - 3 * gap) / 4;
    let size = Math.min((availH - 4 * gap) / 5, wCell);
    size = Math.max(28, Math.min(66, Math.floor(size)));
    wrap.style.setProperty('--btn', size + 'px');
    if (sciSize) wrap.style.setProperty('--btn-sci', sciSize + 'px');
  }

  function render() {
    const body = window.WM.getBody(state.winId);
    if (!body) return;
    body.innerHTML = '';

    const isError = state.display === 'Error';
    const valText = isError ? '错误' : fmt(state.display);
    const exprText = state.op && state.prev !== null ? `${fmt(state.prev)} ${OP_SYM[state.op] || ''}` : '';

    const display = U.el('div', { class: 'calc-display' },
      U.el('div', { class: 'calc-expr', text: exprText }),
      U.el('div', { class: `calc-value ${isError ? 'error' : ''}`, text: valText }),
    );
    display.style.setProperty('--calc-fs', displayFont(valText) + 'px');

    // 模式切换（基本 / 科学）
    const modeBar = U.el('div', { class: 'calc-modebar' },
      U.el('div', { class: 'mac-seg' },
        U.el('button', {
          text: '基本', class: state.mode === 'basic' ? 'on' : '',
          onClick: () => { if (state.mode !== 'basic') setMode('basic'); },
        }),
        U.el('button', {
          text: '科学', class: state.mode === 'sci' ? 'on' : '',
          onClick: () => { if (state.mode !== 'sci') setMode('sci'); },
        }),
      ),
    );

    const mk = (label, cls, action, extra = '') => {
      const b = U.el('button', { class: `calc-btn ${cls} ${extra}`.trim(), text: label, type: 'button' });
      b.addEventListener('click', () => {
        U.beep(440, .035, 'sine', .02);
        action();
      });
      return b;
    };

    // 基础键盘
    const grid = U.el('div', { class: 'calc-grid' });
    [
      ['AC', 'fn', clear], ['±', 'fn', negate], ['%', 'fn', percent], ['÷', 'op', () => inputOp('/')],
      ['7', '', () => inputDigit('7')], ['8', '', () => inputDigit('8')], ['9', '', () => inputDigit('9')], ['×', 'op', () => inputOp('*')],
      ['4', '', () => inputDigit('4')], ['5', '', () => inputDigit('5')], ['6', '', () => inputDigit('6')], ['−', 'op', () => inputOp('-')],
      ['1', '', () => inputDigit('1')], ['2', '', () => inputDigit('2')], ['3', '', () => inputDigit('3')], ['+', 'op', () => inputOp('+')],
      ['0', 'zero', () => inputDigit('0')], ['.', '', () => inputDigit('.')], ['=', 'op', equals],
    ].forEach(([label, cls, action]) => {
      let extra = '';
      if (cls === 'op') {
        const code = OP_CODE[label];
        if (code && state.op === code && state.fresh) extra = 'hold';
      }
      grid.appendChild(mk(label, cls, action, extra));
    });

    const wrap = U.el('div', { class: 'calc-wrap' }, display, modeBar);

    // 科学函数区
    if (state.mode === 'sci') {
      const sci = U.el('div', { class: 'calc-grid sci' });
      [
        ['(', 'fn', () => {}], [')', 'fn', () => {}], ['mc', 'fn', () => { state.memory = 0; }],
        ['m+', 'fn', () => { state.memory += parseFloat(state.display) || 0; }], ['m−', 'fn', () => { state.memory -= parseFloat(state.display) || 0; }],
        ['mr', 'fn', () => { state.display = String(state.memory); state.fresh = true; render(); }],
        ['x²', 'fn', () => applyFn('x2')], ['x³', 'fn', () => applyFn('x3')], ['xʸ', 'op', () => inputOp('^')],
        ['eˣ', 'fn', () => applyFn('exp')], ['10ˣ', 'fn', () => { const v = parseFloat(state.display); state.display = String(Math.pow(10, v)); state.fresh = true; render(); }],
        ['1/x', 'fn', () => applyFn('inv')],
        ['√', 'fn', () => applyFn('sqrt')], ['∛', 'fn', () => applyFn('cbrt')], ['sin', 'fn', () => applyFn('sin')],
        ['cos', 'fn', () => applyFn('cos')], ['tan', 'fn', () => applyFn('tan')], ['π', 'fn', () => applyFn('pi')],
        ['ln', 'fn', () => applyFn('ln')], ['log', 'fn', () => applyFn('log')], ['x!', 'fn', () => applyFn('fact')],
        ['e', 'fn', () => applyFn('e')], ['Rand', 'fn', () => { state.display = String(Math.random()); state.fresh = true; render(); }],
        ['EE', 'fn', () => {}],
      ].forEach(([label, cls, action]) => sci.appendChild(mk(label, cls, action)));
      wrap.appendChild(sci);
    }

    wrap.appendChild(grid);
    body.appendChild(wrap);
    setTimeout(applyButtonSize, 0);
  }

  function setMode(mode) {
    state.mode = mode;
    const w = window.WM.windows.get(state.winId);
    if (w) {
      w.el.style.transition = 'width .22s cubic-bezier(.2,.8,.2,1), height .22s cubic-bezier(.2,.8,.2,1)';
      w.el.style.width = mode === 'sci' ? '430px' : '300px';
      w.el.style.height = mode === 'sci' ? '600px' : '480px';
      setTimeout(() => {
        w.el.style.transition = '';
        window.WM.dispatchResize(state.winId);
        applyButtonSize();
      }, 250);
    }
    render();
  }

  /* 键盘输入 */
  let kbBound = false;
  function bindKeyboard() {
    if (kbBound) return;
    kbBound = true;
    document.addEventListener('keydown', (e) => {
      const focused = window.WM.focused();
      if (!focused || focused.state.appId !== 'calculator') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key;
      if (/^[0-9]$/.test(k)) { e.preventDefault(); inputDigit(k); }
      else if (k === '.' || k === ',') { e.preventDefault(); inputDigit('.'); }
      else if (k === '+') { e.preventDefault(); inputOp('+'); }
      else if (k === '-') { e.preventDefault(); inputOp('-'); }
      else if (k === '*' || k.toLowerCase() === 'x') { e.preventDefault(); inputOp('*'); }
      else if (k === '/') { e.preventDefault(); inputOp('/'); }
      else if (k === '^') { e.preventDefault(); inputOp('^'); }
      else if (k === 'Enter' || k === '=') { e.preventDefault(); equals(); }
      else if (k === 'Escape') { e.preventDefault(); clear(); }
      else if (k === '%') { e.preventDefault(); percent(); }
      else if (k === 'Backspace') {
        e.preventDefault();
        if (state.display === 'Error') { clear(); return; }
        if (state.display.length > 1) state.display = state.display.slice(0, -1);
        else state.display = '0';
        render();
      }
    });
  }

  function open() {
    if (state.winId && window.WM.exists(state.winId)) {
      window.WM.focus(state.winId);
      render();
      return;
    }
    state.winId = window.WM.create({
      title: '计算器',
      app: 'calculator',
      width: 300, height: 480,
      minWidth: 280, minHeight: 400,
      resizable: true, maximizable: false,
      icon: 'calculator',
      onClose: () => { state.winId = null; },
    });
    render();
    bindKeyboard();
    const w = window.WM.windows.get(state.winId);
    if (w) w.el.addEventListener('win-resize', applyButtonSize);
  }

  window.Apps.calculator = { open, compute: (expr) => U.safeCalc(expr) };
})();
