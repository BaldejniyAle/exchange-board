/**
 * Vue Application Entry Point
 * Initializes and mounts the Vue application
 */

import { createApp } from 'vue';
import App from './App.vue';

// Create and mount Vue application
const app = createApp(App);
app.mount('#app');
