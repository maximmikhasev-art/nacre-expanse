// Applied in <head> before the first layout. Android reports the app surface
// separately from its density-independent viewport.
const TVDisplay = (() => {
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const width = Number(params.get('width')) || Math.round(screen.width * devicePixelRatio);
  const height = Number(params.get('height')) || Math.round(screen.height * devicePixelRatio);
  const detected = width >= 3840 && height >= 2160 ? 'uhd' : 'hd';
  const modes = {auto: 'Automatic', hd: 'Full HD', uhd: '4K Ultra HD'};
  const key = 'nacre-tv-display';
  let choice = 'auto';
  try {
    const saved = localStorage.getItem(key);
    if (Object.hasOwn(modes,saved)) choice = saved;
  } catch {}
  function apply(value) {
    choice = value;
    const quality = choice === 'auto' ? detected : choice;
    root.dataset.quality = quality;
    const cssWidth = quality === 'uhd' ? 1920 : width < 1550 ? 1280 : 1600;
    const viewport = document.querySelector('meta[name=viewport]');
    viewport.content = 'width='+cssWidth+',viewport-fit=cover';
  }
  apply(choice);
  return {
    modes, width, height, detected,
    get choice() { return choice; },
    select(value) {
      if (!Object.hasOwn(modes,value)) return;
      apply(value);
      try { localStorage.setItem(key,choice); } catch {}
    }
  };
})();
