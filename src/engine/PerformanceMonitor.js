/**
 * Tracks FPS and Three.js renderer memory/draw-call stats and emits
 * throttled snapshots so Vue UI never updates every frame.
 */
export class PerformanceMonitor {
  constructor(onReport, reportIntervalMs = 500) {
    this.onReport = onReport;
    this.reportIntervalMs = reportIntervalMs;
    this.frameCount = 0;
    this.lastReportTime = 0;
  }

  reset(now) {
    this.frameCount = 0;
    this.lastReportTime = now;
  }

  recordFrame(now, renderer) {
    this.frameCount += 1;

    if (this.lastReportTime === 0) {
      this.lastReportTime = now;
      return;
    }

    const elapsedMs = now - this.lastReportTime;
    if (elapsedMs < this.reportIntervalMs) {
      return;
    }

    const fps = Math.round((this.frameCount * 1000) / elapsedMs);
    const frameTimeMs = Number((elapsedMs / this.frameCount).toFixed(1));

    if (typeof this.onReport === 'function') {
      this.onReport({
        fps,
        frameTimeMs,
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        renderWidth: renderer.domElement.width,
        renderHeight: renderer.domElement.height,
        pixelRatio: renderer.getPixelRatio(),
      });
    }

    this.frameCount = 0;
    this.lastReportTime = now;
  }
}
