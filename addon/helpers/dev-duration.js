import { helper } from '@ember/component/helper';

/**
 * A request's duration as people read it: "74 ms", "1,402 ms", "12.4 s", or "-" when unknown. The API stores
 * request logs' durations in seconds (microtime differences).
 *
 *     {{dev-duration @model.duration}}
 */
export function devDuration([seconds]) {
    const value = Number(seconds);
    if (seconds === null || seconds === undefined || seconds === '' || Number.isNaN(value)) {
        return '-';
    }
    if (value >= 10) {
        return `${value.toFixed(1)} s`;
    }
    return `${Math.round(value * 1000).toLocaleString('en-US')} ms`;
}

export default helper(devDuration);
