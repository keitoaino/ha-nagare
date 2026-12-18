/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const O = globalThis, Y = O.ShadowRoot && (O.ShadyCSS === void 0 || O.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, X = Symbol(), re = /* @__PURE__ */ new WeakMap();
let ye = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== X) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (Y && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = re.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && re.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const ze = (r) => new ye(typeof r == "string" ? r : r + "", void 0, X), be = (r, ...e) => {
  const t = r.length === 1 ? r[0] : e.reduce((s, i, n) => s + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + r[n + 1], r[0]);
  return new ye(t, r, X);
}, Ce = (r, e) => {
  if (Y) r.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), i = O.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = t.cssText, r.appendChild(s);
  }
}, ne = Y ? (r) => r : (r) => r instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return ze(t);
})(r) : r;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Me, defineProperty: Te, getOwnPropertyDescriptor: Pe, getOwnPropertyNames: Re, getOwnPropertySymbols: He, getPrototypeOf: Oe } = Object, I = globalThis, oe = I.trustedTypes, Ue = oe ? oe.emptyScript : "", Ne = I.reactiveElementPolyfillSupport, z = (r, e) => r, G = { toAttribute(r, e) {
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
} }, we = (r, e) => !Me(r, e), ae = { attribute: !0, type: String, converter: G, reflect: !1, useDefault: !1, hasChanged: we };
Symbol.metadata ??= Symbol("metadata"), I.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let x = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = ae) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(e, s, t);
      i !== void 0 && Te(this.prototype, e, i);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: i, set: n } = Pe(this.prototype, e) ?? { get() {
      return this[t];
    }, set(o) {
      this[t] = o;
    } };
    return { get: i, set(o) {
      const c = i?.call(this);
      n?.call(this, o), this.requestUpdate(e, c, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ae;
  }
  static _$Ei() {
    if (this.hasOwnProperty(z("elementProperties"))) return;
    const e = Oe(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(z("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(z("properties"))) {
      const t = this.properties, s = [...Re(t), ...He(t)];
      for (const i of s) this.createProperty(i, t[i]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [s, i] of t) this.elementProperties.set(s, i);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, s] of this.elementProperties) {
      const i = this._$Eu(t, s);
      i !== void 0 && this._$Eh.set(i, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const s = new Set(e.flat(1 / 0).reverse());
      for (const i of s) t.unshift(ne(i));
    } else e !== void 0 && t.push(ne(e));
    return t;
  }
  static _$Eu(e, t) {
    const s = t.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof e == "string" ? e.toLowerCase() : void 0;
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
    for (const s of t.keys()) this.hasOwnProperty(s) && (e.set(s, this[s]), delete this[s]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Ce(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((e) => e.hostDisconnected?.());
  }
  attributeChangedCallback(e, t, s) {
    this._$AK(e, s);
  }
  _$ET(e, t) {
    const s = this.constructor.elementProperties.get(e), i = this.constructor._$Eu(e, s);
    if (i !== void 0 && s.reflect === !0) {
      const n = (s.converter?.toAttribute !== void 0 ? s.converter : G).toAttribute(t, s.type);
      this._$Em = e, n == null ? this.removeAttribute(i) : this.setAttribute(i, n), this._$Em = null;
    }
  }
  _$AK(e, t) {
    const s = this.constructor, i = s._$Eh.get(e);
    if (i !== void 0 && this._$Em !== i) {
      const n = s.getPropertyOptions(i), o = typeof n.converter == "function" ? { fromAttribute: n.converter } : n.converter?.fromAttribute !== void 0 ? n.converter : G;
      this._$Em = i;
      const c = o.fromAttribute(t, n.type);
      this[i] = c ?? this._$Ej?.get(i) ?? c, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, i = !1, n) {
    if (e !== void 0) {
      const o = this.constructor;
      if (i === !1 && (n = this[e]), s ??= o.getPropertyOptions(e), !((s.hasChanged ?? we)(n, t) || s.useDefault && s.reflect && n === this._$Ej?.get(e) && !this.hasAttribute(o._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: i, wrapped: n }, o) {
    s && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, o ?? t ?? this[e]), n !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), i === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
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
        for (const [i, n] of this._$Ep) this[i] = n;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [i, n] of s) {
        const { wrapped: o } = n, c = this[i];
        o !== !0 || this._$AL.has(i) || c === void 0 || this.C(i, void 0, n, c);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((s) => s.hostUpdate?.()), this.update(t)) : this._$EM();
    } catch (s) {
      throw e = !1, this._$EM(), s;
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
x.elementStyles = [], x.shadowRootOptions = { mode: "open" }, x[z("elementProperties")] = /* @__PURE__ */ new Map(), x[z("finalized")] = /* @__PURE__ */ new Map(), Ne?.({ ReactiveElement: x }), (I.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ee = globalThis, le = (r) => r, U = ee.trustedTypes, ce = U ? U.createPolicy("lit-html", { createHTML: (r) => r }) : void 0, xe = "$lit$", $ = `lit$${Math.random().toFixed(9).slice(2)}$`, Ae = "?" + $, Le = `<${Ae}>`, w = document, M = () => w.createComment(""), T = (r) => r === null || typeof r != "object" && typeof r != "function", te = Array.isArray, De = (r) => te(r) || typeof r?.[Symbol.iterator] == "function", q = `[ 	
\f\r]`, k = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, de = /-->/g, he = />/g, _ = RegExp(`>|${q}(?:([^\\s"'>=/]+)(${q}*=${q}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ue = /'/g, pe = /"/g, Se = /^(?:script|style|textarea|title)$/i, Ee = (r) => (e, ...t) => ({ _$litType$: r, strings: e, values: t }), h = Ee(1), Ie = Ee(2), S = Symbol.for("lit-noChange"), l = Symbol.for("lit-nothing"), ge = /* @__PURE__ */ new WeakMap(), b = w.createTreeWalker(w, 129);
function ke(r, e) {
  if (!te(r) || !r.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ce !== void 0 ? ce.createHTML(e) : e;
}
const je = (r, e) => {
  const t = r.length - 1, s = [];
  let i, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = k;
  for (let c = 0; c < t; c++) {
    const a = r[c];
    let u, p, d = -1, m = 0;
    for (; m < a.length && (o.lastIndex = m, p = o.exec(a), p !== null); ) m = o.lastIndex, o === k ? p[1] === "!--" ? o = de : p[1] !== void 0 ? o = he : p[2] !== void 0 ? (Se.test(p[2]) && (i = RegExp("</" + p[2], "g")), o = _) : p[3] !== void 0 && (o = _) : o === _ ? p[0] === ">" ? (o = i ?? k, d = -1) : p[1] === void 0 ? d = -2 : (d = o.lastIndex - p[2].length, u = p[1], o = p[3] === void 0 ? _ : p[3] === '"' ? pe : ue) : o === pe || o === ue ? o = _ : o === de || o === he ? o = k : (o = _, i = void 0);
    const v = o === _ && r[c + 1].startsWith("/>") ? " " : "";
    n += o === k ? a + Le : d >= 0 ? (s.push(u), a.slice(0, d) + xe + a.slice(d) + $ + v) : a + $ + (d === -2 ? c : v);
  }
  return [ke(r, n + (r[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class P {
  constructor({ strings: e, _$litType$: t }, s) {
    let i;
    this.parts = [];
    let n = 0, o = 0;
    const c = e.length - 1, a = this.parts, [u, p] = je(e, t);
    if (this.el = P.createElement(u, s), b.currentNode = this.el.content, t === 2 || t === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (i = b.nextNode()) !== null && a.length < c; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const d of i.getAttributeNames()) if (d.endsWith(xe)) {
          const m = p[o++], v = i.getAttribute(d).split($), H = /([.?@])?(.*)/.exec(m);
          a.push({ type: 1, index: n, name: H[2], strings: v, ctor: H[1] === "." ? Be : H[1] === "?" ? Fe : H[1] === "@" ? We : j }), i.removeAttribute(d);
        } else d.startsWith($) && (a.push({ type: 6, index: n }), i.removeAttribute(d));
        if (Se.test(i.tagName)) {
          const d = i.textContent.split($), m = d.length - 1;
          if (m > 0) {
            i.textContent = U ? U.emptyScript : "";
            for (let v = 0; v < m; v++) i.append(d[v], M()), b.nextNode(), a.push({ type: 2, index: ++n });
            i.append(d[m], M());
          }
        }
      } else if (i.nodeType === 8) if (i.data === Ae) a.push({ type: 2, index: n });
      else {
        let d = -1;
        for (; (d = i.data.indexOf($, d + 1)) !== -1; ) a.push({ type: 7, index: n }), d += $.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const s = w.createElement("template");
    return s.innerHTML = e, s;
  }
}
function E(r, e, t = r, s) {
  if (e === S) return e;
  let i = s !== void 0 ? t._$Co?.[s] : t._$Cl;
  const n = T(e) ? void 0 : e._$litDirective$;
  return i?.constructor !== n && (i?._$AO?.(!1), n === void 0 ? i = void 0 : (i = new n(r), i._$AT(r, t, s)), s !== void 0 ? (t._$Co ??= [])[s] = i : t._$Cl = i), i !== void 0 && (e = E(r, i._$AS(r, e.values), i, s)), e;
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
    const { el: { content: t }, parts: s } = this._$AD, i = (e?.creationScope ?? w).importNode(t, !0);
    b.currentNode = i;
    let n = b.nextNode(), o = 0, c = 0, a = s[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let u;
        a.type === 2 ? u = new R(n, n.nextSibling, this, e) : a.type === 1 ? u = new a.ctor(n, a.name, a.strings, this, e) : a.type === 6 && (u = new Ve(n, this, e)), this._$AV.push(u), a = s[++c];
      }
      o !== a?.index && (n = b.nextNode(), o++);
    }
    return b.currentNode = w, i;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class R {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, t, s, i) {
    this.type = 2, this._$AH = l, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = i, this._$Cv = i?.isConnected ?? !0;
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
    e = E(this, e, t), T(e) ? e === l || e == null || e === "" ? (this._$AH !== l && this._$AR(), this._$AH = l) : e !== this._$AH && e !== S && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : De(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== l && T(this._$AH) ? this._$AA.nextSibling.data = e : this.T(w.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: t, _$litType$: s } = e, i = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = P.createElement(ke(s.h, s.h[0]), this.options)), s);
    if (this._$AH?._$AD === i) this._$AH.p(t);
    else {
      const n = new qe(i, this), o = n.u(this.options);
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
    let s, i = 0;
    for (const n of e) i === t.length ? t.push(s = new R(this.O(M()), this.O(M()), this, this.options)) : s = t[i], s._$AI(n), i++;
    i < t.length && (this._$AR(s && s._$AB.nextSibling, i), t.length = i);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    for (this._$AP?.(!1, !0, t); e !== this._$AB; ) {
      const s = le(e).nextSibling;
      le(e).remove(), e = s;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class j {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, i, n) {
    this.type = 1, this._$AH = l, this._$AN = void 0, this.element = e, this.name = t, this._$AM = i, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = l;
  }
  _$AI(e, t = this, s, i) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = E(this, e, t, 0), o = !T(e) || e !== this._$AH && e !== S, o && (this._$AH = e);
    else {
      const c = e;
      let a, u;
      for (e = n[0], a = 0; a < n.length - 1; a++) u = E(this, c[s + a], t, a), u === S && (u = this._$AH[a]), o ||= !T(u) || u !== this._$AH[a], u === l ? e = l : e !== l && (e += (u ?? "") + n[a + 1]), this._$AH[a] = u;
    }
    o && !i && this.j(e);
  }
  j(e) {
    e === l ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Be extends j {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === l ? void 0 : e;
  }
}
class Fe extends j {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== l);
  }
}
class We extends j {
  constructor(e, t, s, i, n) {
    super(e, t, s, i, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = E(this, e, t, 0) ?? l) === S) return;
    const s = this._$AH, i = e === l && s !== l || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, n = e !== l && (s === l || i);
    i && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Ve {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    E(this, e);
  }
}
const Ke = ee.litHtmlPolyfillSupport;
Ke?.(P, R), (ee.litHtmlVersions ??= []).push("3.3.3");
const Ge = (r, e, t) => {
  const s = t?.renderBefore ?? e;
  let i = s._$litPart$;
  if (i === void 0) {
    const n = t?.renderBefore ?? null;
    s._$litPart$ = i = new R(e.insertBefore(M(), n), n, void 0, t ?? {});
  }
  return i._$AI(r), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const se = globalThis;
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Ge(t, this.renderRoot, this.renderOptions);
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
A._$litElement$ = !0, A.finalized = !0, se.litElementHydrateSupport?.({ LitElement: A });
const Ze = se.litElementPolyfillSupport;
Ze?.({ LitElement: A });
(se.litElementVersions ??= []).push("4.2.2");
const C = 1024;
function N(r, e, t) {
  return new Intl.NumberFormat(e, {
    minimumFractionDigits: t,
    maximumFractionDigits: t
  }).format(r);
}
function y(r, e) {
  const t = r / C;
  return t >= C ? `${N(t / C, e, 1)} MB/s` : `${N(t, e, 0)} KB/s`;
}
function B(r, e) {
  const t = ["B", "KB", "MB", "GB", "TB", "PB"];
  let s = r, i = 0;
  for (; s >= C && i < t.length - 1; )
    s /= C, i += 1;
  return `${N(s, e, i === 0 ? 0 : 1)} ${t[i]}`;
}
function me(r, e) {
  return N(r, e, 2);
}
function Je(r, e) {
  if (r <= 0)
    return "";
  if (r < 60)
    return e("eta.under_minute");
  if (r < 3600)
    return e("eta.minutes", { minutes: Math.round(r / 60) });
  if (r < 86400) {
    const t = Math.floor(r / 3600), s = Math.round(r % 3600 / 60);
    return s ? e("eta.hours_minutes", { hours: t, minutes: s }) : e("eta.hours", { hours: t });
  }
  return e("eta.days", { days: Math.round(r / 86400) });
}
function Qe(r, e) {
  return new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }).format(new Date(r));
}
const g = {
  down: "M12 5v14M6 13l6 6 6-6",
  up: "M12 19V5M6 11l6-6 6 6",
  peers: "M16 20v-1a4 4 0 00-4-4H6a4 4 0 00-4 4v1M9 11a3 3 0 100-6 3 3 0 000 6M22 20v-1a4 4 0 00-3-3.9M16 5.1a3 3 0 010 5.8",
  pause: "M9 6v12M15 6v12",
  play: "M8 5.5v13l11-6.5z",
  queued: "M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z",
  checking: "M20 12a8 8 0 11-2.3-5.6M20 4v4h-4",
  error: "M12 8v5M12 16.5v.01M10.3 4.2L2.7 17.5A2 2 0 004.4 20.5h15.2a2 2 0 001.7-3L13.7 4.2a2 2 0 00-3.4 0z",
  inbox: "M3 13l3-8h12l3 8M3 13v6h18v-6M3 13h5l1 2h6l1-2h5"
};
function f(r, e, t = 1.8) {
  return Ie`<svg width=${e} height=${e} viewBox="0 0 24 24" fill="none" stroke-width=${t} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${r}></path></svg>`;
}
const Ye = { default_title: "Torrents", description: "Torrents, speeds and controls for a Deluge server.", connecting: "Connecting…", filter_group: "Filter torrents", showing: "Showing {shown} of {total}", count: "{count} torrents", count_one: "1 torrent", connections: "{count} connections" }, Xe = { all: "All", downloading: "Downloading", seeding: "Seeding", paused: "Paused", error: "Errors" }, et = { no_server_title: "No server selected", no_server_detail: "Pick a Deluge server in the card settings.", not_found_title: "Server not found", not_found_detail: "This device is not a loaded Nagare server. Pick another one in the card settings.", unavailable_title: "Server unavailable", unavailable: "Unavailable", last_update: "Last update {time}", retry: "Retry" }, tt = { title: "No torrents", all: "Add a torrent in Deluge to see it here.", filtered: "Nothing matches this filter." }, st = { pause: "Pause {name}", resume: "Resume {name}", done_of_size: "{done} of {size}", time_left: "{eta} left", seeds: "{count} seeds", ratio: "Ratio {ratio}", uploaded: "Uploaded {size}", queue_position: "Queue #{position}", queued: "Queued", checking: "Checking", paused: "Paused", error: "Error" }, it = { downloading: "Downloading", seeding: "Seeding", waiting: "Waiting", errors: "Errors" }, rt = { under_minute: "<1 min", minutes: "{minutes} min", hours: "{hours} h", hours_minutes: "{hours} h {minutes} min", days: "{days} d" }, nt = { device_id: "Device", title: "Title (optional)", layout: "Layout", layout_full: "Full list", layout_compact: "Compact list", layout_summary: "Summary tile", filter: "Default filter", sort: "Sort by", sort_attention: "Attention first", sort_name: "Name", sort_progress: "Progress", sort_added: "Recently added", max_items: "Maximum items (visible rows when scrollable)", show_title: "Show title", show_speeds: "Show speeds in the footer", show_filters: "Show filter chips", show_progress: "Show progress bars", scrollable: "Scrollable list with all torrents" }, ot = {
  card: Ye,
  filter: Xe,
  alert: et,
  empty: tt,
  row: st,
  summary: it,
  eta: rt,
  editor: nt
}, Z = Object.fromEntries(
  Object.entries(/* @__PURE__ */ Object.assign({ "./translations/en.json": ot })).map(
    ([r, e]) => [r.slice(15, -5), e]
  )
), fe = {
  zh: "zh-Hans",
  "zh-CN": "zh-Hans",
  "zh-SG": "zh-Hans",
  "zh-TW": "zh-Hant",
  "zh-HK": "zh-Hant",
  "zh-MO": "zh-Hant",
  no: "nb",
  nn: "nb"
};
function ve(r, e) {
  let t = r;
  for (const s of e.split(".")) {
    if (t === void 0 || typeof t == "string")
      return;
    t = t[s];
  }
  return typeof t == "string" ? t : void 0;
}
function at(r) {
  if (!r)
    return "en";
  const e = r.split("-")[0];
  return [r, fe[r], e, fe[e]].find((s) => s && Z[s]) ?? "en";
}
function ie(r) {
  const e = Z[at(r)];
  return (t, s) => (ve(e, t) ?? ve(Z.en, t) ?? t).replace(
    /\{(\w+)\}/g,
    (n, o) => s && o in s ? String(s[o]) : n
  );
}
const lt = be`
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
    transition:
      background var(--nagare-transition),
      opacity var(--nagare-transition);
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
    margin-left: auto;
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

  .connections {
    stroke: var(--secondary-text-color);
  }

  .speed-down {
    stroke: var(--accent-color);
  }

  .speed-up {
    stroke: var(--success-color);
  }

  .chips:first-child {
    padding-top: 14px;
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

  .alert:first-child {
    margin-top: 16px;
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

  .rows.is-scrollable {
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: color-mix(in srgb, var(--primary-text-color) 24%, transparent) transparent;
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
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 4px 12px;
    padding: 9px 16px 12px;
    border-top: 1px solid var(--divider-color);
    font-size: 12.5px;
  }

  .footer .speeds {
    color: var(--primary-text-color);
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
    display: flex;
    gap: 8px;
  }

  .stat {
    flex: 1 1 0;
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
      flex-wrap: wrap;
    }

    .stat {
      flex-basis: calc(50% - 4px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    .progress-fill {
      transition: none !important;
    }
  }
`;
function F(r, e, t) {
  return {
    select: {
      mode: "dropdown",
      options: t.map((s) => ({ value: s, label: r(`${e}${s}`) }))
    }
  };
}
function ct(r) {
  return [
    { name: "device_id", required: !0, selector: { device: { integration: "nagare" } } },
    { name: "title", selector: { text: {} } },
    { name: "layout", selector: F(r, "editor.layout_", ["full", "compact", "summary"]) },
    { name: "filter", selector: F(r, "filter.", ["all", "downloading", "seeding", "paused", "error"]) },
    { name: "sort", selector: F(r, "editor.sort_", ["attention", "name", "progress", "added"]) },
    { name: "max_items", selector: { number: { min: 1, max: 50, mode: "slider" } } },
    { name: "show_title", selector: { boolean: {} } },
    { name: "show_speeds", selector: { boolean: {} } },
    { name: "show_filters", selector: { boolean: {} } },
    { name: "show_progress", selector: { boolean: {} } },
    { name: "scrollable", selector: { boolean: {} } }
  ];
}
const dt = {
  layout: "full",
  filter: "all",
  sort: "attention",
  max_items: 8,
  show_title: !0,
  show_speeds: !0,
  show_filters: !0,
  show_progress: !0,
  scrollable: !1
}, L = class L extends A {
  setConfig(e) {
    this.config = e;
  }
  async connectedCallback() {
    super.connectedCallback(), customElements.get("ha-form") || (await customElements.get("hui-entities-card")?.getConfigElement?.(), this.requestUpdate());
  }
  render() {
    if (!this.hass || !this.config)
      return l;
    const e = ie(this.hass.locale?.language ?? this.hass.language);
    return h`
      <ha-form
        .hass=${this.hass}
        .data=${{ ...dt, ...this.config }}
        .schema=${ct(e)}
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
L.styles = be`
    :host {
      display: block;
    }
  `, L.properties = {
  hass: { attribute: !1 },
  config: { state: !0 }
};
let J = L;
customElements.get("nagare-card-editor") || customElements.define("nagare-card-editor", J);
const W = {
  layout: "full",
  filter: "all",
  sort: "attention",
  max_items: 8,
  show_title: !0,
  show_speeds: !0,
  show_filters: !0,
  show_progress: !0,
  scrollable: !1
}, V = [
  { id: "all", kinds: ["error", "downloading", "checking", "queued", "seeding", "paused"] },
  { id: "downloading", kinds: ["downloading", "checking", "queued"] },
  { id: "seeding", kinds: ["seeding"] },
  { id: "paused", kinds: ["paused"] },
  { id: "error", kinds: ["error"] }
], $e = ["error", "downloading", "checking", "queued", "seeding", "paused"], K = {
  downloading: "var(--accent-color)",
  seeding: "var(--success-color)",
  paused: "var(--secondary-text-color)",
  queued: "var(--secondary-text-color)",
  checking: "var(--secondary-text-color)",
  error: "var(--error-color)"
}, _e = {
  downloading: g.down,
  seeding: g.up,
  paused: g.pause,
  queued: g.queued,
  checking: g.checking,
  error: g.error
}, ht = 5e3, D = class D extends A {
  constructor() {
    super(...arguments), this.pendingIds = /* @__PURE__ */ new Set(), this.isRetrying = !1, this.resubscribe = () => {
      const e = this.subscribedDeviceId;
      this.dropSubscription();
      const t = this.config?.device_id;
      if (!this.hass || !t || !this.isConnected)
        return;
      e !== t && (this.payload = void 0, this.errorMessage = void 0), this.connection || (this.connection = this.hass.connection, this.connection.addEventListener("ready", this.resubscribe)), this.subscribedDeviceId = t;
      const s = this.hass.connection.subscribeMessage(
        (i) => {
          this.payload = i, this.errorMessage = void 0, this.pendingIds = /* @__PURE__ */ new Set();
        },
        { type: "nagare/subscribe", device_id: t },
        // Home Assistant accepts connections before Nagare has started, when its own
        // resubscribe would fail for good; the "ready" listener and the timer retry instead.
        { resubscribe: !1 }
      );
      this.unsubscribe = s, s.catch((i) => {
        this.unsubscribe === s && (this.unsubscribe = void 0, i?.code === "device_not_found" && (this.errorMessage = "alert.not_found_detail"), this.resubscribeTimer = window.setTimeout(this.resubscribe, ht));
      });
    };
  }
  get language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? "en";
  }
  get localize() {
    return (!this.cachedLocalize || this.localizeLanguage !== this.language) && (this.localizeLanguage = this.language, this.cachedLocalize = ie(this.language)), this.cachedLocalize;
  }
  get cardTitle() {
    return this.config.title || this.localize("card.default_title");
  }
  static getConfigElement() {
    return document.createElement("nagare-card-editor");
  }
  static getStubConfig(e) {
    return { device_id: Object.values(e.entities ?? {}).find((s) => s.platform === "nagare" && s.device_id)?.device_id };
  }
  setConfig(e) {
    if (!e)
      throw new Error("Invalid configuration");
    this.config = { ...W, ...e }, this.subscribedDeviceId !== this.config.device_id && (this.activeFilter = void 0, this.resubscribe());
  }
  getCardSize() {
    return this.config?.layout === "summary" ? 3 : 2 + Math.min(this.config?.max_items ?? W.max_items, this.payload?.torrents?.length ?? 1);
  }
  getGridOptions() {
    return this.config?.layout === "summary" ? { columns: 6, min_columns: 6, rows: "auto" } : { columns: 12, min_columns: 6, rows: "auto" };
  }
  connectedCallback() {
    super.connectedCallback(), this.resubscribe();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.dropSubscription(), this.connection?.removeEventListener("ready", this.resubscribe), this.connection = void 0;
  }
  get visibleRows() {
    return Math.max(1, Number(this.config.max_items) || W.max_items);
  }
  updated(e) {
    e.has("hass") && !this.unsubscribe && this.resubscribeTimer === void 0 && this.resubscribe(), this.fitScrollHeight();
  }
  // Rows differ in height by layout and options, so the scroll area is sized from a
  // rendered row rather than a fixed pixel value.
  fitScrollHeight() {
    const e = this.renderRoot.querySelector(".rows.is-scrollable"), t = e?.querySelectorAll(".row, .compact-row");
    if (!e || !t?.length)
      return;
    const s = t[0].getBoundingClientRect().height, i = t[1]?.getBoundingClientRect().height ?? s, n = `${Math.ceil(s + i * (this.visibleRows - 1))}px`;
    e.style.maxHeight !== n && (e.style.maxHeight = n);
  }
  dropSubscription() {
    window.clearTimeout(this.resubscribeTimer), this.resubscribeTimer = void 0, this.unsubscribe?.then((e) => e()).catch(() => {
    }), this.unsubscribe = void 0, this.subscribedDeviceId = void 0;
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
        const s = new Set(this.pendingIds);
        s.delete(e.id), this.pendingIds = s, console.error("Nagare: could not change torrent", t);
      }
    }
  }
  filterCount(e) {
    const t = this.payload?.counts;
    return t ? e.id === "all" ? t.all : e.kinds.reduce((s, i) => s + (t[i] ?? 0), 0) : 0;
  }
  sortTorrents(e) {
    const t = [...e];
    switch (this.config.sort) {
      case "name":
        return t.sort((s, i) => s.name.localeCompare(i.name));
      case "progress":
        return t.sort((s, i) => i.progress - s.progress);
      case "added":
        return t.sort((s, i) => i.added - s.added);
      default:
        return t.sort((s, i) => $e.indexOf(s.kind) - $e.indexOf(i.kind));
    }
  }
  queueLabel(e) {
    return e.queue >= 0 ? this.localize("row.queue_position", { position: e.queue + 1 }) : this.localize("row.queued");
  }
  torrentDetail(e) {
    const t = this.localize, s = this.language, i = B(e.size, s), n = new Intl.NumberFormat(s, { style: "percent" }).format(e.progress / 100);
    switch (e.kind) {
      case "downloading": {
        const o = [
          t("row.done_of_size", { done: B(e.done, s), size: i }),
          `↓ ${y(e.download_rate, s)}`
        ], c = Je(e.eta, t);
        return c && o.push(t("row.time_left", { eta: c })), o.push(t("row.seeds", { count: e.seeds })), o.join(" · ");
      }
      case "seeding":
        return [
          i,
          `↑ ${y(e.upload_rate, s)}`,
          t("row.ratio", { ratio: me(e.ratio, s) }),
          t("row.uploaded", { size: B(e.uploaded, s) })
        ].join(" · ");
      case "queued":
        return [i, n, this.queueLabel(e)].join(" · ");
      case "checking":
        return [i, n, t("row.checking")].join(" · ");
      case "paused":
        return [i, n, t("row.paused")].join(" · ");
      default:
        return [i, e.message || t("row.error")].join(" · ");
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
    return this.config ? this.config.device_id ? this.errorMessage ? this.renderAlert(this.localize("alert.not_found_title"), this.localize(this.errorMessage), !1) : this.config.layout === "summary" ? this.renderSummary() : this.renderList() : this.renderAlert(this.localize("alert.no_server_title"), this.localize("alert.no_server_detail"), !1) : l;
  }
  renderAlert(e, t, s, i = !1) {
    const n = h`
      <div class="alert" role="alert">
        ${f(g.error, 20)}
        <div class="alert-text">
          <div class="alert-title">${e}</div>
          <div class="alert-detail secondary">${t}</div>
        </div>
        ${s ? h`<button class="retry" ?disabled=${this.isRetrying} @click=${this.retry}>
              ${this.localize("alert.retry")}
            </button>` : l}
      </div>
    `;
    return i ? n : h`<ha-card>${n}</ha-card>`;
  }
  unavailableDetail(e) {
    if (!e.last_update)
      return e.host;
    const t = Qe(e.last_update, this.language);
    return `${this.localize("alert.last_update", { time: t })} · ${e.host}`;
  }
  renderList() {
    const e = this.payload, t = e?.available === !0, s = V.find((a) => a.id === (this.activeFilter ?? this.config.filter)) ?? V[0], i = this.sortTorrents(
      (e?.torrents ?? []).filter((a) => s.kinds.includes(a.kind))
    ), n = this.config.scrollable === !0, o = n ? i : i.slice(0, this.visibleRows), c = Math.max(this.filterCount(s), i.length);
    return h`
      <ha-card>
        ${this.config.show_title ? h`<div class="header"><div class="title">${this.cardTitle}</div></div>` : l}
        ${e ? t ? h`
                ${this.config.show_filters ? this.renderChips(s.id) : l}
                ${o.length === 0 ? this.renderEmpty(s.id) : h`<div class="rows ${n ? "is-scrollable" : ""}">
                      ${this.config.layout === "compact" ? this.renderCompactRows(o) : this.renderFullRows(o)}
                    </div>`}
                <div class="footer secondary numeric">
                  <span>
                    ${c > o.length ? this.localize("card.showing", { shown: o.length, total: c }) : this.localize(c === 1 ? "card.count_one" : "card.count", { count: c })}
                  </span>
                  ${this.config.show_speeds ? this.renderSpeeds() : l}
                </div>
              ` : this.renderAlert(this.localize("alert.unavailable_title"), this.unavailableDetail(e), !0, !0) : h`<div class="empty secondary"><div class="empty-detail">${this.localize("card.connecting")}</div></div>`}
      </ha-card>
    `;
  }
  renderSpeeds() {
    const e = y(this.payload?.download_rate ?? 0, this.language), t = y(this.payload?.upload_rate ?? 0, this.language), s = this.payload?.connections;
    return h`
      <div class="speeds numeric">
        <span><span class="speed-down">${f(g.down, 12, 2.4)}</span>${e}</span>
        <span><span class="speed-up">${f(g.up, 12, 2.4)}</span>${t}</span>
        ${typeof s == "number" ? h`<span
              title=${this.localize("card.connections", { count: s })}
              aria-label=${this.localize("card.connections", { count: s })}
              ><span class="connections" aria-hidden="true">${f(g.peers, 12, 2)}</span>${s}</span
            >` : l}
      </div>
    `;
  }
  renderChips(e) {
    return h`
      <div class="chips" role="group" aria-label=${this.localize("card.filter_group")}>
        ${V.filter(
      // "All" and the selected filter stay, so the selection is never hidden.
      (t) => t.id === "all" || t.id === e || this.filterCount(t) > 0
    ).map(
      (t) => h`
            <button
              class="chip"
              aria-pressed=${t.id === e ? "true" : "false"}
              @click=${() => this.pickFilter(t.id)}
            >
              ${this.localize(`filter.${t.id}`)} <span class="count numeric">${this.filterCount(t)}</span>
            </button>
          `
    )}
      </div>
    `;
  }
  pickFilter(e) {
    this.activeFilter = e, this.renderRoot.querySelector(".rows")?.scrollTo({ top: 0 });
  }
  renderEmpty(e) {
    return h`
      <div class="empty">
        ${f(g.inbox, 28, 1.6)}
        <div class="empty-title">${this.localize("empty.title")}</div>
        <div class="empty-detail secondary">${this.localize(e === "all" ? "empty.all" : "empty.filtered")}</div>
      </div>
    `;
  }
  renderFullRows(e) {
    return h`
      <div>
        ${e.map((t) => {
      const s = t.kind === "paused", i = this.pendingIds.has(t.id), n = t.kind === "seeding" || t.kind === "error" ? 100 : Math.round(t.progress);
      return h`
            <div class="row ${t.kind === "error" ? "is-error" : ""}">
              <div class="row-disc" style="stroke:${K[t.kind]}">${f(_e[t.kind], 16)}</div>
              <div class="row-body">
                <div class="row-name" title=${t.name}>${t.name}</div>
                ${this.config.show_progress ? h`<div
                      class="progress"
                      role="progressbar"
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-valuenow=${n}
                    >
                      <div class="progress-fill" style="width:${n}%; background:${K[t.kind]}"></div>
                    </div>` : l}
                <div class="row-detail secondary numeric">${this.torrentDetail(t)}</div>
              </div>
              <button
                class="icon-button"
                aria-label=${this.localize(s ? "row.resume" : "row.pause", { name: t.name })}
                ?disabled=${i}
                @click=${() => this.toggleTorrent(t)}
              >
                ${f(s ? g.play : g.pause, 16, 2)}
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
            <div
              class="compact-row ${t.kind === "error" ? "is-error" : ""}"
              style="stroke:${K[t.kind]}"
            >
              ${f(_e[t.kind], 16)}
              <div class="compact-name" title=${t.name}>${t.name}</div>
              <div class="compact-meta secondary numeric">${this.torrentMeta(t)}</div>
            </div>
          `
    )}
      </div>
    `;
  }
  renderSummary() {
    const e = this.payload, t = e?.available === !0, s = e?.counts, i = e ? t ? `↓ ${y(e.download_rate ?? 0, this.language)} · ↑ ${y(e.upload_rate ?? 0, this.language)}` : this.localize("alert.unavailable") : this.localize("card.connecting"), n = [
      { label: this.localize("summary.downloading"), value: s?.downloading ?? 0, tint: "var(--accent-color)" },
      { label: this.localize("summary.seeding"), value: s?.seeding ?? 0, tint: "var(--success-color)" },
      {
        label: this.localize("summary.waiting"),
        value: (s?.paused ?? 0) + (s?.queued ?? 0) + (s?.checking ?? 0),
        tint: "var(--secondary-text-color)"
      },
      { label: this.localize("summary.errors"), value: s?.error ?? 0, tint: "var(--error-color)" }
    ].filter((o) => o.value > 0);
    return h`
      <ha-card>
        <div class="summary">
          <div class="summary-head">
            <div class="summary-disc">${f(g.down, 20)}</div>
            <div>
              ${this.config.show_title ? h`<div class="summary-title">${this.cardTitle}</div>` : l}
              <div class="summary-line secondary numeric">${i}</div>
            </div>
          </div>
          ${t && n.length > 0 ? h`<div class="stats">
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
              </div>` : l}
        </div>
      </ha-card>
    `;
  }
};
D.styles = lt, D.properties = {
  hass: { attribute: !1 },
  config: { state: !0 },
  payload: { state: !0 },
  activeFilter: { state: !0 },
  pendingIds: { state: !0 },
  errorMessage: { state: !0 },
  isRetrying: { state: !0 }
};
let Q = D;
customElements.get("nagare-card") || customElements.define("nagare-card", Q);
window.customCards = window.customCards ?? [];
window.customCards.some((r) => r.type === "nagare-card") || window.customCards.push({
  type: "nagare-card",
  name: "Nagare",
  description: ie(navigator.language)("card.description"),
  preview: !0,
  documentationURL: "https://github.com/keitoaino/ha-nagare"
});
export {
  Q as NagareCard
};
