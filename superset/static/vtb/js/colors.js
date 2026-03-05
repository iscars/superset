(() => {
  const isEmbedded = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();

  const initEmbeddedClass = () => {
    if (!isEmbedded) return;

    const apply = () => document.body.classList.add('superset-embedded');

    if (document.body) apply();
    else window.addEventListener('DOMContentLoaded', apply);
  };

  const initColorPatch = () => {
    const map = {
      '20a7c9': '3b82f6',
      '1a85a0': '2563eb',
      '1985a0': '2563eb',
      '156378': '1d4ed8',

      '79cade': '93c5fd',
      'a5dae9': 'bfdbfe',
      'd2edf4': 'dbeafe',

      'e9f6f9': 'eff6ff',
      'f3f8fa': 'f8faff',

      'f0feff': 'e0f7ff',

      '66bcfe': '00a3e0',
      '4d8cbe': '0284c7',
      '315e7e': '0369a1',

      'b3defe': '7dd3fc',
      'eff8fe': 'e0f2fe'
    };

    const hex2rgb = h =>
      `rgb(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)})`;

    const rgbMap = {};
    for (const from in map) {
      rgbMap[hex2rgb(from)] = hex2rgb(map[from]);
    }

    const colorProps = [
      'color',
      'backgroundColor',
      'borderColor',
      'borderTopColor',
      'borderRightColor',
      'borderBottomColor',
      'borderLeftColor',
      'outlineColor',
      'fill',
      'stroke',
      'boxShadow',
      'textDecorationColor'
    ];

    const patchValue = val => {
      if (!val) return val;
      return val.replace(
        /rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/g,
        m => rgbMap[m] || m
      );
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
        } catch (e) {}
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

    const cssomPatched = patchCSSOM();

    if (cssomPatched === 0) {
      patchDOM();
    }

    return () => {
      patchCSSOM();
      if (cssomPatched === 0) patchDOM();
    };
  };

  const initMutationObserver = patchFn => {
    let pending = false;

    new MutationObserver(() => {
      if (pending) return;

      pending = true;

      requestAnimationFrame(() => {
        patchFn();
        pending = false;
      });
    }).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  };

  initEmbeddedClass();

  const patchFn = initColorPatch();
  initMutationObserver(patchFn);

})();
