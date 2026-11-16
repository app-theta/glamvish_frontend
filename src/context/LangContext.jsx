'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { bn, bnPatterns } from '@/i18n/bn';
import { readJson, writeJson } from '@/lib/storage';

/*
 * English / বাংলা. The pages are written in English; in Bangla mode the site's own words are
 * swapped in the page itself (text and placeholder / aria-label / title / alt) from the
 * dictionary in src/i18n/bn.js - so no component or design changes. A MutationObserver
 * translates whatever appears later (menus, modals, a new page). Switching back puts the
 * English text back exactly. Product names and other API content are not in the
 * dictionary, so they stay as they are.
 */

const LangContext = createContext({ lang: 'en', setLang: () => {} });
const KEY = 'gv_lang';
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
// text inside these is never touched (code, what a customer types); attributes skip only script / style
const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE', 'PRE']);
const SKIP_ATTR = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT']);

const norm = (s) => s.replace(/\s+/g, ' ').trim();

function translate(text) {
  const key = norm(text);
  if (!key) return null;
  if (bn[key] !== undefined) return bn[key];
  for (const [re, fn] of bnPatterns) {
    const m = key.match(re);
    if (m) return fn(m);
  }
  return null;
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState('en');
  // original English of every node / attribute we changed, to put it back
  const origText = useRef(new WeakMap());
  const origAttr = useRef(new WeakMap());
  // what we wrote last, so our own changes are not mistaken for React's
  const wrote = useRef(new WeakMap());
  const busy = useRef(false);

  useEffect(() => { setLangState(readJson(KEY, 'en') === 'bn' ? 'bn' : 'en'); }, []);

  const apply = useCallback((root, to) => {
    if (!root || typeof document === 'undefined') return;
    busy.current = true;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let node = root.nodeType === 1 ? root : walker.nextNode();
    while (node) {
      if (node.nodeType === 3) {
        const parent = node.parentElement;
        if (parent && !SKIP.has(parent.tagName) && !parent.closest('[data-no-i18n]')) {
          if (to === 'bn') {
            const english = origText.current.get(node) ?? node.nodeValue;
            const t = translate(english);
            if (t !== null) {
              if (!origText.current.has(node)) origText.current.set(node, node.nodeValue);
              // keep the spaces around the words (they separate inline elements)
              const lead = english.match(/^\s*/)[0];
              const trail = english.match(/\s*$/)[0];
              const next = `${lead}${t}${trail}`;
              if (node.nodeValue !== next) node.nodeValue = next;
              wrote.current.set(node, next);
              // marks the element so CSS drops the letter-spacing for Bangla (English keeps the design's)
              if (!parent.hasAttribute('data-bn')) parent.setAttribute('data-bn', '');
            }
          } else if (origText.current.has(node)) {
            node.nodeValue = origText.current.get(node);
            origText.current.delete(node);
            wrote.current.delete(node);
          }
        }
      } else if (node.nodeType === 1 && !SKIP_ATTR.has(node.tagName) && !node.closest('[data-no-i18n]')) {
        for (const a of ATTRS) {
          if (!node.hasAttribute(a)) continue;
          const saved = origAttr.current.get(node) || {};
          if (to === 'bn') {
            const english = saved[a] ?? node.getAttribute(a);
            const t = translate(english);
            if (t !== null) {
              saved[a] = english;
              saved[`~${a}`] = t;
              origAttr.current.set(node, saved);
              if (node.getAttribute(a) !== t) node.setAttribute(a, t);
            }
          } else if (saved[a] !== undefined) {
            node.setAttribute(a, saved[a]);
            delete saved[a];
            delete saved[`~${a}`];
          }
        }
      }
      node = walker.nextNode();
    }
    busy.current = false;
  }, []);

  // translate the page now, and whatever React adds or changes later
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    document.documentElement.lang = lang;
    apply(document.body, lang);
    if (lang !== 'bn') return undefined;
    const obs = new MutationObserver((list) => {
      if (busy.current) return;
      for (const m of list) {
        if (m.type === 'characterData') {
          const n = m.target;
          if (wrote.current.get(n) === n.nodeValue) continue; // our own change
          // React wrote new English into a node we had translated: forget the old English
          origText.current.delete(n);
          wrote.current.delete(n);
          apply(n.parentElement, 'bn');
        } else if (m.type === 'attributes') {
          const el = m.target;
          const saved = origAttr.current.get(el);
          const a = m.attributeName;
          if (saved && saved[`~${a}`] === el.getAttribute(a)) continue; // our own change
          if (saved) { delete saved[a]; delete saved[`~${a}`]; }
          apply(el, 'bn');
        } else {
          m.addedNodes.forEach((n) => apply(n.nodeType === 3 ? n.parentElement : n, 'bn'));
        }
      }
    });
    obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    return () => obs.disconnect();
  }, [lang, apply]);

  const setLang = useCallback((next) => {
    const l = next === 'bn' ? 'bn' : 'en';
    writeJson(KEY, l);
    setLangState(l);
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
