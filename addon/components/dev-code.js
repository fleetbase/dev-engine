import Component from '@glimmer/component';

/**
 * `DevCode` — a body as readable JSON: `@value` pretty-printed when it has content, else `@raw` as sent, else
 * `@empty`.
 *
 *     <DevCode @value={{@model.response_body}} @raw={{@model.response_raw_body}} @empty="No body" />
 */
export default class DevCodeComponent extends Component {
    get text() {
        const { value, raw } = this.args;
        const hasValue = value !== null && value !== undefined && !(typeof value === 'object' && Object.keys(value).length === 0) && value !== '';
        if (hasValue) {
            return typeof value === 'string' ? value : JSON.stringify(value, null, 2);
        }
        return raw ? String(raw) : null;
    }
}
