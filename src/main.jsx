import React, { createElement, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const snapshots = import.meta.glob('../site/**/index.html', { query: '?raw', import: 'default' });

function routeSnapshot(pathname) {
  const clean = pathname.replace(/\/$/, '') || '/';
  const key = clean === '/' ? '../site/index.html' : `../site${clean}/index.html`;
  return snapshots[key] || snapshots['../site/404/index.html'] || snapshots['../site/index.html'];
}

const attributeNames = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly',
  crossorigin: 'crossOrigin', fetchpriority: 'fetchPriority', srcset: 'srcSet',
  colspan: 'colSpan', rowspan: 'rowSpan', maxlength: 'maxLength', cellpadding: 'cellPadding',
  cellspacing: 'cellSpacing', autocomplete: 'autoComplete', contenteditable: 'contentEditable',
};

function reactStyle(styleText) {
  const styleNode = document.createElement('span');
  styleNode.style.cssText = styleText;
  return Object.fromEntries(Array.from(styleNode.style, (property) => {
    const name = property.startsWith('--') ? property : property.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    return [name, styleNode.style.getPropertyValue(property).trim()];
  }));
}

function toReactNode(node, key, revealIndex = 0) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE || node.tagName === 'SCRIPT') return null;

  const props = { key };
  const inlineStyle = node.getAttribute('style') || '';
  const shouldReveal = /opacity\s*:\s*0\.001\b/.test(inlineStyle) && /transform\s*:/.test(inlineStyle);
  for (const { name, value } of node.attributes) {
    if (name.toLowerCase().startsWith('on')) continue;
    props[attributeNames[name.toLowerCase()] || name] = name === 'style' ? reactStyle(value) : value;
  }
  if (shouldReveal) {
    props['data-motion-reveal'] = '';
    props.style['--motion-delay'] = `${Math.min(revealIndex * 32, 320)}ms`;
  }
  let revealIndexForChildren = 0;
  const children = Array.from(node.childNodes, (child, index) => {
    const childStyle = child.nodeType === Node.ELEMENT_NODE ? child.getAttribute('style') || '' : '';
    const childReveals = /opacity\s*:\s*0\.001\b/.test(childStyle) && /transform\s*:/.test(childStyle);
    const element = toReactNode(child, `${key}.${index}`, revealIndexForChildren);
    if (childReveals) revealIndexForChildren += 1;
    return element;
  }).filter((child) => child !== null);
  if (node.tagName === 'TEXTAREA') props.defaultValue = node.value;
  if (node.tagName === 'INPUT') props.defaultValue = node.value;
  if (node.tagName === 'OPTION') props.selected = node.hasAttribute('selected');
  return createElement(node.localName, props, ...children);
}

function adoptHead(source) {
  document.querySelectorAll('[data-react-snapshot-head]').forEach((node) => node.remove());
  const parser = new DOMParser();
  const page = parser.parseFromString(source, 'text/html');
  document.title = page.title;
  for (const node of page.head.querySelectorAll('meta, link, style')) {
    if (node.matches('meta[charset], meta[name="viewport"]')) continue;
    // The snapshots include Framer's runtime preload tags. Keep authored styles,
    // fonts and metadata, but never download or start the Framer renderer.
    if (node.matches('link[rel="modulepreload"], script')) continue;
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

function EditablePage({ source }) {
  const pageRef = useRef(null);
  const { rootProps, children } = useMemo(() => {
    const parsed = new DOMParser().parseFromString(source, 'text/html');
    const main = parsed.body.querySelector('#main');
    if (!main) return { rootProps: { id: 'main' }, children: [] };
    const props = Object.fromEntries(Array.from(main.attributes, ({ name, value }) => [attributeNames[name.toLowerCase()] || name, value]));
    return { rootProps: props, children: Array.from(main.childNodes, (node, index) => toReactNode(node, `main.${index}`)).filter((node) => node !== null) };
  }, [source]);

  useLayoutEffect(() => {
    adoptHead(source);
    return () => {
      document.querySelectorAll('[data-react-snapshot-head]').forEach((node) => node.remove());
    };
  }, [source]);

  useEffect(() => {
    const targets = pageRef.current?.querySelectorAll('[data-motion-reveal]');
    if (!targets?.length) return;
    if (!('IntersectionObserver' in window)) {
      targets.forEach((target) => target.setAttribute('data-motion-visible', ''));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.setAttribute('data-motion-visible', '');
        observer.unobserve(target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [source]);

  return createElement('div', { ...rootProps, ref: pageRef }, ...children);
}

function PortfolioApp() {
  const [source, setSource] = useState(null);
  useEffect(() => {
    let current = true;
    const load = routeSnapshot(location.pathname);
    load().then((page) => { if (current) setSource(page); });
    return () => { current = false; };
  }, []);
  return source ? <EditablePage source={source} /> : null;
}

createRoot(document.getElementById('root')).render(<PortfolioApp />);
