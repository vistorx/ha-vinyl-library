/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const O = globalThis, V = O.ShadowRoot && (O.ShadyCSS === void 0 || O.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, K = Symbol(), Q = /* @__PURE__ */ new WeakMap();
let de = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== K) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (V && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = Q.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && Q.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const ge = (o) => new de(typeof o == "string" ? o : o + "", void 0, K), pe = (o, ...e) => {
  const t = o.length === 1 ? o[0] : e.reduce((s, i, r) => s + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + o[r + 1], o[0]);
  return new de(t, o, K);
}, ve = (o, e) => {
  if (V) o.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), i = O.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = t.cssText, o.appendChild(s);
  }
}, Z = V ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return ge(t);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: be, defineProperty: we, getOwnPropertyDescriptor: Se, getOwnPropertyNames: xe, getOwnPropertySymbols: Ae, getPrototypeOf: ke } = Object, y = globalThis, X = y.trustedTypes, Ee = X ? X.emptyScript : "", F = y.reactiveElementPolyfillSupport, E = (o, e) => o, I = { toAttribute(o, e) {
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
} }, ue = (o, e) => !be(o, e), ee = { attribute: !0, type: String, converter: I, reflect: !1, useDefault: !1, hasChanged: ue };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), y.litPropertyMetadata ?? (y.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let w = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = ee) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(e, s, t);
      i !== void 0 && we(this.prototype, e, i);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: i, set: r } = Se(this.prototype, e) ?? { get() {
      return this[t];
    }, set(a) {
      this[t] = a;
    } };
    return { get: i, set(a) {
      const l = i == null ? void 0 : i.call(this);
      r == null || r.call(this, a), this.requestUpdate(e, l, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ee;
  }
  static _$Ei() {
    if (this.hasOwnProperty(E("elementProperties"))) return;
    const e = ke(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(E("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(E("properties"))) {
      const t = this.properties, s = [...xe(t), ...Ae(t)];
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
      for (const i of s) t.unshift(Z(i));
    } else e !== void 0 && t.push(Z(e));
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
    return ve(e, this.constructor.elementStyles), e;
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
    var r;
    const s = this.constructor.elementProperties.get(e), i = this.constructor._$Eu(e, s);
    if (i !== void 0 && s.reflect === !0) {
      const a = (((r = s.converter) == null ? void 0 : r.toAttribute) !== void 0 ? s.converter : I).toAttribute(t, s.type);
      this._$Em = e, a == null ? this.removeAttribute(i) : this.setAttribute(i, a), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var r, a;
    const s = this.constructor, i = s._$Eh.get(e);
    if (i !== void 0 && this._$Em !== i) {
      const l = s.getPropertyOptions(i), h = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((r = l.converter) == null ? void 0 : r.fromAttribute) !== void 0 ? l.converter : I;
      this._$Em = i;
      const d = h.fromAttribute(t, l.type);
      this[i] = d ?? ((a = this._$Ej) == null ? void 0 : a.get(i)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, i = !1, r) {
    var a;
    if (e !== void 0) {
      const l = this.constructor;
      if (i === !1 && (r = this[e]), s ?? (s = l.getPropertyOptions(e)), !((s.hasChanged ?? ue)(r, t) || s.useDefault && s.reflect && r === ((a = this._$Ej) == null ? void 0 : a.get(e)) && !this.hasAttribute(l._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: i, wrapped: r }, a) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), r !== !0 || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), i === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [r, a] of this._$Ep) this[r] = a;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [r, a] of i) {
        const { wrapped: l } = a, h = this[r];
        l !== !0 || this._$AL.has(r) || h === void 0 || this.C(r, void 0, a, h);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((i) => {
        var r;
        return (r = i.hostUpdate) == null ? void 0 : r.call(i);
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
w.elementStyles = [], w.shadowRootOptions = { mode: "open" }, w[E("elementProperties")] = /* @__PURE__ */ new Map(), w[E("finalized")] = /* @__PURE__ */ new Map(), F == null || F({ ReactiveElement: w }), (y.reactiveElementVersions ?? (y.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const R = globalThis, te = (o) => o, U = R.trustedTypes, se = U ? U.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, _e = "$lit$", f = `lit$${Math.random().toFixed(9).slice(2)}$`, me = "?" + f, Re = `<${me}>`, b = document, P = () => b.createComment(""), C = (o) => o === null || typeof o != "object" && typeof o != "function", J = Array.isArray, Pe = (o) => J(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", G = `[ 	
\f\r]`, k = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ie = /-->/g, ae = />/g, $ = RegExp(`>|${G}(?:([^\\s"'>=/]+)(${G}*=${G}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), re = /'/g, oe = /"/g, fe = /^(?:script|style|textarea|title)$/i, Ce = (o) => (e, ...t) => ({ _$litType$: o, strings: e, values: t }), n = Ce(1), x = Symbol.for("lit-noChange"), c = Symbol.for("lit-nothing"), le = /* @__PURE__ */ new WeakMap(), g = b.createTreeWalker(b, 129);
function ye(o, e) {
  if (!J(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return se !== void 0 ? se.createHTML(e) : e;
}
const Te = (o, e) => {
  const t = o.length - 1, s = [];
  let i, r = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", a = k;
  for (let l = 0; l < t; l++) {
    const h = o[l];
    let d, u, p = -1, _ = 0;
    for (; _ < h.length && (a.lastIndex = _, u = a.exec(h), u !== null); ) _ = a.lastIndex, a === k ? u[1] === "!--" ? a = ie : u[1] !== void 0 ? a = ae : u[2] !== void 0 ? (fe.test(u[2]) && (i = RegExp("</" + u[2], "g")), a = $) : u[3] !== void 0 && (a = $) : a === $ ? u[0] === ">" ? (a = i ?? k, p = -1) : u[1] === void 0 ? p = -2 : (p = a.lastIndex - u[2].length, d = u[1], a = u[3] === void 0 ? $ : u[3] === '"' ? oe : re) : a === oe || a === re ? a = $ : a === ie || a === ae ? a = k : (a = $, i = void 0);
    const m = a === $ && o[l + 1].startsWith("/>") ? " " : "";
    r += a === k ? h + Re : p >= 0 ? (s.push(d), h.slice(0, p) + _e + h.slice(p) + f + m) : h + f + (p === -2 ? l : m);
  }
  return [ye(o, r + (o[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class T {
  constructor({ strings: e, _$litType$: t }, s) {
    let i;
    this.parts = [];
    let r = 0, a = 0;
    const l = e.length - 1, h = this.parts, [d, u] = Te(e, t);
    if (this.el = T.createElement(d, s), g.currentNode = this.el.content, t === 2 || t === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (i = g.nextNode()) !== null && h.length < l; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const p of i.getAttributeNames()) if (p.endsWith(_e)) {
          const _ = u[a++], m = i.getAttribute(p).split(f), D = /([.?@])?(.*)/.exec(_);
          h.push({ type: 1, index: r, name: D[2], strings: m, ctor: D[1] === "." ? De : D[1] === "?" ? Me : D[1] === "@" ? Oe : q }), i.removeAttribute(p);
        } else p.startsWith(f) && (h.push({ type: 6, index: r }), i.removeAttribute(p));
        if (fe.test(i.tagName)) {
          const p = i.textContent.split(f), _ = p.length - 1;
          if (_ > 0) {
            i.textContent = U ? U.emptyScript : "";
            for (let m = 0; m < _; m++) i.append(p[m], P()), g.nextNode(), h.push({ type: 2, index: ++r });
            i.append(p[_], P());
          }
        }
      } else if (i.nodeType === 8) if (i.data === me) h.push({ type: 2, index: r });
      else {
        let p = -1;
        for (; (p = i.data.indexOf(f, p + 1)) !== -1; ) h.push({ type: 7, index: r }), p += f.length - 1;
      }
      r++;
    }
  }
  static createElement(e, t) {
    const s = b.createElement("template");
    return s.innerHTML = e, s;
  }
}
function A(o, e, t = o, s) {
  var a, l;
  if (e === x) return e;
  let i = s !== void 0 ? (a = t._$Co) == null ? void 0 : a[s] : t._$Cl;
  const r = C(e) ? void 0 : e._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== r && ((l = i == null ? void 0 : i._$AO) == null || l.call(i, !1), r === void 0 ? i = void 0 : (i = new r(o), i._$AT(o, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = i : t._$Cl = i), i !== void 0 && (e = A(o, i._$AS(o, e.values), i, s)), e;
}
class Ne {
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
    const { el: { content: t }, parts: s } = this._$AD, i = ((e == null ? void 0 : e.creationScope) ?? b).importNode(t, !0);
    g.currentNode = i;
    let r = g.nextNode(), a = 0, l = 0, h = s[0];
    for (; h !== void 0; ) {
      if (a === h.index) {
        let d;
        h.type === 2 ? d = new N(r, r.nextSibling, this, e) : h.type === 1 ? d = new h.ctor(r, h.name, h.strings, this, e) : h.type === 6 && (d = new Ue(r, this, e)), this._$AV.push(d), h = s[++l];
      }
      a !== (h == null ? void 0 : h.index) && (r = g.nextNode(), a++);
    }
    return g.currentNode = b, i;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class N {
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
    e = A(this, e, t), C(e) ? e === c || e == null || e === "" ? (this._$AH !== c && this._$AR(), this._$AH = c) : e !== this._$AH && e !== x && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Pe(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== c && C(this._$AH) ? this._$AA.nextSibling.data = e : this.T(b.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var r;
    const { values: t, _$litType$: s } = e, i = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = T.createElement(ye(s.h, s.h[0]), this.options)), s);
    if (((r = this._$AH) == null ? void 0 : r._$AD) === i) this._$AH.p(t);
    else {
      const a = new Ne(i, this), l = a.u(this.options);
      a.p(t), this.T(l), this._$AH = a;
    }
  }
  _$AC(e) {
    let t = le.get(e.strings);
    return t === void 0 && le.set(e.strings, t = new T(e)), t;
  }
  k(e) {
    J(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, i = 0;
    for (const r of e) i === t.length ? t.push(s = new N(this.O(P()), this.O(P()), this, this.options)) : s = t[i], s._$AI(r), i++;
    i < t.length && (this._$AR(s && s._$AB.nextSibling, i), t.length = i);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const i = te(e).nextSibling;
      te(e).remove(), e = i;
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
  constructor(e, t, s, i, r) {
    this.type = 1, this._$AH = c, this._$AN = void 0, this.element = e, this.name = t, this._$AM = i, this.options = r, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = c;
  }
  _$AI(e, t = this, s, i) {
    const r = this.strings;
    let a = !1;
    if (r === void 0) e = A(this, e, t, 0), a = !C(e) || e !== this._$AH && e !== x, a && (this._$AH = e);
    else {
      const l = e;
      let h, d;
      for (e = r[0], h = 0; h < r.length - 1; h++) d = A(this, l[s + h], t, h), d === x && (d = this._$AH[h]), a || (a = !C(d) || d !== this._$AH[h]), d === c ? e = c : e !== c && (e += (d ?? "") + r[h + 1]), this._$AH[h] = d;
    }
    a && !i && this.j(e);
  }
  j(e) {
    e === c ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class De extends q {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === c ? void 0 : e;
  }
}
class Me extends q {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== c);
  }
}
class Oe extends q {
  constructor(e, t, s, i, r) {
    super(e, t, s, i, r), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = A(this, e, t, 0) ?? c) === x) return;
    const s = this._$AH, i = e === c && s !== c || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, r = e !== c && (s === c || i);
    i && this.element.removeEventListener(this.name, this, s), r && this.element.addEventListener(this.name, this, e), this._$AH = e;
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
    A(this, e);
  }
}
const z = R.litHtmlPolyfillSupport;
z == null || z(T, N), (R.litHtmlVersions ?? (R.litHtmlVersions = [])).push("3.3.3");
const Le = (o, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let i = s._$litPart$;
  if (i === void 0) {
    const r = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = i = new N(e.insertBefore(P(), r), r, void 0, t ?? {});
  }
  return i._$AI(o), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const v = globalThis;
class S extends w {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Le(t, this.renderRoot, this.renderOptions);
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
    return x;
  }
}
var he;
S._$litElement$ = !0, S.finalized = !0, (he = v.litElementHydrateSupport) == null || he.call(v, { LitElement: S });
const j = v.litElementPolyfillSupport;
j == null || j({ LitElement: S });
(v.litElementVersions ?? (v.litElementVersions = [])).push("4.2.2");
const $e = [
  "Mint (M)",
  "Near Mint (NM or M-)",
  "Very Good Plus (VG+)",
  "Very Good (VG)",
  "Good Plus (G+)",
  "Good (G)",
  "Fair (F)",
  "Poor (P)"
], He = ["Generic", "No Cover", ...$e], qe = ["artist", "genre", "style", "year"];
class ne {
  constructor(e) {
    this.hass = e, this.scopes = () => this.call("scopes"), this.records = (t) => this.call("records", t), this.facets = (t) => this.call("facets", { scope: t }), this.record = (t) => this.call("record", { key: t }), this.plays = (t) => this.call("plays", { record: t }), this.pick = (t, s, i) => this.call("pick", { scope: t, rediscovery: i, ...s }), this.logPlay = (t, s) => this.call("log_play", { record: t, ...s && { timestamp: s } }), this.deletePlay = (t) => this.call("delete_play", { play_id: t }), this.stats = (t) => this.call("stats", { scope: t }), this.shelving = (t, s) => this.call("shelving", { scope: t, ...s && { mode: s } }), this.setRayon = (t, s) => this.call("set_rayon", { rayon: t, enabled: s }), this.families = () => this.call("families"), this.applyPreset = (t) => this.call("apply_preset", { preset: t }), this.setFamilies = (t) => this.call("set_families", { families: t }), this.setFamilyOverride = (t, s) => this.call("set_family_override", { record: t, family: s }), this.sortArtists = () => this.call("sort_artists"), this.setSortOverride = (t, s, i) => this.call("set_sort_override", { key: t, name: s, trigram: i }), this.setSetting = (t, s, i) => this.call("set_setting", { scope: t, name: s, value: i }), this.updateRecord = (t, s) => this.call("update_record", { record: t, ...s }), this.remove = (t) => this.call("remove_record", { record: t, confirm: !0 });
  }
  call(e, t = {}) {
    return this.hass.callWS({ type: `vinyl_library/${e}`, ...t });
  }
}
const Fe = {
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
  decades: "Decades",
  noYear: "No year",
  clearFilters: "Clear filters",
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
  wasPlayed: "Was played",
  deletePlay: "Delete",
  remove: "Remove from Discogs",
  confirmRemove: "Remove this record from Discogs? Its plays are kept.",
  back: "Back",
  pick: "Pick a record",
  reroll: "Pick another",
  rediscover: "Pick one to rediscover",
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
  decades: "Décennies",
  noYear: "Sans année",
  clearFilters: "Effacer les filtres",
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
  wasPlayed: "A été écouté",
  deletePlay: "Supprimer",
  remove: "Retirer de Discogs",
  confirmRemove: "Retirer ce disque de Discogs ? Ses écoutes sont conservées.",
  back: "Retour",
  pick: "Tirer un disque",
  reroll: "En tirer un autre",
  rediscover: "Tirer un disque à redécouvrir",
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
function ze(o) {
  const e = o != null && o.startsWith("fr") ? Ge : Fe;
  return (t) => e[t];
}
const je = 8, ce = (o) => o.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), L = class L extends S {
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
    var a, l;
    const e = (a = this.shadowRoot) == null ? void 0 : a.querySelector(".ms-panel");
    if (!e) return;
    e.style.left = "";
    const t = this.getRootNode(), s = (l = t instanceof ShadowRoot ? t.host : this.parentElement) == null ? void 0 : l.getBoundingClientRect();
    if (!s) return;
    const i = e.getBoundingClientRect(), r = Math.min(0, s.right - 8 - i.right);
    e.style.left = r ? `${Math.max(r, s.left - i.left)}px` : "";
  }
  render() {
    const e = this._all(), t = this._query ? e.filter((i) => ce(i.label).includes(ce(this._query))) : e, s = this.selected.length;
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
            ${e.length >= je ? n`<span class="ms-searchbox">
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
                    @change=${(r) => this._toggle(i.value, r.target.checked)}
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
L.properties = {
  label: { type: String },
  options: { attribute: !1 },
  selected: { attribute: !1 },
  searchLabel: { type: String },
  clearLabel: { type: String },
  emptyLabel: { type: String },
  eraseLabel: { type: String },
  _open: { state: !0 },
  _query: { state: !0 }
}, L.styles = pe`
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
let W = L;
customElements.get("vl-multiselect") || customElements.define("vl-multiselect", W);
const M = 50, B = "vinylSheet", H = class H extends S {
  constructor() {
    super(), this._booted = !1, this._sheetPushed = !1, this._savedScroll = [], this._onPopState = (e) => {
      var s;
      const t = (s = e.state) == null ? void 0 : s[B];
      t && !this._selected ? (this._sheetPushed = !0, this._showRecord(t)) : this._selected && this._sheetPushed && (this._sheetPushed = !1, this._hideSheet());
    }, this._onKey = (e) => {
      e.key === "Escape" && this._selected && this._closeRecord();
    }, this._clearFilters = () => this._setFilters({ genres: [], styles: [], owners: [], decades: [] }), this._setScope = async (e) => {
      this._scope = e.target.value, this._offset = 0, this._picked = null, this._filters = {}, this._dropSheet(), await this._run(async () => {
        await this._loadFacets(), await this._refreshCurrentTab();
      });
    }, this._scopes = [], this._scope = "", this._tab = "collection", this._records = [], this._total = 0, this._offset = 0, this._query = "", this._selected = null, this._plays = [], this._picked = null, this._filters = {}, this._facets = { genres: [], styles: [], owners: [], decades: [] }, this._notPlayedDays = "", this._lastRediscovery = !1, this._shelving = null, this._allTogether = !1, this._families = null, this._choices = [], this._editing = !1, this._showRayons = !1, this._showArtists = !1, this._sortArtists = [], this._draft = [], this._stats = null, this._message = "", this._error = "";
  }
  get api() {
    return this._api ?? (this._api = new ne(this.hass)), this._api;
  }
  get t() {
    var e;
    return ze((e = this.hass) == null ? void 0 : e.language);
  }
  get admin() {
    var e, t;
    return !!((t = (e = this.hass) == null ? void 0 : e.user) != null && t.is_admin);
  }
  willUpdate(e) {
    e.has("hass") && this.hass && !this._booted && (this._booted = !0, this._api = new ne(this.hass), this._boot());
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
      limit: M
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
  _field(e) {
    var t, s;
    return this.t(e) + ((s = (t = this.hass) == null ? void 0 : t.language) != null && s.startsWith("fr") ? " :" : ":");
  }
  _familyLabel(e) {
    var t;
    return ((t = e.names) == null ? void 0 : t[this.hass.language.split("-")[0]]) ?? e.name;
  }
  _renameFamily(e, t) {
    t !== this._familyLabel(e) && this._patchFamily(e.id, { name: t, names: {} });
  }
  _moveFamily(e, t) {
    const s = this._draft.findIndex((a) => a.id === e), i = s + t;
    if (s < 0 || i < 0 || i >= this._draft.length) return;
    const r = [...this._draft];
    [r[s], r[i]] = [r[i], r[s]], this._draft = r;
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
    const i = this._draft.find((a) => a.id === e);
    if (!i) return;
    const r = i.genres.filter((a) => a !== t);
    this._patchFamily(e, { genres: s ? [...r, t].sort() : r });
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
    if (t && this._rememberScroll(), await this._showRecord(e), t && this._selected && !this._sheetPushed && (history.pushState({ [B]: e }, ""), this._sheetPushed = !0), t && this._selected) {
      await this.updateComplete;
      for (const [s] of this._savedScroll) s.scrollTop = 0;
    }
  }
  async _showRecord(e) {
    await this._run(async () => {
      this._selected = await this.api.record(e), this._plays = await this.api.plays(e), this.admin && (this._choices = (await this.api.families()).families);
    });
  }
  async _wasPlayed(e, t) {
    await this._run(async () => {
      var s, i;
      await this.api.logPlay(e, t), ((s = this._selected) == null ? void 0 : s.key) === e && await this._openRecord(e), ((i = this._picked) == null ? void 0 : i.key) === e && (this._picked = await this.api.record(e));
    });
  }
  async _pick(e) {
    this._lastRediscovery = e, await this._run(async () => {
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
  /** Where a record is kept, or where to put it back: its category and its place in it. */
  _place(e, t) {
    return e ? n`<span class="place" title=${this.t("shelfPosition")}
      ><strong>${this._genreName(e.section)}</strong> · ${e.rank} / ${e.of}${t ? n` · <span class="trigram">${t}</span>` : c}</span
    >` : c;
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
    for (const r of ["media_condition", "sleeve_condition"]) {
      const a = t.get(r);
      typeof a == "string" && a !== "" && (s[r] = a);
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
    const t = e.target.value;
    await this._run(async () => {
      if (this._allTogether) {
        await this._loadShelving(t);
        return;
      }
      await this.api.setSetting(this._scope, "shelving_mode", t), this._scopes = await this.api.scopes(), await this._loadShelving();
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
  _renderCollection() {
    const e = this.t;
    return this._selected ? this._renderDetail(this._selected) : n`
      <div class="filters">
        ${this._clearable(
      "clear-search",
      this._query,
      () => this._setQuery(""),
      n`<input
            id="search"
            placeholder=${e("search")}
            .value=${this._query}
            @input=${(t) => this._setQuery(t.target.value)}
            @keydown=${(t) => {
        t.key === "Escape" && this._query && this._setQuery("");
      }}
          />`,
      "search"
    )}
      </div>
      ${this._renderFilters()}
      <p class="count">${this._total} ${e("records")}</p>
      ${this._records.length === 0 ? n`<p>${e("noRecords")}</p>` : n`<ul class="records">
            ${this._records.map(
      (t) => n`<li class="record-row" data-key=${t.key} @click=${() => this._openRecord(t.key)}>
                ${t.thumb_url ? n`<img src=${t.thumb_url} alt="" />` : n`<div class="thumb"></div>`}
                <div class="meta">
                  <strong>${t.title}</strong>
                  <span>${t.artist} · ${t.year || e("none")}</span>
                  ${this._place(t.shelf, t.trigram)}
                </div>
                <span class="chip">${t.play_count}</span>
              </li>`
    )}
          </ul>`}
      <div class="pager">
        <button ?disabled=${this._offset === 0} @click=${() => this._page(-M)}>${e("previous")}</button>
        <button ?disabled=${this._offset + M >= this._total} @click=${() => this._page(M)}>
          ${e("next")}
        </button>
      </div>
    `;
  }
  _setQuery(e) {
    this._query = e, this._offset = 0, this._run(() => this._loadRecords());
  }
  /** A field with a button that empties it in one tap, shown only when there is something to empty. */
  _clearable(e, t, s, i, r) {
    const a = () => {
      var l;
      return (l = this.renderRoot.querySelector(`#${r}`)) == null ? void 0 : l.focus();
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
      s(), this.updateComplete.then(a);
    }}
          >
            ×
          </button>` : c}
    </span>`;
  }
  /** The same filters on every tab: genres, styles, owners (when there are several), decades. */
  _renderFilters() {
    const e = this.t, t = this._filters, s = this._facets, i = { searchLabel: e("filterSearch"), clearLabel: e("clearSelection"), emptyLabel: e("noChoice") }, r = (l, h, d) => n`
      <vl-multiselect
        data-filter=${l}
        .label=${e(h)}
        .options=${d}
        .selected=${t[l] ?? []}
        .searchLabel=${i.searchLabel}
        .eraseLabel=${e("erase")}
        .clearLabel=${i.clearLabel}
        .emptyLabel=${i.emptyLabel}
        @change=${(u) => this._setFilters({ [l]: u.detail })}
      ></vl-multiselect>`, a = Object.values(t).some((l) => l && l.length > 0);
    return n`
      <div class="filters">
        ${r("genres", "genres", s.genres.map((l) => ({ value: l.value, label: this._genreName(l.value), count: l.count })))}
        ${r("styles", "styles", s.styles.map((l) => ({ value: l.value, label: l.value, count: l.count })))}
        ${s.owners.length > 1 ? r("owners", "owners", s.owners) : c}
        ${a ? n`<button type="button" id="clear-filters" @click=${this._clearFilters}>${e("clearFilters")}</button>` : c}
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
    return n`
      <button class="back" @click=${() => this._closeRecord()}>← ${t("back")}</button>
      <section class="detail">
        ${e.cover_url ? n`<img class="cover" src=${e.cover_url} alt="" />` : c}
        <div>
          <h2>${e.title}</h2>
          <p>${e.artist} · ${e.year || t("none")}</p>
          <p>${[...e.genres.map((s) => this._genreName(s)), ...e.styles].join(" · ")}</p>
          <p>${e.labels.join(", ")}</p>
          <p>${this._field("owner")} ${e.owner}</p>
          ${this._place(e.shelf, e.trigram)}
          <p>
            ${this._field("plays")} ${e.play_count} · ${this._field("lastPlayed")}
            ${e.last_played ? new Date(e.last_played).toLocaleDateString(this.hass.language) : t("never")}
          </p>
          <label>${t("playedAt")}<input id="played-at" type="datetime-local" /></label>
          <button
            id="was-played"
            @click=${() => {
      var i;
      const s = (i = this._q("#played-at")) == null ? void 0 : i.value;
      this._wasPlayed(e.key, s ? new Date(s).toISOString() : void 0);
    }}
          >
            ${t("wasPlayed")}
          </button>
        </div>
      </section>
      ${this.admin ? n`<form id="edit" @submit=${this._saveRecord}>
            <label>${t("mediaCondition")}
              <select name="media_condition">${this._gradeOptions($e, e.media_condition)}</select>
            </label>
            <label>${t("sleeveCondition")}
              <select name="sleeve_condition">${this._gradeOptions(He, e.sleeve_condition)}</select>
            </label>
            <label>${t("notes")}<textarea name="notes" .value=${e.notes}></textarea></label>
            <button type="submit">${t("save")}</button>
            <button type="button" class="danger" id="remove-record" @click=${() => this._removeRecord(e.key)}>
              ${t("remove")}
            </button>
          </form>` : n`<dl>
            <dt>${t("mediaCondition")}</dt><dd>${e.media_condition ?? t("none")}</dd>
            <dt>${t("sleeveCondition")}</dt><dd>${e.sleeve_condition ?? t("none")}</dd>
            <dt>${t("notes")}</dt><dd>${e.notes || t("none")}</dd>
          </dl>`}
      ${this.admin ? this._renderOverride(e) : c}
      ${this.admin && e.sort_key ? this._renderSortEditor(e) : c}
      <h3>${t("plays")}</h3>
      <ul class="plays">
        ${this._plays.map(
      (s) => n`<li>
            ${new Date(s.played_at).toLocaleString(this.hass.language)}
            <button class="delete-play" @click=${() => this._deletePlay(s.id, e.key)}>${t("deletePlay")}</button>
          </li>`
    )}
      </ul>
    `;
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
    const s = e.target, i = s.querySelector("#sort-name").value.trim(), r = s.querySelector("#sort-trigram").value.trim(), a = i !== (t.sort_name ?? ""), l = r.toUpperCase() !== (t.trigram ?? "");
    await this._correctSort(
      t,
      t.sort_key,
      a ? i : null,
      l ? r.toUpperCase() : null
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
    const e = this.t, t = this._picked;
    return n`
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
            @input=${(s) => this._notPlayedDays = s.target.value}
            @change=${(s) => this._notPlayedDays = s.target.value}
          />`,
      "pick-days"
    )}
      </div>
      <div class="actions">
        <button id="pick" @click=${() => this._pick(!1)}>
          ${t && !this._lastRediscovery ? e("reroll") : e("pick")}
        </button>
        <button id="rediscover" @click=${() => this._pick(!0)}>${e("rediscover")}</button>
      </div>
      ${t ? n`<section class="detail picked">
            ${t.cover_url ? n`<img class="cover" src=${t.cover_url} alt="" />` : c}
            <div>
              <h2>${t.title}</h2>
              <p>${t.artist} · ${t.year || e("none")}</p>
              <p>${this._field("owner")} ${t.owner}</p>
              ${this._place(t.shelf, t.trigram)}
              <button id="picked-was-played" @click=${() => this._wasPlayed(t.key)}>${e("wasPlayed")}</button>
            </div>
          </section>` : c}
    `;
  }
  _renderShelving() {
    var r, a;
    if (this._selected) return this._renderDetail(this._selected);
    const e = this.t, t = this._scopes.find((l) => l.key === this._scope), s = ((r = this._shelving) == null ? void 0 : r.mode) ?? (t == null ? void 0 : t.shelving_mode) ?? "artist", i = (l) => e(`mode${l[0].toUpperCase()}${l.slice(1)}`);
    return n`
      ${this._scopes.length > 1 ? n`<label class="all">
            <input id="all-accounts" type="checkbox" .checked=${this._allTogether} @change=${this._toggleAll} />
            ${e("allAccounts")}
          </label>` : c}
      <label class="mode">${e("shelvingMode")}
        <select id="mode" ?disabled=${!this.admin && !this._allTogether} @change=${this._setMode}>
          ${qe.map((l) => n`<option value=${l} ?selected=${l === s}>${i(l)}</option>`)}
        </select>
      </label>
      ${this._renderRayons(s)}
      ${this.admin ? this._renderFamilies() : c}
      <div class="actions">
        <button id="artists-toggle" aria-pressed=${this._showArtists} @click=${this._toggleArtists}>
          ${e("artistsTitle")}
        </button>
      </div>
      ${this._showArtists ? this._renderArtists() : c}
      ${this._showArtists ? c : (((a = this._shelving) == null ? void 0 : a.sections) ?? []).map(
      (l) => n`<section class="shelf">
          <h3>
            ${l.label}
            <small>(${l.count} · ${l.first_rank}–${l.last_rank}${l.span && l.count >= 8 ? n` · ${l.span}` : c})</small>
          </h3>
          <ol start=${l.first_rank}>
            ${l.records.map(
        (h) => n`<li
                class="shelf-record"
                data-key=${h.key}
                role="button"
                tabindex="0"
                @click=${() => this._openRecord(h.key)}
                @keydown=${(d) => d.key === "Enter" && this._openRecord(h.key)}
              >
                <span class="trigram">${h.trigram ?? ""}</span> ${h.title} — ${h.artist}
                ${this._allTogether ? n`<small>(${this._accountName(h.account_id)})</small>` : c}
              </li>`
      )}
          </ol>
        </section>`
    )}
    `;
  }
  _renderRayons(e) {
    const t = this._families;
    if (!this.admin || e !== "genre" || !t || t.preset === "custom") return c;
    const s = this.t, i = t.families.filter((a) => a.optional), r = i.filter((a) => a.enabled).length;
    return n`
      <div class="actions">
        <button id="rayons-toggle" @click=${() => this._showRayons = !this._showRayons}>
          ${s("rayonsTitle")} (${r}/${i.length})
        </button>
      </div>
      ${this._showRayons ? n`<section id="rayons" class="rayons">
            <p><small>${s("rayonsHelp")}</small></p>
            ${i.map(
      (a) => n`<label class="rayon inline">
                <input
                  type="checkbox"
                  data-rayon=${a.id}
                  .checked=${a.enabled}
                  @change=${(l) => this._setRayon(a.id, l.target.checked)}
                />
                ${this._familyLabel(a)} <small>(${a.count ?? 0} ${s("familyRecords")})</small>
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
      (i, r) => n`<div class="family" data-family=${i.id}>
            <label class="inline">
              <input
                class="f-enabled"
                type="checkbox"
                .checked=${i.enabled}
                @change=${(a) => this._patchFamily(i.id, { enabled: a.target.checked })}
              />
              ${e("familyEnabled")}
            </label>
            <label>${e("familyName")}
              <input
                class="f-name"
                .value=${this._familyLabel(i)}
                @change=${(a) => this._renameFamily(i, a.target.value)}
              />
            </label>
            <label>${e("familyPriority")}
              <input
                class="f-priority"
                type="number"
                .value=${String(i.priority)}
                @change=${(a) => this._patchFamily(i.id, { priority: Number(a.target.value) })}
              />
            </label>
            <fieldset class="genres">
              <legend>${e("familyGenres")}</legend>
              ${t.discogs_genres.map(
        (a) => n`<label class="inline">
                  <input
                    type="checkbox"
                    class="f-genre"
                    data-genre=${a}
                    .checked=${i.genres.includes(a)}
                    @change=${(l) => this._toggleGenre(i.id, a, l.target.checked)}
                  />
                  ${this._genreName(a)}
                </label>`
      )}
            </fieldset>
            <label>${e("familyStyles")}
              <textarea
                class="f-styles"
                .value=${i.styles.join(", ")}
                @change=${(a) => this._patchFamily(i.id, {
        styles: a.target.value.split(",").map((l) => l.trim()).filter(Boolean)
      })}
              ></textarea>
            </label>
            <small>${i.count ?? 0} ${e("familyRecords")}</small>
            <div class="actions">
              <button class="f-up" ?disabled=${r === 0} @click=${() => this._moveFamily(i.id, -1)}>${e("familyUp")}</button>
              <button class="f-down" ?disabled=${r === this._draft.length - 1} @click=${() => this._moveFamily(i.id, 1)}>${e("familyDown")}</button>
              <button class="f-delete danger" @click=${() => this._draft = this._draft.filter((a) => a.id !== i.id)}>${e("familyDelete")}</button>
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
                    <select @change=${(r) => this._fileStyle(i.style, r.target.value)}>
                      <option value="">${e("familiesAddTo")}</option>
                      ${this._draft.map((r) => n`<option value=${r.id}>${this._familyLabel(r)}</option>`)}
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
    const s = (i, r) => n`
      <h3>${e(i)}</h3>
      <ol>${r.map((a) => n`<li>${a.name} <small>(${a.plays})</small></li>`)}</ol>
    `;
    return n`
      <dl class="figures">
        <dt>${e("statsRecords")}</dt><dd id="stat-records">${t.records}</dd>
        <dt>${e("statsNever")}</dt><dd>${t.never_played_share} %</dd>
        <dt>${e("statsWeek")}</dt><dd>${t.plays_week}</dd>
        <dt>${e("statsMonth")}</dt><dd>${t.plays_month}</dd>
        <dt>${e("statsYear")}</dt><dd>${t.plays_year}</dd>
        <dt>${e("statsTotal")}</dt><dd>${t.plays_total}</dd>
      </dl>
      ${s("topRecords", t.top_records)} ${s("topArtists", t.top_artists)}
      ${s("topGenres", t.top_genres)}
    `;
  }
};
H.properties = {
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
  _shelving: { state: !0 },
  _allTogether: { state: !0 },
  _families: { state: !0 },
  _choices: { state: !0 },
  _editing: { state: !0 },
  _showRayons: { state: !0 },
  _showArtists: { state: !0 },
  _sortArtists: { state: !0 },
  _draft: { state: !0 },
  _stats: { state: !0 },
  _message: { state: !0 },
  _error: { state: !0 }
}, H.styles = pe`
    :host { display: block; padding: 16px; color: var(--primary-text-color); font-family: var(--paper-font-body1_-_font-family, sans-serif); }
    .page { max-width: 960px; margin: 0 auto; }
    header { display: flex; align-items: center; gap: 16px; justify-content: space-between; }
    nav { display: flex; gap: 8px; flex-wrap: wrap; margin: 12px 0; }
    button, select, input, textarea { font: inherit; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; }
    button { cursor: pointer; }
    button.tab.active { background: var(--primary-color); color: var(--text-primary-color, #fff); }
    button.danger { color: var(--error-color, #b00020); }
    .filters, .actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0; }
    .filters input { flex: 1 1 160px; }
    .clearable { position: relative; flex: 1 1 160px; display: flex; }
    .clearable input { flex: 1; min-width: 0; padding-right: 34px; }
    button.clear-input { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); padding: 0 8px; border: none; background: none; font-size: 1.3em; line-height: 1.6; color: var(--secondary-text-color); }
    .place { display: inline-block; margin-top: 2px; padding: 2px 10px; border-radius: 999px; background: var(--secondary-background-color, #eee); font-size: 0.9em; }
    li.record-row .meta { min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; }
    .decades { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0; }
    button.decade-chip { border-radius: 999px; padding: 4px 12px; }
    button.decade-chip.on { background: var(--primary-color); color: var(--text-primary-color, #fff); border-color: var(--primary-color); }
    button.decade-chip small { opacity: 0.7; }
    ul.records { list-style: none; padding: 0; margin: 0; }
    li.shelf-record { cursor: pointer; }
    .trigram { font-family: monospace; font-weight: 600; letter-spacing: 0.05em; }
    .sort-editor { margin: 12px 0; }
    .sort-editor label { display: block; margin: 8px 0; }
    .artist-row { display: flex; gap: 8px; align-items: center; padding: 4px 0; flex-wrap: wrap; }
    .artist-row.corrected .artist-trigram { border-color: var(--primary-color, #03a9f4); }
    .artist-trigram { font-family: monospace; font-weight: 600; text-transform: uppercase; width: 4em; }
    li.shelf-record:hover, li.shelf-record:focus { background: var(--secondary-background-color, #eee); }
    li.record-row, li.result-row { display: flex; gap: 12px; align-items: center; padding: 8px; border-bottom: 1px solid var(--divider-color, #ddd); cursor: pointer; }
    li img, .thumb { width: 48px; height: 48px; object-fit: cover; border-radius: 4px; background: var(--secondary-background-color, #eee); flex: none; }
    .meta { display: flex; flex-direction: column; flex: 1; min-width: 0; }
    .meta span { color: var(--secondary-text-color); font-size: 0.9em; }
    .chip { background: var(--secondary-background-color, #eee); border-radius: 12px; padding: 2px 10px; }
    .detail { display: flex; gap: 16px; flex-wrap: wrap; margin: 12px 0; }
    /* In a flex row an image stretches to the height of its neighbour: keep the cover's own proportions. */
    img.cover { width: 240px; max-width: 100%; height: auto; align-self: flex-start; border-radius: 8px; }
    form { display: grid; gap: 8px; max-width: 480px; }
    label { display: grid; gap: 4px; }
    .family { border: 1px solid var(--divider-color, #ccc); border-radius: 8px; padding: 8px; margin: 8px 0; display: grid; gap: 6px; }
    fieldset.genres { display: flex; flex-wrap: wrap; gap: 4px 14px; border: 1px solid var(--divider-color, #ccc); border-radius: 8px; }
    label.inline { display: flex; align-items: center; gap: 6px; }
    .error { color: var(--error-color, #b00020); }
    .message { color: var(--success-color, #2e7d32); }
    .pager { display: flex; gap: 8px; margin-top: 12px; }
    .figures { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; }
    video { max-width: 100%; border-radius: 8px; }
  `;
let Y = H;
customElements.get("vinyl-library-panel") || customElements.define("vinyl-library-panel", Y);
