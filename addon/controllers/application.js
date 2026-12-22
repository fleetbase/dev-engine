import Controller from '@ember/controller';
import { inject as service } from '@ember/service';
import { action } from '@ember/object';
import { shellState } from '@fleetbase/ember-ui/services/shell';
import { DEVELOPERS_PAGES } from '../extension';

const DESCRIPTIONS = {
    home: 'Developer dashboard and API health overview.',
    'api-keys': 'Create and manage API credentials.',
    webhooks: 'Configure webhook endpoints.',
    websockets: 'Inspect websocket channels.',
    events: 'Browse platform events.',
    logs: 'Review API request logs.',
};

const KEYWORDS = {
    home: ['dashboard', 'overview', 'metrics'],
    'api-keys': ['credentials', 'access keys', 'sandbox', 'live keys'],
    webhooks: ['endpoints', 'callbacks', 'notifications'],
    websockets: ['sockets', 'channels', 'realtime'],
    events: ['event stream', 'activity', 'webhook events'],
    logs: ['requests', 'traffic', 'debugging'],
};

export default class ApplicationController extends Controller {
    @service intl;
    @service abilities;
    @service fetch;

    /** On the canvas the dock flyout lists the Developers pages (registered in extension.js), so the sidebar is not yielded. */
    get isCanvas() {
        return shellState.isCanvas;
    }

    get navigationItems() {
        return DEVELOPERS_PAGES.map(([key, , icon, route, permission, ability]) => ({
            label: this.intl.t(`developers.application.sidebar.items.${key}`),
            description: DESCRIPTIONS[key],
            icon,
            route: `console.developers.${route}`,
            ...(permission ? { permission } : {}),
            ...(ability ? { visible: this.can(ability) } : {}),
            keywords: KEYWORDS[key],
        }));
    }

    can(permission) {
        try {
            return this.abilities.can(permission);
        } catch (_) {
            return true;
        }
    }

    @action
    async searchNavigation({ query, limit = 12 }) {
        const trimmedQuery = query?.trim();

        if (!trimmedQuery) {
            return [];
        }

        try {
            const response = await this.fetch.get('developers/search', {
                query: trimmedQuery,
                limit,
            });

            return response.results ?? [];
        } catch (_) {
            return [];
        }
    }
}
