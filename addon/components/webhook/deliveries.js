import Component from '@glimmer/component';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { action } from '@ember/object';
import { task } from 'ember-concurrency';
import { format as formatDate, isValid as isValidDate, isToday, isThisYear } from 'date-fns';

const PAGE_SIZE = 25;

/** A delivery the endpoint answered with a 2xx status. */
export function isDelivered(log) {
    const code = Number(log?.status_code);
    return code >= 200 && code < 300;
}

/** A failed delivery's tone: a timeout or 4xx is a warning, a 5xx or no answer is critical. */
export function deliveryTone(log) {
    if (isDelivered(log)) {
        return 'ok';
    }
    const code = Number(log?.status_code);
    return code === 408 || (code >= 400 && code < 500) ? 'warn' : 'critical';
}

/**
 * When a delivery went out, as compact as the timeline reads it: the time for today ("17:42:02"), the day and
 * time this year ("Dec 16, 17:42"), else the date. `full` keeps the seconds and adds the date when not today.
 */
export function deliveryTime(value, { full = false } = {}) {
    const date = value instanceof Date ? value : value ? new Date(value) : null;
    if (!date || !isValidDate(date)) {
        return null;
    }
    if (isToday(date)) {
        return formatDate(date, 'HH:mm:ss');
    }
    if (full) {
        return formatDate(date, 'MMM d, yyyy HH:mm:ss');
    }
    return formatDate(date, isThisYear(date) ? 'MMM d, HH:mm' : 'MMM d, yyyy');
}

/** The event a delivery sent: embedded with the log, so read from the loaded relationship without a fetch. */
export function deliveryEvent(log) {
    try {
        return log?.belongsTo?.('api_event')?.value() ?? null;
    } catch {
        return null;
    }
}

/** A body as text people can read: JSON pretty-printed (also JSON sent as a string), anything else as sent. */
export function bodyText(value) {
    if (value === null || value === undefined || value === '') {
        return '';
    }
    if (typeof value === 'string') {
        try {
            const parsed = JSON.parse(value);
            return parsed !== null && typeof parsed === 'object' ? JSON.stringify(parsed, null, 2) : value;
        } catch {
            return value;
        }
    }
    if (typeof value === 'object' && Object.keys(value).length === 0) {
        return '';
    }
    return JSON.stringify(value, null, 2);
}

/**
 * `Webhook::Deliveries` — an endpoint's deliveries (webhook request logs) beside the selected one (W2): a
 * timeline on the left with All / OK / Failed and a date filter, and an inspector on the right with the HTTP
 * code, response time, method and attempt, then the request, response and headers, each with Copy. A failed
 * delivery can be resent.
 *
 *     <Webhook::Deliveries @webhook={{@model}} @reloadKey={{this.reloadKey}} />
 */
export default class WebhookDeliveriesComponent extends Component {
    @service store;
    @service fetch;
    @service intl;
    @service notifications;
    @service hostRouter;
    @service abilities;

    @tracked status = null;
    @tracked date = null;
    @tracked logs = [];
    @tracked meta = null;
    @tracked failedCount = null;
    @tracked selectedId = null;
    @tracked section = 'request';
    page = 1;

    constructor() {
        super(...arguments);
        this.load.perform();
    }

    get filters() {
        return [
            { id: null, label: this.intl.t('developers.common.all') },
            { id: 'successful', label: this.intl.t('developers.webhooks.view.deliveries.ok') },
            { id: 'failed', label: this.intl.t('developers.common.failed'), count: this.failedCount || null },
        ].map((filter) => ({ ...filter, active: filter.id === this.status }));
    }

    get selected() {
        return this.logs.find((log) => log.id === this.selectedId) ?? null;
    }

    get rows() {
        return this.logs.map((log) => ({ log, event: deliveryEvent(log)?.event, time: deliveryTime(log.created_at), tone: deliveryTone(log), selected: log.id === this.selectedId }));
    }

    get hasMore() {
        const { current_page, last_page } = this.meta ?? {};
        return Number(current_page) < Number(last_page);
    }

    get isFiltered() {
        return Boolean(this.status || this.date);
    }

    /** Nothing to inspect: the timeline takes the whole width for its empty state. */
    get isEmpty() {
        return !this.load.isRunning && this.logs.length === 0;
    }

    get isInitialLoad() {
        return this.load.isRunning && this.logs.length === 0;
    }

    get canResend() {
        return this.abilities.can('developers update webhook');
    }

    // ── The selected delivery ─────────────────────────────────────────────

    get selectedSentAt() {
        return deliveryTime(this.selected?.sent_at ?? this.selected?.created_at, { full: true });
    }

    get selectedTone() {
        return deliveryTone(this.selected);
    }

    get selectedFailed() {
        return Boolean(this.selected) && !isDelivered(this.selected);
    }

    get sections() {
        return ['request', 'response', 'headers'].map((id) => ({ id, label: this.intl.t(`developers.webhooks.view.deliveries.sections.${id}`), active: this.section === id }));
    }

    get requestText() {
        return bodyText(deliveryEvent(this.selected)?.data);
    }

    get responseText() {
        return bodyText(this.selected?.response);
    }

    get headersText() {
        return Object.entries(this.selected?.headers ?? {})
            .map(([name, value]) => `${name}: ${Array.isArray(value) ? value.join(', ') : value}`)
            .join('\n');
    }

    get sectionText() {
        return { request: this.requestText, response: this.responseText, headers: this.headersText }[this.section] ?? '';
    }

    get selectedEvent() {
        const event = deliveryEvent(this.selected);
        return event ? { name: event.event, publicId: event.public_id } : null;
    }

    // ── Loading ───────────────────────────────────────────────────────────

    @task({ restartable: true }) *load({ append = false } = {}) {
        const page = append ? this.page + 1 : 1;
        const params = { webhook_uuid: this.args.webhook.id, limit: PAGE_SIZE, sort: '-created_at', page };
        if (this.status) {
            params.status = this.status;
        }
        if (this.date) {
            params.created_at = this.date;
        }

        if (!append) {
            this.loadFailedCount.perform();
        }

        try {
            const result = yield this.store.query('webhook-request-log', params);
            const records = result.toArray ? result.toArray() : Array.from(result);
            this.page = page;
            this.meta = result.meta ?? null;
            this.logs = append ? [...this.logs, ...records] : records;
            if (!this.logs.some((log) => log.id === this.selectedId)) {
                this.selectedId = this.logs[0]?.id ?? null;
            }
        } catch (error) {
            this.notifications.serverError(error);
        }
    }

    /** How many deliveries failed (in the date filter), for the Failed segment: one row's worth of query. */
    @task({ restartable: true }) *loadFailedCount() {
        const params = { webhook_uuid: this.args.webhook.id, status: 'failed', limit: 1 };
        if (this.date) {
            params.created_at = this.date;
        }
        try {
            const result = yield this.store.query('webhook-request-log', params);
            this.failedCount = Number(result.meta?.total) || 0;
        } catch {
            this.failedCount = null;
        }
    }

    @task *resend(log) {
        try {
            yield this.fetch.post(`webhook-request-logs/${log.id}/resend`);
            this.notifications.success(this.intl.t('developers.webhooks.view.deliveries.resend-queued'));
            // The new attempt is logged once the queue has sent it; look again a moment later.
            yield new Promise((resolve) => setTimeout(resolve, 2500));
            if (!this.isDestroying && !this.isDestroyed) {
                yield this.load.perform();
            }
        } catch (error) {
            this.notifications.serverError(error);
        }
    }

    // ── Actions ───────────────────────────────────────────────────────────

    @action reload() {
        return this.load.perform();
    }

    @action filterByStatus(status) {
        if (this.status === status) {
            return;
        }
        this.status = status;
        this.load.perform();
    }

    @action filterByDate({ formattedDate }) {
        const date = formattedDate || null;
        if (date === this.date) {
            return;
        }
        this.date = date;
        this.load.perform();
    }

    @action clearDate() {
        this.date = null;
        this.load.perform();
    }

    @action clearFilters() {
        this.status = null;
        this.date = null;
        this.load.perform();
    }

    @action loadMore() {
        return this.load.perform({ append: true });
    }

    @action select(log) {
        this.selectedId = log.id;
    }

    /** Up and down move through the timeline. */
    @action onTimelineKeydown(event) {
        if (!['ArrowDown', 'ArrowUp'].includes(event.key) || !this.logs.length) {
            return;
        }
        event.preventDefault();
        const index = this.logs.findIndex((log) => log.id === this.selectedId);
        const next = this.logs[Math.min(Math.max(index + (event.key === 'ArrowDown' ? 1 : -1), 0), this.logs.length - 1)];
        this.selectedId = next.id;
        event.currentTarget.closest('ul')?.querySelector(`[data-delivery-id="${next.id}"]`)?.focus();
    }

    @action showSection(id) {
        this.section = id;
    }

    @action async copySection() {
        try {
            await navigator.clipboard.writeText(this.sectionText);
            this.notifications.success(this.intl.t('developers.webhooks.view.deliveries.copied'));
        } catch {
            this.notifications.warning(this.intl.t('developers.logs.view.copy-failed'));
        }
    }

    @action async copyEventId() {
        try {
            await navigator.clipboard.writeText(this.selectedEvent?.publicId ?? '');
            this.notifications.success(this.intl.t('developers.component.webhook.attempts.info-message'));
        } catch {
            this.notifications.warning(this.intl.t('developers.logs.view.copy-failed'));
        }
    }

    @action viewEvent() {
        const publicId = this.selectedEvent?.publicId;
        if (publicId) {
            return this.hostRouter.transitionTo('console.developers.events.index.view', publicId);
        }
    }
}
