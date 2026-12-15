import buildRoutes from 'ember-engines/routes';

export default buildRoutes(function () {
    this.route('home', { path: '/' }, function () {
        this.route('index', { path: '/' });
    });
    this.route('api-keys', function () {
        this.route('index', { path: '/' });
    });
    this.route('webhooks', function () {
        this.route('index', { path: '/' });
        this.route('view', { path: '/:id' });
    });
    this.route('sockets', function () {
        this.route('index', { path: '/' });
        this.route('view', { path: '/:name' });
    });
    this.route('events', function () {
        // The event opens as a sheet over its list, like a request log, so it nests under the index.
        this.route('index', { path: '/' }, function () {
            this.route('view', { path: '/:public_id' });
        });
    });
    this.route('logs', function () {
        // The request opens as a sheet over its list (H1), so it nests under the index.
        this.route('index', { path: '/' }, function () {
            this.route('view', { path: '/:public_id' });
        });
    });
});
