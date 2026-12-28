// The UI controls when to redraw. No interval or background task is needed.
(function () {
  'use strict';

  class RestTimer {
    #clock;
    #duration;
    #remainingMs;
    #deadline = null;
    #state = 'idle';

    constructor(durationSeconds = 10, clock = () => Date.now()) {
      if (typeof clock !== 'function') throw new TypeError('Expected a clock function');
      this.#clock = clock;
      this.select(durationSeconds);
    }

    start() {
      // A duplicate click at the deadline must not silently start another round.
      if (this.#state === 'running') return this.read();
      const now = this.#clock();
      if (this.#state === 'done') this.#remainingMs = this.#duration * 1000;
      this.#deadline = now + this.#remainingMs;
      this.#state = 'running';
      return this.#snapshot();
    }

    pause() {
      if (this.#state === 'running') {
        this.#sync();
        if (this.#state !== 'done') this.#state = 'paused';
        this.#deadline = null;
      }
      return this.#snapshot();
    }

    reset() {
      this.#remainingMs = this.#duration * 1000;
      this.#state = 'idle';
      this.#deadline = null;
      return this.#snapshot();
    }

    select(seconds) {
      if (!Number.isInteger(seconds) || seconds < 1 || seconds > 5999) {
        throw new RangeError('Duration must be an integer from 1 to 5999 seconds');
      }
      this.#duration = seconds;
      return this.reset();
    }

    read() {
      if (this.#state === 'running') this.#sync();
      return this.#snapshot();
    }

    #sync() {
      // Absolute time accounts for suspended tabs. A clock rollback cannot add time.
      const left = this.#deadline - this.#clock();
      this.#remainingMs = Math.max(0, Math.min(this.#remainingMs, left));
      if (this.#remainingMs === 0) {
        this.#state = 'done';
        this.#deadline = null;
      }
    }

    #snapshot() {
      const total = this.#duration * 1000;
      return Object.freeze({
        state: this.#state,
        duration: this.#duration,
        remaining: Math.ceil(this.#remainingMs / 1000),
        remainingMs: this.#remainingMs,
        progress: (total - this.#remainingMs) / total,
      });
    }
  }

  if (typeof window !== 'undefined') window.RestTimer = RestTimer;
  if (typeof module !== 'undefined' && module.exports) module.exports = RestTimer;
})();
