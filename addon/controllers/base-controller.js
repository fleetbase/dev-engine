import Controller from '@ember/controller';
import { inject as service } from '@ember/service';
import { action } from '@ember/object';
import { scheduleOnce } from '@ember/runloop';
import { getOwner } from '@ember/application';
import lookupResourceView, { mergeHeaderButtons } from '@fleetbase/ember-ui/utils/resource-view';

export default class BaseController extends Controller {
    /**
     * Inject the `universe` service
     *
     * @var {Service}
     */
    @service universe;

    @service contextBar;

    /**
     * Transitions to a specified route within the '@fleetbase/fleetops-engine' engine.
     *
     * This action is a wrapper around the `transitionToEngineRoute` method of the `universe` service (or object),
     * specifically targeting the '@fleetbase/fleetops-engine'. It allows for easy transitioning to routes
     * within this engine, abstracting away the need to repeatedly specify the engine name.
     *
     * @param {string} route - The route within the '@fleetbase/fleetops-engine' to transition to.
     * @param {...any} args - Additional arguments to pass to the transitionToEngineRoute method.
     * @returns {Promise} A Promise that resolves with the result of the transitionToEngineRoute method.
     *
     * @example
     * // To transition to the 'management.fleets.index.new' route within the '@fleetbase/fleetops-engine'
     * this.transitionToRoute('management.fleets.index.new');
     */
    @action transitionToRoute(route, ...args) {
        return this.universe.transitionToEngineRoute('@fleetbase/dev-engine', route, ...args);
    }

    /**
     * The query params an index controller declares, plus the filter params of
     * columns extensions registered under `developers:<resource>:table`.
     *
     * @param {String} resource e.g. 'event'
     * @param {Array} baseQueryParams
     * @returns {Array}
     */
    registeredQueryParams(resource, baseQueryParams = []) {
        return lookupResourceView(getOwner(this))?.queryParamsFor('developers', resource, baseQueryParams) ?? baseQueryParams;
    }

    /**
     * A details page's header buttons, with what extensions registered under
     * `developers:<resource>:details` merged in.
     *
     * @param {String} resource e.g. 'webhook'
     * @param {Object} record The record the page shows
     * @param {Array} buttons The page's own buttons
     * @returns {Array}
     */
    detailsActionButtons(resource, record, buttons = []) {
        return mergeHeaderButtons(lookupResourceView(getOwner(this)), `developers:${resource}:details`, buttons, { resource: record, controller: this }, { withMenu: true });
    }

    /**
     * Names a details page in the context bar: its last crumb (the route's, e.g. "View") becomes `label`, and
     * the window keeps `tabTitle`. Crumbs reset on every transition, so call it after each render
     * (`{{did-insert}}`, `{{did-update}}` on the record).
     *
     * @param {String} label e.g. the record's id
     * @param {String} tabTitle e.g. "Logs"
     */
    nameDetailsCrumb(label, tabTitle) {
        scheduleOnce('afterRender', this, this.applyDetailsCrumb, label, tabTitle);
    }

    applyDetailsCrumb(label, tabTitle) {
        const crumbs = this.contextBar?.defaultCrumbs ?? [];
        const last = crumbs[crumbs.length - 1];
        if (!last || !label) {
            return;
        }
        this.contextBar.setCrumbs([...crumbs.slice(0, -1), { ...last, label: String(label), tabTitle }]);
    }
}
