/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const U = globalThis, Y = U.ShadowRoot && (U.ShadyCSS === void 0 || U.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, X = Symbol(), re = /* @__PURE__ */ new WeakMap();
let _e = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== X) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (Y && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = re.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && re.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const ke = (r) => new _e(typeof r == "string" ? r : r + "", void 0, X), ye = (r, ...e) => {
  const t = r.length === 1 ? r[0] : e.reduce((i, s, n) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + r[n + 1], r[0]);
  return new _e(t, r, X);
}, ze = (r, e) => {
  if (Y) r.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), s = U.litNonce;
    s !== void 0 && i.setAttribute("nonce", s), i.textContent = t.cssText, r.appendChild(i);
  }
}, ne = Y ? (r) => r : (r) => r instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return ke(t);
})(r) : r;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ce, defineProperty: Me, getOwnPropertyDescriptor: Te, getOwnPropertyNames: Pe, getOwnPropertySymbols: Re, getPrototypeOf: Ne } = Object, q = globalThis, oe = q.trustedTypes, Ue = oe ? oe.emptyScript : "", Oe = q.reactiveElementPolyfillSupport, z = (r, e) => r, Z = { toAttribute(r, e) {
  switch (e) {
    case Boolean:
      r = r ? Ue : null;
      break;
    case Object:
    case Array:
      r = r == null ? r : JSON.stringify(r);
  }
  return r;
}, fromAttribute(r, e) {
  let t = r;
  switch (e) {
    case Boolean:
      t = r !== null;
      break;
    case Number:
      t = r === null ? null : Number(r);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(r);
      } catch {
        t = null;
      }
  }
  return t;
} }, we = (r, e) => !Ce(r, e), ae = { attribute: !0, type: String, converter: Z, reflect: !1, useDefault: !1, hasChanged: we };
Symbol.metadata ??= Symbol("metadata"), q.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let x = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = ae) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = Symbol(), s = this.getPropertyDescriptor(e, i, t);
      s !== void 0 && Me(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: s, set: n } = Te(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: s, set(o) {
      const l = s?.call(this);
      n?.call(this, o), this.requestUpdate(e, l, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ae;
  }
  static _$Ei() {
    if (this.hasOwnProperty(z("elementProperties"))) return;
    const e = Ne(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(z("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(z("properties"))) {
      const t = this.properties, i = [...Pe(t), ...Re(t)];
      for (const s of i) this.createProperty(s, t[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, s] of t) this.elementProperties.set(i, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const s = this._$Eu(t, i);
      s !== void 0 && this._$Eh.set(s, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const s of i) t.unshift(ne(s));
    } else e !== void 0 && t.push(ne(e));
    return t;
  }
  static _$Eu(e, t) {
    const i = t.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
  }
  addController(e) {
    (this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
  }
  removeController(e) {
    this._$EO?.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const i of t.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return ze(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((e) => e.hostDisconnected?.());
  }
  attributeChangedCallback(e, t, i) {
    this._$AK(e, i);
  }
  _$ET(e, t) {
    const i = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, i);
    if (s !== void 0 && i.reflect === !0) {
      const n = (i.converter?.toAttribute !== void 0 ? i.converter : Z).toAttribute(t, i.type);
      this._$Em = e, n == null ? this.removeAttribute(s) : this.setAttribute(s, n), this._$Em = null;
    }
  }
  _$AK(e, t) {
    const i = this.constructor, s = i._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const n = i.getPropertyOptions(s), o = typeof n.converter == "function" ? { fromAttribute: n.converter } : n.converter?.fromAttribute !== void 0 ? n.converter : Z;
      this._$Em = s;
      const l = o.fromAttribute(t, n.type);
      this[s] = l ?? this._$Ej?.get(s) ?? l, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, s = !1, n) {
    if (e !== void 0) {
      const o = this.constructor;
      if (s === !1 && (n = this[e]), i ??= o.getPropertyOptions(e), !((i.hasChanged ?? we)(n, t) || i.useDefault && i.reflect && n === this._$Ej?.get(e) && !this.hasAttribute(o._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: s, wrapped: n }, o) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), n !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (t) {
      Promise.reject(t);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (const [s, n] of this._$Ep) this[s] = n;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [s, n] of i) {
        const { wrapped: o } = n, l = this[s];
        o !== !0 || this._$AL.has(s) || l === void 0 || this.C(s, void 0, n, l);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((i) => i.hostUpdate?.()), this.update(t)) : this._$EM();
    } catch (i) {
      throw e = !1, this._$EM(), i;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    this._$EO?.forEach((t) => t.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq &&= this._$Eq.forEach((t) => this._$ET(t, this[t])), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
x.elementStyles = [], x.shadowRootOptions = { mode: "open" }, x[z("elementProperties")] = /* @__PURE__ */ new Map(), x[z("finalized")] = /* @__PURE__ */ new Map(), Oe?.({ ReactiveElement: x }), (q.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ee = globalThis, le = (r) => r, O = ee.trustedTypes, de = O ? O.createPolicy("lit-html", { createHTML: (r) => r }) : void 0, be = "$lit$", $ = `lit$${Math.random().toFixed(9).slice(2)}$`, xe = "?" + $, De = `<${xe}>`, b = document, M = () => b.createComment(""), T = (r) => r === null || typeof r != "object" && typeof r != "function", te = Array.isArray, Le = (r) => te(r) || typeof r?.[Symbol.iterator] == "function", j = `[ 	
\f\r]`, k = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ce = /-->/g, he = />/g, _ = RegExp(`>|${j}(?:([^\\s"'>=/]+)(${j}*=${j}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ue = /'/g, pe = /"/g, Ae = /^(?:script|style|textarea|title)$/i, Se = (r) => (e, ...t) => ({ _$litType$: r, strings: e, values: t }), h = Se(1), Ie = Se(2), S = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), ge = /* @__PURE__ */ new WeakMap(), w = b.createTreeWalker(b, 129);
function Ee(r, e) {
  if (!te(r) || !r.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return de !== void 0 ? de.createHTML(e) : e;
}
const He = (r, e) => {
  const t = r.length - 1, i = [];
  let s, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = k;
  for (let l = 0; l < t; l++) {
    const a = r[l];
    let u, p, c = -1, m = 0;
    for (; m < a.length && (o.lastIndex = m, p = o.exec(a), p !== null); ) m = o.lastIndex, o === k ? p[1] === "!--" ? o = ce : p[1] !== void 0 ? o = he : p[2] !== void 0 ? (Ae.test(p[2]) && (s = RegExp("</" + p[2], "g")), o = _) : p[3] !== void 0 && (o = _) : o === _ ? p[0] === ">" ? (o = s ?? k, c = -1) : p[1] === void 0 ? c = -2 : (c = o.lastIndex - p[2].length, u = p[1], o = p[3] === void 0 ? _ : p[3] === '"' ? pe : ue) : o === pe || o === ue ? o = _ : o === ce || o === he ? o = k : (o = _, s = void 0);
    const f = o === _ && r[l + 1].startsWith("/>") ? " " : "";
    n += o === k ? a + De : c >= 0 ? (i.push(u), a.slice(0, c) + be + a.slice(c) + $ + f) : a + $ + (c === -2 ? l : f);
  }
  return [Ee(r, n + (r[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class P {
  constructor({ strings: e, _$litType$: t }, i) {
    let s;
    this.parts = [];
    let n = 0, o = 0;
    const l = e.length - 1, a = this.parts, [u, p] = He(e, t);
    if (this.el = P.createElement(u, i), w.currentNode = this.el.content, t === 2 || t === 3) {
      const c = this.el.content.firstChild;
      c.replaceWith(...c.childNodes);
    }
    for (; (s = w.nextNode()) !== null && a.length < l; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const c of s.getAttributeNames()) if (c.endsWith(be)) {
          const m = p[o++], f = s.getAttribute(c).split($), N = /([.?@])?(.*)/.exec(m);
          a.push({ type: 1, index: n, name: N[2], strings: f, ctor: N[1] === "." ? Fe : N[1] === "?" ? je : N[1] === "@" ? Be : F }), s.removeAttribute(c);
        } else c.startsWith($) && (a.push({ type: 6, index: n }), s.removeAttribute(c));
        if (Ae.test(s.tagName)) {
          const c = s.textContent.split($), m = c.length - 1;
          if (m > 0) {
            s.textContent = O ? O.emptyScript : "";
            for (let f = 0; f < m; f++) s.append(c[f], M()), w.nextNode(), a.push({ type: 2, index: ++n });
            s.append(c[m], M());
          }
        }
      } else if (s.nodeType === 8) if (s.data === xe) a.push({ type: 2, index: n });
      else {
        let c = -1;
        for (; (c = s.data.indexOf($, c + 1)) !== -1; ) a.push({ type: 7, index: n }), c += $.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const i = b.createElement("template");
    return i.innerHTML = e, i;
  }
}
function E(r, e, t = r, i) {
  if (e === S) return e;
  let s = i !== void 0 ? t._$Co?.[i] : t._$Cl;
  const n = T(e) ? void 0 : e._$litDirective$;
  return s?.constructor !== n && (s?._$AO?.(!1), n === void 0 ? s = void 0 : (s = new n(r), s._$AT(r, t, i)), i !== void 0 ? (t._$Co ??= [])[i] = s : t._$Cl = s), s !== void 0 && (e = E(r, s._$AS(r, e.values), s, i)), e;
}
class qe {
  constructor(e, t) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: t }, parts: i } = this._$AD, s = (e?.creationScope ?? b).importNode(t, !0);
    w.currentNode = s;
    let n = w.nextNode(), o = 0, l = 0, a = i[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let u;
        a.type === 2 ? u = new R(n, n.nextSibling, this, e) : a.type === 1 ? u = new a.ctor(n, a.name, a.strings, this, e) : a.type === 6 && (u = new We(n, this, e)), this._$AV.push(u), a = i[++l];
      }
      o !== a?.index && (n = w.nextNode(), o++);
    }
    return w.currentNode = b, s;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class R {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, t, i, s) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = s, this._$Cv = s?.isConnected ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, t = this) {
    e = E(this, e, t), T(e) ? e === d || e == null || e === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : e !== this._$AH && e !== S && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Le(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== d && T(this._$AH) ? this._$AA.nextSibling.data = e : this.T(b.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: t, _$litType$: i } = e, s = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = P.createElement(Ee(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === s) this._$AH.p(t);
    else {
      const n = new qe(s, this), o = n.u(this.options);
      n.p(t), this.T(o), this._$AH = n;
    }
  }
  _$AC(e) {
    let t = ge.get(e.strings);
    return t === void 0 && ge.set(e.strings, t = new P(e)), t;
  }
  k(e) {
    te(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, s = 0;
    for (const n of e) s === t.length ? t.push(i = new R(this.O(M()), this.O(M()), this, this.options)) : i = t[s], i._$AI(n), s++;
    s < t.length && (this._$AR(i && i._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    for (this._$AP?.(!1, !0, t); e !== this._$AB; ) {
      const i = le(e).nextSibling;
      le(e).remove(), e = i;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class F {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, s, n) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = d;
  }
  _$AI(e, t = this, i, s) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = E(this, e, t, 0), o = !T(e) || e !== this._$AH && e !== S, o && (this._$AH = e);
    else {
      const l = e;
      let a, u;
      for (e = n[0], a = 0; a < n.length - 1; a++) u = E(this, l[i + a], t, a), u === S && (u = this._$AH[a]), o ||= !T(u) || u !== this._$AH[a], u === d ? e = d : e !== d && (e += (u ?? "") + n[a + 1]), this._$AH[a] = u;
    }
    o && !s && this.j(e);
  }
  j(e) {
    e === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Fe extends F {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === d ? void 0 : e;
  }
}
class je extends F {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== d);
  }
}
class Be extends F {
  constructor(e, t, i, s, n) {
    super(e, t, i, s, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = E(this, e, t, 0) ?? d) === S) return;
    const i = this._$AH, s = e === d && i !== d || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, n = e !== d && (i === d || s);
    s && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class We {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    E(this, e);
  }
}
const Ve = ee.litHtmlPolyfillSupport;
Ve?.(P, R), (ee.litHtmlVersions ??= []).push("3.3.3");
const Ke = (r, e, t) => {
  const i = t?.renderBefore ?? e;
  let s = i._$litPart$;
  if (s === void 0) {
    const n = t?.renderBefore ?? null;
    i._$litPart$ = s = new R(e.insertBefore(M(), n), n, void 0, t ?? {});
  }
  return s._$AI(r), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ie = globalThis;
class A extends x {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ke(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return S;
  }
}
A._$litElement$ = !0, A.finalized = !0, ie.litElementHydrateSupport?.({ LitElement: A });
const Ge = ie.litElementPolyfillSupport;
Ge?.({ LitElement: A });
(ie.litElementVersions ??= []).push("4.2.2");
const C = 1024;
function D(r, e, t) {
  return new Intl.NumberFormat(e, {
    minimumFractionDigits: t,
    maximumFractionDigits: t
  }).format(r);
}
function y(r, e) {
  const t = r / C;
  return t >= C ? `${D(t / C, e, 1)} MB/s` : `${D(t, e, 0)} KB/s`;
}
function B(r, e) {
  const t = ["B", "KB", "MB", "GB", "TB", "PB"];
  let i = r, s = 0;
  for (; i >= C && s < t.length - 1; )
    i /= C, s += 1;
  return `${D(i, e, s === 0 ? 0 : 1)} ${t[s]}`;
}
function me(r, e) {
  return D(r, e, 2);
}
function Ze(r, e) {
  if (r <= 0)
    return "";
  if (r < 60)
    return e("eta.under_minute");
  if (r < 3600)
    return e("eta.minutes", { minutes: Math.round(r / 60) });
  if (r < 86400) {
    const t = Math.floor(r / 3600), i = Math.round(r % 3600 / 60);
    return i ? e("eta.hours_minutes", { hours: t, minutes: i }) : e("eta.hours", { hours: t });
  }
  return e("eta.days", { days: Math.round(r / 86400) });
}
function Je(r, e) {
  return new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }).format(new Date(r));
}
const g = {
  down: "M12 5v14M6 13l6 6 6-6",
  up: "M12 19V5M6 11l6-6 6 6",
  pause: "M9 6v12M15 6v12",
  play: "M8 5.5v13l11-6.5z",
  queued: "M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z",
  checking: "M20 12a8 8 0 11-2.3-5.6M20 4v4h-4",
  error: "M12 8v5M12 16.5v.01M10.3 4.2L2.7 17.5A2 2 0 004.4 20.5h15.2a2 2 0 001.7-3L13.7 4.2a2 2 0 00-3.4 0z",
  inbox: "M3 13l3-8h12l3 8M3 13v6h18v-6M3 13h5l1 2h6l1-2h5"
};
function v(r, e, t = 1.8) {
  return Ie`<svg width=${e} height=${e} viewBox="0 0 24 24" fill="none" stroke-width=${t} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${r}></path></svg>`;
}
const Qe = { default_title: "Torrents", description: "Torrents, Geschwindigkeiten und Steuerung für einen Deluge-Server.", connecting: "Verbindung wird hergestellt…", filter_group: "Torrents filtern", showing: "{shown} von {total} angezeigt" }, Ye = { all: "Alle", downloading: "Herunterladen", seeding: "Verteilen", paused: "Pausiert", error: "Fehler" }, Xe = { no_server_title: "Kein Server ausgewählt", no_server_detail: "Wählen Sie in den Karteneinstellungen einen Deluge-Server aus.", not_found_title: "Server nicht gefunden", not_found_detail: "Dieses Gerät ist kein geladener Nagare-Server. Wählen Sie in den Karteneinstellungen ein anderes aus.", unavailable_title: "Server nicht erreichbar", unavailable: "Nicht erreichbar", last_update: "Zuletzt aktualisiert {time}", never_updated: "Noch nie aktualisiert", retry: "Erneut versuchen" }, et = { title: "Keine Torrents", all: "Fügen Sie in Deluge einen Torrent hinzu, damit er hier erscheint.", filtered: "Nichts entspricht diesem Filter." }, tt = { pause: "{name} pausieren", resume: "{name} fortsetzen", done_of_size: "{done} von {size}", time_left: "noch {eta}", seeds: "{count} Seeds", ratio: "Verhältnis {ratio}", uploaded: "{size} hochgeladen", queue_position: "Warteschlange #{position}", queued: "In Warteschlange", checking: "Wird geprüft", paused: "Pausiert", error: "Fehler" }, it = { downloading: "Herunterladen", seeding: "Verteilen", waiting: "Wartend", errors: "Fehler" }, st = { under_minute: "<1 Min.", minutes: "{minutes} Min.", hours: "{hours} Std.", hours_minutes: "{hours} Std. {minutes} Min.", days: "{days} T." }, rt = { device_id: "Gerät", title: "Titel (optional)", layout: "Layout", layout_full: "Vollständige Liste", layout_compact: "Kompakte Liste", layout_summary: "Übersichtskachel", filter: "Standardfilter", sort: "Sortieren nach", sort_attention: "Wichtiges zuerst", sort_name: "Name", sort_progress: "Fortschritt", sort_added: "Zuletzt hinzugefügt", max_items: "Maximale Anzahl", show_speeds: "Geschwindigkeiten in der Kopfzeile anzeigen", show_filters: "Filter-Chips anzeigen", show_progress: "Fortschrittsbalken anzeigen" }, nt = {
  card: Qe,
  filter: Ye,
  alert: Xe,
  empty: et,
  row: tt,
  summary: it,
  eta: st,
  editor: rt
}, ot = { default_title: "Torrents", description: "Torrents, speeds and controls for a Deluge server.", connecting: "Connecting…", filter_group: "Filter torrents", showing: "Showing {shown} of {total}" }, at = { all: "All", downloading: "Downloading", seeding: "Seeding", paused: "Paused", error: "Errors" }, lt = { no_server_title: "No server selected", no_server_detail: "Pick a Deluge server in the card settings.", not_found_title: "Server not found", not_found_detail: "This device is not a loaded Nagare server. Pick another one in the card settings.", unavailable_title: "Server unavailable", unavailable: "Unavailable", last_update: "Last update {time}", never_updated: "Never updated", retry: "Retry" }, dt = { title: "No torrents", all: "Add a torrent in Deluge to see it here.", filtered: "Nothing matches this filter." }, ct = { pause: "Pause {name}", resume: "Resume {name}", done_of_size: "{done} of {size}", time_left: "{eta} left", seeds: "{count} seeds", ratio: "Ratio {ratio}", uploaded: "Uploaded {size}", queue_position: "Queue #{position}", queued: "Queued", checking: "Checking", paused: "Paused", error: "Error" }, ht = { downloading: "Downloading", seeding: "Seeding", waiting: "Waiting", errors: "Errors" }, ut = { under_minute: "<1 min", minutes: "{minutes} min", hours: "{hours} h", hours_minutes: "{hours} h {minutes} min", days: "{days} d" }, pt = { device_id: "Device", title: "Title (optional)", layout: "Layout", layout_full: "Full list", layout_compact: "Compact list", layout_summary: "Summary tile", filter: "Default filter", sort: "Sort by", sort_attention: "Attention first", sort_name: "Name", sort_progress: "Progress", sort_added: "Recently added", max_items: "Maximum items", show_speeds: "Show speeds in the header", show_filters: "Show filter chips", show_progress: "Show progress bars" }, gt = {
  card: ot,
  filter: at,
  alert: lt,
  empty: dt,
  row: ct,
  summary: ht,
  eta: ut,
  editor: pt
}, L = { en: gt, de: nt };
function fe(r, e) {
  let t = r;
  for (const i of e.split(".")) {
    if (t === void 0 || typeof t == "string")
      return;
    t = t[i];
  }
  return typeof t == "string" ? t : void 0;
}
function mt(r) {
  if (r && L[r])
    return r;
  const e = r?.split("-")[0];
  return e && L[e] ? e : "en";
}
function se(r) {
  const e = L[mt(r)];
  return (t, i) => (fe(e, t) ?? fe(L.en, t) ?? t).replace(
    /\{(\w+)\}/g,
    (n, o) => i && o in i ? String(i[o]) : n
  );
}
const ft = ye`
  :host {
    --nagare-wash: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    --nagare-soft-wash: color-mix(in srgb, var(--primary-text-color) 6%, transparent);
    --nagare-error-wash: color-mix(in srgb, var(--error-color) 14%, transparent);
    --nagare-transition: 300ms cubic-bezier(0.4, 0, 0.2, 1);
  }

  ha-card {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    color: var(--primary-text-color);
  }

  button {
    font-family: inherit;
    cursor: pointer;
    border: 0;
    color: inherit;
  }

  button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }

  .numeric {
    font-variant-numeric: tabular-nums;
  }

  .secondary {
    color: var(--secondary-text-color);
  }

  .icon-button {
    width: 36px;
    height: 36px;
    flex: none;
    border-radius: 50%;
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    stroke: var(--secondary-text-color);
    transition: background var(--nagare-transition), opacity var(--nagare-transition);
  }

  .icon-button:hover {
    background: var(--nagare-wash);
  }

  .icon-button:disabled {
    opacity: 0.4;
    cursor: default;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 16px 6px;
  }

  .title {
    font-size: var(--ha-card-header-font-size, 24px);
    font-weight: 500;
    line-height: 1.2;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .speeds {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 12.5px;
    font-weight: 500;
    flex: none;
  }

  .speeds span {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .speed-down {
    stroke: var(--accent-color);
  }

  .speed-up {
    stroke: var(--success-color);
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 6px 16px 10px;
  }

  .chip {
    height: 28px;
    padding: 0 12px;
    border-radius: 14px;
    font-size: 12.5px;
    font-weight: 500;
    background: var(--nagare-wash);
    transition: background var(--nagare-transition);
  }

  .chip:hover {
    background: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
  }

  .chip[aria-pressed='true'] {
    background: color-mix(in srgb, var(--primary-color) 22%, transparent);
  }

  .chip .count {
    opacity: 0.65;
  }

  .alert {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 6px 16px 16px;
    padding: 12px 14px;
    border-radius: 10px;
    background: var(--nagare-error-wash);
    stroke: var(--error-color);
  }

  .alert svg {
    flex: none;
  }

  .alert-text {
    flex: 1;
    min-width: 0;
  }

  .alert-title {
    font-size: 14px;
    font-weight: 500;
  }

  .alert-detail {
    font-size: 12.5px;
  }

  .retry {
    height: 32px;
    padding: 0 12px;
    border-radius: var(--ha-button-border-radius, 10px);
    background: color-mix(in srgb, var(--primary-text-color) 10%, transparent);
    font-size: 13px;
    font-weight: 500;
    transition: background var(--nagare-transition);
  }

  .retry:hover {
    background: color-mix(in srgb, var(--primary-text-color) 16%, transparent);
  }

  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 32px 16px 36px;
    text-align: center;
    stroke: var(--secondary-text-color);
  }

  .empty-title {
    font-size: 14px;
    font-weight: 500;
  }

  .empty-detail {
    font-size: 12.5px;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 16px;
  }

  .row + .row {
    border-top: 1px solid var(--divider-color);
  }

  .row.is-error {
    background: color-mix(in srgb, var(--error-color) 12%, transparent);
  }

  .row-disc {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--nagare-wash);
  }

  .row-body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .row-name,
  .row-detail {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.3;
  }

  .row-name {
    font-size: 14px;
    font-weight: 500;
  }

  .row-detail {
    font-size: 12.5px;
  }

  .progress {
    height: 4px;
    border-radius: 2px;
    background: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
  }

  .progress-fill {
    height: 4px;
    border-radius: 2px;
    transition: width 800ms cubic-bezier(0.4, 0, 0.2, 1);
  }

  .compact-list {
    padding-bottom: 4px;
  }

  .compact-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 16px;
  }

  .compact-row + .compact-row {
    border-top: 1px solid var(--divider-color);
  }

  .compact-row.is-error {
    background: color-mix(in srgb, var(--error-color) 12%, transparent);
  }

  .compact-row svg {
    flex: none;
  }

  .compact-name {
    flex: 1;
    min-width: 0;
    font-size: 13.5px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .compact-meta {
    flex: none;
    font-size: 12.5px;
  }

  .footer {
    padding: 9px 16px 12px;
    border-top: 1px solid var(--divider-color);
    font-size: 12.5px;
  }

  .summary {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px;
  }

  .summary-head {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .summary-disc {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--nagare-wash);
    stroke: var(--state-icon-active-color);
  }

  .summary-title {
    font-size: 14px;
    font-weight: 500;
    line-height: 1.3;
  }

  .summary-line {
    font-size: 12.5px;
  }

  .stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
  }

  .stat {
    padding: 8px 10px;
    border-radius: 10px;
    background: var(--nagare-soft-wash);
    min-width: 0;
  }

  .stat-value {
    font-size: 18px;
    font-weight: 500;
    line-height: 1.2;
  }

  .stat-label {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    white-space: nowrap;
    overflow: hidden;
  }

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex: none;
  }

  @media (max-width: 420px) {
    .stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    .progress-fill {
      transition: none !important;
    }
  }
`;
function W(r, e, t) {
  return {
    select: {
      mode: "dropdown",
      options: t.map((i) => ({ value: i, label: r(`${e}${i}`) }))
    }
  };
}
function vt(r) {
  return [
    { name: "device_id", required: !0, selector: { device: { integration: "nagare" } } },
    { name: "title", selector: { text: {} } },
    { name: "layout", selector: W(r, "editor.layout_", ["full", "compact", "summary"]) },
    { name: "filter", selector: W(r, "filter.", ["all", "downloading", "seeding", "paused", "error"]) },
    { name: "sort", selector: W(r, "editor.sort_", ["attention", "name", "progress", "added"]) },
    { name: "max_items", selector: { number: { min: 1, max: 50, mode: "slider" } } },
    { name: "show_speeds", selector: { boolean: {} } },
    { name: "show_filters", selector: { boolean: {} } },
    { name: "show_progress", selector: { boolean: {} } }
  ];
}
const $t = {
  layout: "full",
  filter: "all",
  sort: "attention",
  max_items: 8,
  show_speeds: !0,
  show_filters: !0,
  show_progress: !0
}, I = class I extends A {
  setConfig(e) {
    this.config = e;
  }
  async connectedCallback() {
    super.connectedCallback(), customElements.get("ha-form") || (await customElements.get("hui-entities-card")?.getConfigElement?.(), this.requestUpdate());
  }
  render() {
    if (!this.hass || !this.config)
      return d;
    const e = se(this.hass.locale?.language ?? this.hass.language);
    return h`
      <ha-form
        .hass=${this.hass}
        .data=${{ ...$t, ...this.config }}
        .schema=${vt(e)}
        .computeLabel=${(t) => e(`editor.${t.name}`)}
        @value-changed=${this.valueChanged}
      ></ha-form>
    `;
  }
  valueChanged(e) {
    e.stopPropagation();
    const t = { ...e.detail.value, type: this.config?.type ?? "custom:nagare-card" };
    t.title || delete t.title, this.config = t, this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: t }, bubbles: !0, composed: !0 }));
  }
};
I.styles = ye`
    :host {
      display: block;
    }
  `, I.properties = {
  hass: { attribute: !1 },
  config: { state: !0 }
};
let J = I;
customElements.get("nagare-card-editor") || customElements.define("nagare-card-editor", J);
const V = {
  layout: "full",
  filter: "all",
  sort: "attention",
  max_items: 8,
  show_speeds: !0,
  show_filters: !0,
  show_progress: !0
}, K = [
  { id: "all", kinds: ["error", "downloading", "checking", "queued", "seeding", "paused"] },
  { id: "downloading", kinds: ["downloading", "checking", "queued"] },
  { id: "seeding", kinds: ["seeding"] },
  { id: "paused", kinds: ["paused"] },
  { id: "error", kinds: ["error"] }
], ve = ["error", "downloading", "checking", "queued", "seeding", "paused"], G = {
  downloading: "var(--accent-color)",
  seeding: "var(--success-color)",
  paused: "var(--secondary-text-color)",
  queued: "var(--secondary-text-color)",
  checking: "var(--secondary-text-color)",
  error: "var(--error-color)"
}, $e = {
  downloading: g.down,
  seeding: g.up,
  paused: g.pause,
  queued: g.queued,
  checking: g.checking,
  error: g.error
}, H = class H extends A {
  constructor() {
    super(...arguments), this.pendingIds = /* @__PURE__ */ new Set(), this.isRetrying = !1;
  }
  get language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? "en";
  }
  get localize() {
    return (!this.cachedLocalize || this.localizeLanguage !== this.language) && (this.localizeLanguage = this.language, this.cachedLocalize = se(this.language)), this.cachedLocalize;
  }
  get cardTitle() {
    return this.config.title || this.localize("card.default_title");
  }
  static getConfigElement() {
    return document.createElement("nagare-card-editor");
  }
  static getStubConfig(e) {
    return { device_id: Object.values(e.entities ?? {}).find((i) => i.platform === "nagare" && i.device_id)?.device_id };
  }
  setConfig(e) {
    if (!e)
      throw new Error("Invalid configuration");
    this.config = { ...V, ...e }, this.subscribedDeviceId !== this.config.device_id && (this.activeFilter = void 0, this.resubscribe());
  }
  getCardSize() {
    return this.config?.layout === "summary" ? 3 : 2 + Math.min(this.config?.max_items ?? V.max_items, this.payload?.torrents?.length ?? 1);
  }
  getGridOptions() {
    return this.config?.layout === "summary" ? { columns: 6, min_columns: 6, rows: "auto" } : { columns: 12, min_columns: 6, rows: "auto" };
  }
  connectedCallback() {
    super.connectedCallback(), this.resubscribe();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.dropSubscription();
  }
  updated(e) {
    e.has("hass") && !this.unsubscribe && this.resubscribe();
  }
  dropSubscription() {
    this.unsubscribe?.then((e) => e()).catch(() => {
    }), this.unsubscribe = void 0, this.subscribedDeviceId = void 0;
  }
  resubscribe() {
    this.dropSubscription();
    const e = this.config?.device_id;
    !this.hass || !e || !this.isConnected || (this.payload = void 0, this.errorMessage = void 0, this.subscribedDeviceId = e, this.unsubscribe = this.hass.connection.subscribeMessage(
      (t) => {
        this.payload = t, this.pendingIds = /* @__PURE__ */ new Set();
      },
      { type: "nagare/subscribe", device_id: e }
    ), this.unsubscribe.catch(() => {
      this.unsubscribe = void 0, this.errorMessage = "alert.not_found_detail";
    }));
  }
  async retry() {
    if (!(!this.hass || !this.config.device_id)) {
      this.isRetrying = !0;
      try {
        await this.hass.callWS({ type: "nagare/refresh", device_id: this.config.device_id });
      } finally {
        this.isRetrying = !1;
      }
    }
  }
  async toggleTorrent(e) {
    if (!(!this.hass || !this.config.device_id)) {
      this.pendingIds = new Set(this.pendingIds).add(e.id);
      try {
        await this.hass.callService("nagare", e.kind === "paused" ? "resume" : "pause", {
          device_id: this.config.device_id,
          torrent_ids: [e.id]
        });
      } catch (t) {
        const i = new Set(this.pendingIds);
        i.delete(e.id), this.pendingIds = i, console.error("Nagare: could not change torrent", t);
      }
    }
  }
  filterCount(e) {
    const t = this.payload?.counts;
    return t ? e.id === "all" ? t.all : e.kinds.reduce((i, s) => i + (t[s] ?? 0), 0) : 0;
  }
  sortTorrents(e) {
    const t = [...e];
    switch (this.config.sort) {
      case "name":
        return t.sort((i, s) => i.name.localeCompare(s.name));
      case "progress":
        return t.sort((i, s) => s.progress - i.progress);
      case "added":
        return t.sort((i, s) => s.added - i.added);
      default:
        return t.sort((i, s) => ve.indexOf(i.kind) - ve.indexOf(s.kind));
    }
  }
  queueLabel(e) {
    return e.queue >= 0 ? this.localize("row.queue_position", { position: e.queue + 1 }) : this.localize("row.queued");
  }
  torrentDetail(e) {
    const t = this.localize, i = this.language, s = B(e.size, i), n = new Intl.NumberFormat(i, { style: "percent" }).format(e.progress / 100);
    switch (e.kind) {
      case "downloading": {
        const o = [
          t("row.done_of_size", { done: B(e.done, i), size: s }),
          `↓ ${y(e.download_rate, i)}`
        ], l = Ze(e.eta, t);
        return l && o.push(t("row.time_left", { eta: l })), o.push(t("row.seeds", { count: e.seeds })), o.join(" · ");
      }
      case "seeding":
        return [
          s,
          `↑ ${y(e.upload_rate, i)}`,
          t("row.ratio", { ratio: me(e.ratio, i) }),
          t("row.uploaded", { size: B(e.uploaded, i) })
        ].join(" · ");
      case "queued":
        return [s, n, this.queueLabel(e)].join(" · ");
      case "checking":
        return [s, n, t("row.checking")].join(" · ");
      case "paused":
        return [s, n, t("row.paused")].join(" · ");
      default:
        return [s, e.message || t("row.error")].join(" · ");
    }
  }
  torrentMeta(e) {
    switch (e.kind) {
      case "downloading":
        return `↓ ${y(e.download_rate, this.language)}`;
      case "seeding":
        return this.localize("row.ratio", { ratio: me(e.ratio, this.language) });
      case "queued":
        return this.queueLabel(e);
      default:
        return this.localize(`row.${e.kind}`);
    }
  }
  render() {
    return this.config ? this.config.device_id ? this.errorMessage ? this.renderAlert(this.localize("alert.not_found_title"), this.localize(this.errorMessage), !1) : this.config.layout === "summary" ? this.renderSummary() : this.renderList() : this.renderAlert(this.localize("alert.no_server_title"), this.localize("alert.no_server_detail"), !1) : d;
  }
  renderAlert(e, t, i, s = !1) {
    const n = h`
      <div class="alert" role="alert">
        ${v(g.error, 20)}
        <div class="alert-text">
          <div class="alert-title">${e}</div>
          <div class="alert-detail secondary">${t}</div>
        </div>
        ${i ? h`<button class="retry" ?disabled=${this.isRetrying} @click=${this.retry}>
              ${this.localize("alert.retry")}
            </button>` : d}
      </div>
    `;
    return s ? n : h`<ha-card>${n}</ha-card>`;
  }
  unavailableDetail() {
    const e = this.payload;
    return `${e.last_update ? this.localize("alert.last_update", { time: Je(e.last_update, this.language) }) : this.localize("alert.never_updated")} · ${e.host}`;
  }
  renderList() {
    const e = this.payload, t = e?.available === !0, i = K.find((l) => l.id === (this.activeFilter ?? this.config.filter)) ?? K[0], s = this.sortTorrents(
      (e?.torrents ?? []).filter((l) => i.kinds.includes(l.kind))
    ), n = s.slice(0, Math.max(1, Number(this.config.max_items) || V.max_items)), o = Math.max(this.filterCount(i), s.length);
    return h`
      <ha-card>
        <div class="header">
          <div class="title">${this.cardTitle}</div>
          ${this.config.show_speeds ? this.renderSpeeds() : d}
        </div>
        ${e ? t ? h`
                ${this.config.show_filters ? this.renderChips(i.id) : d}
                ${n.length === 0 ? this.renderEmpty(i.id) : this.config.layout === "compact" ? this.renderCompactRows(n) : this.renderFullRows(n)}
                ${n.length > 0 && o > n.length ? h`<div class="footer secondary numeric">
                      ${this.localize("card.showing", { shown: n.length, total: o })}
                    </div>` : d}
              ` : this.renderAlert(this.localize("alert.unavailable_title"), this.unavailableDetail(), !0, !0) : h`<div class="empty secondary"><div class="empty-detail">${this.localize("card.connecting")}</div></div>`}
      </ha-card>
    `;
  }
  renderSpeeds() {
    const e = this.payload?.available === !0, t = e ? y(this.payload?.download_rate ?? 0, this.language) : "—", i = e ? y(this.payload?.upload_rate ?? 0, this.language) : "—";
    return h`
      <div class="speeds numeric">
        <span><span class="speed-down">${v(g.down, 12, 2.4)}</span>${t}</span>
        <span><span class="speed-up">${v(g.up, 12, 2.4)}</span>${i}</span>
      </div>
    `;
  }
  renderChips(e) {
    return h`
      <div class="chips" role="group" aria-label=${this.localize("card.filter_group")}>
        ${K.map(
      (t) => h`
            <button
              class="chip"
              aria-pressed=${t.id === e ? "true" : "false"}
              @click=${() => this.activeFilter = t.id}
            >
              ${this.localize(`filter.${t.id}`)} <span class="count numeric">${this.filterCount(t)}</span>
            </button>
          `
    )}
      </div>
    `;
  }
  renderEmpty(e) {
    return h`
      <div class="empty">
        ${v(g.inbox, 28, 1.6)}
        <div class="empty-title">${this.localize("empty.title")}</div>
        <div class="empty-detail secondary">${this.localize(e === "all" ? "empty.all" : "empty.filtered")}</div>
      </div>
    `;
  }
  renderFullRows(e) {
    return h`
      <div>
        ${e.map((t) => {
      const i = t.kind === "paused", s = this.pendingIds.has(t.id), n = t.kind === "seeding" || t.kind === "error" ? 100 : Math.round(t.progress);
      return h`
            <div class="row ${t.kind === "error" ? "is-error" : ""}">
              <div class="row-disc" style="stroke:${G[t.kind]}">${v($e[t.kind], 16)}</div>
              <div class="row-body">
                <div class="row-name" title=${t.name}>${t.name}</div>
                ${this.config.show_progress ? h`<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${n}>
                      <div class="progress-fill" style="width:${n}%; background:${G[t.kind]}"></div>
                    </div>` : d}
                <div class="row-detail secondary numeric">${this.torrentDetail(t)}</div>
              </div>
              <button
                class="icon-button"
                aria-label=${this.localize(i ? "row.resume" : "row.pause", { name: t.name })}
                ?disabled=${s}
                @click=${() => this.toggleTorrent(t)}
              >
                ${v(i ? g.play : g.pause, 16, 2)}
              </button>
            </div>
          `;
    })}
      </div>
    `;
  }
  renderCompactRows(e) {
    return h`
      <div class="compact-list">
        ${e.map(
      (t) => h`
            <div class="compact-row ${t.kind === "error" ? "is-error" : ""}" style="stroke:${G[t.kind]}">
              ${v($e[t.kind], 16)}
              <div class="compact-name" title=${t.name}>${t.name}</div>
              <div class="compact-meta secondary numeric">${this.torrentMeta(t)}</div>
            </div>
          `
    )}
      </div>
    `;
  }
  renderSummary() {
    const e = this.payload, t = e?.available === !0, i = e?.counts, s = e ? t ? `↓ ${y(e.download_rate ?? 0, this.language)} · ↑ ${y(e.upload_rate ?? 0, this.language)}` : this.localize("alert.unavailable") : this.localize("card.connecting"), n = [
      { label: this.localize("summary.downloading"), value: i?.downloading ?? 0, tint: "var(--accent-color)" },
      { label: this.localize("summary.seeding"), value: i?.seeding ?? 0, tint: "var(--success-color)" },
      {
        label: this.localize("summary.waiting"),
        value: (i?.paused ?? 0) + (i?.queued ?? 0) + (i?.checking ?? 0),
        tint: "var(--secondary-text-color)"
      },
      { label: this.localize("summary.errors"), value: i?.error ?? 0, tint: "var(--error-color)" }
    ];
    return h`
      <ha-card>
        <div class="summary">
          <div class="summary-head">
            <div class="summary-disc">${v(g.down, 20)}</div>
            <div>
              <div class="summary-title">${this.cardTitle}</div>
              <div class="summary-line secondary numeric">${s}</div>
            </div>
          </div>
          ${t ? h`<div class="stats">
                ${n.map(
      (o) => h`
                    <div class="stat">
                      <div class="stat-value numeric">${o.value}</div>
                      <div class="stat-label secondary">
                        <span class="dot" style="background:${o.tint}"></span>${o.label}
                      </div>
                    </div>
                  `
    )}
              </div>` : d}
        </div>
      </ha-card>
    `;
  }
};
H.styles = ft, H.properties = {
  hass: { attribute: !1 },
  config: { state: !0 },
  payload: { state: !0 },
  activeFilter: { state: !0 },
  pendingIds: { state: !0 },
  errorMessage: { state: !0 },
  isRetrying: { state: !0 }
};
let Q = H;
customElements.get("nagare-card") || customElements.define("nagare-card", Q);
window.customCards = window.customCards ?? [];
window.customCards.some((r) => r.type === "nagare-card") || window.customCards.push({
  type: "nagare-card",
  name: "Nagare",
  description: se(navigator.language)("card.description"),
  preview: !0,
  documentationURL: "https://github.com/keitoaino/ha-nagare"
});
export {
  Q as NagareCard
};
