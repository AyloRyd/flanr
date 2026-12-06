// TEMP measurement, not to be committed: shows how fast the zoom changes.
import type { Map as MapboxMap } from 'mapbox-gl';

export function attachZoomMeter(map: MapboxMap) {
  const box = document.createElement('div');
  box.style.cssText =
    'position:absolute;left:12px;bottom:40px;z-index:50;padding:6px 10px;border-radius:8px;' +
    'background:rgba(0,0,0,.75);color:#fff;font:12px/1.4 ui-monospace,monospace;pointer-events:none;white-space:pre';
  map.getContainer().appendChild(box);

  const samples: { t: number; zoom: number }[] = [];
  let peak = 0;
  let peakAt = 0;
  let lastPeak = 0;
  const tick = () => {
    const t = performance.now();
    const zoom = map.getZoom();
    samples.push({ t, zoom });
    while (samples.length > 1 && t - (samples[0]?.t ?? t) > 200) samples.shift();
    const first = samples[0] ?? { t, zoom };
    const speed = t - first.t > 50 ? Math.abs(zoom - first.zoom) / ((t - first.t) / 1000) : 0;
    if (speed > peak || t - peakAt > 3000) {
      if (t - peakAt > 3000 && peak > 0) lastPeak = peak;
      peak = speed;
      peakAt = t;
    }
    box.textContent =
      `zoom   ${zoom.toFixed(2)}\n` +
      `speed  ${speed.toFixed(1)} lv/s\n` +
      `peak   ${peak.toFixed(1)} lv/s (3 s)\n` +
      `before ${lastPeak.toFixed(1)} lv/s`;
    requestAnimationFrame(tick);
  };
  tick();
}
