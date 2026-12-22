import BaseController from '../../base-controller';
import { inject as service } from '@ember/service';
import { action } from '@ember/object';

/**
 * An event's details, as a sheet over the event list (like a request log): what happened, where it came from
 * and the payload it carried.
 */
export default class EventsIndexViewController extends BaseController {
    @service intl;
    @service hostRouter;

    /**
     * Header buttons. Extensions add to them through `developers:event:details`.
     *
     * @var {Array}
     */
    get actionButtons() {
        return this.detailsActionButtons('event', this.model, []);
    }

    /** The last crumb names the event rather than "View"; the window stays "Events". */
    @action nameCrumb() {
        this.nameDetailsCrumb(this.model?.public_id, this.intl.t('developers.events.index.title'));
    }

    @action close() {
        return this.hostRouter.transitionTo('console.developers.events.index');
    }
}
