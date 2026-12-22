import Component from '@glimmer/component';

/** A response status as a pill: green for 2xx and 3xx, amber for 4xx, red for 5xx. */
export default class CellHttpStatusComponent extends Component {
    get code() {
        return this.args.row?.status_code ?? this.args.value;
    }

    get tone() {
        const code = Number(this.code);
        return code >= 500 ? 'critical' : code >= 400 ? 'warn' : 'ok';
    }
}
