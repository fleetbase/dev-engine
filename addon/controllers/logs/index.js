import BaseController from '../base-controller';
import { tracked } from '@glimmer/tracking';
import { inject as service } from '@ember/service';
import { action, computed } from '@ember/object';
import { isBlank } from '@ember/utils';
import { timeout } from 'ember-concurrency';
import { task } from 'ember-concurrency-decorators';
import fromStore from '@fleetbase/ember-core/decorators/legacy-from-store';
import fetchFrom from '@fleetbase/ember-core/decorators/legacy-fetch-from';

export default class LogsIndexController extends BaseController {
    @service filters;
    @service intl;
    @service hostRouter;
    @service abilities;

    /**
     * All api versions
     *
     * @memberof WebhooksIndexController
     * @var {Array}
     */
    @fetchFrom('webhook-endpoints/versions') apiVersions;

    /**
     * All api credentials.
     *
     * @memberof WebhooksIndexController
     */
    @fromStore('api-credential', { limit: -1 }) apiCredentials;

    /**
     * Queryable parameters for this controller's model
     *
     * @var {Array}
     */
    queryParams = this.registeredQueryParams('log', ['query', 'page', 'limit', 'sort', 'version', 'key', 'method', 'created_at']);

    /**
     * The current page of data being viewed
     *
     * @var {Integer}
     */
    @tracked page = 1;

    /**
     * The maximum number of items to show per page
     *
     * @var {Integer}
     */
    @tracked limit = 40;

    /**
     * The param to sort the data on, the param with prepended `-` is descending
     *
     * @var {String}
     */
    @tracked sort = '-id';

    /**
     * The param to query the data by
     *
     * @var {String}
     */
    @tracked query;

    /**
     * The filterable param `created_at`
     *
     * @var {String}
     */
    @tracked created_at;

    /**
     * The filterable param `version`
     *
     * @var {String}
     */
    @tracked version;

    /**
     * The filterable param `method`
     *
     * @var {String}
     */
    @tracked method;

    /**
     * The filterable param `key`
     *
     * @var {String}
     */
    @tracked key;

    /**
     * Columns for table component.
     *
     * @var {Array}
     */
    @computed('apiCredentials.@each.id', 'apiVersions.[]') get columns() {
        return [
            {
                id: 'created-at',
                label: this.intl.t('developers.common.time'),
                valuePath: 'createdAt',
                filterParam: 'created_at',
                sortParam: 'created_at',
                sortable: false,
                width: 150,
                filterable: true,
                filterComponent: 'filter/date',
            },
            {
                id: 'method',
                label: this.intl.t('developers.logs.index.method'),
                valuePath: 'method',
                cellComponent: 'cell/http-method',
                width: 90,
                filterable: true,
                filterComponent: 'filter/multi-option',
                filterOptions: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
            },
            {
                id: 'path',
                sticky: true,
                label: this.intl.t('developers.logs.index.path'),
                valuePath: 'path',
                cellComponent: 'cell/mono',
                sortable: false,
            },
            {
                id: 'status',
                label: this.intl.t('developers.common.status'),
                valuePath: 'status_code',
                cellComponent: 'cell/http-status',
                width: 90,
                sortable: false,
            },
            {
                id: 'duration',
                label: this.intl.t('developers.logs.index.duration'),
                valuePath: 'duration',
                cellComponent: 'cell/duration',
                align: 'right',
                width: 100,
                sortable: false,
            },
            {
                id: 'api-credential-name',
                label: this.intl.t('developers.logs.index.key'),
                valuePath: 'api_credential_name',
                filterParam: 'key',
                sortable: false,
                filterable: true,
                filterComponent: 'filter/select',
                filterOptionLabel: 'fullName',
                filterOptionValue: 'id',
                filterOptions: this.apiCredentials,
            },
            {
                id: 'version',
                label: this.intl.t('developers.common.version'),
                valuePath: 'version',
                width: 110,
                filterable: true,
                filterComponent: 'filter/select',
                filterOptions: this.apiVersions,
            },
        ];
    }

    /**
     * The search task.
     *
     * @void
     */
    @task({ restartable: true }) *search({ target: { value } }) {
        // if no query don't search
        if (isBlank(value)) {
            this.query = null;
            return;
        }

        // timeout for typing
        yield timeout(250);

        // reset page for results
        if (this.page > 1) {
            this.page = 1;
        }

        // update the query param
        this.query = value;
    }

    /**
     * Link user to full request log view
     *
     * @void
     */
    @action onRowClick(log) {
        return this.hostRouter.transitionTo('console.developers.logs.index.view', log);
    }

    /**
     * Reload data.
     */
    @action reload() {
        return this.hostRouter.refresh();
    }
}
