import Component from '@glimmer/component';

/** An HTTP method, coloured by what it does. */
export default class CellHttpMethodComponent extends Component {
    get method() {
        return String(this.args.value ?? '').toUpperCase();
    }

    get kind() {
        return this.method.toLowerCase() || 'none';
    }
}
