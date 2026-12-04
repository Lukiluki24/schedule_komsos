import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import { initAuth } from './lib/stores/session.svelte';

void initAuth();

export default mount(App, { target: document.getElementById('app')! });
