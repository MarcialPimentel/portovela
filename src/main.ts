import './ui/style.css';

document.querySelector('#app')!.innerHTML = '<main class="start"><h1>Portovela</h1><p>The first family is on its way.</p></main>';
// the website check waits for this: the first picture is on screen
requestAnimationFrame(() => requestAnimationFrame(() => { document.documentElement.dataset.ready = 'yes'; }));
