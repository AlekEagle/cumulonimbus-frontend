// In-House Modules
import App from './App.vue';
import AuthStateManager from './plugins/AuthStateManager.js';
import SWRegistrationManager from './plugins/SWRegistrationManager.js';
import { router } from './router.js';
import packageJson from '../package.json';

// External Modules
import { createApp } from 'vue';
import { createPinia } from 'pinia';

import '!/fonts/fonts.css';
import '!/base.css';

const app = createApp(App);

app.config.globalProperties.$version = packageJson.version;

app.use(router);
app.use(createPinia());
app.use(SWRegistrationManager);
app.use(AuthStateManager);
app.mount('html body');
