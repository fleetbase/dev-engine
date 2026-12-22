import Component from '@glimmer/component';
import { inject as service } from '@ember/service';
import { action } from '@ember/object';

/**
 * `Webhook::SheetHeader` — the head of a webhook endpoint's sheet: the host names it, the URL shows once
 * (with a copy button) and the status and mode sit beside the name.
 */
export default class WebhookSheetHeaderComponent extends Component {
    @service intl;
    @service notifications;

    get host() {
        try {
            return new URL(this.args.resource?.url).host;
        } catch {
            return this.args.resource?.url ?? '';
        }
    }

    get statusTone() {
        return this.args.resource?.status === 'enabled' ? 'ok' : 'neutral';
    }

    @action async copyUrl() {
        try {
            await navigator.clipboard.writeText(this.args.resource?.url ?? '');
            this.notifications.success(this.intl.t('developers.webhooks.view.url-copied'));
        } catch {
            this.notifications.warning(this.intl.t('developers.logs.view.copy-failed'));
        }
    }
}
