import buildRoutes from 'ember-engines/routes';

export default buildRoutes(function () {
    this.route('home', { path: '/' }, function () {
        this.route('index', { path: '/' });
    });
    this.route('api-keys', function () {
        this.route('index', { path: '/' });
    });
    this.route('webhooks', function () {
        // An endpoint opens as a sheet over the endpoint list (W2), so it nests under the index: its URL stays /webhooks/:id.
        this.route('index', { path: '/' }, function () {
            this.route('view', { path: '/:id' });
        });
        // The old route name (still used by links built elsewhere, e.g. the developer search) sends on to the sheet.
        this.route('view', { path: '/open/:id' });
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
