import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const snapshots = import.meta.glob('../site/**/index.html', { query: '?raw', import: 'default' });

function routeSnapshot(pathname) {
  const clean = pathname.replace(/\/$/, '') || '/';
  const key = clean === '/' ? '../site/index.html' : `../site${clean}/index.html`;
  return snapshots[key] || snapshots['../site/404/index.html'] || snapshots['../site/index.html'];
}

function adoptHead(source) {
  document.querySelectorAll('[data-react-snapshot-head]').forEach((node) => node.remove());
  const parser = new DOMParser();
  const page = parser.parseFromString(source, 'text/html');
  document.title = page.title;
  for (const node of page.head.querySelectorAll('meta, link, style')) {
    if (node.matches('meta[charset], meta[name="viewport"]')) continue;
    const copy = node.cloneNode(true);
    copy.setAttribute('data-react-snapshot-head', '');
    document.head.append(copy);
  }
  const cleanup = document.createElement('style');
  cleanup.setAttribute('data-react-snapshot-head', '');
  cleanup.textContent = `
    #main .framer-187vpa3 { display: none !important; visibility: hidden !important; pointer-events: none !important; }
    #main .framer-njERi .framer-1afa7r2 > .framer-1ry1ir1 { position: relative !important; z-index: 1 !important; }
    #main .framer-JleHB .framer-4njtx0 { overflow: hidden !important; }
    #main .framer-JleHB .framer-nkhlih { inset: 0 !important; overflow: hidden !important; }
    #main .framer-JleHB .framer-1rci139 { width: 57% !important; }
  `;
  document.head.append(cleanup);
  return page;
}

function runPageScripts(page) {
  const scripts = [...page.body.querySelectorAll('script')].filter((script) => !script.closest('#main'));
  scripts.forEach((source) => {
    const script = document.createElement('script');
    for (const attr of source.attributes) script.setAttribute(attr.name, attr.value);
    script.setAttribute('data-react-snapshot-script', '');
    script.textContent = source.textContent;
    document.body.append(script);
  });
}

function FramerSnapshot({ source }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const page = adoptHead(source);
    const capturedMain = page.body.querySelector('#main');
    if (!capturedMain || !ref.current) return;
    for (const attr of capturedMain.attributes) {
      if (attr.name === 'id' || attr.name === 'class') continue;
      ref.current.setAttribute(attr.name, attr.value);
    }
    ref.current.className = capturedMain.className;
    ref.current.innerHTML = capturedMain.innerHTML;
    runPageScripts(page);
    return () => {
      document.querySelectorAll('script[data-react-snapshot-script]').forEach((script) => script.remove());
      document.querySelectorAll('[data-react-snapshot-head]').forEach((node) => node.remove());
    };
  }, [source]);

  return <div id="main" ref={ref} />;
}

function App() {
  const [source, setSource] = useState(null);
  useEffect(() => {
    let current = true;
    const load = routeSnapshot(location.pathname);
    load().then((page) => { if (current) setSource(page); });
    return () => { current = false; };
  }, []);
  return source ? <FramerSnapshot source={source} /> : null;
}

createRoot(document.getElementById('root')).render(<App />);
