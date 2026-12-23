import Component from '@glimmer/component';

/** Headers that carry a credential: shown with only their scheme and last four characters. */
const SECRET_HEADERS = /^(authorization|proxy-authorization|x-api-key|cookie|set-cookie)$/i;

function mask(text) {
    const [scheme, token] = text.includes(' ') ? [text.slice(0, text.indexOf(' ') + 1), text.slice(text.indexOf(' ') + 1)] : ['', text];
    return token.length > 8 ? `${scheme}••••${token.slice(-4)}` : `${scheme}••••`;
}

/**
 * `DevHeaders` — HTTP headers as a name/value list, credentials masked.
 *
 *     <DevHeaders @headers={{@model.request_headers}} />
 */
export default class DevHeadersComponent extends Component {
    get rows() {
        return Object.entries(this.args.headers ?? {}).map(([name, value]) => {
            const text = Array.isArray(value) ? value.join(', ') : String(value ?? '');
            return { name, value: SECRET_HEADERS.test(name) ? mask(text) : text };
        });
    }
}
