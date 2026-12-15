import BaseController from '../../base-controller';
import { inject as service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { action } from '@ember/object';
import { scheduleOnce } from '@ember/runloop';

/**
 * A request's details, as a sheet over the request list (H1): its response, the request it answered and the
 * headers of both, one at a time.
 */
export default class LogsIndexViewController extends BaseController {
    @service intl;
    @service hostRouter;
    @service notifications;
    @service contextBar;

    @tracked section = 'response';

    get sections() {
        return ['response', 'request', 'headers'].map((id) => ({ id, label: this.intl.t(`developers.logs.view.sections.${id}`), active: this.section === id }));
    }

    /**
     * Header buttons. Extensions add to them through `developers:log:details`.
     *
     * @var {Array}
     */
    get actionButtons() {
        return this.detailsActionButtons('log', this.model, []);
    }

    get isError() {
        return Number(this.model?.status_code) >= 400;
    }

    get statusTone() {
        const code = Number(this.model?.status_code);
        return code >= 500 ? 'critical' : code >= 400 ? 'warn' : 'ok';
    }

    /** The request as a cURL command, to run it again from a terminal. */
    get curl() {
        const log = this.model;
        if (!log) {
            return '';
        }
        const quote = (value) => `'${String(value).replace(/'/g, `'\\''`)}'`;
        const parts = [`curl -X ${log.method ?? 'GET'} ${quote(log.full_url ?? log.path ?? '')}`];
        for (const [name, value] of Object.entries(log.request_headers ?? {})) {
            const header = Array.isArray(value) ? value.join(', ') : value;
            // The key is not the user's to copy around: it stays a placeholder.
            const safe = /^authorization$/i.test(name) ? 'Bearer $FLEETBASE_API_KEY' : header;
            parts.push(`-H ${quote(`${name}: ${safe}`)}`);
        }
        const body = log.request_raw_body || (log.request_body && Object.keys(log.request_body).length ? JSON.stringify(log.request_body) : null);
        if (body) {
            parts.push(`--data ${quote(body)}`);
        }
        return parts.join(' \\\n  ');
    }

    /**
     * The last crumb names the request rather than "View", and the window stays "Logs". Crumbs reset on every
     * transition, so this runs after each render of a request.
     */
    @action nameCrumb() {
        scheduleOnce('afterRender', this, this.applyCrumb);
    }

    applyCrumb() {
        const crumbs = this.contextBar?.defaultCrumbs ?? [];
        const last = crumbs[crumbs.length - 1];
        if (!last || !this.model?.public_id) {
            return;
        }
        this.contextBar.setCrumbs([...crumbs.slice(0, -1), { ...last, label: this.model.public_id, tabTitle: this.intl.t('developers.logs.index.title') }]);
    }

    @action showSection(id) {
        this.section = id;
    }

    @action async copyCurl() {
        try {
            await navigator.clipboard.writeText(this.curl);
            this.notifications.success(this.intl.t('developers.logs.view.curl-copied'));
        } catch {
            this.notifications.warning(this.intl.t('developers.logs.view.copy-failed'));
        }
    }

    @action close() {
        return this.hostRouter.transitionTo('console.developers.logs.index');
    }
}
