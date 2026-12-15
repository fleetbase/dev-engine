import BaseController from '../base-controller';
import { tracked } from '@glimmer/tracking';
import { inject as service } from '@ember/service';
import { action, computed } from '@ember/object';
import fromStore from '@fleetbase/ember-core/decorators/legacy-from-store';

export default class SocketsIndexController extends BaseController {
    @service modalsManager;
    @service formSheet;
    @service intl;
    @service notifications;
    @service currentUser;
    @service store;
    @service hostRouter;
    @service abilities;

    /**
     * Header buttons. Extensions add to them through `developers:socket:table:actions`.
     *
     * @var {Array}
     */
    get actionButtons() {
        return [
            {
                id: 'listen-on-custom-channel',
                type: 'magic',
                icon: 'headphones',
                iconPrefix: 'fas',
                text: this.intl.t('developers.sockets.index.button-text'),
                onClick: this.listenOnCustomChannel,
                permission: 'developers view socket',
            },
        ];
    }

    /**
     * All columns applicable for orders
     *
     * @var {Array}
     */
    @tracked columns = [
        {
            label: '',
            width: '12%',
            sortable: false,
            cellComponent: 'table/cell/link-to',
            linkText: this.intl.t('developers.sockets.index.link-text'),
            linkClass: 'btn btn-default btn-xs flex flex-row-reverse',
            linkIcon: 'arrow-right',
            linkIconClass: 'ml-2',
            route: 'sockets.view',
            cellClassNames: 'no-underline',
        },
        {
            id: 'name',
            label: this.intl.t('developers.sockets.index.channel'),
            valuePath: 'name',
            width: '88%',
            cellComponent: 'click-to-copy',
        },
    ];

    /**
     * All api credentials.
     *
     * @memberof SocketsIndexController
     */
    @fromStore('api-credential', { limit: -1 }) apiCredentials;

    /**
     * Get all available known socket channels
     *
     * @readonly
     * @memberof SocketsIndexController
     */
    @computed('apiCredentials.@each.id', 'currentUser.companyId') get channels() {
        const channels = [];
        const apiCredentials = this.apiCredentials ?? [];

        for (let index = 0; index < apiCredentials.length; index++) {
            const apiCredential = apiCredentials.objectAt(index);

            if (!apiCredential?.id) {
                continue;
            }

            channels.push({
                name: `api.${apiCredential.id}`,
                source: apiCredentials,
            });
        }

        channels.pushObject({
            name: `company.${this.currentUser.companyId}`,
        });

        return channels;
    }

    /**
     * Link user to full event log view
     *
     * @void
     */
    @action onRowClick(row) {
        return this.hostRouter.transitionTo('console.developers.sockets.view', row);
    }

    /**
     * Prompt dialog to allow user to listen on a custom socket channel
     *
     * @void
     */
    @action listenOnCustomChannel() {
        this.formSheet.show('modals/listen-custom-channel', {
            title: this.intl.t('developers.sockets.index.listen-channel-title'),
            acceptButtonText: this.intl.t('developers.sockets.index.listen-channel-button-text'),
            acceptButtonIcon: 'headphones',
            declineButtonIcon: 'times',
            declineButtonIconPrefix: 'fas',
            channelId: null,
            sheetWidth: 'sm',
            confirm: (modal) => {
                modal.startLoading();
                const channelId = modal.getOption('channelId');

                return this.hostRouter.transitionTo('console.developers.sockets.view', { name: channelId });
            },
        });
    }

    /**
     * Reload data.
     */
    @action reload() {
        return this.hostRouter.refresh();
    }
}
