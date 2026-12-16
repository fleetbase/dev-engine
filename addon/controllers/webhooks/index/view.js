import BaseController from '../../base-controller';
import { inject as service } from '@ember/service';
import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';

/**
 * A webhook endpoint as a sheet over the endpoint list (W2): its URL, status and scope in the header, its
 * deliveries on the left and the selected delivery's request, response and headers on the right.
 */
export default class WebhooksIndexViewController extends BaseController {
    @service webhookActions;
    @service modalsManager;
    @service intl;
    @service notifications;
    @service hostRouter;
    @service abilities;

    /** Bumped by Reload so the deliveries load again. */
    @tracked reloadKey = 0;

    /** The endpoint's host, which names it in the crumbs and the sheet. */
    get host() {
        try {
            return new URL(this.model?.url).host;
        } catch {
            return this.model?.url ?? '';
        }
    }

    /**
     * Header buttons: Edit, Reload, and Disable / Delete in the ⋯ menu. Extensions add to them through
     * `developers:webhook:details`.
     *
     * @var {Array}
     */
    get actionButtons() {
        const webhook = this.model;
        const can = (permission) => this.abilities.can(permission);
        const toggle = webhook?.isEnabled
            ? {
                  id: 'disable',
                  icon: 'ban',
                  text: this.intl.t('developers.webhooks.view.disable-button-text'),
                  fn: () => this.disableWebhook(webhook),
                  permission: 'developers disable webhook',
              }
            : {
                  id: 'enable',
                  icon: 'circle-check',
                  text: this.intl.t('developers.webhooks.view.enable-button-text'),
                  fn: () => this.enableWebhook(webhook),
                  permission: 'developers enable webhook',
              };
        const items = [
            toggle,
            {
                id: 'delete',
                icon: 'trash',
                text: this.intl.t('developers.webhooks.view.delete-button-text'),
                fn: () => this.deleteWebhook(webhook),
                permission: 'developers delete webhook',
                class: 'text-danger',
            },
        ].filter((item) => can(item.permission));

        const buttons = [
            {
                id: 'edit',
                icon: 'pencil',
                text: this.intl.t('developers.webhooks.view.edit'),
                onClick: () => this.updateWebhookDetails(webhook),
                permission: 'developers update webhook',
            },
            { id: 'refresh', icon: 'rotate', onClick: this.reload, helpText: this.intl.t('developers.common.reload-data') },
        ];
        if (items.length) {
            buttons.push({ id: 'more', icon: 'ellipsis-h', iconPrefix: 'fas', renderInPlace: true, items });
        }

        return this.detailsActionButtons('webhook', webhook, buttons);
    }

    /** The last crumb names the endpoint rather than "View"; the window stays "Webhooks". */
    @action nameCrumb() {
        this.nameDetailsCrumb(this.host, this.intl.t('developers.webhooks.index.title'));
    }

    @action close() {
        return this.hostRouter.transitionTo('console.developers.webhooks.index');
    }

    /**
     * Deletes the endpoint after the confirmation, then closes the sheet.
     *
     * @void
     */
    @action deleteWebhook(webhook) {
        this.webhookActions.deleteWebhook(webhook, {
            onConfirm: () => {
                this.notifications.success(this.intl.t('developers.webhooks.view.webhook-deleted-success-message'));
                return this.hostRouter.transitionTo('console.developers.webhooks.index');
            },
        });
    }

    /**
     * Toggles dialog to disable webhook
     *
     * @void
     */
    @action disableWebhook(webhook) {
        this.modalsManager.confirm({
            title: this.intl.t('developers.webhooks.view.disable-webhook-title'),
            body: this.intl.t('developers.webhooks.view.disable-webhook-body'),
            acceptButtonText: this.intl.t('developers.webhooks.view.disable-webhook-button-text'),
            confirm: async (modal) => {
                modal.startLoading();

                try {
                    await webhook.disable();
                    this.notifications.success(this.intl.t('developers.webhooks.view.disable-webhook-success-message'));
                    modal.done();
                } catch (error) {
                    this.notifications.serverError(error);
                    modal.stopLoading();
                }
            },
        });
    }

    /**
     * Toggles dialog to enable webhook
     *
     * @void
     */
    @action enableWebhook(webhook) {
        this.modalsManager.confirm({
            title: this.intl.t('developers.webhooks.view.enable-webhook-title'),
            body: this.intl.t('developers.webhooks.view.enable-webhook-body'),
            acceptButtonText: this.intl.t('developers.webhooks.view.enable-webhook-button-text'),
            confirm: async (modal) => {
                modal.startLoading();

                try {
                    await webhook.enable();
                    this.notifications.success(this.intl.t('developers.webhooks.view.enable-webhook-success-message'));
                    modal.done();
                } catch (error) {
                    this.notifications.serverError(error);
                    modal.stopLoading();
                }
            },
        });
    }

    /**
     * Opens the endpoint's form as a sheet stacked on this one (the form-sheet service).
     *
     * @param {WebhookEndpointModel} webhook
     * @void
     */
    @action updateWebhookDetails(webhook) {
        this.webhookActions.editWebhook(webhook, {
            acceptButtonText: this.intl.t('developers.webhooks.view.update-endpoint-button-text'),
            confirm: async (modal) => {
                modal.startLoading();
                try {
                    await webhook.save();
                    this.notifications.success(this.intl.t('developers.webhooks.view.update-endpoint-success-message'));
                } catch (error) {
                    this.notifications.serverError(error);
                    modal.stopLoading();
                }
            },
        });
    }

    /**
     * Reloads the endpoint and its deliveries.
     */
    @action async reload() {
        this.reloadKey++;
        try {
            await this.model?.reload();
        } catch (error) {
            this.notifications.serverError(error);
        }
    }
}
