(() => {
  const map = {
    '20a7c9':'3b82f6','1a85a0':'2563eb','156378':'1d4ed8',
    '79cade':'93c5fd','a5dae9':'bfdbfe','d2edf4':'dbeafe',
    'e9f6f9':'eff6ff','f3f8fa':'f8faff','1985a0':'2563eb',
    'f0feff':'e0f7ff',
    '66bcfe':'00a3e0','4d8cbe':'0284c7','315e7e':'0369a1',
    'b3defe':'7dd3fc','eff8fe':'e0f2fe',
    '5ac189':'00bfa5','439066':'009688','2b6144':'00695c',
    'ace1c4':'7ee7d1','eef8f3':'e6fffa',
    'fcc700':'ffb000','bc9501':'e69500','7d6300':'b26b00',
    'fde380':'ffd580','fef9e6':'fff6db',
    'e04355':'ff0033','a7323f':'d4002b','6f212a':'99001f',
    'efa1aa':'ff9aa5','faedee':'ffe5e8',
  };

  const hex2rgb = h => `rgb(${parseInt(h.slice(0,2),16)}, ${parseInt(h.slice(2,4),16)}, ${parseInt(h.slice(4,6),16)})`;

  const rgbMap = {};
  for (const from in map) {
    rgbMap[hex2rgb(from)] = hex2rgb(map[from]);
  }

  const colorProps = [
    'color','backgroundColor','borderColor',
    'borderTopColor','borderRightColor','borderBottomColor','borderLeftColor',
    'outlineColor','fill','stroke','boxShadow','textDecorationColor'
  ];

  const patchValue = val => {
    if (!val) return val;
    return val.replace(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/g, m => rgbMap[m] || m);
  };

  const patchCSSOM = () => {
    let patched = 0;
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (!rule.style) continue;
          for (const prop of colorProps) {
            const val = rule.style[prop];
            const newVal = patchValue(val);
            if (newVal && newVal !== val) {
              rule.style[prop] = newVal;
              patched++;
            }
          }
        }
      } catch(e) { /* CORS */ }
    }
    return patched;
  };

  const patchElement = el => {
    const cs = getComputedStyle(el);
    for (const prop of colorProps) {
      const val = cs[prop];
      const newVal = patchValue(val);
      if (newVal && newVal !== val) {
        el.style.setProperty(
          prop.replace(/([A-Z])/g, '-$1').toLowerCase(),
          newVal,
          'important'
        );
      }
    }
  };

  const patchDOM = () => {
    document.querySelectorAll('*').forEach(patchElement);
  };

  const cssom = patchCSSOM();
  console.log('[ColorPatch] CSSOM rules patched:', cssom);

  if (cssom === 0) {
    console.log('[ColorPatch] Fallback to DOM patching');
    patchDOM();
  }

  let pending = false;
  new MutationObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      patchCSSOM();
      if (cssom === 0) patchDOM();
      pending = false;
    });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
