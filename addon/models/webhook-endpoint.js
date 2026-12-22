import Model, { attr } from '@ember-data/model';
import { computed, set } from '@ember/object';
import { getOwner } from '@ember/application';
import { format as formatDate, isValid as isValidDate, formatDistanceToNow } from 'date-fns';

export default class WebhookEndpointModel extends Model {
    /** @ids */
    @attr('string') company_uuid;
    @attr('string') created_by_uuid;
    @attr('string') updated_by_uuid;

    /** @attributes */
    @attr('string') api_credential_uuid;
    @attr('string') api_credential_name;
    @attr('string') url;
    @attr('string') version;
    @attr('string') description;
    @attr('string', { defaultValue: 'test' }) mode;
    @attr('array', { defaultValue: () => [] }) events;
    @attr('boolean') is_listening_on_all_events;
    @attr('string', { defaultValue: 'enabled' }) status;

    /** @dates */
    @attr('date') deleted_at;
    @attr('date') created_at;
    @attr('date') updated_at;

    /** @methods */
    enable() {
        const owner = getOwner(this);
        const fetch = owner.lookup('service:fetch');

        return fetch.patch(`webhook-endpoints/enable/${this.id}`).then((response) => {
            set(this, 'status', 'enabled');

            return response;
        });
    }

    disable() {
        const owner = getOwner(this);
        const fetch = owner.lookup('service:fetch');

        return fetch.patch(`webhook-endpoints/disable/${this.id}`).then((response) => {
            set(this, 'status', 'disabled');

            return response;
        });
    }

    /** @computed */
    @computed('api_credential_uuid') get receivingFromAllApiCredentials() {
        return !this.api_credential_uuid;
    }

    @computed('status') get isEnabled() {
        return this.status === 'enabled';
    }

    @computed('mode') get isTestMode() {
        return this.mode === 'test';
    }

    @computed('events.[]') get eventTypes() {
        return Array.from(this.events ?? []).join(', ');
    }

    @computed('updated_at') get updatedAgo() {
        if (!isValidDate(this.updated_at)) {
            return null;
        }
        return formatDistanceToNow(this.updated_at);
    }

    @computed('updated_at') get updatedAt() {
        if (!isValidDate(this.updated_at)) {
            return null;
        }
        return formatDate(this.updated_at, 'yyyy-MM-dd HH:mm');
    }

    @computed('updated_at') get updatedAtShort() {
        if (!isValidDate(this.updated_at)) {
            return null;
        }
        return formatDate(this.updated_at, 'MMM dd, yyyy HH:mm');
    }

    @computed('created_at') get createdAgo() {
        if (!isValidDate(this.created_at)) {
            return null;
        }
        return formatDistanceToNow(this.created_at);
    }

    @computed('created_at') get createdAt() {
        if (!isValidDate(this.created_at)) {
            return null;
        }
        return formatDate(this.created_at, 'yyyy-MM-dd HH:mm');
    }

    @computed('created_at') get createdAtShort() {
        if (!isValidDate(this.created_at)) {
            return null;
        }
        return formatDate(this.created_at, 'MMM dd, yyyy HH:mm');
    }
}
