/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const O = globalThis, K = O.ShadowRoot && (O.ShadyCSS === void 0 || O.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, J = Symbol(), X = /* @__PURE__ */ new WeakMap();
let ue = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== J) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (K && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = X.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && X.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const $e = (o) => new ue(typeof o == "string" ? o : o + "", void 0, J), Q = (o, ...e) => {
  const t = o.length === 1 ? o[0] : e.reduce((s, i, a) => s + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + o[a + 1], o[0]);
  return new ue(t, o, J);
}, xe = (o, e) => {
  if (K) o.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), i = O.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = t.cssText, o.appendChild(s);
  }
}, ee = K ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return $e(t);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: we, defineProperty: ke, getOwnPropertyDescriptor: Se, getOwnPropertyNames: Ae, getOwnPropertySymbols: Re, getPrototypeOf: Pe } = Object, _ = globalThis, te = _.trustedTypes, Ee = te ? te.emptyScript : "", H = _.reactiveElementPolyfillSupport, R = (o, e) => o, I = { toAttribute(o, e) {
  switch (e) {
    case Boolean:
      o = o ? Ee : null;
      break;
    case Object:
    case Array:
      o = o == null ? o : JSON.stringify(o);
  }
  return o;
}, fromAttribute(o, e) {
  let t = o;
  switch (e) {
    case Boolean:
      t = o !== null;
      break;
    case Number:
      t = o === null ? null : Number(o);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(o);
      } catch {
        t = null;
      }
  }
  return t;
} }, me = (o, e) => !we(o, e), se = { attribute: !0, type: String, converter: I, reflect: !1, useDefault: !1, hasChanged: me };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), _.litPropertyMetadata ?? (_.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let x = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = se) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(e, s, t);
      i !== void 0 && ke(this.prototype, e, i);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: i, set: a } = Se(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: i, set(r) {
      const d = i == null ? void 0 : i.call(this);
      a == null || a.call(this, r), this.requestUpdate(e, d, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? se;
  }
  static _$Ei() {
    if (this.hasOwnProperty(R("elementProperties"))) return;
    const e = Pe(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(R("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(R("properties"))) {
      const t = this.properties, s = [...Ae(t), ...Re(t)];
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
      for (const i of s) t.unshift(ee(i));
    } else e !== void 0 && t.push(ee(e));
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
    var e;
    this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((t) => t(this));
  }
  addController(e) {
    var t;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((t = e.hostConnected) == null || t.call(e));
  }
  removeController(e) {
    var t;
    (t = this._$EO) == null || t.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const s of t.keys()) this.hasOwnProperty(s) && (e.set(s, this[s]), delete this[s]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return xe(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((t) => {
      var s;
      return (s = t.hostConnected) == null ? void 0 : s.call(t);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var s;
      return (s = t.hostDisconnected) == null ? void 0 : s.call(t);
    });
  }
  attributeChangedCallback(e, t, s) {
    this._$AK(e, s);
  }
  _$ET(e, t) {
    var a;
    const s = this.constructor.elementProperties.get(e), i = this.constructor._$Eu(e, s);
    if (i !== void 0 && s.reflect === !0) {
      const r = (((a = s.converter) == null ? void 0 : a.toAttribute) !== void 0 ? s.converter : I).toAttribute(t, s.type);
      this._$Em = e, r == null ? this.removeAttribute(i) : this.setAttribute(i, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var a, r;
    const s = this.constructor, i = s._$Eh.get(e);
    if (i !== void 0 && this._$Em !== i) {
      const d = s.getPropertyOptions(i), l = typeof d.converter == "function" ? { fromAttribute: d.converter } : ((a = d.converter) == null ? void 0 : a.fromAttribute) !== void 0 ? d.converter : I;
      this._$Em = i;
      const h = l.fromAttribute(t, d.type);
      this[i] = h ?? ((r = this._$Ej) == null ? void 0 : r.get(i)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, i = !1, a) {
    var r;
    if (e !== void 0) {
      const d = this.constructor;
      if (i === !1 && (a = this[e]), s ?? (s = d.getPropertyOptions(e)), !((s.hasChanged ?? me)(a, t) || s.useDefault && s.reflect && a === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(d._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: i, wrapped: a }, r) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), a !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), i === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
    var s;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [a, r] of this._$Ep) this[a] = r;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [a, r] of i) {
        const { wrapped: d } = r, l = this[a];
        d !== !0 || this._$AL.has(a) || l === void 0 || this.C(a, void 0, r, l);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((i) => {
        var a;
        return (a = i.hostUpdate) == null ? void 0 : a.call(i);
      }), this.update(t)) : this._$EM();
    } catch (i) {
      throw e = !1, this._$EM(), i;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((s) => {
      var i;
      return (i = s.hostUpdated) == null ? void 0 : i.call(s);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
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
    this._$Eq && (this._$Eq = this._$Eq.forEach((t) => this._$ET(t, this[t]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
x.elementStyles = [], x.shadowRootOptions = { mode: "open" }, x[R("elementProperties")] = /* @__PURE__ */ new Map(), x[R("finalized")] = /* @__PURE__ */ new Map(), H == null || H({ ReactiveElement: x }), (_.reactiveElementVersions ?? (_.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const P = globalThis, ie = (o) => o, L = P.trustedTypes, re = L ? L.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, fe = "$lit$", g = `lit$${Math.random().toFixed(9).slice(2)}$`, ge = "?" + g, Ce = `<${ge}>`, $ = document, E = () => $.createComment(""), C = (o) => o === null || typeof o != "object" && typeof o != "function", Z = Array.isArray, Ne = (o) => Z(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", z = `[ 	
\f\r]`, A = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ae = /-->/g, oe = />/g, y = RegExp(`>|${z}(?:([^\\s"'>=/]+)(${z}*=${z}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), le = /'/g, ne = /"/g, _e = /^(?:script|style|textarea|title)$/i, Te = (o) => (e, ...t) => ({ _$litType$: o, strings: e, values: t }), n = Te(1), k = Symbol.for("lit-noChange"), c = Symbol.for("lit-nothing"), ce = /* @__PURE__ */ new WeakMap(), v = $.createTreeWalker($, 129);
function ye(o, e) {
  if (!Z(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return re !== void 0 ? re.createHTML(e) : e;
}
const Me = (o, e) => {
  const t = o.length - 1, s = [];
  let i, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = A;
  for (let d = 0; d < t; d++) {
    const l = o[d];
    let h, m, p = -1, u = 0;
    for (; u < l.length && (r.lastIndex = u, m = r.exec(l), m !== null); ) u = r.lastIndex, r === A ? m[1] === "!--" ? r = ae : m[1] !== void 0 ? r = oe : m[2] !== void 0 ? (_e.test(m[2]) && (i = RegExp("</" + m[2], "g")), r = y) : m[3] !== void 0 && (r = y) : r === y ? m[0] === ">" ? (r = i ?? A, p = -1) : m[1] === void 0 ? p = -2 : (p = r.lastIndex - m[2].length, h = m[1], r = m[3] === void 0 ? y : m[3] === '"' ? ne : le) : r === ne || r === le ? r = y : r === ae || r === oe ? r = A : (r = y, i = void 0);
    const f = r === y && o[d + 1].startsWith("/>") ? " " : "";
    a += r === A ? l + Ce : p >= 0 ? (s.push(h), l.slice(0, p) + fe + l.slice(p) + g + f) : l + g + (p === -2 ? d : f);
  }
  return [ye(o, a + (o[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class N {
  constructor({ strings: e, _$litType$: t }, s) {
    let i;
    this.parts = [];
    let a = 0, r = 0;
    const d = e.length - 1, l = this.parts, [h, m] = Me(e, t);
    if (this.el = N.createElement(h, s), v.currentNode = this.el.content, t === 2 || t === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (i = v.nextNode()) !== null && l.length < d; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const p of i.getAttributeNames()) if (p.endsWith(fe)) {
          const u = m[r++], f = i.getAttribute(p).split(g), M = /([.?@])?(.*)/.exec(u);
          l.push({ type: 1, index: a, name: M[2], strings: f, ctor: M[1] === "." ? Oe : M[1] === "?" ? Le : M[1] === "@" ? Fe : q }), i.removeAttribute(p);
        } else p.startsWith(g) && (l.push({ type: 6, index: a }), i.removeAttribute(p));
        if (_e.test(i.tagName)) {
          const p = i.textContent.split(g), u = p.length - 1;
          if (u > 0) {
            i.textContent = L ? L.emptyScript : "";
            for (let f = 0; f < u; f++) i.append(p[f], E()), v.nextNode(), l.push({ type: 2, index: ++a });
            i.append(p[u], E());
          }
        }
      } else if (i.nodeType === 8) if (i.data === ge) l.push({ type: 2, index: a });
      else {
        let p = -1;
        for (; (p = i.data.indexOf(g, p + 1)) !== -1; ) l.push({ type: 7, index: a }), p += g.length - 1;
      }
      a++;
    }
  }
  static createElement(e, t) {
    const s = $.createElement("template");
    return s.innerHTML = e, s;
  }
}
function S(o, e, t = o, s) {
  var r, d;
  if (e === k) return e;
  let i = s !== void 0 ? (r = t._$Co) == null ? void 0 : r[s] : t._$Cl;
  const a = C(e) ? void 0 : e._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== a && ((d = i == null ? void 0 : i._$AO) == null || d.call(i, !1), a === void 0 ? i = void 0 : (i = new a(o), i._$AT(o, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = i : t._$Cl = i), i !== void 0 && (e = S(o, i._$AS(o, e.values), i, s)), e;
}
class De {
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
    const { el: { content: t }, parts: s } = this._$AD, i = ((e == null ? void 0 : e.creationScope) ?? $).importNode(t, !0);
    v.currentNode = i;
    let a = v.nextNode(), r = 0, d = 0, l = s[0];
    for (; l !== void 0; ) {
      if (r === l.index) {
        let h;
        l.type === 2 ? h = new T(a, a.nextSibling, this, e) : l.type === 1 ? h = new l.ctor(a, l.name, l.strings, this, e) : l.type === 6 && (h = new Ue(a, this, e)), this._$AV.push(h), l = s[++d];
      }
      r !== (l == null ? void 0 : l.index) && (a = v.nextNode(), r++);
    }
    return v.currentNode = $, i;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class T {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, s, i) {
    this.type = 2, this._$AH = c, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = t.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, t = this) {
    e = S(this, e, t), C(e) ? e === c || e == null || e === "" ? (this._$AH !== c && this._$AR(), this._$AH = c) : e !== this._$AH && e !== k && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Ne(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== c && C(this._$AH) ? this._$AA.nextSibling.data = e : this.T($.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var a;
    const { values: t, _$litType$: s } = e, i = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = N.createElement(ye(s.h, s.h[0]), this.options)), s);
    if (((a = this._$AH) == null ? void 0 : a._$AD) === i) this._$AH.p(t);
    else {
      const r = new De(i, this), d = r.u(this.options);
      r.p(t), this.T(d), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = ce.get(e.strings);
    return t === void 0 && ce.set(e.strings, t = new N(e)), t;
  }
  k(e) {
    Z(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, i = 0;
    for (const a of e) i === t.length ? t.push(s = new T(this.O(E()), this.O(E()), this, this.options)) : s = t[i], s._$AI(a), i++;
    i < t.length && (this._$AR(s && s._$AB.nextSibling, i), t.length = i);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const i = ie(e).nextSibling;
      ie(e).remove(), e = i;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class q {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, i, a) {
    this.type = 1, this._$AH = c, this._$AN = void 0, this.element = e, this.name = t, this._$AM = i, this.options = a, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = c;
  }
  _$AI(e, t = this, s, i) {
    const a = this.strings;
    let r = !1;
    if (a === void 0) e = S(this, e, t, 0), r = !C(e) || e !== this._$AH && e !== k, r && (this._$AH = e);
    else {
      const d = e;
      let l, h;
      for (e = a[0], l = 0; l < a.length - 1; l++) h = S(this, d[s + l], t, l), h === k && (h = this._$AH[l]), r || (r = !C(h) || h !== this._$AH[l]), h === c ? e = c : e !== c && (e += (h ?? "") + a[l + 1]), this._$AH[l] = h;
    }
    r && !i && this.j(e);
  }
  j(e) {
    e === c ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Oe extends q {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === c ? void 0 : e;
  }
}
class Le extends q {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== c);
  }
}
class Fe extends q {
  constructor(e, t, s, i, a) {
    super(e, t, s, i, a), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = S(this, e, t, 0) ?? c) === k) return;
    const s = this._$AH, i = e === c && s !== c || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, a = e !== c && (s === c || i);
    i && this.element.removeEventListener(this.name, this, s), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Ue {
  constructor(e, t, s) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    S(this, e);
  }
}
const j = P.litHtmlPolyfillSupport;
j == null || j(N, T), (P.litHtmlVersions ?? (P.litHtmlVersions = [])).push("3.3.3");
const qe = (o, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let i = s._$litPart$;
  if (i === void 0) {
    const a = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = i = new T(e.insertBefore(E(), a), a, void 0, t ?? {});
  }
  return i._$AI(o), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const b = globalThis;
class w extends x {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var t;
    const e = super.createRenderRoot();
    return (t = this.renderOptions).renderBefore ?? (t.renderBefore = e.firstChild), e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = qe(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = this._$Do) == null || e.setConnected(!0);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this._$Do) == null || e.setConnected(!1);
  }
  render() {
    return k;
  }
}
var pe;
w._$litElement$ = !0, w.finalized = !0, (pe = b.litElementHydrateSupport) == null || pe.call(b, { LitElement: w });
const G = b.litElementPolyfillSupport;
G == null || G({ LitElement: w });
(b.litElementVersions ?? (b.litElementVersions = [])).push("4.2.2");
const ve = [
  "Mint (M)",
  "Near Mint (NM or M-)",
  "Very Good Plus (VG+)",
  "Very Good (VG)",
  "Good Plus (G+)",
  "Good (G)",
  "Fair (F)",
  "Poor (P)"
], He = ["Generic", "No Cover", ...ve], ze = ["artist", "genre", "style", "year"];
class de {
  constructor(e) {
    this.hass = e, this.scopes = () => this.call("scopes"), this.records = (t) => this.call("records", t), this.facets = (t) => this.call("facets", { scope: t }), this.record = (t) => this.call("record", { key: t }), this.plays = (t) => this.call("plays", { record: t }), this.pick = (t, s, i) => this.call("pick", { scope: t, rediscovery: i, ...s }), this.logPlay = (t, s) => this.call("log_play", { record: t, ...s && { timestamp: s } }), this.deletePlay = (t) => this.call("delete_play", { play_id: t }), this.stats = (t) => this.call("stats", { scope: t }), this.shelving = (t, s) => this.call("shelving", { scope: t, ...s && { mode: s } }), this.setRayon = (t, s) => this.call("set_rayon", { rayon: t, enabled: s }), this.families = () => this.call("families"), this.applyPreset = (t) => this.call("apply_preset", { preset: t }), this.setFamilies = (t) => this.call("set_families", { families: t }), this.setFamilyOverride = (t, s) => this.call("set_family_override", { record: t, family: s }), this.sortArtists = () => this.call("sort_artists"), this.setSortOverride = (t, s, i) => this.call("set_sort_override", { key: t, name: s, trigram: i }), this.setSetting = (t, s, i) => this.call("set_setting", { scope: t, name: s, value: i }), this.updateRecord = (t, s) => this.call("update_record", { record: t, ...s }), this.remove = (t) => this.call("remove_record", { record: t, confirm: !0 });
  }
  call(e, t = {}) {
    return this.hass.callWS({ type: `vinyl_library/${e}`, ...t });
  }
}
const je = {
  title: "Vinyl Library",
  tabCollection: "Collection",
  tabPick: "Pick",
  tabShelving: "Shelving",
  tabStats: "Stats",
  search: "Search title or artist",
  genreNonMusic: "Other",
  genres: "Genres",
  styles: "Styles",
  owners: "Owners",
  formats: "Formats",
  decades: "Decades",
  noYear: "No year",
  clearFilters: "Clear filters",
  filtersButton: "Filters",
  removeFilter: "Remove",
  viewCovers: "Covers",
  viewList: "List",
  edit: "Edit",
  label: "Label",
  settings: "Settings",
  close: "Close",
  clearSelection: "Clear",
  erase: "Clear the field",
  filterSearch: "Search…",
  noChoice: "Nothing here",
  playedAt: "Played on (optional)",
  notPlayedDays: "Not played for (days)",
  records: "records",
  noRecords: "No record found.",
  previous: "Previous",
  next: "Next",
  owner: "Owner",
  mediaCondition: "Media condition",
  sleeveCondition: "Sleeve condition",
  notes: "Notes",
  save: "Save",
  plays: "Plays",
  lastPlayed: "Last played",
  never: "Never",
  deletePlay: "Delete",
  remove: "Remove from Discogs",
  confirmRemove: "Remove this record from Discogs? Its plays are kept.",
  back: "Back",
  pick: "Play something",
  reroll: "Play something else",
  rediscover: "Rediscover something",
  rediscoverAgain: "Rediscover something else",
  markPlayed: "Mark as played",
  played: "Played ✓",
  neverPlayed: "Never played",
  openDetails: "Show the details",
  refine: "Refine the pick",
  shelfPosition: "Shelf",
  shelvingMode: "Shelving mode",
  allAccounts: "All accounts together",
  familiesTitle: "Shelves",
  familiesHelp: "A shelf gathers Discogs styles and genres. A record goes on the first shelf (lowest priority number) that lists one of its styles; if none does, on the first shelf that lists one of its genres.",
  familiesToggle: "Advanced: edit the shelves",
  rayonsTitle: "Optional shelves",
  rayonsHelp: "Switch on the shelves you want. A record then leaves its genre for the shelf that fits it better.",
  resetShelves: "Back to the default shelves",
  confirmReset: "Replace your shelves by the default ones? Your record-by-record choices are kept.",
  familyEnabled: "Enabled",
  familyName: "Name",
  familyGenres: "Discogs genres (used when no style matches)",
  familyStyles: "Styles (comma-separated, checked first)",
  familyPriority: "Priority",
  familyUp: "Move up",
  familyDown: "Move down",
  familyDelete: "Delete",
  familyAdd: "Add a shelf",
  familyNew: "New shelf",
  familyRecords: "records",
  familiesSave: "Save the shelves",
  familiesSaved: "Shelves saved.",
  familiesUnclassified: "Styles on no shelf",
  familiesAddTo: "Add to…",
  familyOverride: "Put on another shelf",
  sortedUnder: "Filed under",
  sortName: "Name to file under",
  sortTrigram: "Trigram",
  sortSave: "Save",
  sortReset: "Back to automatic",
  sortHelp: "The first three letters of the name the record is filed under. Change the name and the trigram follows; or type your own.",
  sortSaved: "Saved.",
  artistsTitle: "Artists",
  artistsHelp: "Every artist in shelf order, with the trigram written on the shelf. Correct a trigram to file an artist elsewhere.",
  artistRecords: "records",
  familyAuto: "Automatic",
  modeArtist: "Artist",
  modeGenre: "Genre",
  modeStyle: "Style",
  modeYear: "Year",
  statsRecords: "Records",
  statsNever: "Never played",
  statsWeek: "Plays this week",
  statsMonth: "Plays this month",
  statsYear: "Plays this year",
  statsTotal: "Plays in total",
  topRecords: "Top records",
  topArtists: "Top artists",
  topGenres: "Top genres",
  account: "Account",
  none: "—",
  error: "Something went wrong"
}, Ge = {
  title: "Vinyl Library",
  tabCollection: "Collection",
  tabPick: "Tirage",
  tabShelving: "Rangement",
  tabStats: "Stats",
  search: "Rechercher un titre ou un artiste",
  genreNonMusic: "Autre",
  genres: "Genres",
  styles: "Styles",
  owners: "Propriétaires",
  formats: "Formats",
  decades: "Décennies",
  noYear: "Sans année",
  clearFilters: "Effacer les filtres",
  filtersButton: "Filtres",
  removeFilter: "Retirer",
  viewCovers: "Pochettes",
  viewList: "Liste",
  edit: "Modifier",
  label: "Label",
  settings: "Réglages",
  close: "Fermer",
  clearSelection: "Tout décocher",
  erase: "Vider le champ",
  filterSearch: "Rechercher…",
  noChoice: "Rien à choisir",
  playedAt: "Écouté le (facultatif)",
  notPlayedDays: "Non écouté depuis (jours)",
  records: "disques",
  noRecords: "Aucun disque trouvé.",
  previous: "Précédent",
  next: "Suivant",
  owner: "Propriétaire",
  mediaCondition: "État du disque",
  sleeveCondition: "État de la pochette",
  notes: "Notes",
  save: "Enregistrer",
  plays: "Écoutes",
  lastPlayed: "Dernière écoute",
  never: "Jamais",
  deletePlay: "Supprimer",
  remove: "Retirer de Discogs",
  confirmRemove: "Retirer ce disque de Discogs ? Ses écoutes sont conservées.",
  back: "Retour",
  pick: "Écouter quelque chose",
  reroll: "Écouter autre chose",
  rediscover: "Redécouvrir quelque chose",
  rediscoverAgain: "Redécouvrir autre chose",
  markPlayed: "Indiquer comme écouté",
  played: "Écouté ✓",
  neverPlayed: "Jamais écouté",
  openDetails: "Voir le détail",
  refine: "Affiner le tirage",
  shelfPosition: "Étagère",
  shelvingMode: "Mode de rangement",
  allAccounts: "Tous les comptes ensemble",
  familiesTitle: "Étagères",
  familiesHelp: "Une étagère réunit des styles et des genres Discogs. Un disque va sur la première étagère (numéro de priorité le plus bas) qui contient l'un de ses styles ; sinon, sur la première qui contient l'un de ses genres.",
  familiesToggle: "Avancé : modifier les étagères",
  rayonsTitle: "Rayons en option",
  rayonsHelp: "Activez les rayons qui vous conviennent. Un disque quitte alors son genre pour le rayon qui lui va mieux.",
  resetShelves: "Revenir aux étagères d'origine",
  confirmReset: "Remplacer vos étagères par celles d'origine ? Vos choix disque par disque sont conservés.",
  familyEnabled: "Activée",
  familyName: "Nom",
  familyGenres: "Genres Discogs (utilisés si aucun style ne correspond)",
  familyStyles: "Styles (séparés par des virgules, vérifiés en premier)",
  familyPriority: "Priorité",
  familyUp: "Monter",
  familyDown: "Descendre",
  familyDelete: "Supprimer",
  familyAdd: "Ajouter une étagère",
  familyNew: "Nouvelle étagère",
  familyRecords: "disques",
  familiesSave: "Enregistrer les étagères",
  familiesSaved: "Étagères enregistrées.",
  familiesUnclassified: "Styles sur aucune étagère",
  familiesAddTo: "Ajouter à…",
  familyOverride: "Ranger sur une autre étagère",
  sortedUnder: "Rangé sous",
  sortName: "Nom de rangement",
  sortTrigram: "Trigramme",
  sortSave: "Enregistrer",
  sortReset: "Revenir au calcul automatique",
  sortHelp: "Les trois premières lettres du nom sous lequel le disque est rangé. Changez le nom et le trigramme suit ; ou saisissez le vôtre.",
  sortSaved: "Enregistré.",
  artistsTitle: "Artistes",
  artistsHelp: "Tous les artistes dans l'ordre des étagères, avec le trigramme écrit sur l'étagère. Corrigez un trigramme pour ranger un artiste ailleurs.",
  artistRecords: "disques",
  familyAuto: "Automatique",
  modeArtist: "Artiste",
  modeGenre: "Genre",
  modeStyle: "Style",
  modeYear: "Année",
  statsRecords: "Disques",
  statsNever: "Jamais écoutés",
  statsWeek: "Écoutes cette semaine",
  statsMonth: "Écoutes ce mois-ci",
  statsYear: "Écoutes cette année",
  statsTotal: "Écoutes au total",
  topRecords: "Disques les plus écoutés",
  topArtists: "Artistes les plus écoutés",
  topGenres: "Genres les plus écoutés",
  account: "Compte",
  none: "—",
  error: "Une erreur est survenue"
};
function Be(o) {
  const e = o != null && o.startsWith("fr") ? Ge : je;
  return (t) => e[t];
}
const Ie = 8, he = (o) => o.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), F = class F extends w {
  constructor() {
    super(), this._outside = (e) => {
      this._open && !e.composedPath().includes(this) && this._close();
    }, this._erase = () => {
      this._query = "", this.updateComplete.then(() => {
        var e, t;
        return (t = (e = this.shadowRoot) == null ? void 0 : e.querySelector(".ms-search")) == null ? void 0 : t.focus();
      });
    }, this.label = "", this.options = [], this.selected = [], this.searchLabel = "", this.clearLabel = "", this.emptyLabel = "", this.eraseLabel = "", this._open = !1, this._query = "";
  }
  connectedCallback() {
    super.connectedCallback(), document.addEventListener("click", this._outside);
  }
  disconnectedCallback() {
    document.removeEventListener("click", this._outside), super.disconnectedCallback();
  }
  _close() {
    this._open = !1, this._query = "";
  }
  _emit(e) {
    this.dispatchEvent(new CustomEvent("change", { detail: e, bubbles: !0, composed: !0 }));
  }
  _toggle(e, t) {
    const s = this.selected.filter((i) => i !== e);
    this._emit(t ? [...s, e] : s);
  }
  /** What is offered, plus any ticked value that is gone from the list, so it can be unticked. */
  _all() {
    const e = new Set(this.options.map((s) => s.value)), t = this.selected.filter((s) => !e.has(s)).map((s) => ({ value: s, label: s }));
    return [...this.options, ...t];
  }
  /** Keep the list inside the space the panel has: shift it left near the right edge. */
  updated() {
    var r, d;
    const e = (r = this.shadowRoot) == null ? void 0 : r.querySelector(".ms-panel");
    if (!e) return;
    e.style.left = "";
    const t = this.getRootNode(), s = (d = t instanceof ShadowRoot ? t.host : this.parentElement) == null ? void 0 : d.getBoundingClientRect();
    if (!s) return;
    const i = e.getBoundingClientRect(), a = Math.min(0, s.right - 8 - i.right);
    e.style.left = a ? `${Math.max(a, s.left - i.left)}px` : "";
  }
  render() {
    const e = this._all(), t = this._query ? e.filter((i) => he(i.label).includes(he(this._query))) : e, s = this.selected.length;
    return n`
      <button
        type="button"
        class="ms-toggle ${s ? "active" : ""}"
        aria-expanded=${this._open ? "true" : "false"}
        @click=${() => this._open ? this._close() : this._open = !0}
      >
        ${this.label}${s ? n` (${s})` : c}
      </button>
      ${this._open ? n`<div class="ms-panel" @keydown=${(i) => i.key === "Escape" && this._close()}>
            ${e.length >= Ie ? n`<span class="ms-searchbox">
                  <input
                    class="ms-search"
                    type="search"
                    placeholder=${this.searchLabel}
                    .value=${this._query}
                    @input=${(i) => this._query = i.target.value}
                  />
                  ${this._query ? n`<button type="button" class="ms-erase" aria-label=${this.eraseLabel} title=${this.eraseLabel} @click=${this._erase}>×</button>` : c}
                </span>` : c}
            <div class="ms-list">
              ${t.map(
      (i) => n`<label class="ms-option">
                  <input
                    type="checkbox"
                    data-value=${i.value}
                    .checked=${this.selected.includes(i.value)}
                    @change=${(a) => this._toggle(i.value, a.target.checked)}
                  />
                  <span>${i.label}</span>
                  ${i.count !== void 0 ? n`<small>${i.count}</small>` : c}
                </label>`
    )}
              ${t.length === 0 ? n`<p class="ms-empty">${this.emptyLabel}</p>` : c}
            </div>
            ${s ? n`<button type="button" class="ms-clear" @click=${() => this._emit([])}>${this.clearLabel}</button>` : c}
          </div>` : c}
    `;
  }
};
F.properties = {
  label: { type: String },
  options: { attribute: !1 },
  selected: { attribute: !1 },
  searchLabel: { type: String },
  clearLabel: { type: String },
  emptyLabel: { type: String },
  eraseLabel: { type: String },
  _open: { state: !0 },
  _query: { state: !0 }
}, F.styles = Q`
    :host { position: relative; display: inline-block; }
    button, input { font: inherit; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; }
    button { cursor: pointer; }
    button.active { border-color: var(--primary-color); color: var(--primary-color); }
    .ms-panel { position: absolute; z-index: 10; top: calc(100% + 4px); left: 0; min-width: 240px; max-width: min(92vw, 360px); padding: 8px; display: grid; gap: 8px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25); }
    .ms-searchbox { position: relative; display: block; }
    .ms-search { width: 100%; box-sizing: border-box; padding-right: 34px; }
    .ms-erase { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); padding: 0 8px; border: none; background: none; font-size: 1.3em; line-height: 1.6; color: var(--secondary-text-color); }
    .ms-list { max-height: 260px; overflow: auto; display: grid; gap: 2px; }
    .ms-option { display: flex; align-items: center; gap: 8px; padding: 6px 4px; cursor: pointer; border-radius: 6px; }
    .ms-option:hover { background: var(--secondary-background-color, #eee); }
    .ms-option span { flex: 1; }
    .ms-option small, .ms-empty { color: var(--secondary-text-color); }
    .ms-option input { padding: 0; }
  `;
let V = F;
customElements.get("vl-multiselect") || customElements.define("vl-multiselect", V);
function Ve(o, e, t = /* @__PURE__ */ new Date()) {
  const s = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), i = Math.round((s(t) - s(new Date(o))) / 864e5), a = new Intl.RelativeTimeFormat(e, { numeric: "auto" });
  if (i < 45) return a.format(-i, "day");
  const r = Math.round(i / 30.44);
  return r < 24 ? a.format(-r, "month") : a.format(-Math.round(i / 365.25), "year");
}
function Ye(o, e = "Non-Music") {
  const t = o.shelf;
  if (!t) return c;
  const s = t.section === "Non-Music" ? e : t.section;
  return n`${t.format ? n`${t.format} · ` : c}<strong>${s}</strong> · ${t.rank} / ${t.of}${o.trigram ? n` · <span class="trigram">${o.trigram}</span>` : c}`;
}
function Y(o, e, t) {
  const s = (i) => i === "Non-Music" ? t.genreNonMusic : i;
  return n`<div class="record-lines">
    <p>${o.artist} · ${o.year || t.none}</p>
    <p class="muted">${[...o.genres.map(s), ...o.styles].join(" · ")}</p>
    ${o.shelf ? n`<p class="place">${Ye(o, t.genreNonMusic)}</p>` : c}
    <p
      class="last-played muted"
      title=${o.last_played ? new Date(o.last_played).toLocaleDateString(e, { dateStyle: "long" }) : ""}
    >
      ${o.last_played ? n`${t.lastPlayed} ${Ve(o.last_played, e)}` : t.neverPlayed}
    </p>
  </div>`;
}
function We(o) {
  const { record: e, text: t } = o, s = (i) => {
    i.key !== "Enter" && i.key !== " " || (i.preventDefault(), o.onOpen());
  };
  return n`<div class="body">
    <div
      class="cover-frame ${o.played ? "played" : ""}"
      role="button"
      tabindex="0"
      aria-label=${t.openDetails}
      @click=${o.onOpen}
      @keydown=${s}
    >
      ${e.cover_url ? n`<img class="cover" src=${e.cover_url} alt="" />` : n`<div class="cover-empty"></div>`}
    </div>
    <div class="info">
      <h2 class="open" @click=${o.onOpen}>${e.title}</h2>
      ${Y(e, o.language, t)}
    </div>
  </div>`;
}
const Ke = Q`
  .body { display: flex; gap: 16px; align-items: flex-start; }
  .cover-frame { flex: 0 0 38%; max-width: 220px; aspect-ratio: 1; border-radius: 10px; border: 4px solid transparent; box-sizing: border-box; overflow: hidden; background: var(--secondary-background-color, #eee); transition: border-color 0.3s; cursor: pointer; }
  .cover-frame.played { border-color: var(--success-color, #43a047); }
  .cover-frame:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  img.cover, .cover-empty { display: block; width: 100%; height: 100%; object-fit: cover; }
  .info { min-width: 0; flex: 1; }
  .info h2 { margin: 0 0 4px; font-size: 1.25em; font-weight: 500; overflow-wrap: anywhere; }
  .info h2.open { cursor: pointer; }
  .info p, .record-lines p { margin: 2px 0; overflow-wrap: anywhere; }
  .muted { color: var(--secondary-text-color); font-size: 0.9em; }
  .place { margin-top: 8px; padding: 4px 10px; display: inline-block; border-radius: 999px; background: var(--secondary-background-color, #eee); }
  .trigram { font-family: monospace; font-weight: 600; letter-spacing: 0.05em; }
  @media (max-width: 420px) { .body { flex-direction: column; } .cover-frame { flex-basis: auto; width: 70%; max-width: none; align-self: center; } }
`, D = 50, B = "vinylSheet", be = "vinyl_library.view";
function Je() {
  try {
    return localStorage.getItem(be) === "list" ? "list" : "grid";
  } catch {
    return "grid";
  }
}
const U = class U extends w {
  constructor() {
    super(), this._booted = !1, this._sheetPushed = !1, this._savedScroll = [], this._onPopState = (e) => {
      var s;
      const t = (s = e.state) == null ? void 0 : s[B];
      t && !this._selected ? (this._sheetPushed = !0, this._showRecord(t)) : this._selected && this._sheetPushed && (this._sheetPushed = !1, this._hideSheet());
    }, this._onKey = (e) => {
      e.key === "Escape" && this._selected && this._closeRecord();
    }, this._clearFilters = () => this._setFilters({ genres: [], styles: [], owners: [], decades: [], formats: [] }), this._setScope = async (e) => {
      this._scope = e.target.value, this._offset = 0, this._picked = null, this._filters = {}, this._dropSheet(), await this._run(async () => {
        await this._loadFacets(), await this._refreshCurrentTab();
      });
    }, this._openOnKey = (e) => (t) => {
      (t.key === "Enter" || t.key === " ") && (t.preventDefault(), this._openRecord(e));
    }, this._scopes = [], this._scope = "", this._tab = "collection", this._records = [], this._total = 0, this._offset = 0, this._query = "", this._selected = null, this._plays = [], this._picked = null, this._filters = {}, this._facets = { genres: [], styles: [], owners: [], decades: [], formats: [] }, this._notPlayedDays = "", this._lastRediscovery = !1, this._pickedPlayed = !1, this._shelving = null, this._allTogether = !1, this._families = null, this._choices = [], this._editing = !1, this._view = Je(), this._filtersOpen = !1, this._showRayons = !1, this._showArtists = !1, this._sortArtists = [], this._draft = [], this._stats = null, this._message = "", this._error = "";
  }
  get api() {
    return this._api ?? (this._api = new de(this.hass)), this._api;
  }
  get t() {
    var e;
    return Be((e = this.hass) == null ? void 0 : e.language);
  }
  get admin() {
    var e, t;
    return !!((t = (e = this.hass) == null ? void 0 : e.user) != null && t.is_admin);
  }
  /**
   * Home Assistant hands over a new `hass` every time any entity changes. The panel draws only the
   * language and the role from it, so an update that changes neither is not worth a redraw.
   */
  shouldUpdate(e) {
    var s, i;
    if (e.size !== 1 || !e.has("hass")) return !0;
    const t = e.get("hass");
    return !t || t.language !== ((s = this.hass) == null ? void 0 : s.language) || !!((i = t.user) != null && i.is_admin) !== this.admin;
  }
  willUpdate(e) {
    e.has("hass") && this.hass && !this._booted && (this._booted = !0, this._api = new de(this.hass), this._boot());
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = history.state) != null && e[B] && history.replaceState(null, ""), window.addEventListener("popstate", this._onPopState), window.addEventListener("keydown", this._onKey);
  }
  disconnectedCallback() {
    window.removeEventListener("popstate", this._onPopState), window.removeEventListener("keydown", this._onKey), super.disconnectedCallback();
  }
  /** Everything that scrolls around the panel: the page, or a container Home Assistant gives us. */
  _scrollers() {
    const e = [];
    let t = this;
    for (; t; )
      t instanceof HTMLElement && t.scrollHeight > t.clientHeight && /(auto|scroll)/.test(getComputedStyle(t).overflowY) && e.push(t), t = t.assignedSlot ?? t.parentNode ?? t.host ?? null;
    const s = document.scrollingElement;
    return s && s.scrollHeight > s.clientHeight && !e.includes(s) && e.push(s), e;
  }
  _rememberScroll() {
    this._savedScroll = this._scrollers().map((e) => [e, e.scrollTop]);
  }
  _restoreScroll() {
    for (const [e, t] of this._savedScroll) e.scrollTop = t;
    this._savedScroll = [];
  }
  /** Close the sheet the way the user would: through the history, so both stay in step. */
  async _closeRecord() {
    this._sheetPushed ? history.back() : await this._hideSheet();
  }
  /** Close the sheet without touching the history (it is already popped, or never pushed). */
  async _hideSheet() {
    this._selected = null, await this.updateComplete, this._restoreScroll(), this._tab === "shelving" && this._run(() => this._loadShelving());
  }
  /** Leave the sheet because something else takes over (tab, account, removal). */
  _dropSheet() {
    this._selected = null, this._savedScroll = [], this._sheetPushed && (this._sheetPushed = !1, history.back());
  }
  // ---------- data
  async _run(e) {
    this._error = "";
    try {
      await e();
    } catch (t) {
      this._error = (t == null ? void 0 : t.message) ?? this.t("error");
    }
  }
  async _boot() {
    await this._run(async () => {
      var e;
      this._scopes = await this.api.scopes(), this._scope = ((e = this._scopes[0]) == null ? void 0 : e.key) ?? "", await this._loadFacets(), await this._loadRecords();
    });
  }
  /** What can be ticked: only what the account(s) really hold. */
  async _loadFacets() {
    this._scope && (this._facets = await this.api.facets(this._scope));
  }
  /** A change of filter: back to the first page, then reload what is showing. */
  _setFilters(e) {
    const t = { ...this._filters, ...e };
    for (const s of Object.keys(t)) t[s].length === 0 && delete t[s];
    this._filters = t, this._offset = 0, this._tab === "collection" && this._run(() => this._loadRecords());
  }
  /** Read the filters as they are now, not as they were at the last redraw. */
  _toggleDecade(e) {
    const t = this._filters.decades ?? [];
    this._setFilters({ decades: t.includes(e) ? t.filter((s) => s !== e) : [...t, e] });
  }
  async _loadRecords() {
    if (!this._scope) return;
    const e = await this.api.records({
      scope: this._scope,
      query: this._query || void 0,
      ...this._filters,
      offset: this._offset,
      limit: D
    });
    this._records = e.records, this._total = e.total;
  }
  async _refreshCurrentTab() {
    this._tab === "collection" && await this._loadRecords(), this._tab === "shelving" && await this._loadShelving(), this._tab === "stats" && (this._stats = await this.api.stats(this._scope));
  }
  _currentMode() {
    var e;
    return ((e = this._scopes.find((t) => t.key === this._scope)) == null ? void 0 : e.shelving_mode) ?? "artist";
  }
  async _loadShelving(e) {
    var s;
    this._shelving = this._allTogether ? await this.api.shelving("all", e ?? ((s = this._shelving) == null ? void 0 : s.mode) ?? this._currentMode()) : await this.api.shelving(this._scope, e);
    const t = await this.api.families();
    this._families = t, this._editing || (this._draft = t.families.map((i) => ({ ...i, styles: [...i.styles] })));
  }
  async _toggleAll(e) {
    this._allTogether = e.target.checked, await this._run(() => {
      var t;
      return this._loadShelving((t = this._shelving) == null ? void 0 : t.mode);
    });
  }
  // ---------- families
  _adopt(e) {
    this._families = e, this._draft = e.families.map((t) => ({ ...t, styles: [...t.styles] }));
  }
  _toggleFamilies() {
    this._editing = !this._editing, this._editing && this._families && this._adopt(this._families);
  }
  async _setRayon(e, t) {
    await this._run(async () => {
      const s = await this.api.setRayon(e, t);
      this._families = s, await this._loadShelving();
    });
  }
  _patchFamily(e, t) {
    this._draft = this._draft.map((s) => s.id === e ? { ...s, ...t } : s);
  }
  /** A label followed by its colon: French puts a non-breaking space before it. */
  _familyLabel(e) {
    var t;
    return ((t = e.names) == null ? void 0 : t[this.hass.language.split("-")[0]]) ?? e.name;
  }
  _renameFamily(e, t) {
    t !== this._familyLabel(e) && this._patchFamily(e.id, { name: t, names: {} });
  }
  _moveFamily(e, t) {
    const s = this._draft.findIndex((r) => r.id === e), i = s + t;
    if (s < 0 || i < 0 || i >= this._draft.length) return;
    const a = [...this._draft];
    [a[s], a[i]] = [a[i], a[s]], this._draft = a;
  }
  _addFamily() {
    let e = this._draft.length + 1;
    for (; this._draft.some((t) => t.id === `family_${e}`); ) e++;
    this._draft = [
      ...this._draft,
      {
        id: `family_${e}`,
        name: this.t("familyNew"),
        names: {},
        styles: [],
        genres: [],
        enabled: !0,
        priority: Math.max(0, ...this._draft.map((t) => t.priority)) + 1,
        count: 0
      }
    ];
  }
  _toggleGenre(e, t, s) {
    const i = this._draft.find((r) => r.id === e);
    if (!i) return;
    const a = i.genres.filter((r) => r !== t);
    this._patchFamily(e, { genres: s ? [...a, t].sort() : a });
  }
  _fileStyle(e, t) {
    if (!t) return;
    const s = this._draft.find((i) => i.id === t);
    s && this._patchFamily(t, { styles: [...s.styles, e] });
  }
  _unclassified() {
    var t;
    const e = new Set(this._draft.flatMap((s) => s.styles));
    return (((t = this._families) == null ? void 0 : t.unclassified) ?? []).filter((s) => !e.has(s.style));
  }
  async _saveFamilies() {
    await this._run(async () => {
      const e = this._draft.map(({ count: t, ...s }) => s);
      this._adopt(await this.api.setFamilies(e)), await this._loadShelving(), this._message = this.t("familiesSaved");
    });
  }
  async _resetShelves() {
    window.confirm(this.t("confirmReset")) && await this._run(async () => {
      this._adopt(await this.api.applyPreset("genre_groups")), await this._loadShelving();
    });
  }
  async _setOverride(e) {
    const t = e.target.value || null;
    await this._run(async () => {
      await this.api.setFamilyOverride(this._selected.key, t), await this._openRecord(this._selected.key);
    });
  }
  _goTab(e) {
    this._tab = e, this._dropSheet(), this._message = "", this._run(() => this._refreshCurrentTab());
  }
  async _openRecord(e) {
    const t = this._selected === null;
    t && this._rememberScroll(), await this._showRecord(e), t && this._selected && !this._sheetPushed && (history.pushState({ [B]: e }, ""), this._sheetPushed = !0);
  }
  async _showRecord(e) {
    await this._run(async () => {
      this._selected = await this.api.record(e), this._plays = await this.api.plays(e), this.admin && (this._choices = (await this.api.families()).families);
    });
  }
  async _wasPlayed(e, t) {
    await this._run(async () => {
      var s, i;
      await this.api.logPlay(e, t), ((s = this._selected) == null ? void 0 : s.key) === e && await this._openRecord(e), ((i = this._picked) == null ? void 0 : i.key) === e && (this._picked = await this.api.record(e), this._pickedPlayed = !0);
    });
  }
  async _pick(e) {
    this._lastRediscovery = e, this._pickedPlayed = !1, await this._run(async () => {
      this._picked = await this.api.pick(
        this._scope,
        { ...this._filters, ...this._notPlayedDays ? { not_played_days: Number(this._notPlayedDays) } : {} },
        e
      );
    });
  }
  _accountName(e) {
    for (const t of this._scopes) {
      const s = t.accounts.find((i) => i.account_id === e);
      if (s) return s.username;
    }
    return e;
  }
  /** The words the shared record lines need. */
  _cardText() {
    var s, i;
    const e = this.t, t = (i = (s = this.hass) == null ? void 0 : s.language) == null ? void 0 : i.startsWith("fr");
    return {
      openDetails: e("openDetails"),
      lastPlayed: e("lastPlayed") + (t ? " :" : ""),
      neverPlayed: e("neverPlayed"),
      none: e("none"),
      genreNonMusic: e("genreNonMusic")
    };
  }
  _genreName(e) {
    return e === "Non-Music" ? this.t("genreNonMusic") : e;
  }
  _q(e) {
    return this.renderRoot.querySelector(e);
  }
  async _saveRecord(e) {
    e.preventDefault();
    const t = new FormData(e.target), s = {};
    for (const a of ["media_condition", "sleeve_condition"]) {
      const r = t.get(a);
      typeof r == "string" && r !== "" && (s[a] = r);
    }
    const i = t.get("notes");
    typeof i == "string" && i !== this._selected.notes && (s.notes = i), Object.keys(s).length !== 0 && await this._run(async () => {
      await this.api.updateRecord(this._selected.key, s), await this._openRecord(this._selected.key);
    });
  }
  async _removeRecord(e) {
    window.confirm(this.t("confirmRemove")) && await this._run(async () => {
      await this.api.remove(e), this._dropSheet(), await this._loadRecords();
    });
  }
  async _setMode(e) {
    await this._run(async () => {
      if (this._allTogether) {
        await this._loadShelving(e);
        return;
      }
      await this.api.setSetting(this._scope, "shelving_mode", e), this._scopes = await this.api.scopes(), await this._loadShelving();
    });
  }
  // ---------- rendering
  render() {
    const e = this.t;
    return n`
      <div class="page">
        <header>
          <h1>${e("title")}</h1>
          ${this._scopes.length > 1 ? n`<select id="scope" @change=${this._setScope}>
                ${this._scopes.map(
      (t) => n`<option value=${t.key} ?selected=${t.key === this._scope}>${t.name}</option>`
    )}
              </select>` : c}
        </header>
        <nav>
          ${this._tabButton("collection", "tabCollection")}
          ${this._tabButton("pick", "tabPick")} ${this._tabButton("shelving", "tabShelving")}
          ${this._tabButton("stats", "tabStats")}
        </nav>
        ${this._error ? n`<p class="error">${this._error}</p>` : c}
        ${this._message ? n`<p class="message">${this._message}</p>` : c}
        ${this._tab === "collection" ? this._renderCollection() : c}
        ${this._tab === "pick" ? this._renderPick() : c}
        ${this._tab === "shelving" ? this._renderShelving() : c}
        ${this._tab === "stats" ? this._renderStats() : c}
        ${this._selected ? this._renderDetail(this._selected) : c}
      </div>
    `;
  }
  _tabButton(e, t) {
    return n`<button
      class="tab ${this._tab === e ? "active" : ""}"
      data-tab=${e}
      @click=${() => this._goTab(e)}
    >
      ${this.t(t)}
    </button>`;
  }
  _setView(e) {
    this._view = e;
    try {
      localStorage.setItem(be, e);
    } catch {
    }
  }
  _renderCollection() {
    const e = this.t, t = this._chosenFilters(), s = this._view === "grid";
    return n`
      <div class="tools">
        ${this._clearable(
      "clear-search",
      this._query,
      () => this._setQuery(""),
      n`<input
            id="search"
            placeholder=${e("search")}
            .value=${this._query}
            @input=${(i) => this._setQuery(i.target.value)}
            @keydown=${(i) => {
        i.key === "Escape" && this._query && this._setQuery("");
      }}
          />`,
      "search"
    )}
        <button
          type="button"
          id="filters-toggle"
          class="pill"
          aria-expanded=${this._filtersOpen ? "true" : "false"}
          aria-controls="filters-panel"
          @click=${() => this._filtersOpen = !this._filtersOpen}
        >
          ${e("filtersButton")}${t.length ? n` <span class="filters-count">${t.length}</span>` : c}
        </button>
        <span class="seg" role="group">
          <button
            type="button"
            id="view-grid"
            aria-pressed=${s ? "true" : "false"}
            title=${e("viewCovers")}
            aria-label=${e("viewCovers")}
            @click=${() => this._setView("grid")}
          >
            ▦
          </button>
          <button
            type="button"
            id="view-list"
            aria-pressed=${s ? "false" : "true"}
            title=${e("viewList")}
            aria-label=${e("viewList")}
            @click=${() => this._setView("list")}
          >
            ☰
          </button>
        </span>
      </div>
      <div id="filters-panel" class="filters-panel" ?hidden=${!this._filtersOpen}>${this._renderFilters()}</div>
      ${t.length ? n`<div class="chosen">
            ${t.map(
      (i) => n`<button
                type="button"
                class="active-chip"
                data-filter=${i.name}
                data-value=${String(i.value)}
                title=${e("removeFilter")}
                @click=${() => this._removeFilter(i.name, i.value)}
              >
                ${i.label} ×
              </button>`
    )}
          </div>` : c}
      <p class="count">${this._total} ${e("records")}</p>
      ${this._records.length === 0 ? n`<p>${e("noRecords")}</p>` : n`<ul class="records ${s ? "grid" : "list"}">
            ${this._records.map((i) => s ? this._renderCell(i) : this._renderRow(i))}
          </ul>`}
      <div class="pager">
        <button ?disabled=${this._offset === 0} @click=${() => this._page(-D)}>${e("previous")}</button>
        <button ?disabled=${this._offset + D >= this._total} @click=${() => this._page(D)}>
          ${e("next")}
        </button>
      </div>
    `;
  }
  _renderCell(e) {
    const t = e.cover_url ?? e.thumb_url;
    return n`<li
      class="record-row cell"
      data-key=${e.key}
      role="button"
      tabindex="0"
      @click=${() => this._openRecord(e.key)}
      @keydown=${this._openOnKey(e.key)}
    >
      <div class="cover">
        ${t ? n`<img src=${t} loading="lazy" alt="" />` : c}
        ${e.trigram ? n`<span class="tri">${e.trigram}</span>` : c}
      </div>
      <strong class="t" title=${e.title}>${e.title}</strong>
      <span class="a">${e.artist} · ${e.year || this.t("none")}</span>
    </li>`;
  }
  _renderRow(e) {
    return n`<li
      class="record-row"
      data-key=${e.key}
      role="button"
      tabindex="0"
      @click=${() => this._openRecord(e.key)}
      @keydown=${this._openOnKey(e.key)}
    >
      ${e.thumb_url ? n`<img class="thumb" src=${e.thumb_url} loading="lazy" alt="" />` : n`<div class="thumb"></div>`}
      <div class="meta">
        <strong class="title">${e.title}</strong>
        ${Y(e, this.hass.language, this._cardText())}
      </div>
      <span class="chip">${e.play_count}</span>
    </li>`;
  }
  /** What is ticked, value by value, to show it as chips that can be removed one at a time. */
  _chosenFilters() {
    const e = this._filters, t = new Map(this._facets.owners.map((i) => [i.value, i.label])), s = [];
    for (const i of e.genres ?? []) s.push({ name: "genres", value: i, label: this._genreName(i) });
    for (const i of e.styles ?? []) s.push({ name: "styles", value: i, label: i });
    for (const i of e.owners ?? []) s.push({ name: "owners", value: i, label: t.get(i) ?? i });
    for (const i of e.formats ?? []) s.push({ name: "formats", value: i, label: i });
    for (const i of e.decades ?? []) s.push({ name: "decades", value: i, label: i === 0 ? this.t("noYear") : `${i}s` });
    return s;
  }
  _removeFilter(e, t) {
    const s = this._filters[e] ?? [];
    this._setFilters({ [e]: s.filter((i) => i !== t) });
  }
  _setQuery(e) {
    this._query = e, this._offset = 0, this._run(() => this._loadRecords());
  }
  /** A field with a button that empties it in one tap, shown only when there is something to empty. */
  _clearable(e, t, s, i, a) {
    const r = () => {
      var d;
      return (d = this.renderRoot.querySelector(`#${a}`)) == null ? void 0 : d.focus();
    };
    return n`<span class="clearable">
      ${i}
      ${t ? n`<button
            type="button"
            id=${e}
            class="clear-input"
            aria-label=${this.t("erase")}
            title=${this.t("erase")}
            @click=${() => {
      s(), this.updateComplete.then(r);
    }}
          >
            ×
          </button>` : c}
    </span>`;
  }
  /** The same filters on every tab: genres, styles, owners (when there are several), decades. */
  _renderFilters() {
    var d;
    const e = this.t, t = this._filters, s = this._facets, i = { searchLabel: e("filterSearch"), clearLabel: e("clearSelection"), emptyLabel: e("noChoice") }, a = (l, h, m) => n`
      <vl-multiselect
        data-filter=${l}
        .label=${e(h)}
        .options=${m}
        .selected=${t[l] ?? []}
        .searchLabel=${i.searchLabel}
        .eraseLabel=${e("erase")}
        .clearLabel=${i.clearLabel}
        .emptyLabel=${i.emptyLabel}
        @change=${(p) => this._setFilters({ [l]: p.detail })}
      ></vl-multiselect>`, r = Object.values(t).some((l) => l && l.length > 0);
    return n`
      <div class="filters">
        ${a("genres", "genres", s.genres.map((l) => ({ value: l.value, label: this._genreName(l.value), count: l.count })))}
        ${a("styles", "styles", s.styles.map((l) => ({ value: l.value, label: l.value, count: l.count })))}
        ${s.owners.length > 1 ? a("owners", "owners", s.owners) : c}
        ${(((d = s.formats) == null ? void 0 : d.length) ?? 0) > 1 ? a("formats", "formats", s.formats.map((l) => ({ value: l.value, label: l.value, count: l.count }))) : c}
        ${r ? n`<button type="button" id="clear-filters" @click=${this._clearFilters}>${e("clearFilters")}</button>` : c}
      </div>
      ${s.decades.length > 1 ? n`<div class="decades" role="group" aria-label=${e("decades")}>
            ${s.decades.map((l) => {
      const h = (t.decades ?? []).includes(l.value);
      return n`<button
                type="button"
                class="decade-chip ${h ? "on" : ""}"
                data-decade=${l.value}
                aria-pressed=${h ? "true" : "false"}
                @click=${() => this._toggleDecade(l.value)}
              >
                ${l.value === 0 ? e("noYear") : `${l.value}s`} <small>${l.count}</small>
              </button>`;
    })}
          </div>` : c}
    `;
  }
  _page(e) {
    this._offset = Math.max(0, this._offset + e), this._run(() => this._loadRecords());
  }
  _gradeOptions(e, t) {
    return n`<option value=""></option>${e.map(
      (s) => n`<option value=${s} ?selected=${s === t}>${s}</option>`
    )}`;
  }
  _renderDetail(e) {
    const t = this.t;
    return n`<dialog
      class="sheet-dialog"
      aria-label=${e.title}
      @cancel=${(s) => s.preventDefault()}
      @click=${(s) => {
      s.target === s.currentTarget && this._closeRecord();
    }}
    >
      <div class="sheet">
        <button id="close-sheet" class="close" aria-label=${t("close")} title=${t("close")} @click=${() => this._closeRecord()}>
          ×
        </button>
        ${e.cover_url ? n`<img class="cover" src=${e.cover_url} alt="" />` : c}
        <section class="detail">
          <div>
            <h2>${e.title}</h2>
            ${Y(e, this.hass.language, this._cardText())}
            <label>${t("playedAt")}<input id="played-at" type="datetime-local" /></label>
            <button
              id="was-played"
              class="secondary"
              @click=${() => {
      var i;
      const s = (i = this._q("#played-at")) == null ? void 0 : i.value;
      this._wasPlayed(e.key, s ? new Date(s).toISOString() : void 0);
    }}
            >
              ${t("markPlayed")}
            </button>
          </div>
        </section>
        <dl>
          ${e.labels.length ? n`<dt>${t("label")}</dt><dd>${e.labels.join(", ")}</dd>` : c}
          <dt>${t("plays")}</dt><dd>${e.play_count}</dd>
          <dt>${t("mediaCondition")}</dt><dd>${e.media_condition ?? t("none")}</dd>
          <dt>${t("sleeveCondition")}</dt><dd>${e.sleeve_condition ?? t("none")}</dd>
          <dt>${t("notes")}</dt><dd>${e.notes || t("none")}</dd>
        </dl>
        ${this.admin ? n`<details class="edit">
              <summary>${t("edit")}</summary>
              <form id="edit" @submit=${this._saveRecord}>
                <label>${t("mediaCondition")}
                  <select name="media_condition">${this._gradeOptions(ve, e.media_condition)}</select>
                </label>
                <label>${t("sleeveCondition")}
                  <select name="sleeve_condition">${this._gradeOptions(He, e.sleeve_condition)}</select>
                </label>
                <label>${t("notes")}<textarea name="notes" .value=${e.notes}></textarea></label>
                <button type="submit">${t("save")}</button>
                <button type="button" class="danger" id="remove-record" @click=${() => this._removeRecord(e.key)}>
                  ${t("remove")}
                </button>
              </form>
              ${this._renderOverride(e)} ${e.sort_key ? this._renderSortEditor(e) : c}
            </details>` : c}
        <h3>${t("plays")}</h3>
        <ul class="plays">
          ${this._plays.map(
      (s) => n`<li>
              ${new Date(s.played_at).toLocaleString(this.hass.language)}
              <button class="delete-play" @click=${() => this._deletePlay(s.id, e.key)}>${t("deletePlay")}</button>
            </li>`
    )}
        </ul>
      </div>
    </dialog>`;
  }
  /** A modal dialog goes in the browser's top layer: nothing in Home Assistant can clip or cover it. */
  updated() {
    const e = this.renderRoot.querySelector("dialog.sheet-dialog");
    !e || e.open || (typeof e.showModal == "function" ? e.showModal() : e.setAttribute("open", ""));
  }
  _renderOverride(e) {
    return n`<label class="override">${this.t("familyOverride")}
      <select id="family-override" @change=${this._setOverride}>
        <option value="" ?selected=${!e.family_override}>${this.t("familyAuto")}</option>
        ${this._choices.filter((t) => t.enabled || t.id === e.family_override).map(
      (t) => n`<option value=${t.id} ?selected=${t.id === e.family_override}>${this._familyLabel(t)}</option>`
    )}
      </select>
    </label>`;
  }
  _renderSortEditor(e) {
    const t = this.t;
    return n`<form class="sort-editor" @submit=${(s) => this._saveSort(s, e)}>
      <h3>${t("sortedUnder")}</h3>
      <p><small>${t("sortHelp")}</small></p>
      <label>${t("sortName")}
        <input id="sort-name" name="name" .value=${e.sort_name ?? ""} />
      </label>
      <label>${t("sortTrigram")}
        <input id="sort-trigram" name="trigram" maxlength="3" size="4" .value=${e.trigram ?? ""} />
      </label>
      <button type="submit" id="sort-save">${t("sortSave")}</button>
      ${e.sort_overridden ? n`<button type="button" id="sort-reset" @click=${() => this._correctSort(e, e.sort_key, null, null)}>
            ${t("sortReset")}
          </button>` : c}
    </form>`;
  }
  async _saveSort(e, t) {
    e.preventDefault();
    const s = e.target, i = s.querySelector("#sort-name").value.trim(), a = s.querySelector("#sort-trigram").value.trim(), r = i !== (t.sort_name ?? ""), d = a.toUpperCase() !== (t.trigram ?? "");
    await this._correctSort(
      t,
      t.sort_key,
      r ? i : null,
      d ? a.toUpperCase() : null
    );
  }
  async _correctSort(e, t, s, i) {
    await this._run(async () => {
      await this.api.setSortOverride(t, s, i), e && await this._openRecord(e.key), this._showArtists && (this._sortArtists = (await this.api.sortArtists()).artists), this._tab === "shelving" && await this._loadShelving();
    });
  }
  async _toggleArtists() {
    this._showArtists = !this._showArtists, this._showArtists && await this._run(async () => {
      this._sortArtists = (await this.api.sortArtists()).artists;
    });
  }
  _renderArtists() {
    const e = this.t;
    return n`<section id="artists" class="artists">
      <p><small>${e("artistsHelp")}</small></p>
      ${this._sortArtists.map(
      (t) => n`<div class="artist-row ${t.overridden ? "corrected" : ""}" data-key=${t.key}>
          <input
            class="artist-trigram"
            maxlength="3"
            size="4"
            aria-label=${e("sortTrigram")}
            .value=${t.trigram}
            ?disabled=${!this.admin}
            @change=${(s) => this._correctSort(null, t.key, null, s.target.value.trim().toUpperCase() || null)}
          />
          <span class="artist-name">${t.artist}</span>
          <small>${t.name !== t.artist ? `→ ${t.name} · ` : ""}${t.records} ${e("artistRecords")}</small>
          ${this.admin && t.overridden ? n`<button class="artist-reset" @click=${() => this._correctSort(null, t.key, null, null)}>
                ${e("sortReset")}
              </button>` : c}
        </div>`
    )}
    </section>`;
  }
  async _deletePlay(e, t) {
    await this._run(async () => {
      await this.api.deletePlay(e), await this._openRecord(t);
    });
  }
  _renderPick() {
    const e = this.t, t = this._picked, s = this._filters, i = Object.values(s).reduce((a, r) => a + ((r == null ? void 0 : r.length) ?? 0), 0) + (this._notPlayedDays ? 1 : 0);
    return n`
      <div class="pickcard card">
        ${t ? n`<section class="picked">
              ${We({
      record: t,
      played: this._pickedPlayed,
      language: this.hass.language,
      text: this._cardText(),
      onOpen: () => this._openRecord(t.key)
    })}
            </section>` : c}
        <div class="actions pick-actions">
          <button id="pick" class="primary" @click=${() => this._pick(!1)}>
            ${t && !this._lastRediscovery ? e("reroll") : e("pick")}
          </button>
          <button id="rediscover" class="primary" @click=${() => this._pick(!0)}>
            ${t && this._lastRediscovery ? e("rediscoverAgain") : e("rediscover")}
          </button>
          ${t ? n`<button
                id="picked-was-played"
                class="secondary"
                ?disabled=${this._pickedPlayed}
                @click=${() => this._wasPlayed(t.key)}
              >
                ${this._pickedPlayed ? e("played") : e("markPlayed")}
              </button>` : c}
        </div>
      </div>
      <details class="refine">
        <summary class="pill">
          ${e("refine")}${i ? n` <span class="filters-count">${i}</span>` : c}
        </summary>
        ${this._renderFilters()}
        <div class="filters">
          ${this._clearable(
      "clear-days",
      this._notPlayedDays,
      () => this._notPlayedDays = "",
      n`<input
              id="pick-days"
              type="number"
              min="0"
              placeholder=${e("notPlayedDays")}
              .value=${this._notPlayedDays}
              @input=${(a) => this._notPlayedDays = a.target.value}
              @change=${(a) => this._notPlayedDays = a.target.value}
            />`,
      "pick-days"
    )}
        </div>
      </details>
    `;
  }
  _renderShelving() {
    var r, d;
    const e = this.t, t = this._scopes.find((l) => l.key === this._scope), s = ((r = this._shelving) == null ? void 0 : r.mode) ?? (t == null ? void 0 : t.shelving_mode) ?? "artist", i = (l) => e(`mode${l[0].toUpperCase()}${l.slice(1)}`), a = this.admin ? n`<details class="settings">
          <summary class="pill">${e("settings")}</summary>
          ${this._renderRayons(s)} ${this._renderFamilies()}
        </details>` : c;
    return n`
      <div class="modes">
        <span class="seg" role="group" aria-label=${e("shelvingMode")}>
          ${ze.map(
      (l) => n`<button
              type="button"
              data-mode=${l}
              aria-pressed=${l === s ? "true" : "false"}
              ?disabled=${!this.admin && !this._allTogether}
              @click=${() => this._setMode(l)}
            >
              ${i(l)}
            </button>`
    )}
        </span>
        <span class="modes-extra">
          ${this._scopes.length > 1 ? n`<label class="all inline">
                <input id="all-accounts" type="checkbox" .checked=${this._allTogether} @change=${this._toggleAll} />
                ${e("allAccounts")}
              </label>` : c}
          <button id="artists-toggle" class="pill" aria-pressed=${this._showArtists} @click=${this._toggleArtists}>
            ${e("artistsTitle")}
          </button>
        </span>
      </div>
      ${a} ${this._showArtists ? this._renderArtists() : c}
      ${this._showArtists ? c : (((d = this._shelving) == null ? void 0 : d.sections) ?? []).map(
      (l, h, m) => {
        var p;
        return n`${l.format && l.format !== ((p = m[h - 1]) == null ? void 0 : p.format) ? n`<h2 class="format-head">
                    ${l.format}
                    (${m.filter((u) => u.format === l.format).reduce((u, f) => u + f.count, 0)})
                  </h2>` : c}<details class="shelf" ?open=${h === 0}>
              <summary>
                <h3>
                  ${l.label}
                  <small>(${l.count} · ${l.first_rank}–${l.last_rank}${l.span && l.count >= 8 ? n` · ${l.span}` : c})</small>
                </h3>
                <span class="chev" aria-hidden="true">›</span>
              </summary>
              <ol start=${l.first_rank}>
                ${l.records.map(
          (u) => n`<li
                    class="shelf-record"
                    data-key=${u.key}
                    role="button"
                    tabindex="0"
                    @click=${() => this._openRecord(u.key)}
                    @keydown=${this._openOnKey(u.key)}
                  >
                    <span class="trigram">${u.trigram ?? ""}</span>
                    <span class="what">${u.title} — ${u.artist}${this._allTogether ? n` <small>(${this._accountName(u.account_id)})</small>` : c}</span>
                    <span class="rank">${u.rank}</span>
                  </li>`
        )}
              </ol>
            </details>`;
      }
    )}
    `;
  }
  _renderRayons(e) {
    const t = this._families;
    if (!this.admin || e !== "genre" || !t || t.preset === "custom") return c;
    const s = this.t, i = t.families.filter((r) => r.optional), a = i.filter((r) => r.enabled).length;
    return n`
      <div class="actions">
        <button id="rayons-toggle" @click=${() => this._showRayons = !this._showRayons}>
          ${s("rayonsTitle")} (${a}/${i.length})
        </button>
      </div>
      ${this._showRayons ? n`<section id="rayons" class="rayons">
            <p><small>${s("rayonsHelp")}</small></p>
            ${i.map(
      (r) => n`<label class="rayon inline">
                <input
                  type="checkbox"
                  data-rayon=${r.id}
                  .checked=${r.enabled}
                  @change=${(d) => this._setRayon(r.id, d.target.checked)}
                />
                ${this._familyLabel(r)} <small>(${r.count ?? 0} ${s("familyRecords")})</small>
              </label>`
    )}
          </section>` : c}
    `;
  }
  _renderFamilies() {
    const e = this.t, t = this._families, s = n`<button id="families-toggle" @click=${() => this._toggleFamilies()}>
      ${e("familiesToggle")}
    </button>`;
    return !t || !this._editing ? n`<div class="actions">${s}</div>` : n`
      <div class="actions">${s}</div>
      <section id="families" class="families">
        <h3>${e("familiesTitle")}</h3>
        <p><small>${e("familiesHelp")}</small></p>
        <div class="actions">
          <button id="preset-reset" @click=${() => this._resetShelves()}>${e("resetShelves")}</button>
        </div>
        ${this._draft.map(
      (i, a) => n`<div class="family" data-family=${i.id}>
            <label class="inline">
              <input
                class="f-enabled"
                type="checkbox"
                .checked=${i.enabled}
                @change=${(r) => this._patchFamily(i.id, { enabled: r.target.checked })}
              />
              ${e("familyEnabled")}
            </label>
            <label>${e("familyName")}
              <input
                class="f-name"
                .value=${this._familyLabel(i)}
                @change=${(r) => this._renameFamily(i, r.target.value)}
              />
            </label>
            <label>${e("familyPriority")}
              <input
                class="f-priority"
                type="number"
                .value=${String(i.priority)}
                @change=${(r) => this._patchFamily(i.id, { priority: Number(r.target.value) })}
              />
            </label>
            <fieldset class="genres">
              <legend>${e("familyGenres")}</legend>
              ${t.discogs_genres.map(
        (r) => n`<label class="inline">
                  <input
                    type="checkbox"
                    class="f-genre"
                    data-genre=${r}
                    .checked=${i.genres.includes(r)}
                    @change=${(d) => this._toggleGenre(i.id, r, d.target.checked)}
                  />
                  ${this._genreName(r)}
                </label>`
      )}
            </fieldset>
            <label>${e("familyStyles")}
              <textarea
                class="f-styles"
                .value=${i.styles.join(", ")}
                @change=${(r) => this._patchFamily(i.id, {
        styles: r.target.value.split(",").map((d) => d.trim()).filter(Boolean)
      })}
              ></textarea>
            </label>
            <small>${i.count ?? 0} ${e("familyRecords")}</small>
            <div class="actions">
              <button class="f-up" ?disabled=${a === 0} @click=${() => this._moveFamily(i.id, -1)}>${e("familyUp")}</button>
              <button class="f-down" ?disabled=${a === this._draft.length - 1} @click=${() => this._moveFamily(i.id, 1)}>${e("familyDown")}</button>
              <button class="f-delete danger" @click=${() => this._draft = this._draft.filter((r) => r.id !== i.id)}>${e("familyDelete")}</button>
            </div>
          </div>`
    )}
        <div class="actions">
          <button id="family-add" @click=${() => this._addFamily()}>${e("familyAdd")}</button>
          <button id="families-save" @click=${() => this._saveFamilies()}>${e("familiesSave")}</button>
        </div>
        ${this._unclassified().length ? n`<h4>${e("familiesUnclassified")}</h4>
              <ul class="unclassified">
                ${this._unclassified().map(
      (i) => n`<li data-style=${i.style}>
                    ${i.style} <small>(${i.count})</small>
                    <select @change=${(a) => this._fileStyle(i.style, a.target.value)}>
                      <option value="">${e("familiesAddTo")}</option>
                      ${this._draft.map((a) => n`<option value=${a.id}>${this._familyLabel(a)}</option>`)}
                    </select>
                  </li>`
    )}
              </ul>` : c}
      </section>
    `;
  }
  _renderStats() {
    const e = this.t, t = this._stats;
    if (!t) return c;
    const s = (a, r) => n`
      <section>
        <h3>${e(a)}</h3>
        <ol>${r.map((d) => n`<li>${d.name} <small>(${d.plays})</small></li>`)}</ol>
      </section>
    `, i = (a, r, d) => n`<div class="figure"><dd id=${d ?? c}>${r}</dd><dt>${e(a)}</dt></div>`;
    return n`
      <dl class="figures">
        ${i("statsRecords", t.records, "stat-records")} ${i("statsNever", `${t.never_played_share} %`)}
        ${i("statsWeek", t.plays_week)} ${i("statsMonth", t.plays_month)}
        ${i("statsYear", t.plays_year)} ${i("statsTotal", t.plays_total)}
      </dl>
      <div class="tops">
        ${s("topRecords", t.top_records)} ${s("topArtists", t.top_artists)} ${s("topGenres", t.top_genres)}
      </div>
    `;
  }
};
U.properties = {
  hass: { attribute: !1 },
  narrow: { type: Boolean },
  panel: { attribute: !1 },
  _scopes: { state: !0 },
  _scope: { state: !0 },
  _tab: { state: !0 },
  _records: { state: !0 },
  _total: { state: !0 },
  _offset: { state: !0 },
  _query: { state: !0 },
  _selected: { state: !0 },
  _plays: { state: !0 },
  _picked: { state: !0 },
  _filters: { state: !0 },
  _facets: { state: !0 },
  _notPlayedDays: { state: !0 },
  _lastRediscovery: { state: !0 },
  _pickedPlayed: { state: !0 },
  _shelving: { state: !0 },
  _allTogether: { state: !0 },
  _families: { state: !0 },
  _choices: { state: !0 },
  _editing: { state: !0 },
  _view: { state: !0 },
  _filtersOpen: { state: !0 },
  _showRayons: { state: !0 },
  _showArtists: { state: !0 },
  _sortArtists: { state: !0 },
  _draft: { state: !0 },
  _stats: { state: !0 },
  _message: { state: !0 },
  _error: { state: !0 }
}, U.styles = Q`
    :host { display: block; padding: 16px; color: var(--primary-text-color); font-family: var(--paper-font-body1_-_font-family, sans-serif); }
    .page { max-width: 1100px; margin: 0 auto; }
    .muted { color: var(--secondary-text-color); }

    /* header and tabs: text and an underline, no filled buttons */
    header { display: flex; align-items: center; gap: 16px; justify-content: space-between; }
    header h1 { margin: 0 0 4px; font-size: 1.4em; font-weight: 500; }
    nav { display: flex; gap: 22px; flex-wrap: wrap; margin: 4px 0 16px; border-bottom: 1px solid var(--divider-color, #ddd); }
    button.tab { background: none; border: 0; border-bottom: 2px solid transparent; border-radius: 0; padding: 10px 0 8px; color: var(--secondary-text-color); }
    button.tab:hover { color: var(--primary-text-color); }
    button.tab.active { background: none; color: var(--primary-text-color); border-bottom-color: var(--primary-color); font-weight: 600; }
    button.tab:hover:not(:disabled) { border-color: transparent; }
    button.tab.active:hover:not(:disabled) { border-bottom-color: var(--primary-color); }

    /* controls */
    button, select, input, textarea { font: inherit; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; }
    button { cursor: pointer; }
    button:hover:not(:disabled) { border-color: var(--secondary-text-color); }
    button:focus-visible, li[role="button"]:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    button.primary { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
    button.danger { color: var(--error-color, #b00020); }
    button.pill { border-radius: 999px; padding: 8px 16px; }
    .filters-count { display: inline-grid; place-items: center; min-width: 18px; height: 18px; padding: 0 5px; margin-left: 4px; border-radius: 999px; background: var(--primary-color); color: var(--text-primary-color, #fff); font-size: 0.75em; }
    .seg { display: inline-flex; border: 1px solid var(--divider-color, #ccc); border-radius: 999px; overflow: hidden; background: var(--card-background-color, #fff); }
    .seg button { border: 0; border-radius: 0; background: none; padding: 8px 14px; color: var(--secondary-text-color); }
    .seg button[aria-pressed="true"] { color: var(--primary-text-color); background: color-mix(in srgb, var(--primary-color) 18%, transparent); font-weight: 600; }

    /* toolbar and filters */
    .tools { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin: 0 0 10px; }
    .tools .clearable { flex: 1 1 140px; min-width: 0; }
    .tools .clearable input { border-radius: 999px; padding-left: 16px; }
    .filters, .actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0; }
    .filters input { flex: 1 1 160px; }
    .filters-panel { border: 1px solid var(--divider-color, #ddd); border-radius: 12px; padding: 12px; margin: 0 0 10px; background: var(--card-background-color, #fff); }
    .filters-panel[hidden] { display: none; }
    .filters-panel .filters, .filters-panel .decades { margin: 0 0 8px; }
    .chosen { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 8px; }
    button.active-chip { border: 0; border-radius: 999px; padding: 4px 12px; background: color-mix(in srgb, var(--primary-color) 16%, transparent); }
    .clearable { position: relative; flex: 1 1 160px; display: flex; }
    .clearable input { flex: 1; min-width: 0; padding-right: 34px; }
    button.clear-input { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); padding: 0 8px; border: none; background: none; font-size: 1.3em; line-height: 1.6; color: var(--secondary-text-color); }
    .decades { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
    button.decade-chip { border-radius: 999px; padding: 4px 12px; }
    button.decade-chip.on { background: var(--primary-color); color: var(--text-primary-color, #fff); border-color: var(--primary-color); }
    button.decade-chip small { opacity: 0.7; }
    .count { margin: 4px 0 12px; color: var(--secondary-text-color); }

    /* place and trigram */
    .place { display: inline-block; margin-top: 2px; padding: 2px 10px; border-radius: 999px; background: var(--secondary-background-color, #eee); font-size: 0.9em; }
    .trigram { font-family: monospace; font-weight: 600; letter-spacing: 0.05em; }

    /* the wall of covers */
    ul.records { list-style: none; padding: 0; margin: 0; }
    ul.records.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(138px, 1fr)); gap: 18px 14px; }
    li.cell { display: block; min-width: 0; cursor: pointer; }
    li.cell .cover { position: relative; aspect-ratio: 1; border-radius: 6px; overflow: hidden; background: var(--secondary-background-color, #eee); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25); transition: transform 0.15s, box-shadow 0.15s; }
    li.cell:hover .cover, li.cell:focus-visible .cover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35); }
    li.cell .cover img { display: block; width: 100%; height: 100%; object-fit: cover; }
    li.cell .tri { position: absolute; left: 6px; bottom: 6px; padding: 4px 6px; border-radius: 4px; background: rgba(0, 0, 0, 0.65); color: #fff; font: 600 11px/1 monospace; letter-spacing: 0.06em; }
    li.cell .t, li.cell .a { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    li.cell .t { margin-top: 8px; font-weight: 600; }
    li.cell .a { color: var(--secondary-text-color); font-size: 0.9em; }
    @media (prefers-reduced-motion: reduce) { li.cell .cover { transition: none; } }

    /* the list */
    li.record-row:not(.cell), li.result-row { display: flex; gap: 12px; align-items: center; padding: 8px 4px; border-bottom: 1px solid var(--divider-color, #ddd); cursor: pointer; }
    li.record-row:not(.cell):hover { background: color-mix(in srgb, var(--primary-text-color) 5%, transparent); }
    li.record-row .meta { min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; flex: 1; }
    .format-head { font-size: 1.05em; margin: 18px 0 6px; padding-bottom: 4px; border-bottom: 1px solid var(--divider-color, #ccc); }
    li.record-row .record-lines p { font-size: 0.9em; }
    .thumb { width: 48px; height: 48px; object-fit: cover; border-radius: 4px; background: var(--secondary-background-color, #eee); flex: none; }
    .chip { background: var(--secondary-background-color, #eee); border-radius: 12px; padding: 2px 10px; }
    li.shelf-record { cursor: pointer; }
    li.shelf-record:hover, li.shelf-record:focus { background: var(--secondary-background-color, #eee); }

    /* the record, in a pop-in */
    dialog.sheet-dialog { padding: 0; border: none; border-radius: 16px; width: min(94vw, 460px); max-height: 92vh; overflow: auto; background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45); }
    dialog.sheet-dialog::backdrop { background: rgba(0, 0, 0, 0.6); }
    .sheet { position: relative; padding: 16px 20px 20px; }
    .sheet img.cover { display: block; width: min(100%, 320px); height: auto; margin: 0 auto 14px; border-radius: 10px; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35); }
    .sheet h2 { margin: 0 0 4px; font-size: 1.3em; font-weight: 500; overflow-wrap: anywhere; }
    .sheet p { margin: 2px 0; overflow-wrap: anywhere; }
    .sheet dl { display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; margin: 14px 0 0; }
    .sheet dt { color: var(--secondary-text-color); }
    .sheet dd { margin: 0; overflow-wrap: anywhere; white-space: pre-line; }
    .sheet h3 { margin: 16px 0 6px; font-size: 1em; }
    .sheet ul.plays { list-style: none; padding: 0; margin: 0; }
    .sheet ul.plays li { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 4px 0; border-bottom: 1px solid var(--divider-color, #ddd); }
    button.close { position: absolute; top: 12px; right: 12px; z-index: 1; width: 36px; height: 36px; padding: 0; border-radius: 50%; font-size: 1.4em; line-height: 1; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4); }
    .detail { display: flex; gap: 16px; flex-wrap: wrap; margin: 4px 0; }
    .detail > div { min-width: 0; flex: 1; }
    .detail label { margin: 8px 0 4px; }
    details.edit { margin-top: 14px; border-top: 1px dashed var(--divider-color, #ccc); padding-top: 10px; }
    details.edit > summary { cursor: pointer; font-weight: 600; padding: 4px 0; }
    .sort-editor { margin: 12px 0; }
    .sort-editor label { display: block; margin: 8px 0; }

    /* shelving */
    .modes { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin: 0 0 12px; }
    .modes-extra { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
    .seg button:disabled { opacity: 0.6; cursor: default; }
    details.settings { margin: 0 0 12px; }
    details.settings > summary { display: inline-block; cursor: pointer; list-style: none; border: 1px solid var(--divider-color, #ccc); border-radius: 999px; padding: 8px 16px; background: var(--card-background-color, #fff); }
    details.settings > summary:hover { border-color: var(--secondary-text-color); }
    details.settings > summary::-webkit-details-marker { display: none; }
    details.settings[open] > summary { margin-bottom: 8px; }
    details.shelf { border-top: 1px solid var(--divider-color, #ddd); }
    details.shelf > summary { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 4px; cursor: pointer; list-style: none; }
    details.shelf > summary::-webkit-details-marker { display: none; }
    details.shelf h3 { margin: 0; font-size: 1.15em; font-weight: 600; }
    details.shelf h3 small { font-weight: 400; color: var(--secondary-text-color); font-size: 0.75em; margin-left: 6px; }
    details.shelf .chev { color: var(--secondary-text-color); transition: transform 0.15s; }
    details.shelf[open] .chev { transform: rotate(90deg); }
    details.shelf ol { list-style: none; margin: 0; padding: 0 4px 10px; }
    li.shelf-record { display: grid; grid-template-columns: 3.2em 1fr auto; gap: 12px; align-items: baseline; padding: 6px 8px; border-radius: 6px; }
    li.shelf-record .what { min-width: 0; overflow-wrap: anywhere; }
    li.shelf-record .rank { color: var(--secondary-text-color); font-size: 0.85em; }
    @media (prefers-reduced-motion: reduce) { details.shelf .chev { transition: none; } }

    /* the pick: the same card as on the dashboard */
    ${Ke}
    .pickcard.card { border: 1px solid var(--divider-color, #ddd); border-radius: 14px; padding: 16px; margin: 0 0 14px; background: var(--card-background-color, #fff); }
    .pick-actions { margin-top: 16px; }
    .pick-actions button { flex: 1 1 140px; padding: 10px 14px; border-radius: 10px; }
    button.secondary { background: transparent; color: var(--primary-text-color); border-color: var(--divider-color, #727272); }
    button.secondary:disabled { opacity: 0.7; }
    button:disabled { cursor: default; }
    details.refine > summary { display: inline-block; cursor: pointer; list-style: none; border: 1px solid var(--divider-color, #ccc); border-radius: 999px; padding: 8px 16px; background: var(--card-background-color, #fff); }
    details.refine > summary::-webkit-details-marker { display: none; }
    details.refine > summary:hover { border-color: var(--secondary-text-color); }
    details.refine[open] > summary { margin-bottom: 10px; }

    form { display: grid; gap: 8px; max-width: 480px; }
    label { display: grid; gap: 4px; }
    .artist-row { display: flex; gap: 8px; align-items: center; padding: 4px 0; flex-wrap: wrap; }
    .artist-row.corrected .artist-trigram { border-color: var(--primary-color, #03a9f4); }
    .artist-trigram { font-family: monospace; font-weight: 600; text-transform: uppercase; width: 4em; }
    .family { border: 1px solid var(--divider-color, #ccc); border-radius: 8px; padding: 8px; margin: 8px 0; display: grid; gap: 6px; }
    fieldset.genres { display: flex; flex-wrap: wrap; gap: 4px 14px; border: 1px solid var(--divider-color, #ccc); border-radius: 8px; }
    label.inline { display: flex; align-items: center; gap: 6px; }
    .error { color: var(--error-color, #b00020); }
    .message { color: var(--success-color, #2e7d32); }
    .pager { display: flex; gap: 8px; margin-top: 16px; }
    .figures { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 16px; margin: 0 0 24px; }
    .figure { border-bottom: 1px solid var(--divider-color, #ddd); padding: 0 0 10px; }
    .figure dd { margin: 0; font-size: 1.8em; font-weight: 600; line-height: 1.2; }
    .figure dt { color: var(--secondary-text-color); font-size: 0.9em; }
    .tops { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 8px 32px; }
    .tops h3 { margin: 0 0 6px; font-size: 1em; }
    .tops ol { margin: 0; padding-left: 1.4em; }
    .tops li { padding: 2px 0; overflow-wrap: anywhere; }
    video { max-width: 100%; border-radius: 8px; }
  `;
let W = U;
customElements.get("vinyl-library-panel") || customElements.define("vinyl-library-panel", W);
