import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';
import { getDemoOverride } from '@/lib/demo/registry';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

//Create a client with authentication required
const client = createClient({
  appId,
  token,
  functionsVersion,
  serverUrl: '',
  requiresAuth: false,
  appBaseUrl
});

// While a visitor explores /demo, entity reads and writes are served from an
// in-memory sample store instead of the real API. Every other surface
// (auth, functions, integrations) is shadowed there too, so nothing leaves
// the page and no stored record or account is touched.
export const base44 = new Proxy(client, {
  get(target, property) {
    const demo = getDemoOverride();
    if (demo && property in demo) return demo[property];
    const value = Reflect.get(target, property, target);
    return typeof value === 'function' ? value.bind(target) : value;
  },
});
