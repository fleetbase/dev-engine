import Route from '@ember/routing/route';
import { inject as service } from '@ember/service';

/**
 * The endpoint's old route name: links built elsewhere (the developer search, extensions) still name
 * `webhooks.view`. It sends on to the endpoint's sheet over the list, whose URL is /webhooks/:id.
 */
export default class WebhooksViewRoute extends Route {
    @service hostRouter;

    beforeModel({ to }) {
        const id = to?.params?.id;
        return id ? this.hostRouter.replaceWith('console.developers.webhooks.index.view', id) : this.hostRouter.replaceWith('console.developers.webhooks.index');
    }
}
