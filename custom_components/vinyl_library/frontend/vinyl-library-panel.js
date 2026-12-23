/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const H = globalThis, J = H.ShadowRoot && (H.ShadyCSS === void 0 || H.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Q = Symbol(), te = /* @__PURE__ */ new WeakMap();
let fe = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== Q) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (J && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = te.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && te.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Pe = (n) => new fe(typeof n == "string" ? n : n + "", void 0, Q), X = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((s, o, i) => s + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(o) + n[i + 1], n[0]);
  return new fe(t, n, Q);
}, xe = (n, e) => {
  if (J) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), o = H.litNonce;
    o !== void 0 && s.setAttribute("nonce", o), s.textContent = t.cssText, n.appendChild(s);
  }
}, se = J ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return Pe(t);
})(n) : n;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Re, defineProperty: Te, getOwnPropertyDescriptor: Ne, getOwnPropertyNames: De, getOwnPropertySymbols: Ce, getPrototypeOf: Ee } = Object, u = globalThis, oe = u.trustedTypes, ze = oe ? oe.emptyScript : "", O = u.reactiveElementPolyfillSupport, x = (n, e) => n, W = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? ze : null;
      break;
    case Object:
    case Array:
      n = n == null ? n : JSON.stringify(n);
  }
  return n;
}, fromAttribute(n, e) {
  let t = n;
  switch (e) {
    case Boolean:
      t = n !== null;
      break;
    case Number:
      t = n === null ? null : Number(n);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(n);
      } catch {
        t = null;
      }
  }
  return t;
} }, ue = (n, e) => !Re(n, e), ae = { attribute: !0, type: String, converter: W, reflect: !1, useDefault: !1, hasChanged: ue };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), u.litPropertyMetadata ?? (u.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let k = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = ae) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), o = this.getPropertyDescriptor(e, s, t);
      o !== void 0 && Te(this.prototype, e, o);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: o, set: i } = Ne(this.prototype, e) ?? { get() {
      return this[t];
    }, set(a) {
      this[t] = a;
    } };
    return { get: o, set(a) {
      const d = o == null ? void 0 : o.call(this);
      i == null || i.call(this, a), this.requestUpdate(e, d, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ae;
  }
  static _$Ei() {
    if (this.hasOwnProperty(x("elementProperties"))) return;
    const e = Ee(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(x("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(x("properties"))) {
      const t = this.properties, s = [...De(t), ...Ce(t)];
      for (const o of s) this.createProperty(o, t[o]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [s, o] of t) this.elementProperties.set(s, o);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, s] of this.elementProperties) {
      const o = this._$Eu(t, s);
      o !== void 0 && this._$Eh.set(o, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const s = new Set(e.flat(1 / 0).reverse());
      for (const o of s) t.unshift(se(o));
    } else e !== void 0 && t.push(se(e));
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
    var i;
    const s = this.constructor.elementProperties.get(e), o = this.constructor._$Eu(e, s);
    if (o !== void 0 && s.reflect === !0) {
      const a = (((i = s.converter) == null ? void 0 : i.toAttribute) !== void 0 ? s.converter : W).toAttribute(t, s.type);
      this._$Em = e, a == null ? this.removeAttribute(o) : this.setAttribute(o, a), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var i, a;
    const s = this.constructor, o = s._$Eh.get(e);
    if (o !== void 0 && this._$Em !== o) {
      const d = s.getPropertyOptions(o), r = typeof d.converter == "function" ? { fromAttribute: d.converter } : ((i = d.converter) == null ? void 0 : i.fromAttribute) !== void 0 ? d.converter : W;
      this._$Em = o;
      const m = r.fromAttribute(t, d.type);
      this[o] = m ?? ((a = this._$Ej) == null ? void 0 : a.get(o)) ?? m, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, o = !1, i) {
    var a;
    if (e !== void 0) {
      const d = this.constructor;
      if (o === !1 && (i = this[e]), s ?? (s = d.getPropertyOptions(e)), !((s.hasChanged ?? ue)(i, t) || s.useDefault && s.reflect && i === ((a = this._$Ej) == null ? void 0 : a.get(e)) && !this.hasAttribute(d._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: o, wrapped: i }, a) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), i !== !0 || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), o === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [i, a] of this._$Ep) this[i] = a;
        this._$Ep = void 0;
      }
      const o = this.constructor.elementProperties;
      if (o.size > 0) for (const [i, a] of o) {
        const { wrapped: d } = a, r = this[i];
        d !== !0 || this._$AL.has(i) || r === void 0 || this.C(i, void 0, a, r);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((o) => {
        var i;
        return (i = o.hostUpdate) == null ? void 0 : i.call(o);
      }), this.update(t)) : this._$EM();
    } catch (o) {
      throw e = !1, this._$EM(), o;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((s) => {
      var o;
      return (o = s.hostUpdated) == null ? void 0 : o.call(s);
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
k.elementStyles = [], k.shadowRootOptions = { mode: "open" }, k[x("elementProperties")] = /* @__PURE__ */ new Map(), k[x("finalized")] = /* @__PURE__ */ new Map(), O == null || O({ ReactiveElement: k }), (u.reactiveElementVersions ?? (u.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const R = globalThis, ie = (n) => n, U = R.trustedTypes, ne = U ? U.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, ge = "$lit$", f = `lit$${Math.random().toFixed(9).slice(2)}$`, ve = "?" + f, je = `<${ve}>`, _ = document, T = () => _.createComment(""), N = (n) => n === null || typeof n != "object" && typeof n != "function", ee = Array.isArray, He = (n) => ee(n) || typeof (n == null ? void 0 : n[Symbol.iterator]) == "function", Y = `[ 	
\f\r]`, P = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, re = /-->/g, le = />/g, g = RegExp(`>|${Y}(?:([^\\s"'>=/]+)(${Y}*=${Y}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ce = /'/g, de = /"/g, be = /^(?:script|style|textarea|title)$/i, Me = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), l = Me(1), w = Symbol.for("lit-noChange"), c = Symbol.for("lit-nothing"), me = /* @__PURE__ */ new WeakMap(), v = _.createTreeWalker(_, 129);
function _e(n, e) {
  if (!ee(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ne !== void 0 ? ne.createHTML(e) : e;
}
const Ue = (n, e) => {
  const t = n.length - 1, s = [];
  let o, i = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", a = P;
  for (let d = 0; d < t; d++) {
    const r = n[d];
    let m, p, $ = -1, h = 0;
    for (; h < r.length && (a.lastIndex = h, p = a.exec(r), p !== null); ) h = a.lastIndex, a === P ? p[1] === "!--" ? a = re : p[1] !== void 0 ? a = le : p[2] !== void 0 ? (be.test(p[2]) && (o = RegExp("</" + p[2], "g")), a = g) : p[3] !== void 0 && (a = g) : a === g ? p[0] === ">" ? (a = o ?? P, $ = -1) : p[1] === void 0 ? $ = -2 : ($ = a.lastIndex - p[2].length, m = p[1], a = p[3] === void 0 ? g : p[3] === '"' ? de : ce) : a === de || a === ce ? a = g : a === re || a === le ? a = P : (a = g, o = void 0);
    const y = a === g && n[d + 1].startsWith("/>") ? " " : "";
    i += a === P ? r + je : $ >= 0 ? (s.push(m), r.slice(0, $) + ge + r.slice($) + f + y) : r + f + ($ === -2 ? d : y);
  }
  return [_e(n, i + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class D {
  constructor({ strings: e, _$litType$: t }, s) {
    let o;
    this.parts = [];
    let i = 0, a = 0;
    const d = e.length - 1, r = this.parts, [m, p] = Ue(e, t);
    if (this.el = D.createElement(m, s), v.currentNode = this.el.content, t === 2 || t === 3) {
      const $ = this.el.content.firstChild;
      $.replaceWith(...$.childNodes);
    }
    for (; (o = v.nextNode()) !== null && r.length < d; ) {
      if (o.nodeType === 1) {
        if (o.hasAttributes()) for (const $ of o.getAttributeNames()) if ($.endsWith(ge)) {
          const h = p[a++], y = o.getAttribute($).split(f), E = /([.?@])?(.*)/.exec(h);
          r.push({ type: 1, index: i, name: E[2], strings: y, ctor: E[1] === "." ? Ge : E[1] === "?" ? Fe : E[1] === "@" ? Oe : F }), o.removeAttribute($);
        } else $.startsWith(f) && (r.push({ type: 6, index: i }), o.removeAttribute($));
        if (be.test(o.tagName)) {
          const $ = o.textContent.split(f), h = $.length - 1;
          if (h > 0) {
            o.textContent = U ? U.emptyScript : "";
            for (let y = 0; y < h; y++) o.append($[y], T()), v.nextNode(), r.push({ type: 2, index: ++i });
            o.append($[h], T());
          }
        }
      } else if (o.nodeType === 8) if (o.data === ve) r.push({ type: 2, index: i });
      else {
        let $ = -1;
        for (; ($ = o.data.indexOf(f, $ + 1)) !== -1; ) r.push({ type: 7, index: i }), $ += f.length - 1;
      }
      i++;
    }
  }
  static createElement(e, t) {
    const s = _.createElement("template");
    return s.innerHTML = e, s;
  }
}
function A(n, e, t = n, s) {
  var a, d;
  if (e === w) return e;
  let o = s !== void 0 ? (a = t._$Co) == null ? void 0 : a[s] : t._$Cl;
  const i = N(e) ? void 0 : e._$litDirective$;
  return (o == null ? void 0 : o.constructor) !== i && ((d = o == null ? void 0 : o._$AO) == null || d.call(o, !1), i === void 0 ? o = void 0 : (o = new i(n), o._$AT(n, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = o : t._$Cl = o), o !== void 0 && (e = A(n, o._$AS(n, e.values), o, s)), e;
}
class Le {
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
    const { el: { content: t }, parts: s } = this._$AD, o = ((e == null ? void 0 : e.creationScope) ?? _).importNode(t, !0);
    v.currentNode = o;
    let i = v.nextNode(), a = 0, d = 0, r = s[0];
    for (; r !== void 0; ) {
      if (a === r.index) {
        let m;
        r.type === 2 ? m = new C(i, i.nextSibling, this, e) : r.type === 1 ? m = new r.ctor(i, r.name, r.strings, this, e) : r.type === 6 && (m = new Ye(i, this, e)), this._$AV.push(m), r = s[++d];
      }
      a !== (r == null ? void 0 : r.index) && (i = v.nextNode(), a++);
    }
    return v.currentNode = _, o;
  }
  p(e) {
    let t = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(e, s, t), t += s.strings.length - 2) : s._$AI(e[t])), t++;
  }
}
class C {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, s, o) {
    this.type = 2, this._$AH = c, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = s, this.options = o, this._$Cv = (o == null ? void 0 : o.isConnected) ?? !0;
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
    e = A(this, e, t), N(e) ? e === c || e == null || e === "" ? (this._$AH !== c && this._$AR(), this._$AH = c) : e !== this._$AH && e !== w && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : He(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== c && N(this._$AH) ? this._$AA.nextSibling.data = e : this.T(_.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var i;
    const { values: t, _$litType$: s } = e, o = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = D.createElement(_e(s.h, s.h[0]), this.options)), s);
    if (((i = this._$AH) == null ? void 0 : i._$AD) === o) this._$AH.p(t);
    else {
      const a = new Le(o, this), d = a.u(this.options);
      a.p(t), this.T(d), this._$AH = a;
    }
  }
  _$AC(e) {
    let t = me.get(e.strings);
    return t === void 0 && me.set(e.strings, t = new D(e)), t;
  }
  k(e) {
    ee(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, o = 0;
    for (const i of e) o === t.length ? t.push(s = new C(this.O(T()), this.O(T()), this, this.options)) : s = t[o], s._$AI(i), o++;
    o < t.length && (this._$AR(s && s._$AB.nextSibling, o), t.length = o);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const o = ie(e).nextSibling;
      ie(e).remove(), e = o;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class F {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, o, i) {
    this.type = 1, this._$AH = c, this._$AN = void 0, this.element = e, this.name = t, this._$AM = o, this.options = i, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = c;
  }
  _$AI(e, t = this, s, o) {
    const i = this.strings;
    let a = !1;
    if (i === void 0) e = A(this, e, t, 0), a = !N(e) || e !== this._$AH && e !== w, a && (this._$AH = e);
    else {
      const d = e;
      let r, m;
      for (e = i[0], r = 0; r < i.length - 1; r++) m = A(this, d[s + r], t, r), m === w && (m = this._$AH[r]), a || (a = !N(m) || m !== this._$AH[r]), m === c ? e = c : e !== c && (e += (m ?? "") + i[r + 1]), this._$AH[r] = m;
    }
    a && !o && this.j(e);
  }
  j(e) {
    e === c ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Ge extends F {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === c ? void 0 : e;
  }
}
class Fe extends F {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== c);
  }
}
class Oe extends F {
  constructor(e, t, s, o, i) {
    super(e, t, s, o, i), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = A(this, e, t, 0) ?? c) === w) return;
    const s = this._$AH, o = e === c && s !== c || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, i = e !== c && (s === c || o);
    o && this.element.removeEventListener(this.name, this, s), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Ye {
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
const q = R.litHtmlPolyfillSupport;
q == null || q(D, C), (R.litHtmlVersions ?? (R.litHtmlVersions = [])).push("3.3.3");
const qe = (n, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let o = s._$litPart$;
  if (o === void 0) {
    const i = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = o = new C(e.insertBefore(T(), i), i, void 0, t ?? {});
  }
  return o._$AI(n), o;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const b = globalThis;
class S extends k {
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
    return w;
  }
}
var ye;
S._$litElement$ = !0, S.finalized = !0, (ye = b.litElementHydrateSupport) == null || ye.call(b, { LitElement: S });
const B = b.litElementPolyfillSupport;
B == null || B({ LitElement: S });
(b.litElementVersions ?? (b.litElementVersions = [])).push("4.2.2");
const ke = [
  "Mint (M)",
  "Near Mint (NM or M-)",
  "Very Good Plus (VG+)",
  "Very Good (VG)",
  "Good Plus (G+)",
  "Good (G)",
  "Fair (F)",
  "Poor (P)"
], Be = ["Generic", "No Cover", ...ke], Ve = ["artist", "genre", "style", "year"];
class $e {
  constructor(e) {
    this.hass = e, this.scopes = () => this.call("scopes"), this.records = (t) => this.call("records", t), this.facets = (t) => this.call("facets", { scope: t }), this.record = (t) => this.call("record", { key: t }), this.plays = (t) => this.call("plays", { record: t }), this.pick = (t, s, o) => this.call("pick", { scope: t, rediscovery: o, ...s }), this.logPlay = (t, s) => this.call("log_play", { record: t, ...s && { timestamp: s } }), this.deletePlay = (t) => this.call("delete_play", { play_id: t }), this.stats = (t) => this.call("stats", { scope: t }), this.shelving = (t, s) => this.call("shelving", { scope: t, ...s && { mode: s } }), this.setRayon = (t, s) => this.call("set_rayon", { rayon: t, enabled: s }), this.families = () => this.call("families"), this.applyPreset = (t) => this.call("apply_preset", { preset: t }), this.setFamilies = (t) => this.call("set_families", { families: t }), this.setFamilyOverride = (t, s) => this.call("set_family_override", { record: t, family: s }), this.sortArtists = () => this.call("sort_artists"), this.setSortOverride = (t, s, o) => this.call("set_sort_override", { key: t, name: s, trigram: o }), this.setSetting = (t, s, o) => this.call("set_setting", { scope: t, name: s, value: o }), this.updateRecord = (t, s) => this.call("update_record", { record: t, ...s }), this.remove = (t) => this.call("remove_record", { record: t, confirm: !0 });
  }
  call(e, t = {}) {
    return this.hass.callWS({ type: `vinyl_library/${e}`, ...t });
  }
}
const pe = { zh: "zh-Hans", "zh-cn": "zh-Hans", "zh-sg": "zh-Hans", no: "nb", nn: "nb" }, We = /* @__PURE__ */ new Set(["zh-hant", "zh-tw", "zh-hk", "zh-mo"]);
function Se(n, e) {
  if (!n) return "en";
  const t = n.trim().replace(/_/g, "-").toLowerCase();
  if (We.has(t)) return "en";
  const s = new Map(e.map((i) => [i.toLowerCase(), i])), o = t.split("-")[0];
  for (const i of [t, pe[t], o, pe[o]]) {
    const a = i && s.get(i.toLowerCase());
    if (a) return a;
  }
  return "en";
}
const Ke = "Vinyl Library", Ie = "Sbírka", Ze = "Výběr", Je = "Řazení", Qe = "Statistiky", Xe = "Hledat název nebo interpreta", et = "Ostatní", tt = "Žánry", st = "Styly", ot = "Vlastníci", at = "Formáty", it = "Desetiletí", nt = "Bez roku", rt = "Zrušit filtry", lt = "Filtry", ct = "Odebrat", dt = "Obaly", mt = "Seznam", $t = "Upravit", pt = "Vydavatel", ht = "Nastavení", yt = "Zavřít", ft = "Zrušit vše", ut = "Vymazat pole", gt = "Hledat…", vt = "Nic k výběru", bt = "Přehráno dne (volitelné)", _t = "Nepřehráno už (dny)", kt = "{count, plural, one {# deska} few {# desky} many {# desky} other {# desek}}", St = "Nebyla nalezena žádná deska.", wt = "Předchozí", At = "Další", Pt = "Vlastník", xt = "Stav desky", Rt = "Stav obalu", Tt = "Poznámky", Nt = "Uložit", Dt = "Přehrání", Ct = "Naposledy přehráno:", Et = "Nikdy", zt = "Smazat", jt = "Odebrat z Discogs", Ht = "Odebrat tuto desku z Discogs? Její přehrání zůstanou zachována.", Mt = "Zpět", Ut = "Pustit něco", Lt = "Pustit něco jiného", Gt = "Znovuobjevit něco", Ft = "Znovuobjevit něco jiného", Ot = "Označit jako přehráno", Yt = "Přehráno ✓", qt = "Nikdy nepřehráno", Bt = "Zobrazit podrobnosti", Vt = "Upřesnit výběr", Wt = "Police", Kt = "Režim řazení", It = "Všechny účty dohromady", Zt = "Police", Jt = "Police sdružuje styly a žánry z Discogs. Deska patří na první polici (s nejnižším číslem priority), která uvádí některý z jejích stylů; pokud žádná, pak na první polici, která uvádí některý z jejích žánrů.", Qt = "Pokročilé: upravit police", Xt = "Volitelné police", es = "Zapněte police, které chcete. Deska pak opustí svůj žánr a přejde na polici, která jí sedí lépe.", ts = "Zpět na výchozí police", ss = "Nahradit vaše police výchozími? Vaše volby pro jednotlivé desky zůstanou zachovány.", os = "Zapnutá", as = "Název", is = "Žánry Discogs (použijí se, když nesedí žádný styl)", ns = "Styly (oddělené čárkami, kontrolují se jako první)", rs = "Priorita", ls = "Posunout nahoru", cs = "Posunout dolů", ds = "Smazat", ms = "Přidat polici", $s = "Nová police", ps = "{count, plural, one {# deska} few {# desky} many {# desky} other {# desek}}", hs = "Uložit police", ys = "Police uloženy.", fs = "Styly mimo police", us = "Přidat do…", gs = "Přesunout na jinou polici", vs = "Zařazeno pod", bs = "Jméno pro zařazení", _s = "Trigram", ks = "Uložit", Ss = "Zpět na automatické", ws = "První tři písmena jména, pod kterým je deska zařazena. Změňte jméno a trigram se změní s ním; nebo zadejte vlastní.", As = "Uloženo.", Ps = "Interpreti", xs = "Všichni interpreti v pořadí polic, s trigramem napsaným na polici. Opravte trigram, chcete-li interpreta zařadit jinam.", Rs = "{count, plural, one {# deska} few {# desky} many {# desky} other {# desek}}", Ts = "Automaticky", Ns = "Interpret", Ds = "Žánr", Cs = "Styl", Es = "Rok", zs = "Desky", js = "Nikdy nepřehrané", Hs = "Přehrání tento týden", Ms = "Přehrání tento měsíc", Us = "Přehrání letos", Ls = "Přehrání celkem", Gs = "Nejhranější desky", Fs = "Nejhranější interpreti", Os = "Nejhranější žánry", Ys = "Účet", qs = "—", Bs = "Něco se pokazilo", Vs = {
  title: Ke,
  tabCollection: Ie,
  tabPick: Ze,
  tabShelving: Je,
  tabStats: Qe,
  search: Xe,
  genreNonMusic: et,
  genres: tt,
  styles: st,
  owners: ot,
  formats: at,
  decades: it,
  noYear: nt,
  clearFilters: rt,
  filtersButton: lt,
  removeFilter: ct,
  viewCovers: dt,
  viewList: mt,
  edit: $t,
  label: pt,
  settings: ht,
  close: yt,
  clearSelection: ft,
  erase: ut,
  filterSearch: gt,
  noChoice: vt,
  playedAt: bt,
  notPlayedDays: _t,
  records: kt,
  noRecords: St,
  previous: wt,
  next: At,
  owner: Pt,
  mediaCondition: xt,
  sleeveCondition: Rt,
  notes: Tt,
  save: Nt,
  plays: Dt,
  lastPlayed: Ct,
  never: Et,
  deletePlay: zt,
  remove: jt,
  confirmRemove: Ht,
  back: Mt,
  pick: Ut,
  reroll: Lt,
  rediscover: Gt,
  rediscoverAgain: Ft,
  markPlayed: Ot,
  played: Yt,
  neverPlayed: qt,
  openDetails: Bt,
  refine: Vt,
  shelfPosition: Wt,
  shelvingMode: Kt,
  allAccounts: It,
  familiesTitle: Zt,
  familiesHelp: Jt,
  familiesToggle: Qt,
  rayonsTitle: Xt,
  rayonsHelp: es,
  resetShelves: ts,
  confirmReset: ss,
  familyEnabled: os,
  familyName: as,
  familyGenres: is,
  familyStyles: ns,
  familyPriority: rs,
  familyUp: ls,
  familyDown: cs,
  familyDelete: ds,
  familyAdd: ms,
  familyNew: $s,
  familyRecords: ps,
  familiesSave: hs,
  familiesSaved: ys,
  familiesUnclassified: fs,
  familiesAddTo: us,
  familyOverride: gs,
  sortedUnder: vs,
  sortName: bs,
  sortTrigram: _s,
  sortSave: ks,
  sortReset: Ss,
  sortHelp: ws,
  sortSaved: As,
  artistsTitle: Ps,
  artistsHelp: xs,
  artistRecords: Rs,
  familyAuto: Ts,
  modeArtist: Ns,
  modeGenre: Ds,
  modeStyle: Cs,
  modeYear: Es,
  statsRecords: zs,
  statsNever: js,
  statsWeek: Hs,
  statsMonth: Ms,
  statsYear: Us,
  statsTotal: Ls,
  topRecords: Gs,
  topArtists: Fs,
  topGenres: Os,
  account: Ys,
  none: qs,
  error: Bs
}, Ws = "Vinyl Library", Ks = "Samling", Is = "Valg", Zs = "Opstilling", Js = "Statistik", Qs = "Søg efter titel eller kunstner", Xs = "Andet", eo = "Genrer", to = "Stilarter", so = "Ejere", oo = "Formater", ao = "Årtier", io = "Uden år", no = "Ryd filtre", ro = "Filtre", lo = "Fjern", co = "Covers", mo = "Liste", $o = "Rediger", po = "Label", ho = "Indstillinger", yo = "Luk", fo = "Fravælg alle", uo = "Ryd feltet", go = "Søg…", vo = "Intet at vælge", bo = "Afspillet den (valgfrit)", _o = "Ikke afspillet i (dage)", ko = "{count, plural, one {# plade} other {# plader}}", So = "Ingen plader fundet.", wo = "Forrige", Ao = "Næste", Po = "Ejer", xo = "Pladens stand", Ro = "Omslagets stand", To = "Noter", No = "Gem", Do = "Afspilninger", Co = "Sidst afspillet:", Eo = "Aldrig", zo = "Slet", jo = "Fjern fra Discogs", Ho = "Vil du fjerne denne plade fra Discogs? Dens afspilninger bevares.", Mo = "Tilbage", Uo = "Spil noget", Lo = "Spil noget andet", Go = "Genopdag noget", Fo = "Genopdag noget andet", Oo = "Markér som afspillet", Yo = "Afspillet ✓", qo = "Aldrig afspillet", Bo = "Vis detaljer", Vo = "Præcisér valget", Wo = "Hylde", Ko = "Opstillingsmåde", Io = "Alle konti samlet", Zo = "Hylder", Jo = "En hylde samler Discogs-stilarter og -genrer. En plade kommer på den første hylde (laveste prioritetsnummer), der har en af dens stilarter. Hvis ingen har det, kommer den på den første hylde, der har en af dens genrer.", Qo = "Avanceret: rediger hylderne", Xo = "Valgfrie hylder", ea = "Slå de hylder til, du vil have. En plade forlader så sin genre til fordel for den hylde, der passer bedre til den.", ta = "Tilbage til standardhylderne", sa = "Vil du erstatte dine hylder med standardhylderne? Dine valg for de enkelte plader bevares.", oa = "Aktiv", aa = "Navn", ia = "Discogs-genrer (bruges, når ingen stil passer)", na = "Stilarter (adskilt med komma, tjekkes først)", ra = "Prioritet", la = "Flyt op", ca = "Flyt ned", da = "Slet", ma = "Tilføj en hylde", $a = "Ny hylde", pa = "{count, plural, one {# plade} other {# plader}}", ha = "Gem hylderne", ya = "Hylderne er gemt.", fa = "Stilarter uden hylde", ua = "Føj til…", ga = "Stil på en anden hylde", va = "Sorteret under", ba = "Navn at sortere under", _a = "Trigram", ka = "Gem", Sa = "Tilbage til automatisk", wa = "De første tre bogstaver i det navn, pladen er sorteret under. Ændrer du navnet, følger trigrammet med. Du kan også skrive dit eget.", Aa = "Gemt.", Pa = "Kunstnere", xa = "Alle kunstnere i hyldernes rækkefølge, med det trigram, der står på hylden. Ret et trigram for at sortere en kunstner et andet sted.", Ra = "{count, plural, one {# plade} other {# plader}}", Ta = "Automatisk", Na = "Kunstner", Da = "Genre", Ca = "Stil", Ea = "År", za = "Plader", ja = "Aldrig afspillet", Ha = "Afspilninger denne uge", Ma = "Afspilninger denne måned", Ua = "Afspilninger i år", La = "Afspilninger i alt", Ga = "Mest afspillede plader", Fa = "Mest afspillede kunstnere", Oa = "Mest afspillede genrer", Ya = "Konto", qa = "—", Ba = "Noget gik galt", Va = {
  title: Ws,
  tabCollection: Ks,
  tabPick: Is,
  tabShelving: Zs,
  tabStats: Js,
  search: Qs,
  genreNonMusic: Xs,
  genres: eo,
  styles: to,
  owners: so,
  formats: oo,
  decades: ao,
  noYear: io,
  clearFilters: no,
  filtersButton: ro,
  removeFilter: lo,
  viewCovers: co,
  viewList: mo,
  edit: $o,
  label: po,
  settings: ho,
  close: yo,
  clearSelection: fo,
  erase: uo,
  filterSearch: go,
  noChoice: vo,
  playedAt: bo,
  notPlayedDays: _o,
  records: ko,
  noRecords: So,
  previous: wo,
  next: Ao,
  owner: Po,
  mediaCondition: xo,
  sleeveCondition: Ro,
  notes: To,
  save: No,
  plays: Do,
  lastPlayed: Co,
  never: Eo,
  deletePlay: zo,
  remove: jo,
  confirmRemove: Ho,
  back: Mo,
  pick: Uo,
  reroll: Lo,
  rediscover: Go,
  rediscoverAgain: Fo,
  markPlayed: Oo,
  played: Yo,
  neverPlayed: qo,
  openDetails: Bo,
  refine: Vo,
  shelfPosition: Wo,
  shelvingMode: Ko,
  allAccounts: Io,
  familiesTitle: Zo,
  familiesHelp: Jo,
  familiesToggle: Qo,
  rayonsTitle: Xo,
  rayonsHelp: ea,
  resetShelves: ta,
  confirmReset: sa,
  familyEnabled: oa,
  familyName: aa,
  familyGenres: ia,
  familyStyles: na,
  familyPriority: ra,
  familyUp: la,
  familyDown: ca,
  familyDelete: da,
  familyAdd: ma,
  familyNew: $a,
  familyRecords: pa,
  familiesSave: ha,
  familiesSaved: ya,
  familiesUnclassified: fa,
  familiesAddTo: ua,
  familyOverride: ga,
  sortedUnder: va,
  sortName: ba,
  sortTrigram: _a,
  sortSave: ka,
  sortReset: Sa,
  sortHelp: wa,
  sortSaved: Aa,
  artistsTitle: Pa,
  artistsHelp: xa,
  artistRecords: Ra,
  familyAuto: Ta,
  modeArtist: Na,
  modeGenre: Da,
  modeStyle: Ca,
  modeYear: Ea,
  statsRecords: za,
  statsNever: ja,
  statsWeek: Ha,
  statsMonth: Ma,
  statsYear: Ua,
  statsTotal: La,
  topRecords: Ga,
  topArtists: Fa,
  topGenres: Oa,
  account: Ya,
  none: qa,
  error: Ba
}, Wa = "Vinyl Library", Ka = "Sammlung", Ia = "Auswahl", Za = "Regalordnung", Ja = "Statistik", Qa = "Titel oder Künstler suchen", Xa = "Sonstiges", ei = "Genres", ti = "Stile", si = "Besitzer", oi = "Formate", ai = "Jahrzehnte", ii = "Ohne Jahr", ni = "Filter löschen", ri = "Filter", li = "Entfernen", ci = "Cover", di = "Liste", mi = "Bearbeiten", $i = "Label", pi = "Einstellungen", hi = "Schließen", yi = "Auswahl löschen", fi = "Feld leeren", ui = "Suchen…", gi = "Nichts vorhanden", vi = "Gespielt am (optional)", bi = "Nicht gespielt seit (Tagen)", _i = "{count, plural, one {# Platte} other {# Platten}}", ki = "Keine Platte gefunden.", Si = "Zurück", wi = "Weiter", Ai = "Besitzer", Pi = "Zustand der Platte", xi = "Zustand der Hülle", Ri = "Notizen", Ti = "Speichern", Ni = "Wiedergaben", Di = "Zuletzt gespielt:", Ci = "Nie", Ei = "Löschen", zi = "Aus Discogs entfernen", ji = "Diese Platte aus Discogs entfernen? Ihre Wiedergaben bleiben erhalten.", Hi = "Zurück", Mi = "Etwas auflegen", Ui = "Etwas anderes auflegen", Li = "Etwas wiederentdecken", Gi = "Etwas anderes wiederentdecken", Fi = "Als gespielt markieren", Oi = "Gespielt ✓", Yi = "Nie gespielt", qi = "Details anzeigen", Bi = "Auswahl eingrenzen", Vi = "Regal", Wi = "Regalmodus", Ki = "Alle Konten zusammen", Ii = "Regale", Zi = "Ein Regal fasst Discogs-Stile und -Genres zusammen. Eine Platte kommt in das erste Regal (mit der niedrigsten Prioritätsnummer), das einen ihrer Stile enthält. Gibt es keins, kommt sie in das erste Regal, das eines ihrer Genres enthält.", Ji = "Erweitert: Regale bearbeiten", Qi = "Zusatzregale", Xi = "Schalte die Regale ein, die dir gefallen. Eine Platte wechselt dann von ihrem Genre in das Regal, das besser zu ihr passt.", en = "Zurück zu den Standardregalen", tn = "Deine Regale durch die Standardregale ersetzen? Deine Entscheidungen für einzelne Platten bleiben erhalten.", sn = "Aktiv", on = "Name", an = "Discogs-Genres (gelten, wenn kein Stil passt)", nn = "Stile (durch Kommas getrennt, werden zuerst geprüft)", rn = "Priorität", ln = "Nach oben", cn = "Nach unten", dn = "Löschen", mn = "Regal hinzufügen", $n = "Neues Regal", pn = "{count, plural, one {# Platte} other {# Platten}}", hn = "Regale speichern", yn = "Regale gespeichert.", fn = "Stile ohne Regal", un = "Hinzufügen zu…", gn = "In ein anderes Regal stellen", vn = "Einsortiert unter", bn = "Name zum Einsortieren", _n = "Kürzel", kn = "Speichern", Sn = "Zurück zu automatisch", wn = "Die ersten drei Buchstaben des Namens, unter dem die Platte einsortiert ist. Ändere den Namen, dann folgt das Kürzel, oder gib ein eigenes ein.", An = "Gespeichert.", Pn = "Künstler", xn = "Alle Künstler in der Reihenfolge der Regale, mit dem Kürzel, das am Regal steht. Korrigiere ein Kürzel, um einen Künstler woanders einzusortieren.", Rn = "{count, plural, one {# Platte} other {# Platten}}", Tn = "Automatisch", Nn = "Künstler", Dn = "Genre", Cn = "Stil", En = "Jahr", zn = "Platten", jn = "Nie gespielt", Hn = "Wiedergaben diese Woche", Mn = "Wiedergaben diesen Monat", Un = "Wiedergaben dieses Jahr", Ln = "Wiedergaben insgesamt", Gn = "Meistgespielte Platten", Fn = "Meistgespielte Künstler", On = "Meistgespielte Genres", Yn = "Konto", qn = "—", Bn = "Etwas ist schiefgelaufen", Vn = {
  title: Wa,
  tabCollection: Ka,
  tabPick: Ia,
  tabShelving: Za,
  tabStats: Ja,
  search: Qa,
  genreNonMusic: Xa,
  genres: ei,
  styles: ti,
  owners: si,
  formats: oi,
  decades: ai,
  noYear: ii,
  clearFilters: ni,
  filtersButton: ri,
  removeFilter: li,
  viewCovers: ci,
  viewList: di,
  edit: mi,
  label: $i,
  settings: pi,
  close: hi,
  clearSelection: yi,
  erase: fi,
  filterSearch: ui,
  noChoice: gi,
  playedAt: vi,
  notPlayedDays: bi,
  records: _i,
  noRecords: ki,
  previous: Si,
  next: wi,
  owner: Ai,
  mediaCondition: Pi,
  sleeveCondition: xi,
  notes: Ri,
  save: Ti,
  plays: Ni,
  lastPlayed: Di,
  never: Ci,
  deletePlay: Ei,
  remove: zi,
  confirmRemove: ji,
  back: Hi,
  pick: Mi,
  reroll: Ui,
  rediscover: Li,
  rediscoverAgain: Gi,
  markPlayed: Fi,
  played: Oi,
  neverPlayed: Yi,
  openDetails: qi,
  refine: Bi,
  shelfPosition: Vi,
  shelvingMode: Wi,
  allAccounts: Ki,
  familiesTitle: Ii,
  familiesHelp: Zi,
  familiesToggle: Ji,
  rayonsTitle: Qi,
  rayonsHelp: Xi,
  resetShelves: en,
  confirmReset: tn,
  familyEnabled: sn,
  familyName: on,
  familyGenres: an,
  familyStyles: nn,
  familyPriority: rn,
  familyUp: ln,
  familyDown: cn,
  familyDelete: dn,
  familyAdd: mn,
  familyNew: $n,
  familyRecords: pn,
  familiesSave: hn,
  familiesSaved: yn,
  familiesUnclassified: fn,
  familiesAddTo: un,
  familyOverride: gn,
  sortedUnder: vn,
  sortName: bn,
  sortTrigram: _n,
  sortSave: kn,
  sortReset: Sn,
  sortHelp: wn,
  sortSaved: An,
  artistsTitle: Pn,
  artistsHelp: xn,
  artistRecords: Rn,
  familyAuto: Tn,
  modeArtist: Nn,
  modeGenre: Dn,
  modeStyle: Cn,
  modeYear: En,
  statsRecords: zn,
  statsNever: jn,
  statsWeek: Hn,
  statsMonth: Mn,
  statsYear: Un,
  statsTotal: Ln,
  topRecords: Gn,
  topArtists: Fn,
  topGenres: On,
  account: Yn,
  none: qn,
  error: Bn
}, Wn = "Vinyl Library", Kn = "Collection", In = "Pick", Zn = "Shelving", Jn = "Stats", Qn = "Search title or artist", Xn = "Other", er = "Genres", tr = "Styles", sr = "Owners", or = "Formats", ar = "Decades", ir = "No year", nr = "Clear filters", rr = "Filters", lr = "Remove", cr = "Covers", dr = "List", mr = "Edit", $r = "Label", pr = "Settings", hr = "Close", yr = "Clear", fr = "Clear the field", ur = "Search…", gr = "Nothing here", vr = "Played on (optional)", br = "Not played for (days)", _r = "{count, plural, one {# record} other {# records}}", kr = "No record found.", Sr = "Previous", wr = "Next", Ar = "Owner", Pr = "Media condition", xr = "Sleeve condition", Rr = "Notes", Tr = "Save", Nr = "Plays", Dr = "Last played", Cr = "Never", Er = "Delete", zr = "Remove from Discogs", jr = "Remove this record from Discogs? Its plays are kept.", Hr = "Back", Mr = "Play something", Ur = "Play something else", Lr = "Rediscover something", Gr = "Rediscover something else", Fr = "Mark as played", Or = "Played ✓", Yr = "Never played", qr = "Show the details", Br = "Refine the pick", Vr = "Shelf", Wr = "Shelving mode", Kr = "All accounts together", Ir = "Shelves", Zr = "A shelf gathers Discogs styles and genres. A record goes on the first shelf (lowest priority number) that lists one of its styles; if none does, on the first shelf that lists one of its genres.", Jr = "Advanced: edit the shelves", Qr = "Optional shelves", Xr = "Switch on the shelves you want. A record then leaves its genre for the shelf that fits it better.", el = "Back to the default shelves", tl = "Replace your shelves by the default ones? Your record-by-record choices are kept.", sl = "Enabled", ol = "Name", al = "Discogs genres (used when no style matches)", il = "Styles (comma-separated, checked first)", nl = "Priority", rl = "Move up", ll = "Move down", cl = "Delete", dl = "Add a shelf", ml = "New shelf", $l = "{count, plural, one {# record} other {# records}}", pl = "Save the shelves", hl = "Shelves saved.", yl = "Styles on no shelf", fl = "Add to…", ul = "Put on another shelf", gl = "Filed under", vl = "Name to file under", bl = "Trigram", _l = "Save", kl = "Back to automatic", Sl = "The first three letters of the name the record is filed under. Change the name and the trigram follows; or type your own.", wl = "Saved.", Al = "Artists", Pl = "Every artist in shelf order, with the trigram written on the shelf. Correct a trigram to file an artist elsewhere.", xl = "{count, plural, one {# record} other {# records}}", Rl = "Automatic", Tl = "Artist", Nl = "Genre", Dl = "Style", Cl = "Year", El = "Records", zl = "Never played", jl = "Plays this week", Hl = "Plays this month", Ml = "Plays this year", Ul = "Plays in total", Ll = "Top records", Gl = "Top artists", Fl = "Top genres", Ol = "Account", Yl = "—", ql = "Something went wrong", we = {
  title: Wn,
  tabCollection: Kn,
  tabPick: In,
  tabShelving: Zn,
  tabStats: Jn,
  search: Qn,
  genreNonMusic: Xn,
  genres: er,
  styles: tr,
  owners: sr,
  formats: or,
  decades: ar,
  noYear: ir,
  clearFilters: nr,
  filtersButton: rr,
  removeFilter: lr,
  viewCovers: cr,
  viewList: dr,
  edit: mr,
  label: $r,
  settings: pr,
  close: hr,
  clearSelection: yr,
  erase: fr,
  filterSearch: ur,
  noChoice: gr,
  playedAt: vr,
  notPlayedDays: br,
  records: _r,
  noRecords: kr,
  previous: Sr,
  next: wr,
  owner: Ar,
  mediaCondition: Pr,
  sleeveCondition: xr,
  notes: Rr,
  save: Tr,
  plays: Nr,
  lastPlayed: Dr,
  never: Cr,
  deletePlay: Er,
  remove: zr,
  confirmRemove: jr,
  back: Hr,
  pick: Mr,
  reroll: Ur,
  rediscover: Lr,
  rediscoverAgain: Gr,
  markPlayed: Fr,
  played: Or,
  neverPlayed: Yr,
  openDetails: qr,
  refine: Br,
  shelfPosition: Vr,
  shelvingMode: Wr,
  allAccounts: Kr,
  familiesTitle: Ir,
  familiesHelp: Zr,
  familiesToggle: Jr,
  rayonsTitle: Qr,
  rayonsHelp: Xr,
  resetShelves: el,
  confirmReset: tl,
  familyEnabled: sl,
  familyName: ol,
  familyGenres: al,
  familyStyles: il,
  familyPriority: nl,
  familyUp: rl,
  familyDown: ll,
  familyDelete: cl,
  familyAdd: dl,
  familyNew: ml,
  familyRecords: $l,
  familiesSave: pl,
  familiesSaved: hl,
  familiesUnclassified: yl,
  familiesAddTo: fl,
  familyOverride: ul,
  sortedUnder: gl,
  sortName: vl,
  sortTrigram: bl,
  sortSave: _l,
  sortReset: kl,
  sortHelp: Sl,
  sortSaved: wl,
  artistsTitle: Al,
  artistsHelp: Pl,
  artistRecords: xl,
  familyAuto: Rl,
  modeArtist: Tl,
  modeGenre: Nl,
  modeStyle: Dl,
  modeYear: Cl,
  statsRecords: El,
  statsNever: zl,
  statsWeek: jl,
  statsMonth: Hl,
  statsYear: Ml,
  statsTotal: Ul,
  topRecords: Ll,
  topArtists: Gl,
  topGenres: Fl,
  account: Ol,
  none: Yl,
  error: ql
}, Bl = "Vinyl Library", Vl = "Colección", Wl = "Elegir", Kl = "Estantería", Il = "Estadísticas", Zl = "Buscar título o artista", Jl = "Otros", Ql = "Géneros", Xl = "Estilos", ec = "Propietarios", tc = "Formatos", sc = "Décadas", oc = "Sin año", ac = "Quitar filtros", ic = "Filtros", nc = "Quitar", rc = "Portadas", lc = "Lista", cc = "Editar", dc = "Sello", mc = "Ajustes", $c = "Cerrar", pc = "Borrar", hc = "Vaciar el campo", yc = "Buscar…", fc = "Nada por aquí", uc = "Escuchado el (opcional)", gc = "Sin escuchar desde hace (días)", vc = "{count, plural, one {# disco} other {# discos}}", bc = "No se ha encontrado ningún disco.", _c = "Anterior", kc = "Siguiente", Sc = "Propietario", wc = "Estado del disco", Ac = "Estado de la funda", Pc = "Notas", xc = "Guardar", Rc = "Escuchas", Tc = "Última escucha:", Nc = "Nunca", Dc = "Eliminar", Cc = "Quitar de Discogs", Ec = "¿Quitar este disco de Discogs? Sus escuchas se conservan.", zc = "Volver", jc = "Escuchar algo", Hc = "Escuchar otra cosa", Mc = "Redescubrir algo", Uc = "Redescubrir otra cosa", Lc = "Marcar como escuchado", Gc = "Escuchado ✓", Fc = "Nunca escuchado", Oc = "Ver los detalles", Yc = "Afinar la elección", qc = "Estante", Bc = "Modo de estantería", Vc = "Todas las cuentas juntas", Wc = "Estantes", Kc = "Un estante reúne estilos y géneros de Discogs. Un disco va al primer estante (el de número de prioridad más bajo) que incluye uno de sus estilos; si ninguno lo hace, al primer estante que incluye uno de sus géneros.", Ic = "Avanzado: editar los estantes", Zc = "Estantes opcionales", Jc = "Activa los estantes que quieras. Así, un disco deja su género para ir al estante que mejor le encaje.", Qc = "Volver a los estantes por defecto", Xc = "¿Sustituir tus estantes por los de por defecto? Se conservan las elecciones que hayas hecho disco a disco.", ed = "Activado", td = "Nombre", sd = "Géneros de Discogs (se usan si ningún estilo coincide)", od = "Estilos (separados por comas, se comprueban primero)", ad = "Prioridad", id = "Subir", nd = "Bajar", rd = "Eliminar", ld = "Añadir un estante", cd = "Estante nuevo", dd = "{count, plural, one {# disco} other {# discos}}", md = "Guardar los estantes", $d = "Estantes guardados.", pd = "Estilos sin estante", hd = "Añadir a…", yd = "Poner en otro estante", fd = "Archivado como", ud = "Nombre para archivar", gd = "Trigrama", vd = "Guardar", bd = "Volver a automático", _d = "Las tres primeras letras del nombre con el que se archiva el disco. Cambia el nombre y el trigrama lo sigue; o escribe el tuyo.", kd = "Guardado.", Sd = "Artistas", wd = "Todos los artistas en el orden de los estantes, con el trigrama escrito en el estante. Corrige un trigrama para archivar a un artista en otro sitio.", Ad = "{count, plural, one {# disco} other {# discos}}", Pd = "Automático", xd = "Artista", Rd = "Género", Td = "Estilo", Nd = "Año", Dd = "Discos", Cd = "Nunca escuchados", Ed = "Escuchas esta semana", zd = "Escuchas este mes", jd = "Escuchas este año", Hd = "Escuchas en total", Md = "Discos más escuchados", Ud = "Artistas más escuchados", Ld = "Géneros más escuchados", Gd = "Cuenta", Fd = "—", Od = "Algo ha salido mal", Yd = {
  title: Bl,
  tabCollection: Vl,
  tabPick: Wl,
  tabShelving: Kl,
  tabStats: Il,
  search: Zl,
  genreNonMusic: Jl,
  genres: Ql,
  styles: Xl,
  owners: ec,
  formats: tc,
  decades: sc,
  noYear: oc,
  clearFilters: ac,
  filtersButton: ic,
  removeFilter: nc,
  viewCovers: rc,
  viewList: lc,
  edit: cc,
  label: dc,
  settings: mc,
  close: $c,
  clearSelection: pc,
  erase: hc,
  filterSearch: yc,
  noChoice: fc,
  playedAt: uc,
  notPlayedDays: gc,
  records: vc,
  noRecords: bc,
  previous: _c,
  next: kc,
  owner: Sc,
  mediaCondition: wc,
  sleeveCondition: Ac,
  notes: Pc,
  save: xc,
  plays: Rc,
  lastPlayed: Tc,
  never: Nc,
  deletePlay: Dc,
  remove: Cc,
  confirmRemove: Ec,
  back: zc,
  pick: jc,
  reroll: Hc,
  rediscover: Mc,
  rediscoverAgain: Uc,
  markPlayed: Lc,
  played: Gc,
  neverPlayed: Fc,
  openDetails: Oc,
  refine: Yc,
  shelfPosition: qc,
  shelvingMode: Bc,
  allAccounts: Vc,
  familiesTitle: Wc,
  familiesHelp: Kc,
  familiesToggle: Ic,
  rayonsTitle: Zc,
  rayonsHelp: Jc,
  resetShelves: Qc,
  confirmReset: Xc,
  familyEnabled: ed,
  familyName: td,
  familyGenres: sd,
  familyStyles: od,
  familyPriority: ad,
  familyUp: id,
  familyDown: nd,
  familyDelete: rd,
  familyAdd: ld,
  familyNew: cd,
  familyRecords: dd,
  familiesSave: md,
  familiesSaved: $d,
  familiesUnclassified: pd,
  familiesAddTo: hd,
  familyOverride: yd,
  sortedUnder: fd,
  sortName: ud,
  sortTrigram: gd,
  sortSave: vd,
  sortReset: bd,
  sortHelp: _d,
  sortSaved: kd,
  artistsTitle: Sd,
  artistsHelp: wd,
  artistRecords: Ad,
  familyAuto: Pd,
  modeArtist: xd,
  modeGenre: Rd,
  modeStyle: Td,
  modeYear: Nd,
  statsRecords: Dd,
  statsNever: Cd,
  statsWeek: Ed,
  statsMonth: zd,
  statsYear: jd,
  statsTotal: Hd,
  topRecords: Md,
  topArtists: Ud,
  topGenres: Ld,
  account: Gd,
  none: Fd,
  error: Od
}, qd = "Vinyl Library", Bd = "Kokoelma", Vd = "Valinta", Wd = "Hyllytys", Kd = "Tilastot", Id = "Hae nimeä tai esittäjää", Zd = "Muut", Jd = "Genret", Qd = "Tyylit", Xd = "Omistajat", em = "Formaatit", tm = "Vuosikymmenet", sm = "Ei vuotta", om = "Tyhjennä suodattimet", am = "Suodattimet", im = "Poista", nm = "Kannet", rm = "Lista", lm = "Muokkaa", cm = "Levy-yhtiö", dm = "Asetukset", mm = "Sulje", $m = "Tyhjennä", pm = "Tyhjennä kenttä", hm = "Hae…", ym = "Ei vaihtoehtoja", fm = "Soitettu (valinnainen)", um = "Soittamatta (päivää)", gm = "{count, plural, one {# levy} other {# levyä}}", vm = "Levyjä ei löytynyt.", bm = "Edellinen", _m = "Seuraava", km = "Omistaja", Sm = "Levyn kunto", wm = "Kannen kunto", Am = "Muistiinpanot", Pm = "Tallenna", xm = "Soitot", Rm = "Viimeksi soitettu:", Tm = "Ei koskaan", Nm = "Poista", Dm = "Poista Discogsista", Cm = "Poistetaanko tämä levy Discogsista? Sen soitot säilyvät.", Em = "Takaisin", zm = "Soita jotain", jm = "Soita jotain muuta", Hm = "Löydä uudelleen jotain", Mm = "Löydä uudelleen jotain muuta", Um = "Merkitse soitetuksi", Lm = "Soitettu ✓", Gm = "Ei koskaan soitettu", Fm = "Näytä tiedot", Om = "Tarkenna valintaa", Ym = "Hylly", qm = "Hyllytystapa", Bm = "Kaikki tilit yhdessä", Vm = "Hyllyt", Wm = "Hylly kokoaa yhteen Discogsin tyylejä ja genrejä. Levy menee ensimmäiselle hyllylle (pienin tärkeysnumero), joka listaa jonkin sen tyyleistä. Jos mikään ei listaa, levy menee ensimmäiselle hyllylle, joka listaa jonkin sen genreistä.", Km = "Lisäasetus: muokkaa hyllyjä", Im = "Valinnaiset hyllyt", Zm = "Ota käyttöön haluamasi hyllyt. Levy siirtyy silloin genrestään hyllylle, joka sopii sille paremmin.", Jm = "Palauta oletushyllyt", Qm = "Korvataanko hyllysi oletushyllyillä? Levykohtaiset valintasi säilyvät.", Xm = "Käytössä", e$ = "Nimi", t$ = "Discogs-genret (käytetään, kun tyyli ei täsmää)", s$ = "Tyylit (pilkulla erotettuina, tarkistetaan ensin)", o$ = "Tärkeys", a$ = "Siirrä ylös", i$ = "Siirrä alas", n$ = "Poista", r$ = "Lisää hylly", l$ = "Uusi hylly", c$ = "{count, plural, one {# levy} other {# levyä}}", d$ = "Tallenna hyllyt", m$ = "Hyllyt tallennettu.", $$ = "Tyylit ilman hyllyä", p$ = "Lisää hyllylle…", h$ = "Siirrä toiselle hyllylle", y$ = "Hyllytetty nimellä", f$ = "Hyllytysnimi", u$ = "Kolmikirjain", g$ = "Tallenna", v$ = "Takaisin automaattiseen", b$ = "Kolme ensimmäistä kirjainta nimestä, jolla levy hyllytetään. Kun muutat nimeä, kolmikirjain seuraa mukana, tai voit kirjoittaa oman.", _$ = "Tallennettu.", k$ = "Esittäjät", S$ = "Kaikki esittäjät hyllyjärjestyksessä sekä hyllyyn merkitty kolmikirjain. Korjaa kolmikirjain, jos haluat hyllyttää esittäjän muualle.", w$ = "{count, plural, one {# levy} other {# levyä}}", A$ = "Automaattinen", P$ = "Esittäjä", x$ = "Genre", R$ = "Tyyli", T$ = "Vuosi", N$ = "Levyt", D$ = "Ei koskaan soitettu", C$ = "Soitot tällä viikolla", E$ = "Soitot tässä kuussa", z$ = "Soitot tänä vuonna", j$ = "Soitot yhteensä", H$ = "Suosituimmat levyt", M$ = "Suosituimmat esittäjät", U$ = "Suosituimmat genret", L$ = "Tili", G$ = "—", F$ = "Jokin meni pieleen", O$ = {
  title: qd,
  tabCollection: Bd,
  tabPick: Vd,
  tabShelving: Wd,
  tabStats: Kd,
  search: Id,
  genreNonMusic: Zd,
  genres: Jd,
  styles: Qd,
  owners: Xd,
  formats: em,
  decades: tm,
  noYear: sm,
  clearFilters: om,
  filtersButton: am,
  removeFilter: im,
  viewCovers: nm,
  viewList: rm,
  edit: lm,
  label: cm,
  settings: dm,
  close: mm,
  clearSelection: $m,
  erase: pm,
  filterSearch: hm,
  noChoice: ym,
  playedAt: fm,
  notPlayedDays: um,
  records: gm,
  noRecords: vm,
  previous: bm,
  next: _m,
  owner: km,
  mediaCondition: Sm,
  sleeveCondition: wm,
  notes: Am,
  save: Pm,
  plays: xm,
  lastPlayed: Rm,
  never: Tm,
  deletePlay: Nm,
  remove: Dm,
  confirmRemove: Cm,
  back: Em,
  pick: zm,
  reroll: jm,
  rediscover: Hm,
  rediscoverAgain: Mm,
  markPlayed: Um,
  played: Lm,
  neverPlayed: Gm,
  openDetails: Fm,
  refine: Om,
  shelfPosition: Ym,
  shelvingMode: qm,
  allAccounts: Bm,
  familiesTitle: Vm,
  familiesHelp: Wm,
  familiesToggle: Km,
  rayonsTitle: Im,
  rayonsHelp: Zm,
  resetShelves: Jm,
  confirmReset: Qm,
  familyEnabled: Xm,
  familyName: e$,
  familyGenres: t$,
  familyStyles: s$,
  familyPriority: o$,
  familyUp: a$,
  familyDown: i$,
  familyDelete: n$,
  familyAdd: r$,
  familyNew: l$,
  familyRecords: c$,
  familiesSave: d$,
  familiesSaved: m$,
  familiesUnclassified: $$,
  familiesAddTo: p$,
  familyOverride: h$,
  sortedUnder: y$,
  sortName: f$,
  sortTrigram: u$,
  sortSave: g$,
  sortReset: v$,
  sortHelp: b$,
  sortSaved: _$,
  artistsTitle: k$,
  artistsHelp: S$,
  artistRecords: w$,
  familyAuto: A$,
  modeArtist: P$,
  modeGenre: x$,
  modeStyle: R$,
  modeYear: T$,
  statsRecords: N$,
  statsNever: D$,
  statsWeek: C$,
  statsMonth: E$,
  statsYear: z$,
  statsTotal: j$,
  topRecords: H$,
  topArtists: M$,
  topGenres: U$,
  account: L$,
  none: G$,
  error: F$
}, Y$ = "Vinyl Library", q$ = "Collection", B$ = "Tirage", V$ = "Rangement", W$ = "Stats", K$ = "Rechercher un titre ou un artiste", I$ = "Autre", Z$ = "Genres", J$ = "Styles", Q$ = "Propriétaires", X$ = "Formats", ep = "Décennies", tp = "Sans année", sp = "Effacer les filtres", op = "Filtres", ap = "Retirer", ip = "Pochettes", np = "Liste", rp = "Modifier", lp = "Label", cp = "Réglages", dp = "Fermer", mp = "Tout décocher", $p = "Vider le champ", pp = "Rechercher…", hp = "Rien à choisir", yp = "Écouté le (facultatif)", fp = "Non écouté depuis (jours)", up = "{count, plural, one {# disque} other {# disques}}", gp = "Aucun disque trouvé.", vp = "Précédent", bp = "Suivant", _p = "Propriétaire", kp = "État du disque", Sp = "État de la pochette", wp = "Notes", Ap = "Enregistrer", Pp = "Écoutes", xp = "Dernière écoute :", Rp = "Jamais", Tp = "Supprimer", Np = "Retirer de Discogs", Dp = "Retirer ce disque de Discogs ? Ses écoutes sont conservées.", Cp = "Retour", Ep = "Écouter quelque chose", zp = "Écouter autre chose", jp = "Redécouvrir quelque chose", Hp = "Redécouvrir autre chose", Mp = "Indiquer comme écouté", Up = "Écouté ✓", Lp = "Jamais écouté", Gp = "Voir le détail", Fp = "Affiner le tirage", Op = "Étagère", Yp = "Mode de rangement", qp = "Tous les comptes ensemble", Bp = "Étagères", Vp = "Une étagère réunit des styles et des genres Discogs. Un disque va sur la première étagère (numéro de priorité le plus bas) qui contient l'un de ses styles ; sinon, sur la première qui contient l'un de ses genres.", Wp = "Avancé : modifier les étagères", Kp = "Rayons en option", Ip = "Activez les rayons qui vous conviennent. Un disque quitte alors son genre pour le rayon qui lui va mieux.", Zp = "Revenir aux étagères d'origine", Jp = "Remplacer vos étagères par celles d'origine ? Vos choix disque par disque sont conservés.", Qp = "Activée", Xp = "Nom", eh = "Genres Discogs (utilisés si aucun style ne correspond)", th = "Styles (séparés par des virgules, vérifiés en premier)", sh = "Priorité", oh = "Monter", ah = "Descendre", ih = "Supprimer", nh = "Ajouter une étagère", rh = "Nouvelle étagère", lh = "{count, plural, one {# disque} other {# disques}}", ch = "Enregistrer les étagères", dh = "Étagères enregistrées.", mh = "Styles sur aucune étagère", $h = "Ajouter à…", ph = "Ranger sur une autre étagère", hh = "Rangé sous", yh = "Nom de rangement", fh = "Trigramme", uh = "Enregistrer", gh = "Revenir au calcul automatique", vh = "Les trois premières lettres du nom sous lequel le disque est rangé. Changez le nom et le trigramme suit ; ou saisissez le vôtre.", bh = "Enregistré.", _h = "Artistes", kh = "Tous les artistes dans l'ordre des étagères, avec le trigramme écrit sur l'étagère. Corrigez un trigramme pour ranger un artiste ailleurs.", Sh = "{count, plural, one {# disque} other {# disques}}", wh = "Automatique", Ah = "Artiste", Ph = "Genre", xh = "Style", Rh = "Année", Th = "Disques", Nh = "Jamais écoutés", Dh = "Écoutes cette semaine", Ch = "Écoutes ce mois-ci", Eh = "Écoutes cette année", zh = "Écoutes au total", jh = "Disques les plus écoutés", Hh = "Artistes les plus écoutés", Mh = "Genres les plus écoutés", Uh = "Compte", Lh = "—", Gh = "Une erreur est survenue", Fh = {
  title: Y$,
  tabCollection: q$,
  tabPick: B$,
  tabShelving: V$,
  tabStats: W$,
  search: K$,
  genreNonMusic: I$,
  genres: Z$,
  styles: J$,
  owners: Q$,
  formats: X$,
  decades: ep,
  noYear: tp,
  clearFilters: sp,
  filtersButton: op,
  removeFilter: ap,
  viewCovers: ip,
  viewList: np,
  edit: rp,
  label: lp,
  settings: cp,
  close: dp,
  clearSelection: mp,
  erase: $p,
  filterSearch: pp,
  noChoice: hp,
  playedAt: yp,
  notPlayedDays: fp,
  records: up,
  noRecords: gp,
  previous: vp,
  next: bp,
  owner: _p,
  mediaCondition: kp,
  sleeveCondition: Sp,
  notes: wp,
  save: Ap,
  plays: Pp,
  lastPlayed: xp,
  never: Rp,
  deletePlay: Tp,
  remove: Np,
  confirmRemove: Dp,
  back: Cp,
  pick: Ep,
  reroll: zp,
  rediscover: jp,
  rediscoverAgain: Hp,
  markPlayed: Mp,
  played: Up,
  neverPlayed: Lp,
  openDetails: Gp,
  refine: Fp,
  shelfPosition: Op,
  shelvingMode: Yp,
  allAccounts: qp,
  familiesTitle: Bp,
  familiesHelp: Vp,
  familiesToggle: Wp,
  rayonsTitle: Kp,
  rayonsHelp: Ip,
  resetShelves: Zp,
  confirmReset: Jp,
  familyEnabled: Qp,
  familyName: Xp,
  familyGenres: eh,
  familyStyles: th,
  familyPriority: sh,
  familyUp: oh,
  familyDown: ah,
  familyDelete: ih,
  familyAdd: nh,
  familyNew: rh,
  familyRecords: lh,
  familiesSave: ch,
  familiesSaved: dh,
  familiesUnclassified: mh,
  familiesAddTo: $h,
  familyOverride: ph,
  sortedUnder: hh,
  sortName: yh,
  sortTrigram: fh,
  sortSave: uh,
  sortReset: gh,
  sortHelp: vh,
  sortSaved: bh,
  artistsTitle: _h,
  artistsHelp: kh,
  artistRecords: Sh,
  familyAuto: wh,
  modeArtist: Ah,
  modeGenre: Ph,
  modeStyle: xh,
  modeYear: Rh,
  statsRecords: Th,
  statsNever: Nh,
  statsWeek: Dh,
  statsMonth: Ch,
  statsYear: Eh,
  statsTotal: zh,
  topRecords: jh,
  topArtists: Hh,
  topGenres: Mh,
  account: Uh,
  none: Lh,
  error: Gh
}, Oh = "Vinyl Library", Yh = "Collezione", qh = "Scelta", Bh = "Scaffali", Vh = "Statistiche", Wh = "Cerca titolo o artista", Kh = "Altro", Ih = "Generi", Zh = "Stili", Jh = "Proprietari", Qh = "Formati", Xh = "Decenni", ey = "Senza anno", ty = "Cancella filtri", sy = "Filtri", oy = "Rimuovi", ay = "Copertine", iy = "Elenco", ny = "Modifica", ry = "Etichetta", ly = "Impostazioni", cy = "Chiudi", dy = "Azzera", my = "Svuota il campo", $y = "Cerca…", py = "Niente da scegliere", hy = "Ascoltato il (opzionale)", yy = "Non ascoltato da (giorni)", fy = "{count, plural, one {# disco} other {# dischi}}", uy = "Nessun disco trovato.", gy = "Precedente", vy = "Successivo", by = "Proprietario", _y = "Condizione del disco", ky = "Condizione della copertina", Sy = "Note", wy = "Salva", Ay = "Ascolti", Py = "Ultimo ascolto:", xy = "Mai", Ry = "Elimina", Ty = "Rimuovi da Discogs", Ny = "Rimuovere questo disco da Discogs? I suoi ascolti vengono conservati.", Dy = "Indietro", Cy = "Ascolta qualcosa", Ey = "Ascolta altro", zy = "Riscopri qualcosa", jy = "Riscopri altro", Hy = "Segna come ascoltato", My = "Ascoltato ✓", Uy = "Mai ascoltato", Ly = "Mostra i dettagli", Gy = "Affina la scelta", Fy = "Scaffale", Oy = "Modalità di disposizione", Yy = "Tutti gli account insieme", qy = "Scaffali", By = "Uno scaffale raccoglie stili e generi Discogs. Un disco va sul primo scaffale (numero di priorità più basso) che elenca uno dei suoi stili; se nessuno lo fa, sul primo scaffale che elenca uno dei suoi generi.", Vy = "Avanzate: modifica gli scaffali", Wy = "Scaffali opzionali", Ky = "Attiva gli scaffali che vuoi. Un disco lascia così il suo genere per lo scaffale che gli si addice di più.", Iy = "Torna agli scaffali predefiniti", Zy = "Sostituire i tuoi scaffali con quelli predefiniti? Le scelte fatte disco per disco vengono conservate.", Jy = "Attivo", Qy = "Nome", Xy = "Generi Discogs (usati se nessuno stile corrisponde)", ef = "Stili (separati da virgole, controllati per primi)", tf = "Priorità", sf = "Sposta su", of = "Sposta giù", af = "Elimina", nf = "Aggiungi uno scaffale", rf = "Nuovo scaffale", lf = "{count, plural, one {# disco} other {# dischi}}", cf = "Salva gli scaffali", df = "Scaffali salvati.", mf = "Stili senza scaffale", $f = "Aggiungi a…", pf = "Metti su un altro scaffale", hf = "Archiviato sotto", yf = "Nome di archiviazione", ff = "Trigramma", uf = "Salva", gf = "Torna all'automatico", vf = "Le prime tre lettere del nome sotto cui il disco è archiviato. Cambia il nome e il trigramma si adegua; oppure scrivi il tuo.", bf = "Salvato.", _f = "Artisti", kf = "Tutti gli artisti nell'ordine degli scaffali, con il trigramma scritto sullo scaffale. Correggi un trigramma per archiviare un artista altrove.", Sf = "{count, plural, one {# disco} other {# dischi}}", wf = "Automatico", Af = "Artista", Pf = "Genere", xf = "Stile", Rf = "Anno", Tf = "Dischi", Nf = "Mai ascoltati", Df = "Ascolti questa settimana", Cf = "Ascolti questo mese", Ef = "Ascolti quest'anno", zf = "Ascolti in totale", jf = "Dischi più ascoltati", Hf = "Artisti più ascoltati", Mf = "Generi più ascoltati", Uf = "Account", Lf = "—", Gf = "Qualcosa è andato storto", Ff = {
  title: Oh,
  tabCollection: Yh,
  tabPick: qh,
  tabShelving: Bh,
  tabStats: Vh,
  search: Wh,
  genreNonMusic: Kh,
  genres: Ih,
  styles: Zh,
  owners: Jh,
  formats: Qh,
  decades: Xh,
  noYear: ey,
  clearFilters: ty,
  filtersButton: sy,
  removeFilter: oy,
  viewCovers: ay,
  viewList: iy,
  edit: ny,
  label: ry,
  settings: ly,
  close: cy,
  clearSelection: dy,
  erase: my,
  filterSearch: $y,
  noChoice: py,
  playedAt: hy,
  notPlayedDays: yy,
  records: fy,
  noRecords: uy,
  previous: gy,
  next: vy,
  owner: by,
  mediaCondition: _y,
  sleeveCondition: ky,
  notes: Sy,
  save: wy,
  plays: Ay,
  lastPlayed: Py,
  never: xy,
  deletePlay: Ry,
  remove: Ty,
  confirmRemove: Ny,
  back: Dy,
  pick: Cy,
  reroll: Ey,
  rediscover: zy,
  rediscoverAgain: jy,
  markPlayed: Hy,
  played: My,
  neverPlayed: Uy,
  openDetails: Ly,
  refine: Gy,
  shelfPosition: Fy,
  shelvingMode: Oy,
  allAccounts: Yy,
  familiesTitle: qy,
  familiesHelp: By,
  familiesToggle: Vy,
  rayonsTitle: Wy,
  rayonsHelp: Ky,
  resetShelves: Iy,
  confirmReset: Zy,
  familyEnabled: Jy,
  familyName: Qy,
  familyGenres: Xy,
  familyStyles: ef,
  familyPriority: tf,
  familyUp: sf,
  familyDown: of,
  familyDelete: af,
  familyAdd: nf,
  familyNew: rf,
  familyRecords: lf,
  familiesSave: cf,
  familiesSaved: df,
  familiesUnclassified: mf,
  familiesAddTo: $f,
  familyOverride: pf,
  sortedUnder: hf,
  sortName: yf,
  sortTrigram: ff,
  sortSave: uf,
  sortReset: gf,
  sortHelp: vf,
  sortSaved: bf,
  artistsTitle: _f,
  artistsHelp: kf,
  artistRecords: Sf,
  familyAuto: wf,
  modeArtist: Af,
  modeGenre: Pf,
  modeStyle: xf,
  modeYear: Rf,
  statsRecords: Tf,
  statsNever: Nf,
  statsWeek: Df,
  statsMonth: Cf,
  statsYear: Ef,
  statsTotal: zf,
  topRecords: jf,
  topArtists: Hf,
  topGenres: Mf,
  account: Uf,
  none: Lf,
  error: Gf
}, Of = "Vinyl Library", Yf = "コレクション", qf = "おまかせ", Bf = "棚割り", Vf = "統計", Wf = "タイトルまたはアーティストを検索", Kf = "その他", If = "ジャンル", Zf = "スタイル", Jf = "所有者", Qf = "フォーマット", Xf = "年代", eu = "年なし", tu = "フィルターをクリア", su = "フィルター", ou = "外す", au = "ジャケット", iu = "リスト", nu = "編集", ru = "レーベル", lu = "設定", cu = "閉じる", du = "選択を解除", mu = "入力を消去", $u = "検索…", pu = "選択肢がありません", hu = "再生日（任意）", yu = "未再生の日数", fu = "{count, plural, other {#枚}}", uu = "レコードが見つかりません。", gu = "前へ", vu = "次へ", bu = "所有者", _u = "盤のコンディション", ku = "ジャケットのコンディション", Su = "メモ", wu = "保存", Au = "再生", Pu = "最終再生：", xu = "なし", Ru = "削除", Tu = "Discogsから削除", Nu = "このレコードをDiscogsから削除しますか？再生の記録は残ります。", Du = "戻る", Cu = "何か聴く", Eu = "別のを聴く", zu = "何か再発見", ju = "別のを再発見", Hu = "再生済みにする", Mu = "再生済み ✓", Uu = "未再生", Lu = "詳細を表示", Gu = "おまかせを絞り込む", Fu = "棚", Ou = "棚割りモード", Yu = "すべてのアカウントをまとめる", qu = "棚", Bu = "棚はDiscogsのスタイルとジャンルをまとめたものです。レコードは、スタイルのどれかを含む最初の棚（優先度の番号が最も小さい棚）に入ります。該当する棚がなければ、ジャンルのどれかを含む最初の棚に入ります。", Vu = "詳細設定：棚を編集", Wu = "オプション棚", Ku = "使いたい棚をオンにしてください。レコードはジャンルの棚から、より合う棚に移ります。", Iu = "デフォルトの棚に戻す", Zu = "棚をデフォルトのものに置き換えますか？レコードごとの設定は残ります。", Ju = "有効", Qu = "名前", Xu = "Discogsのジャンル（合うスタイルがないときに使用）", eg = "スタイル（カンマ区切り、最優先で判定）", tg = "優先度", sg = "上へ", og = "下へ", ag = "削除", ig = "棚を追加", ng = "新しい棚", rg = "{count, plural, other {#枚}}", lg = "棚を保存", cg = "棚を保存しました。", dg = "どの棚にもないスタイル", mg = "追加先…", $g = "別の棚に入れる", pg = "分類名", hg = "分類に使う名前", yg = "3文字コード", fg = "保存", ug = "自動に戻す", gg = "レコードを分類する名前の最初の3文字です。名前を変えると3文字コードも変わります。自分で入力することもできます。", vg = "保存しました。", bg = "アーティスト", _g = "すべてのアーティストを棚の順に表示します。棚に書かれている3文字コードも一緒に表示されます。3文字コードを直すと、アーティストを別の場所に分類できます。", kg = "{count, plural, other {#枚}}", Sg = "自動", wg = "アーティスト", Ag = "ジャンル", Pg = "スタイル", xg = "年", Rg = "レコード", Tg = "未再生", Ng = "今週の再生", Dg = "今月の再生", Cg = "今年の再生", Eg = "再生の合計", zg = "よく聴くレコード", jg = "よく聴くアーティスト", Hg = "よく聴くジャンル", Mg = "アカウント", Ug = "—", Lg = "問題が発生しました", Gg = {
  title: Of,
  tabCollection: Yf,
  tabPick: qf,
  tabShelving: Bf,
  tabStats: Vf,
  search: Wf,
  genreNonMusic: Kf,
  genres: If,
  styles: Zf,
  owners: Jf,
  formats: Qf,
  decades: Xf,
  noYear: eu,
  clearFilters: tu,
  filtersButton: su,
  removeFilter: ou,
  viewCovers: au,
  viewList: iu,
  edit: nu,
  label: ru,
  settings: lu,
  close: cu,
  clearSelection: du,
  erase: mu,
  filterSearch: $u,
  noChoice: pu,
  playedAt: hu,
  notPlayedDays: yu,
  records: fu,
  noRecords: uu,
  previous: gu,
  next: vu,
  owner: bu,
  mediaCondition: _u,
  sleeveCondition: ku,
  notes: Su,
  save: wu,
  plays: Au,
  lastPlayed: Pu,
  never: xu,
  deletePlay: Ru,
  remove: Tu,
  confirmRemove: Nu,
  back: Du,
  pick: Cu,
  reroll: Eu,
  rediscover: zu,
  rediscoverAgain: ju,
  markPlayed: Hu,
  played: Mu,
  neverPlayed: Uu,
  openDetails: Lu,
  refine: Gu,
  shelfPosition: Fu,
  shelvingMode: Ou,
  allAccounts: Yu,
  familiesTitle: qu,
  familiesHelp: Bu,
  familiesToggle: Vu,
  rayonsTitle: Wu,
  rayonsHelp: Ku,
  resetShelves: Iu,
  confirmReset: Zu,
  familyEnabled: Ju,
  familyName: Qu,
  familyGenres: Xu,
  familyStyles: eg,
  familyPriority: tg,
  familyUp: sg,
  familyDown: og,
  familyDelete: ag,
  familyAdd: ig,
  familyNew: ng,
  familyRecords: rg,
  familiesSave: lg,
  familiesSaved: cg,
  familiesUnclassified: dg,
  familiesAddTo: mg,
  familyOverride: $g,
  sortedUnder: pg,
  sortName: hg,
  sortTrigram: yg,
  sortSave: fg,
  sortReset: ug,
  sortHelp: gg,
  sortSaved: vg,
  artistsTitle: bg,
  artistsHelp: _g,
  artistRecords: kg,
  familyAuto: Sg,
  modeArtist: wg,
  modeGenre: Ag,
  modeStyle: Pg,
  modeYear: xg,
  statsRecords: Rg,
  statsNever: Tg,
  statsWeek: Ng,
  statsMonth: Dg,
  statsYear: Cg,
  statsTotal: Eg,
  topRecords: zg,
  topArtists: jg,
  topGenres: Hg,
  account: Mg,
  none: Ug,
  error: Lg
}, Fg = "Vinyl Library", Og = "Samling", Yg = "Velg", qg = "Hyller", Bg = "Statistikk", Vg = "Søk etter tittel eller artist", Wg = "Annet", Kg = "Sjangere", Ig = "Stiler", Zg = "Eiere", Jg = "Formater", Qg = "Tiår", Xg = "Uten år", ev = "Fjern filtre", tv = "Filtre", sv = "Fjern", ov = "Omslag", av = "Liste", iv = "Rediger", nv = "Plateselskap", rv = "Innstillinger", lv = "Lukk", cv = "Tøm", dv = "Tøm feltet", mv = "Søk…", $v = "Ingenting her", pv = "Spilt den (valgfritt)", hv = "Ikke spilt på (dager)", yv = "{count, plural, one {# plate} other {# plater}}", fv = "Ingen plater funnet.", uv = "Forrige", gv = "Neste", vv = "Eier", bv = "Tilstand, plate", _v = "Tilstand, omslag", kv = "Notater", Sv = "Lagre", wv = "Avspillinger", Av = "Sist spilt:", Pv = "Aldri", xv = "Slett", Rv = "Fjern fra Discogs", Tv = "Fjerne denne platen fra Discogs? Avspillingene beholdes.", Nv = "Tilbake", Dv = "Spill noe", Cv = "Spill noe annet", Ev = "Gjenoppdag noe", zv = "Gjenoppdag noe annet", jv = "Merk som spilt", Hv = "Spilt ✓", Mv = "Aldri spilt", Uv = "Vis detaljer", Lv = "Begrens valget", Gv = "Hylle", Fv = "Hyllemodus", Ov = "Alle kontoer samlet", Yv = "Hyller", qv = "En hylle samler Discogs-stiler og -sjangere. En plate havner på den første hyllen (laveste prioritetsnummer) som har en av stilene dens. Hvis ingen har det, havner den på den første hyllen som har en av sjangrene dens.", Bv = "Avansert: rediger hyllene", Vv = "Valgfrie hyller", Wv = "Slå på hyllene du vil ha. En plate forlater da sjangeren sin for hyllen som passer bedre.", Kv = "Tilbake til standardhyllene", Iv = "Erstatte hyllene dine med standardhyllene? Valgene dine for enkeltplater beholdes.", Zv = "På", Jv = "Navn", Qv = "Discogs-sjangere (brukes når ingen stil passer)", Xv = "Stiler (kommaseparert, sjekkes først)", eb = "Prioritet", tb = "Flytt opp", sb = "Flytt ned", ob = "Slett", ab = "Legg til en hylle", ib = "Ny hylle", nb = "{count, plural, one {# plate} other {# plater}}", rb = "Lagre hyllene", lb = "Hyllene er lagret.", cb = "Stiler uten hylle", db = "Legg til i…", mb = "Legg på en annen hylle", $b = "Sortert under", pb = "Navn å sortere under", hb = "Trigram", yb = "Lagre", fb = "Tilbake til automatisk", ub = "De tre første bokstavene i navnet platen er sortert under. Endre navnet, så følger trigrammet med, eller skriv inn ditt eget.", gb = "Lagret.", vb = "Artister", bb = "Alle artister i hyllerekkefølge, med trigrammet som står på hyllen. Rett et trigram for å sortere en artist et annet sted.", _b = "{count, plural, one {# plate} other {# plater}}", kb = "Automatisk", Sb = "Artist", wb = "Sjanger", Ab = "Stil", Pb = "År", xb = "Plater", Rb = "Aldri spilt", Tb = "Avspillinger denne uken", Nb = "Avspillinger denne måneden", Db = "Avspillinger i år", Cb = "Avspillinger totalt", Eb = "Mest spilte plater", zb = "Mest spilte artister", jb = "Mest spilte sjangere", Hb = "Konto", Mb = "—", Ub = "Noe gikk galt", Lb = {
  title: Fg,
  tabCollection: Og,
  tabPick: Yg,
  tabShelving: qg,
  tabStats: Bg,
  search: Vg,
  genreNonMusic: Wg,
  genres: Kg,
  styles: Ig,
  owners: Zg,
  formats: Jg,
  decades: Qg,
  noYear: Xg,
  clearFilters: ev,
  filtersButton: tv,
  removeFilter: sv,
  viewCovers: ov,
  viewList: av,
  edit: iv,
  label: nv,
  settings: rv,
  close: lv,
  clearSelection: cv,
  erase: dv,
  filterSearch: mv,
  noChoice: $v,
  playedAt: pv,
  notPlayedDays: hv,
  records: yv,
  noRecords: fv,
  previous: uv,
  next: gv,
  owner: vv,
  mediaCondition: bv,
  sleeveCondition: _v,
  notes: kv,
  save: Sv,
  plays: wv,
  lastPlayed: Av,
  never: Pv,
  deletePlay: xv,
  remove: Rv,
  confirmRemove: Tv,
  back: Nv,
  pick: Dv,
  reroll: Cv,
  rediscover: Ev,
  rediscoverAgain: zv,
  markPlayed: jv,
  played: Hv,
  neverPlayed: Mv,
  openDetails: Uv,
  refine: Lv,
  shelfPosition: Gv,
  shelvingMode: Fv,
  allAccounts: Ov,
  familiesTitle: Yv,
  familiesHelp: qv,
  familiesToggle: Bv,
  rayonsTitle: Vv,
  rayonsHelp: Wv,
  resetShelves: Kv,
  confirmReset: Iv,
  familyEnabled: Zv,
  familyName: Jv,
  familyGenres: Qv,
  familyStyles: Xv,
  familyPriority: eb,
  familyUp: tb,
  familyDown: sb,
  familyDelete: ob,
  familyAdd: ab,
  familyNew: ib,
  familyRecords: nb,
  familiesSave: rb,
  familiesSaved: lb,
  familiesUnclassified: cb,
  familiesAddTo: db,
  familyOverride: mb,
  sortedUnder: $b,
  sortName: pb,
  sortTrigram: hb,
  sortSave: yb,
  sortReset: fb,
  sortHelp: ub,
  sortSaved: gb,
  artistsTitle: vb,
  artistsHelp: bb,
  artistRecords: _b,
  familyAuto: kb,
  modeArtist: Sb,
  modeGenre: wb,
  modeStyle: Ab,
  modeYear: Pb,
  statsRecords: xb,
  statsNever: Rb,
  statsWeek: Tb,
  statsMonth: Nb,
  statsYear: Db,
  statsTotal: Cb,
  topRecords: Eb,
  topArtists: zb,
  topGenres: jb,
  account: Hb,
  none: Mb,
  error: Ub
}, Gb = "Vinyl Library", Fb = "Collectie", Ob = "Keuze", Yb = "Indeling", qb = "Statistieken", Bb = "Zoek op titel of artiest", Vb = "Overig", Wb = "Genres", Kb = "Stijlen", Ib = "Eigenaren", Zb = "Formaten", Jb = "Decennia", Qb = "Geen jaar", Xb = "Filters wissen", e_ = "Filters", t_ = "Verwijderen", s_ = "Hoezen", o_ = "Lijst", a_ = "Bewerken", i_ = "Label", n_ = "Instellingen", r_ = "Sluiten", l_ = "Wissen", c_ = "Veld leegmaken", d_ = "Zoeken…", m_ = "Niets te kiezen", $_ = "Gedraaid op (optioneel)", p_ = "Niet gedraaid sinds (dagen)", h_ = "{count, plural, one {# plaat} other {# platen}}", y_ = "Geen platen gevonden.", f_ = "Vorige", u_ = "Volgende", g_ = "Eigenaar", v_ = "Conditie van de plaat", b_ = "Conditie van de hoes", __ = "Notities", k_ = "Opslaan", S_ = "Draaibeurten", w_ = "Laatst gedraaid:", A_ = "Nooit", P_ = "Verwijderen", x_ = "Verwijderen uit Discogs", R_ = "Deze plaat uit Discogs verwijderen? De draaibeurten blijven bewaard.", T_ = "Terug", N_ = "Draai iets", D_ = "Draai iets anders", C_ = "Herontdek iets", E_ = "Herontdek iets anders", z_ = "Markeer als gedraaid", j_ = "Gedraaid ✓", H_ = "Nooit gedraaid", M_ = "Toon de details", U_ = "Keuze verfijnen", L_ = "Plank", G_ = "Indelingsmodus", F_ = "Alle accounts samen", O_ = "Planken", Y_ = "Een plank bundelt Discogs-stijlen en -genres. Een plaat komt op de eerste plank (laagste prioriteitsnummer) die een van haar stijlen bevat; is er geen, dan op de eerste plank die een van haar genres bevat.", q_ = "Geavanceerd: planken bewerken", B_ = "Optionele planken", V_ = "Zet de planken aan die je wilt. Een plaat verlaat dan haar genre voor de plank die beter bij haar past.", W_ = "Terug naar de standaardplanken", K_ = "Je planken vervangen door de standaardplanken? Je keuzes per plaat blijven bewaard.", I_ = "Ingeschakeld", Z_ = "Naam", J_ = "Discogs-genres (gebruikt als geen stijl past)", Q_ = "Stijlen (gescheiden door komma's, eerst gecontroleerd)", X_ = "Prioriteit", ek = "Omhoog", tk = "Omlaag", sk = "Verwijderen", ok = "Plank toevoegen", ak = "Nieuwe plank", ik = "{count, plural, one {# plaat} other {# platen}}", nk = "Planken opslaan", rk = "Planken opgeslagen.", lk = "Stijlen zonder plank", ck = "Toevoegen aan…", dk = "Op een andere plank zetten", mk = "Gesorteerd onder", $k = "Sorteernaam", pk = "Lettercode", hk = "Opslaan", yk = "Terug naar automatisch", fk = "De eerste drie letters van de naam waaronder de plaat is gesorteerd. Pas de naam aan en de lettercode volgt vanzelf; of typ er zelf een.", uk = "Opgeslagen.", gk = "Artiesten", vk = "Alle artiesten in plankvolgorde, met de lettercode die op de plank staat. Corrigeer een lettercode om een artiest elders te sorteren.", bk = "{count, plural, one {# plaat} other {# platen}}", _k = "Automatisch", kk = "Artiest", Sk = "Genre", wk = "Stijl", Ak = "Jaar", Pk = "Platen", xk = "Nooit gedraaid", Rk = "Draaibeurten deze week", Tk = "Draaibeurten deze maand", Nk = "Draaibeurten dit jaar", Dk = "Draaibeurten in totaal", Ck = "Topplaten", Ek = "Topartiesten", zk = "Topgenres", jk = "Account", Hk = "—", Mk = "Er ging iets mis", Uk = {
  title: Gb,
  tabCollection: Fb,
  tabPick: Ob,
  tabShelving: Yb,
  tabStats: qb,
  search: Bb,
  genreNonMusic: Vb,
  genres: Wb,
  styles: Kb,
  owners: Ib,
  formats: Zb,
  decades: Jb,
  noYear: Qb,
  clearFilters: Xb,
  filtersButton: e_,
  removeFilter: t_,
  viewCovers: s_,
  viewList: o_,
  edit: a_,
  label: i_,
  settings: n_,
  close: r_,
  clearSelection: l_,
  erase: c_,
  filterSearch: d_,
  noChoice: m_,
  playedAt: $_,
  notPlayedDays: p_,
  records: h_,
  noRecords: y_,
  previous: f_,
  next: u_,
  owner: g_,
  mediaCondition: v_,
  sleeveCondition: b_,
  notes: __,
  save: k_,
  plays: S_,
  lastPlayed: w_,
  never: A_,
  deletePlay: P_,
  remove: x_,
  confirmRemove: R_,
  back: T_,
  pick: N_,
  reroll: D_,
  rediscover: C_,
  rediscoverAgain: E_,
  markPlayed: z_,
  played: j_,
  neverPlayed: H_,
  openDetails: M_,
  refine: U_,
  shelfPosition: L_,
  shelvingMode: G_,
  allAccounts: F_,
  familiesTitle: O_,
  familiesHelp: Y_,
  familiesToggle: q_,
  rayonsTitle: B_,
  rayonsHelp: V_,
  resetShelves: W_,
  confirmReset: K_,
  familyEnabled: I_,
  familyName: Z_,
  familyGenres: J_,
  familyStyles: Q_,
  familyPriority: X_,
  familyUp: ek,
  familyDown: tk,
  familyDelete: sk,
  familyAdd: ok,
  familyNew: ak,
  familyRecords: ik,
  familiesSave: nk,
  familiesSaved: rk,
  familiesUnclassified: lk,
  familiesAddTo: ck,
  familyOverride: dk,
  sortedUnder: mk,
  sortName: $k,
  sortTrigram: pk,
  sortSave: hk,
  sortReset: yk,
  sortHelp: fk,
  sortSaved: uk,
  artistsTitle: gk,
  artistsHelp: vk,
  artistRecords: bk,
  familyAuto: _k,
  modeArtist: kk,
  modeGenre: Sk,
  modeStyle: wk,
  modeYear: Ak,
  statsRecords: Pk,
  statsNever: xk,
  statsWeek: Rk,
  statsMonth: Tk,
  statsYear: Nk,
  statsTotal: Dk,
  topRecords: Ck,
  topArtists: Ek,
  topGenres: zk,
  account: jk,
  none: Hk,
  error: Mk
}, Lk = "Vinyl Library", Gk = "Kolekcja", Fk = "Losowanie", Ok = "Ułożenie", Yk = "Statystyki", qk = "Szukaj tytułu lub wykonawcy", Bk = "Inne", Vk = "Gatunki", Wk = "Style", Kk = "Właściciele", Ik = "Formaty", Zk = "Dekady", Jk = "Bez roku", Qk = "Wyczyść filtry", Xk = "Filtry", eS = "Usuń", tS = "Okładki", sS = "Lista", oS = "Edytuj", aS = "Wytwórnia", iS = "Ustawienia", nS = "Zamknij", rS = "Wyczyść", lS = "Wyczyść pole", cS = "Szukaj…", dS = "Nic tu nie ma", mS = "Odtworzona dnia (opcjonalnie)", $S = "Nie odtwarzana od (dni)", pS = "{count, plural, one {# płyta} few {# płyty} many {# płyt} other {# płyty}}", hS = "Nie znaleziono żadnej płyty.", yS = "Poprzednia", fS = "Następna", uS = "Właściciel", gS = "Stan nośnika", vS = "Stan okładki", bS = "Notatki", _S = "Zapisz", kS = "Odtworzenia", SS = "Ostatnie odtworzenie:", wS = "Nigdy", AS = "Usuń", PS = "Usuń z Discogs", xS = "Usunąć tę płytę z Discogs? Jej odtworzenia zostaną zachowane.", RS = "Wstecz", TS = "Zagraj coś", NS = "Zagraj coś innego", DS = "Odkryj coś na nowo", CS = "Odkryj coś innego na nowo", ES = "Oznacz jako odtworzoną", zS = "Odtworzona ✓", jS = "Nigdy nie odtwarzana", HS = "Pokaż szczegóły", MS = "Doprecyzuj losowanie", US = "Półka", LS = "Tryb ułożenia", GS = "Wszystkie konta razem", FS = "Półki", OS = "Półka zbiera style i gatunki Discogs. Płyta trafia na pierwszą półkę (o najniższym numerze priorytetu), która wymienia jeden z jej stylów; jeśli żadna nie wymienia, na pierwszą półkę, która wymienia jeden z jej gatunków.", YS = "Zaawansowane: edytuj półki", qS = "Półki opcjonalne", BS = "Włącz półki, które chcesz mieć. Płyta opuści wtedy swój gatunek i trafi na półkę, która pasuje do niej lepiej.", VS = "Wróć do domyślnych półek", WS = "Zastąpić Twoje półki domyślnymi? Twoje wybory dla poszczególnych płyt zostaną zachowane.", KS = "Włączona", IS = "Nazwa", ZS = "Gatunki Discogs (gdy żaden styl nie pasuje)", JS = "Style (oddzielone przecinkami, sprawdzane najpierw)", QS = "Priorytet", XS = "Przesuń w górę", ew = "Przesuń w dół", tw = "Usuń", sw = "Dodaj półkę", ow = "Nowa półka", aw = "{count, plural, one {# płyta} few {# płyty} many {# płyt} other {# płyty}}", iw = "Zapisz półki", nw = "Zapisano półki.", rw = "Style bez półki", lw = "Dodaj do…", cw = "Przenieś na inną półkę", dw = "Ułożona pod", mw = "Nazwa do ułożenia", $w = "Trygram", pw = "Zapisz", hw = "Wróć do automatycznego", yw = "Pierwsze trzy litery nazwy, pod którą ułożona jest płyta. Zmień nazwę, a trygram zmieni się razem z nią; albo wpisz własny.", fw = "Zapisano.", uw = "Wykonawcy", gw = "Wszyscy wykonawcy w kolejności na półkach, z trygramem zapisanym na półce. Popraw trygram, aby ułożyć wykonawcę gdzie indziej.", vw = "{count, plural, one {# płyta} few {# płyty} many {# płyt} other {# płyty}}", bw = "Automatycznie", _w = "Wykonawca", kw = "Gatunek", Sw = "Styl", ww = "Rok", Aw = "Płyty", Pw = "Nigdy nie odtwarzane", xw = "Odtworzenia w tym tygodniu", Rw = "Odtworzenia w tym miesiącu", Tw = "Odtworzenia w tym roku", Nw = "Odtworzenia łącznie", Dw = "Najczęściej odtwarzane płyty", Cw = "Najczęstsi wykonawcy", Ew = "Najczęstsze gatunki", zw = "Konto", jw = "—", Hw = "Coś poszło nie tak", Mw = {
  title: Lk,
  tabCollection: Gk,
  tabPick: Fk,
  tabShelving: Ok,
  tabStats: Yk,
  search: qk,
  genreNonMusic: Bk,
  genres: Vk,
  styles: Wk,
  owners: Kk,
  formats: Ik,
  decades: Zk,
  noYear: Jk,
  clearFilters: Qk,
  filtersButton: Xk,
  removeFilter: eS,
  viewCovers: tS,
  viewList: sS,
  edit: oS,
  label: aS,
  settings: iS,
  close: nS,
  clearSelection: rS,
  erase: lS,
  filterSearch: cS,
  noChoice: dS,
  playedAt: mS,
  notPlayedDays: $S,
  records: pS,
  noRecords: hS,
  previous: yS,
  next: fS,
  owner: uS,
  mediaCondition: gS,
  sleeveCondition: vS,
  notes: bS,
  save: _S,
  plays: kS,
  lastPlayed: SS,
  never: wS,
  deletePlay: AS,
  remove: PS,
  confirmRemove: xS,
  back: RS,
  pick: TS,
  reroll: NS,
  rediscover: DS,
  rediscoverAgain: CS,
  markPlayed: ES,
  played: zS,
  neverPlayed: jS,
  openDetails: HS,
  refine: MS,
  shelfPosition: US,
  shelvingMode: LS,
  allAccounts: GS,
  familiesTitle: FS,
  familiesHelp: OS,
  familiesToggle: YS,
  rayonsTitle: qS,
  rayonsHelp: BS,
  resetShelves: VS,
  confirmReset: WS,
  familyEnabled: KS,
  familyName: IS,
  familyGenres: ZS,
  familyStyles: JS,
  familyPriority: QS,
  familyUp: XS,
  familyDown: ew,
  familyDelete: tw,
  familyAdd: sw,
  familyNew: ow,
  familyRecords: aw,
  familiesSave: iw,
  familiesSaved: nw,
  familiesUnclassified: rw,
  familiesAddTo: lw,
  familyOverride: cw,
  sortedUnder: dw,
  sortName: mw,
  sortTrigram: $w,
  sortSave: pw,
  sortReset: hw,
  sortHelp: yw,
  sortSaved: fw,
  artistsTitle: uw,
  artistsHelp: gw,
  artistRecords: vw,
  familyAuto: bw,
  modeArtist: _w,
  modeGenre: kw,
  modeStyle: Sw,
  modeYear: ww,
  statsRecords: Aw,
  statsNever: Pw,
  statsWeek: xw,
  statsMonth: Rw,
  statsYear: Tw,
  statsTotal: Nw,
  topRecords: Dw,
  topArtists: Cw,
  topGenres: Ew,
  account: zw,
  none: jw,
  error: Hw
}, Uw = "Vinyl Library", Lw = "Coleção", Gw = "Sorteio", Fw = "Organização", Ow = "Estatísticas", Yw = "Pesquisar título ou artista", qw = "Outros", Bw = "Gêneros", Vw = "Estilos", Ww = "Proprietários", Kw = "Formatos", Iw = "Décadas", Zw = "Sem ano", Jw = "Limpar filtros", Qw = "Filtros", Xw = "Remover", eA = "Capas", tA = "Lista", sA = "Editar", oA = "Selo", aA = "Configurações", iA = "Fechar", nA = "Limpar", rA = "Limpar o campo", lA = "Pesquisar…", cA = "Nada para escolher", dA = "Ouvido em (opcional)", mA = "Não ouvido há (dias)", $A = "{count, plural, one {# disco} other {# discos}}", pA = "Nenhum disco encontrado.", hA = "Anterior", yA = "Próximo", fA = "Proprietário", uA = "Condição do disco", gA = "Condição da capa", vA = "Notas", bA = "Salvar", _A = "Audições", kA = "Última audição:", SA = "Nunca", wA = "Excluir", AA = "Remover do Discogs", PA = "Remover este disco do Discogs? As audições dele são mantidas.", xA = "Voltar", RA = "Ouvir algo", TA = "Ouvir outra coisa", NA = "Redescobrir algo", DA = "Redescobrir outra coisa", CA = "Marcar como ouvido", EA = "Ouvido ✓", zA = "Nunca ouvido", jA = "Ver detalhes", HA = "Refinar o sorteio", MA = "Prateleira", UA = "Modo de organização", LA = "Todas as contas juntas", GA = "Prateleiras", FA = "Uma prateleira reúne estilos e gêneros do Discogs. Um disco vai para a primeira prateleira (menor número de prioridade) que lista um dos seus estilos; se nenhuma listar, vai para a primeira que listar um dos seus gêneros.", OA = "Avançado: editar as prateleiras", YA = "Prateleiras opcionais", qA = "Ative as prateleiras que quiser. Um disco então sai do seu gênero e vai para a prateleira que combina melhor com ele.", BA = "Voltar às prateleiras padrão", VA = "Substituir suas prateleiras pelas padrão? Suas escolhas disco a disco são mantidas.", WA = "Ativada", KA = "Nome", IA = "Gêneros do Discogs (usados quando nenhum estilo corresponde)", ZA = "Estilos (separados por vírgulas, verificados primeiro)", JA = "Prioridade", QA = "Subir", XA = "Descer", eP = "Excluir", tP = "Adicionar uma prateleira", sP = "Nova prateleira", oP = "{count, plural, one {# disco} other {# discos}}", aP = "Salvar as prateleiras", iP = "Prateleiras salvas.", nP = "Estilos sem prateleira", rP = "Adicionar a…", lP = "Colocar em outra prateleira", cP = "Arquivado em", dP = "Nome para arquivar", mP = "Trigrama", $P = "Salvar", pP = "Voltar ao automático", hP = "As três primeiras letras do nome sob o qual o disco é arquivado. Mude o nome e o trigrama acompanha; ou digite o seu.", yP = "Salvo.", fP = "Artistas", uP = "Todos os artistas na ordem das prateleiras, com o trigrama escrito na prateleira. Corrija um trigrama para arquivar um artista em outro lugar.", gP = "{count, plural, one {# disco} other {# discos}}", vP = "Automática", bP = "Artista", _P = "Gênero", kP = "Estilo", SP = "Ano", wP = "Discos", AP = "Nunca ouvidos", PP = "Audições esta semana", xP = "Audições este mês", RP = "Audições este ano", TP = "Audições no total", NP = "Discos mais ouvidos", DP = "Artistas mais ouvidos", CP = "Gêneros mais ouvidos", EP = "Conta", zP = "—", jP = "Algo deu errado", HP = {
  title: Uw,
  tabCollection: Lw,
  tabPick: Gw,
  tabShelving: Fw,
  tabStats: Ow,
  search: Yw,
  genreNonMusic: qw,
  genres: Bw,
  styles: Vw,
  owners: Ww,
  formats: Kw,
  decades: Iw,
  noYear: Zw,
  clearFilters: Jw,
  filtersButton: Qw,
  removeFilter: Xw,
  viewCovers: eA,
  viewList: tA,
  edit: sA,
  label: oA,
  settings: aA,
  close: iA,
  clearSelection: nA,
  erase: rA,
  filterSearch: lA,
  noChoice: cA,
  playedAt: dA,
  notPlayedDays: mA,
  records: $A,
  noRecords: pA,
  previous: hA,
  next: yA,
  owner: fA,
  mediaCondition: uA,
  sleeveCondition: gA,
  notes: vA,
  save: bA,
  plays: _A,
  lastPlayed: kA,
  never: SA,
  deletePlay: wA,
  remove: AA,
  confirmRemove: PA,
  back: xA,
  pick: RA,
  reroll: TA,
  rediscover: NA,
  rediscoverAgain: DA,
  markPlayed: CA,
  played: EA,
  neverPlayed: zA,
  openDetails: jA,
  refine: HA,
  shelfPosition: MA,
  shelvingMode: UA,
  allAccounts: LA,
  familiesTitle: GA,
  familiesHelp: FA,
  familiesToggle: OA,
  rayonsTitle: YA,
  rayonsHelp: qA,
  resetShelves: BA,
  confirmReset: VA,
  familyEnabled: WA,
  familyName: KA,
  familyGenres: IA,
  familyStyles: ZA,
  familyPriority: JA,
  familyUp: QA,
  familyDown: XA,
  familyDelete: eP,
  familyAdd: tP,
  familyNew: sP,
  familyRecords: oP,
  familiesSave: aP,
  familiesSaved: iP,
  familiesUnclassified: nP,
  familiesAddTo: rP,
  familyOverride: lP,
  sortedUnder: cP,
  sortName: dP,
  sortTrigram: mP,
  sortSave: $P,
  sortReset: pP,
  sortHelp: hP,
  sortSaved: yP,
  artistsTitle: fP,
  artistsHelp: uP,
  artistRecords: gP,
  familyAuto: vP,
  modeArtist: bP,
  modeGenre: _P,
  modeStyle: kP,
  modeYear: SP,
  statsRecords: wP,
  statsNever: AP,
  statsWeek: PP,
  statsMonth: xP,
  statsYear: RP,
  statsTotal: TP,
  topRecords: NP,
  topArtists: DP,
  topGenres: CP,
  account: EP,
  none: zP,
  error: jP
}, MP = "Vinyl Library", UP = "Коллекция", LP = "Выбор", GP = "Расстановка", FP = "Статистика", OP = "Поиск по названию или исполнителю", YP = "Другое", qP = "Жанры", BP = "Стили", VP = "Владельцы", WP = "Форматы", KP = "Десятилетия", IP = "Без года", ZP = "Сбросить фильтры", JP = "Фильтры", QP = "Убрать", XP = "Обложки", ex = "Список", tx = "Изменить", sx = "Лейбл", ox = "Настройки", ax = "Закрыть", ix = "Снять все", nx = "Очистить поле", rx = "Поиск…", lx = "Выбирать не из чего", cx = "Дата прослушивания (необязательно)", dx = "Не прослушана (дней)", mx = "{count, plural, one {# пластинка} few {# пластинки} many {# пластинок} other {# пластинки}}", $x = "Пластинки не найдены.", px = "Назад", hx = "Далее", yx = "Владелец", fx = "Состояние диска", ux = "Состояние конверта", gx = "Заметки", vx = "Сохранить", bx = "Прослушивания", _x = "Последнее прослушивание:", kx = "Никогда", Sx = "Удалить", wx = "Удалить из Discogs", Ax = "Удалить эту пластинку из Discogs? Её прослушивания сохранятся.", Px = "Назад", xx = "Поставить что-нибудь", Rx = "Поставить что-то другое", Tx = "Переоткрыть что-нибудь", Nx = "Переоткрыть что-то другое", Dx = "Отметить как прослушанную", Cx = "Прослушана ✓", Ex = "Не прослушивалась", zx = "Показать подробности", jx = "Уточнить выбор", Hx = "Полка", Mx = "Режим расстановки", Ux = "Все аккаунты вместе", Lx = "Полки", Gx = "Полка объединяет стили и жанры Discogs. Пластинка попадает на первую полку (с наименьшим номером приоритета), в которой указан один из её стилей; если такой нет, то на первую полку, в которой указан один из её жанров.", Fx = "Дополнительно: изменить полки", Ox = "Дополнительные полки", Yx = "Включите нужные вам полки. Тогда пластинка уйдёт из своего жанра на полку, которая подходит ей лучше.", qx = "Вернуть стандартные полки", Bx = "Заменить ваши полки стандартными? Ваш выбор для отдельных пластинок сохранится.", Vx = "Включена", Wx = "Название", Kx = "Жанры Discogs (если ни один стиль не подходит)", Ix = "Стили (через запятую, проверяются первыми)", Zx = "Приоритет", Jx = "Выше", Qx = "Ниже", Xx = "Удалить", eR = "Добавить полку", tR = "Новая полка", sR = "{count, plural, one {# пластинка} few {# пластинки} many {# пластинок} other {# пластинки}}", oR = "Сохранить полки", aR = "Полки сохранены.", iR = "Стили без полки", nR = "Добавить на…", rR = "Поставить на другую полку", lR = "Расставлено как", cR = "Имя для расстановки", dR = "Триграмма", mR = "Сохранить", $R = "Вернуть автоматически", pR = "Первые три буквы имени, под которым расставлена пластинка. Измените имя, и триграмма изменится вслед за ним, или введите свою.", hR = "Сохранено.", yR = "Исполнители", fR = "Все исполнители в порядке расстановки, с триграммой, указанной на полке. Измените триграмму, чтобы поставить исполнителя в другое место.", uR = "{count, plural, one {# пластинка} few {# пластинки} many {# пластинок} other {# пластинки}}", gR = "Автоматически", vR = "Исполнитель", bR = "Жанр", _R = "Стиль", kR = "Год", SR = "Пластинки", wR = "Не прослушаны", AR = "Прослушиваний за неделю", PR = "Прослушиваний за месяц", xR = "Прослушиваний за год", RR = "Прослушиваний всего", TR = "Лучшие пластинки", NR = "Лучшие исполнители", DR = "Лучшие жанры", CR = "Аккаунт", ER = "—", zR = "Что-то пошло не так", jR = {
  title: MP,
  tabCollection: UP,
  tabPick: LP,
  tabShelving: GP,
  tabStats: FP,
  search: OP,
  genreNonMusic: YP,
  genres: qP,
  styles: BP,
  owners: VP,
  formats: WP,
  decades: KP,
  noYear: IP,
  clearFilters: ZP,
  filtersButton: JP,
  removeFilter: QP,
  viewCovers: XP,
  viewList: ex,
  edit: tx,
  label: sx,
  settings: ox,
  close: ax,
  clearSelection: ix,
  erase: nx,
  filterSearch: rx,
  noChoice: lx,
  playedAt: cx,
  notPlayedDays: dx,
  records: mx,
  noRecords: $x,
  previous: px,
  next: hx,
  owner: yx,
  mediaCondition: fx,
  sleeveCondition: ux,
  notes: gx,
  save: vx,
  plays: bx,
  lastPlayed: _x,
  never: kx,
  deletePlay: Sx,
  remove: wx,
  confirmRemove: Ax,
  back: Px,
  pick: xx,
  reroll: Rx,
  rediscover: Tx,
  rediscoverAgain: Nx,
  markPlayed: Dx,
  played: Cx,
  neverPlayed: Ex,
  openDetails: zx,
  refine: jx,
  shelfPosition: Hx,
  shelvingMode: Mx,
  allAccounts: Ux,
  familiesTitle: Lx,
  familiesHelp: Gx,
  familiesToggle: Fx,
  rayonsTitle: Ox,
  rayonsHelp: Yx,
  resetShelves: qx,
  confirmReset: Bx,
  familyEnabled: Vx,
  familyName: Wx,
  familyGenres: Kx,
  familyStyles: Ix,
  familyPriority: Zx,
  familyUp: Jx,
  familyDown: Qx,
  familyDelete: Xx,
  familyAdd: eR,
  familyNew: tR,
  familyRecords: sR,
  familiesSave: oR,
  familiesSaved: aR,
  familiesUnclassified: iR,
  familiesAddTo: nR,
  familyOverride: rR,
  sortedUnder: lR,
  sortName: cR,
  sortTrigram: dR,
  sortSave: mR,
  sortReset: $R,
  sortHelp: pR,
  sortSaved: hR,
  artistsTitle: yR,
  artistsHelp: fR,
  artistRecords: uR,
  familyAuto: gR,
  modeArtist: vR,
  modeGenre: bR,
  modeStyle: _R,
  modeYear: kR,
  statsRecords: SR,
  statsNever: wR,
  statsWeek: AR,
  statsMonth: PR,
  statsYear: xR,
  statsTotal: RR,
  topRecords: TR,
  topArtists: NR,
  topGenres: DR,
  account: CR,
  none: ER,
  error: zR
}, HR = "Vinyl Library", MR = "Samling", UR = "Slumpa", LR = "Hyllordning", GR = "Statistik", FR = "Sök titel eller artist", OR = "Övrigt", YR = "Genrer", qR = "Stilar", BR = "Ägare", VR = "Format", WR = "Årtionden", KR = "Inget år", IR = "Rensa filter", ZR = "Filter", JR = "Ta bort", QR = "Omslag", XR = "Lista", e0 = "Redigera", t0 = "Skivbolag", s0 = "Inställningar", o0 = "Stäng", a0 = "Avmarkera allt", i0 = "Töm fältet", n0 = "Sök…", r0 = "Inget att välja", l0 = "Spelad den (valfritt)", c0 = "Inte spelad på (dagar)", d0 = "{count, plural, one {# skiva} other {# skivor}}", m0 = "Ingen skiva hittades.", $0 = "Föregående", p0 = "Nästa", h0 = "Ägare", y0 = "Skivans skick", f0 = "Omslagets skick", u0 = "Anteckningar", g0 = "Spara", v0 = "Lyssningar", b0 = "Senast spelad:", _0 = "Aldrig", k0 = "Ta bort", S0 = "Ta bort från Discogs", w0 = "Ta bort den här skivan från Discogs? Lyssningarna behålls.", A0 = "Tillbaka", P0 = "Spela något", x0 = "Spela något annat", R0 = "Återupptäck något", T0 = "Återupptäck något annat", N0 = "Markera som spelad", D0 = "Spelad ✓", C0 = "Aldrig spelad", E0 = "Visa detaljer", z0 = "Förfina slumpvalet", j0 = "Hylla", H0 = "Läge för hyllordning", M0 = "Alla konton tillsammans", U0 = "Hyllor", L0 = "En hylla samlar Discogs-stilar och -genrer. En skiva hamnar på den första hyllan (lägst prioritetsnummer) som listar någon av dess stilar. Om ingen gör det hamnar den på den första hyllan som listar någon av dess genrer.", G0 = "Avancerat: redigera hyllorna", F0 = "Valfria hyllor", O0 = "Slå på de hyllor du vill ha. En skiva lämnar då sin genre för den hylla som passar den bättre.", Y0 = "Tillbaka till standardhyllorna", q0 = "Ersätta dina hyllor med standardhyllorna? Dina val skiva för skiva behålls.", B0 = "Aktiv", V0 = "Namn", W0 = "Discogs-genrer (används när ingen stil matchar)", K0 = "Stilar (kommaseparerade, kontrolleras först)", I0 = "Prioritet", Z0 = "Flytta upp", J0 = "Flytta ned", Q0 = "Ta bort", X0 = "Lägg till en hylla", eT = "Ny hylla", tT = "{count, plural, one {# skiva} other {# skivor}}", sT = "Spara hyllorna", oT = "Hyllorna är sparade.", aT = "Stilar utan hylla", iT = "Lägg till i…", nT = "Ställ på en annan hylla", rT = "Sorterad under", lT = "Namn att sortera under", cT = "Trigram", dT = "Spara", mT = "Tillbaka till automatiskt", $T = "De tre första bokstäverna i namnet som skivan sorteras under. Ändra namnet så följer trigrammet med, eller skriv ett eget.", pT = "Sparat.", hT = "Artister", yT = "Alla artister i hyllordning, med trigrammet som står på hyllan. Rätta ett trigram för att sortera in en artist någon annanstans.", fT = "{count, plural, one {# skiva} other {# skivor}}", uT = "Automatisk", gT = "Artist", vT = "Genre", bT = "Stil", _T = "År", kT = "Skivor", ST = "Aldrig spelade", wT = "Lyssningar den här veckan", AT = "Lyssningar den här månaden", PT = "Lyssningar i år", xT = "Lyssningar totalt", RT = "Mest spelade skivor", TT = "Mest spelade artister", NT = "Mest spelade genrer", DT = "Konto", CT = "—", ET = "Något gick fel", zT = {
  title: HR,
  tabCollection: MR,
  tabPick: UR,
  tabShelving: LR,
  tabStats: GR,
  search: FR,
  genreNonMusic: OR,
  genres: YR,
  styles: qR,
  owners: BR,
  formats: VR,
  decades: WR,
  noYear: KR,
  clearFilters: IR,
  filtersButton: ZR,
  removeFilter: JR,
  viewCovers: QR,
  viewList: XR,
  edit: e0,
  label: t0,
  settings: s0,
  close: o0,
  clearSelection: a0,
  erase: i0,
  filterSearch: n0,
  noChoice: r0,
  playedAt: l0,
  notPlayedDays: c0,
  records: d0,
  noRecords: m0,
  previous: $0,
  next: p0,
  owner: h0,
  mediaCondition: y0,
  sleeveCondition: f0,
  notes: u0,
  save: g0,
  plays: v0,
  lastPlayed: b0,
  never: _0,
  deletePlay: k0,
  remove: S0,
  confirmRemove: w0,
  back: A0,
  pick: P0,
  reroll: x0,
  rediscover: R0,
  rediscoverAgain: T0,
  markPlayed: N0,
  played: D0,
  neverPlayed: C0,
  openDetails: E0,
  refine: z0,
  shelfPosition: j0,
  shelvingMode: H0,
  allAccounts: M0,
  familiesTitle: U0,
  familiesHelp: L0,
  familiesToggle: G0,
  rayonsTitle: F0,
  rayonsHelp: O0,
  resetShelves: Y0,
  confirmReset: q0,
  familyEnabled: B0,
  familyName: V0,
  familyGenres: W0,
  familyStyles: K0,
  familyPriority: I0,
  familyUp: Z0,
  familyDown: J0,
  familyDelete: Q0,
  familyAdd: X0,
  familyNew: eT,
  familyRecords: tT,
  familiesSave: sT,
  familiesSaved: oT,
  familiesUnclassified: aT,
  familiesAddTo: iT,
  familyOverride: nT,
  sortedUnder: rT,
  sortName: lT,
  sortTrigram: cT,
  sortSave: dT,
  sortReset: mT,
  sortHelp: $T,
  sortSaved: pT,
  artistsTitle: hT,
  artistsHelp: yT,
  artistRecords: fT,
  familyAuto: uT,
  modeArtist: gT,
  modeGenre: vT,
  modeStyle: bT,
  modeYear: _T,
  statsRecords: kT,
  statsNever: ST,
  statsWeek: wT,
  statsMonth: AT,
  statsYear: PT,
  statsTotal: xT,
  topRecords: RT,
  topArtists: TT,
  topGenres: NT,
  account: DT,
  none: CT,
  error: ET
}, jT = "Vinyl Library", HT = "Koleksiyon", MT = "Seçim", UT = "Raf düzeni", LT = "İstatistik", GT = "Başlık veya sanatçı ara", FT = "Diğer", OT = "Türler", YT = "Stiller", qT = "Sahipler", BT = "Formatlar", VT = "On yıllar", WT = "Yılsız", KT = "Filtreleri temizle", IT = "Filtreler", ZT = "Kaldır", JT = "Kapaklar", QT = "Liste", XT = "Düzenle", eN = "Plak şirketi", tN = "Ayarlar", sN = "Kapat", oN = "Temizle", aN = "Alanı temizle", iN = "Ara…", nN = "Burada hiçbir şey yok", rN = "Dinlenme tarihi (isteğe bağlı)", lN = "Kaç gündür dinlenmedi", cN = "{count, plural, one {# plak} other {# plak}}", dN = "Plak bulunamadı.", mN = "Önceki", $N = "Sonraki", pN = "Sahibi", hN = "Plak durumu", yN = "Kapak durumu", fN = "Notlar", uN = "Kaydet", gN = "Dinlemeler", vN = "Son dinleme:", bN = "Hiç", _N = "Sil", kN = "Discogs'tan kaldır", SN = "Bu plak Discogs'tan kaldırılsın mı? Dinlemeleri saklanır.", wN = "Geri", AN = "Bir şey dinle", PN = "Başka bir şey dinle", xN = "Bir şeyi yeniden keşfet", RN = "Başka birini yeniden keşfet", TN = "Dinlendi olarak işaretle", NN = "Dinlendi ✓", DN = "Hiç dinlenmedi", CN = "Ayrıntıları göster", EN = "Seçimi daralt", zN = "Raf", jN = "Raf düzeni modu", HN = "Tüm hesaplar birlikte", MN = "Raflar", UN = "Bir raf, Discogs stillerini ve türlerini bir araya getirir. Bir plak, stillerinden birini listeleyen ilk rafa (öncelik numarası en düşük olana) gider; hiçbiri yoksa türlerinden birini listeleyen ilk rafa gider.", LN = "Gelişmiş: rafları düzenle", GN = "İsteğe bağlı raflar", FN = "İstediğiniz rafları açın. Böylece plak, türünden ayrılıp kendisine daha uygun olan rafa geçer.", ON = "Varsayılan raflara dön", YN = "Raflarınız varsayılan raflarla değiştirilsin mi? Plak plak yaptığınız seçimler saklanır.", qN = "Açık", BN = "Ad", VN = "Discogs türleri (hiçbir stil uymazsa kullanılır)", WN = "Stiller (virgülle ayrılmış, önce bunlara bakılır)", KN = "Öncelik", IN = "Yukarı taşı", ZN = "Aşağı taşı", JN = "Sil", QN = "Raf ekle", XN = "Yeni raf", e1 = "{count, plural, one {# plak} other {# plak}}", t1 = "Rafları kaydet", s1 = "Raflar kaydedildi.", o1 = "Hiçbir rafta olmayan stiller", a1 = "Şuraya ekle…", i1 = "Başka bir rafa koy", n1 = "Şu adla dizili", r1 = "Dizilecek ad", l1 = "Üç harfli kod", c1 = "Kaydet", d1 = "Otomatiğe dön", m1 = "Plağın dizildiği adın ilk üç harfi. Adı değiştirirseniz üç harfli kod da değişir; ya da kendi kodunuzu yazın.", $1 = "Kaydedildi.", p1 = "Sanatçılar", h1 = "Tüm sanatçılar raf sırasıyla, rafta yazan üç harfli kodla birlikte. Bir sanatçıyı başka bir yere dizmek için kodu düzeltin.", y1 = "{count, plural, one {# plak} other {# plak}}", f1 = "Otomatik", u1 = "Sanatçı", g1 = "Tür", v1 = "Stil", b1 = "Yıl", _1 = "Plaklar", k1 = "Hiç dinlenmeyenler", S1 = "Bu haftaki dinlemeler", w1 = "Bu ayki dinlemeler", A1 = "Bu yılki dinlemeler", P1 = "Toplam dinleme", x1 = "En çok dinlenen plaklar", R1 = "En çok dinlenen sanatçılar", T1 = "En çok dinlenen türler", N1 = "Hesap", D1 = "—", C1 = "Bir şeyler ters gitti", E1 = {
  title: jT,
  tabCollection: HT,
  tabPick: MT,
  tabShelving: UT,
  tabStats: LT,
  search: GT,
  genreNonMusic: FT,
  genres: OT,
  styles: YT,
  owners: qT,
  formats: BT,
  decades: VT,
  noYear: WT,
  clearFilters: KT,
  filtersButton: IT,
  removeFilter: ZT,
  viewCovers: JT,
  viewList: QT,
  edit: XT,
  label: eN,
  settings: tN,
  close: sN,
  clearSelection: oN,
  erase: aN,
  filterSearch: iN,
  noChoice: nN,
  playedAt: rN,
  notPlayedDays: lN,
  records: cN,
  noRecords: dN,
  previous: mN,
  next: $N,
  owner: pN,
  mediaCondition: hN,
  sleeveCondition: yN,
  notes: fN,
  save: uN,
  plays: gN,
  lastPlayed: vN,
  never: bN,
  deletePlay: _N,
  remove: kN,
  confirmRemove: SN,
  back: wN,
  pick: AN,
  reroll: PN,
  rediscover: xN,
  rediscoverAgain: RN,
  markPlayed: TN,
  played: NN,
  neverPlayed: DN,
  openDetails: CN,
  refine: EN,
  shelfPosition: zN,
  shelvingMode: jN,
  allAccounts: HN,
  familiesTitle: MN,
  familiesHelp: UN,
  familiesToggle: LN,
  rayonsTitle: GN,
  rayonsHelp: FN,
  resetShelves: ON,
  confirmReset: YN,
  familyEnabled: qN,
  familyName: BN,
  familyGenres: VN,
  familyStyles: WN,
  familyPriority: KN,
  familyUp: IN,
  familyDown: ZN,
  familyDelete: JN,
  familyAdd: QN,
  familyNew: XN,
  familyRecords: e1,
  familiesSave: t1,
  familiesSaved: s1,
  familiesUnclassified: o1,
  familiesAddTo: a1,
  familyOverride: i1,
  sortedUnder: n1,
  sortName: r1,
  sortTrigram: l1,
  sortSave: c1,
  sortReset: d1,
  sortHelp: m1,
  sortSaved: $1,
  artistsTitle: p1,
  artistsHelp: h1,
  artistRecords: y1,
  familyAuto: f1,
  modeArtist: u1,
  modeGenre: g1,
  modeStyle: v1,
  modeYear: b1,
  statsRecords: _1,
  statsNever: k1,
  statsWeek: S1,
  statsMonth: w1,
  statsYear: A1,
  statsTotal: P1,
  topRecords: x1,
  topArtists: R1,
  topGenres: T1,
  account: N1,
  none: D1,
  error: C1
}, z1 = "Vinyl Library", j1 = "收藏", H1 = "挑选", M1 = "排架", U1 = "统计", L1 = "搜索标题或艺术家", G1 = "其他", F1 = "流派", O1 = "风格", Y1 = "所有者", q1 = "格式", B1 = "年代", V1 = "无年份", W1 = "清除筛选", K1 = "筛选", I1 = "移除", Z1 = "封面", J1 = "列表", Q1 = "编辑", X1 = "厂牌", eD = "设置", tD = "关闭", sD = "清除", oD = "清空此栏", aD = "搜索…", iD = "这里没有内容", nD = "播放时间（可选）", rD = "未播放天数", lD = "{count, plural, other {#张唱片}}", cD = "没有找到唱片。", dD = "上一页", mD = "下一页", $D = "所有者", pD = "唱片成色", hD = "封套成色", yD = "备注", fD = "保存", uD = "播放", gD = "上次播放", vD = "从未", bD = "删除", _D = "从 Discogs 移除", kD = "要从 Discogs 移除这张唱片吗？其播放记录会保留。", SD = "返回", wD = "听点什么", AD = "换一张听听", PD = "重温点什么", xD = "再重温一张", RD = "标记为已播放", TD = "已播放 ✓", ND = "从未播放", DD = "查看详情", CD = "细化挑选", ED = "架位", zD = "排架模式", jD = "所有账户合并", HD = "架位", MD = "一个架位汇集若干 Discogs 风格和流派。唱片会放在第一个列出其某个风格的架位（优先级数字最小）；若没有，则放在第一个列出其某个流派的架位。", UD = "高级：编辑架位", LD = "可选架位", GD = "开启你想要的架位。之后，唱片会离开其所属流派，移到更适合它的架位。", FD = "恢复默认架位", OD = "要用默认架位替换你的架位吗？你为单张唱片所做的选择会保留。", YD = "启用", qD = "名称", BD = "Discogs 流派（没有风格匹配时使用）", VD = "风格（用逗号分隔，优先检查）", WD = "优先级", KD = "上移", ID = "下移", ZD = "删除", JD = "添加架位", QD = "新架位", XD = "{count, plural, other {#张唱片}}", eC = "保存架位", tC = "架位已保存。", sC = "未归入任何架位的风格", oC = "添加到…", aC = "放到其他架位", iC = "归档于", nC = "归档名称", rC = "三字码", lC = "保存", cC = "恢复自动", dC = "唱片归档名称的前三个字母。修改名称，三字码会随之改变；也可以自己输入。", mC = "已保存。", $C = "艺术家", pC = "所有艺术家按架位顺序排列，并附上写在架位上的三字码。修改三字码，即可把艺术家归到别处。", hC = "{count, plural, other {#张唱片}}", yC = "自动", fC = "艺术家", uC = "流派", gC = "风格", vC = "年份", bC = "唱片", _C = "从未播放", kC = "本周播放", SC = "本月播放", wC = "今年播放", AC = "累计播放", PC = "热门唱片", xC = "热门艺术家", RC = "热门流派", TC = "账户", NC = "—", DC = "出了点问题", CC = {
  title: z1,
  tabCollection: j1,
  tabPick: H1,
  tabShelving: M1,
  tabStats: U1,
  search: L1,
  genreNonMusic: G1,
  genres: F1,
  styles: O1,
  owners: Y1,
  formats: q1,
  decades: B1,
  noYear: V1,
  clearFilters: W1,
  filtersButton: K1,
  removeFilter: I1,
  viewCovers: Z1,
  viewList: J1,
  edit: Q1,
  label: X1,
  settings: eD,
  close: tD,
  clearSelection: sD,
  erase: oD,
  filterSearch: aD,
  noChoice: iD,
  playedAt: nD,
  notPlayedDays: rD,
  records: lD,
  noRecords: cD,
  previous: dD,
  next: mD,
  owner: $D,
  mediaCondition: pD,
  sleeveCondition: hD,
  notes: yD,
  save: fD,
  plays: uD,
  lastPlayed: gD,
  never: vD,
  deletePlay: bD,
  remove: _D,
  confirmRemove: kD,
  back: SD,
  pick: wD,
  reroll: AD,
  rediscover: PD,
  rediscoverAgain: xD,
  markPlayed: RD,
  played: TD,
  neverPlayed: ND,
  openDetails: DD,
  refine: CD,
  shelfPosition: ED,
  shelvingMode: zD,
  allAccounts: jD,
  familiesTitle: HD,
  familiesHelp: MD,
  familiesToggle: UD,
  rayonsTitle: LD,
  rayonsHelp: GD,
  resetShelves: FD,
  confirmReset: OD,
  familyEnabled: YD,
  familyName: qD,
  familyGenres: BD,
  familyStyles: VD,
  familyPriority: WD,
  familyUp: KD,
  familyDown: ID,
  familyDelete: ZD,
  familyAdd: JD,
  familyNew: QD,
  familyRecords: XD,
  familiesSave: eC,
  familiesSaved: tC,
  familiesUnclassified: sC,
  familiesAddTo: oC,
  familyOverride: aC,
  sortedUnder: iC,
  sortName: nC,
  sortTrigram: rC,
  sortSave: lC,
  sortReset: cC,
  sortHelp: dC,
  sortSaved: mC,
  artistsTitle: $C,
  artistsHelp: pC,
  artistRecords: hC,
  familyAuto: yC,
  modeArtist: fC,
  modeGenre: uC,
  modeStyle: gC,
  modeYear: vC,
  statsRecords: bC,
  statsNever: _C,
  statsWeek: kC,
  statsMonth: SC,
  statsYear: wC,
  statsTotal: AC,
  topRecords: PC,
  topArtists: xC,
  topGenres: RC,
  account: TC,
  none: NC,
  error: DC
}, EC = /* @__PURE__ */ Object.assign({ "./cs.json": Vs, "./da.json": Va, "./de.json": Vn, "./en.json": we, "./es.json": Yd, "./fi.json": O$, "./fr.json": Fh, "./it.json": Ff, "./ja.json": Gg, "./nb.json": Lb, "./nl.json": Uk, "./pl.json": Mw, "./pt.json": HP, "./ru.json": jR, "./sv.json": zT, "./tr.json": E1, "./zh-Hans.json": CC }), M = { en: we };
for (const [n, e] of Object.entries(EC).sort(([t], [s]) => t.localeCompare(s))) {
  const t = n.replace(/^.*\/([^/]+)\.json$/, "$1");
  t !== "en" && (M[t] = e);
}
function zC(n) {
  const e = M[Se(n, Object.keys(M))];
  return (t) => e[t] ?? M.en[t];
}
const jC = /\{count, plural,((?:\s*(?:=\d+|\w+)\s*\{[^{}]*\})+)\s*\}/g, HC = /(=\d+|\w+)\s*\{([^{}]*)\}/g;
function MC(n) {
  try {
    return new Intl.PluralRules(n);
  } catch {
    return new Intl.PluralRules("en");
  }
}
function z(n, e, t) {
  return n.replace(jC, (s, o) => {
    const i = /* @__PURE__ */ new Map();
    for (const p of o.matchAll(HC)) i.set(p[1], p[2]);
    const a = `=${e}`, d = i.has(a) ? a : MC(t).select(e), r = i.get(d) ?? i.get("other") ?? "";
    let m;
    try {
      m = e.toLocaleString(t);
    } catch {
      m = String(e);
    }
    return r.replace(/#/g, m);
  });
}
const UC = 8, he = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), L = class L extends S {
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
    const s = this.selected.filter((o) => o !== e);
    this._emit(t ? [...s, e] : s);
  }
  /** What is offered, plus any ticked value that is gone from the list, so it can be unticked. */
  _all() {
    const e = new Set(this.options.map((s) => s.value)), t = this.selected.filter((s) => !e.has(s)).map((s) => ({ value: s, label: s }));
    return [...this.options, ...t];
  }
  /** Keep the list inside the space the panel has: shift it left near the right edge. */
  updated() {
    var a, d;
    const e = (a = this.shadowRoot) == null ? void 0 : a.querySelector(".ms-panel");
    if (!e) return;
    e.style.left = "";
    const t = this.getRootNode(), s = (d = t instanceof ShadowRoot ? t.host : this.parentElement) == null ? void 0 : d.getBoundingClientRect();
    if (!s) return;
    const o = e.getBoundingClientRect(), i = Math.min(0, s.right - 8 - o.right);
    e.style.left = i ? `${Math.max(i, s.left - o.left)}px` : "";
  }
  render() {
    const e = this._all(), t = this._query ? e.filter((o) => he(o.label).includes(he(this._query))) : e, s = this.selected.length;
    return l`
      <button
        type="button"
        class="ms-toggle ${s ? "active" : ""}"
        aria-expanded=${this._open ? "true" : "false"}
        @click=${() => this._open ? this._close() : this._open = !0}
      >
        ${this.label}${s ? l` (${s})` : c}
      </button>
      ${this._open ? l`<div class="ms-panel" @keydown=${(o) => o.key === "Escape" && this._close()}>
            ${e.length >= UC ? l`<span class="ms-searchbox">
                  <input
                    class="ms-search"
                    type="search"
                    placeholder=${this.searchLabel}
                    .value=${this._query}
                    @input=${(o) => this._query = o.target.value}
                  />
                  ${this._query ? l`<button type="button" class="ms-erase" aria-label=${this.eraseLabel} title=${this.eraseLabel} @click=${this._erase}>×</button>` : c}
                </span>` : c}
            <div class="ms-list">
              ${t.map(
      (o) => l`<label class="ms-option">
                  <input
                    type="checkbox"
                    data-value=${o.value}
                    .checked=${this.selected.includes(o.value)}
                    @change=${(i) => this._toggle(o.value, i.target.checked)}
                  />
                  <span>${o.label}</span>
                  ${o.count !== void 0 ? l`<small>${o.count}</small>` : c}
                </label>`
    )}
              ${t.length === 0 ? l`<p class="ms-empty">${this.emptyLabel}</p>` : c}
            </div>
            ${s ? l`<button type="button" class="ms-clear" @click=${() => this._emit([])}>${this.clearLabel}</button>` : c}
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
}, L.styles = X`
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
let K = L;
customElements.get("vl-multiselect") || customElements.define("vl-multiselect", K);
function LC(n, e, t = /* @__PURE__ */ new Date()) {
  const s = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), o = Math.round((s(t) - s(new Date(n))) / 864e5), i = new Intl.RelativeTimeFormat(e, { numeric: "auto" });
  if (o < 45) return i.format(-o, "day");
  const a = Math.round(o / 30.44);
  return a < 24 ? i.format(-a, "month") : i.format(-Math.round(o / 365.25), "year");
}
function GC(n, e = "Non-Music") {
  const t = n.shelf;
  if (!t) return c;
  const s = t.section === "Non-Music" ? e : t.section;
  return l`${t.format ? l`${t.format} · ` : c}<strong>${s}</strong> · ${t.rank} / ${t.of}${n.trigram ? l` · <span class="trigram">${n.trigram}</span>` : c}`;
}
function I(n, e, t) {
  const s = (o) => o === "Non-Music" ? t.genreNonMusic : o;
  return l`<div class="record-lines">
    <p>${n.artist} · ${n.year || t.none}</p>
    <p class="muted">${[...n.genres.map(s), ...n.styles].join(" · ")}</p>
    ${n.shelf ? l`<p class="place">${GC(n, t.genreNonMusic)}</p>` : c}
    <p
      class="last-played muted"
      title=${n.last_played ? new Date(n.last_played).toLocaleDateString(e, { dateStyle: "long" }) : ""}
    >
      ${n.last_played ? l`${t.lastPlayed} ${LC(n.last_played, e)}` : t.neverPlayed}
    </p>
  </div>`;
}
function FC(n) {
  const { record: e, text: t } = n, s = (o) => {
    o.key !== "Enter" && o.key !== " " || (o.preventDefault(), n.onOpen());
  };
  return l`<div class="body">
    <div
      class="cover-frame ${n.played ? "played" : ""}"
      role="button"
      tabindex="0"
      aria-label=${t.openDetails}
      @click=${n.onOpen}
      @keydown=${s}
    >
      ${e.cover_url ? l`<img class="cover" src=${e.cover_url} alt="" />` : l`<div class="cover-empty"></div>`}
    </div>
    <div class="info">
      <h2 class="open" @click=${n.onOpen}>${e.title}</h2>
      ${I(e, n.language, t)}
    </div>
  </div>`;
}
const OC = X`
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
`, j = 50, V = "vinylSheet", Ae = "vinyl_library.view";
function YC() {
  try {
    return localStorage.getItem(Ae) === "list" ? "list" : "grid";
  } catch {
    return "grid";
  }
}
const G = class G extends S {
  constructor() {
    super(), this._booted = !1, this._sheetPushed = !1, this._savedScroll = [], this._onPopState = (e) => {
      var s;
      const t = (s = e.state) == null ? void 0 : s[V];
      t && !this._selected ? (this._sheetPushed = !0, this._showRecord(t)) : this._selected && this._sheetPushed && (this._sheetPushed = !1, this._hideSheet());
    }, this._onKey = (e) => {
      e.key === "Escape" && this._selected && this._closeRecord();
    }, this._clearFilters = () => this._setFilters({ genres: [], styles: [], owners: [], decades: [], formats: [] }), this._setScope = async (e) => {
      this._scope = e.target.value, this._offset = 0, this._picked = null, this._filters = {}, this._dropSheet(), await this._run(async () => {
        await this._loadFacets(), await this._refreshCurrentTab();
      });
    }, this._openOnKey = (e) => (t) => {
      (t.key === "Enter" || t.key === " ") && (t.preventDefault(), this._openRecord(e));
    }, this._scopes = [], this._scope = "", this._tab = "collection", this._records = [], this._total = 0, this._offset = 0, this._query = "", this._selected = null, this._plays = [], this._picked = null, this._filters = {}, this._facets = { genres: [], styles: [], owners: [], decades: [], formats: [] }, this._notPlayedDays = "", this._lastRediscovery = !1, this._pickedPlayed = !1, this._shelving = null, this._allTogether = !1, this._families = null, this._choices = [], this._editing = !1, this._view = YC(), this._filtersOpen = !1, this._showRayons = !1, this._showArtists = !1, this._sortArtists = [], this._draft = [], this._stats = null, this._message = "", this._error = "";
  }
  get api() {
    return this._api ?? (this._api = new $e(this.hass)), this._api;
  }
  get t() {
    var e;
    return zC((e = this.hass) == null ? void 0 : e.language);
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
    var s, o;
    if (e.size !== 1 || !e.has("hass")) return !0;
    const t = e.get("hass");
    return !t || t.language !== ((s = this.hass) == null ? void 0 : s.language) || !!((o = t.user) != null && o.is_admin) !== this.admin;
  }
  willUpdate(e) {
    e.has("hass") && this.hass && !this._booted && (this._booted = !0, this._api = new $e(this.hass), this._boot());
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = history.state) != null && e[V] && history.replaceState(null, ""), window.addEventListener("popstate", this._onPopState), window.addEventListener("keydown", this._onKey);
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
      limit: j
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
    this._families = t, this._editing || (this._draft = t.families.map((o) => ({ ...o, styles: [...o.styles] })));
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
  /** The name of a shelf in the language of Home Assistant; a shelf you named yourself keeps your name. */
  _familyLabel(e) {
    const t = e.names ?? {};
    return t[Se(this.hass.language, Object.keys(t))] ?? e.name;
  }
  _renameFamily(e, t) {
    t !== this._familyLabel(e) && this._patchFamily(e.id, { name: t, names: {} });
  }
  _moveFamily(e, t) {
    const s = this._draft.findIndex((a) => a.id === e), o = s + t;
    if (s < 0 || o < 0 || o >= this._draft.length) return;
    const i = [...this._draft];
    [i[s], i[o]] = [i[o], i[s]], this._draft = i;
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
    const o = this._draft.find((a) => a.id === e);
    if (!o) return;
    const i = o.genres.filter((a) => a !== t);
    this._patchFamily(e, { genres: s ? [...i, t].sort() : i });
  }
  _fileStyle(e, t) {
    if (!t) return;
    const s = this._draft.find((o) => o.id === t);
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
    t && this._rememberScroll(), await this._showRecord(e), t && this._selected && !this._sheetPushed && (history.pushState({ [V]: e }, ""), this._sheetPushed = !0);
  }
  async _showRecord(e) {
    await this._run(async () => {
      this._selected = await this.api.record(e), this._plays = await this.api.plays(e), this.admin && (this._choices = (await this.api.families()).families);
    });
  }
  async _wasPlayed(e, t) {
    await this._run(async () => {
      var s, o;
      await this.api.logPlay(e, t), ((s = this._selected) == null ? void 0 : s.key) === e && await this._openRecord(e), ((o = this._picked) == null ? void 0 : o.key) === e && (this._picked = await this.api.record(e), this._pickedPlayed = !0);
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
      const s = t.accounts.find((o) => o.account_id === e);
      if (s) return s.username;
    }
    return e;
  }
  /** The words the shared record lines need. */
  _cardText() {
    const e = this.t;
    return {
      openDetails: e("openDetails"),
      lastPlayed: e("lastPlayed"),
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
    for (const i of ["media_condition", "sleeve_condition"]) {
      const a = t.get(i);
      typeof a == "string" && a !== "" && (s[i] = a);
    }
    const o = t.get("notes");
    typeof o == "string" && o !== this._selected.notes && (s.notes = o), Object.keys(s).length !== 0 && await this._run(async () => {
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
    return l`
      <div class="page">
        <header>
          <h1>${e("title")}</h1>
          ${this._scopes.length > 1 ? l`<select id="scope" @change=${this._setScope}>
                ${this._scopes.map(
      (t) => l`<option value=${t.key} ?selected=${t.key === this._scope}>${t.name}</option>`
    )}
              </select>` : c}
        </header>
        <nav>
          ${this._tabButton("collection", "tabCollection")}
          ${this._tabButton("pick", "tabPick")} ${this._tabButton("shelving", "tabShelving")}
          ${this._tabButton("stats", "tabStats")}
        </nav>
        ${this._error ? l`<p class="error">${this._error}</p>` : c}
        ${this._message ? l`<p class="message">${this._message}</p>` : c}
        ${this._tab === "collection" ? this._renderCollection() : c}
        ${this._tab === "pick" ? this._renderPick() : c}
        ${this._tab === "shelving" ? this._renderShelving() : c}
        ${this._tab === "stats" ? this._renderStats() : c}
        ${this._selected ? this._renderDetail(this._selected) : c}
      </div>
    `;
  }
  _tabButton(e, t) {
    return l`<button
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
      localStorage.setItem(Ae, e);
    } catch {
    }
  }
  _renderCollection() {
    const e = this.t, t = this._chosenFilters(), s = this._view === "grid";
    return l`
      <div class="tools">
        ${this._clearable(
      "clear-search",
      this._query,
      () => this._setQuery(""),
      l`<input
            id="search"
            placeholder=${e("search")}
            .value=${this._query}
            @input=${(o) => this._setQuery(o.target.value)}
            @keydown=${(o) => {
        o.key === "Escape" && this._query && this._setQuery("");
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
          ${e("filtersButton")}${t.length ? l` <span class="filters-count">${t.length}</span>` : c}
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
      ${t.length ? l`<div class="chosen">
            ${t.map(
      (o) => l`<button
                type="button"
                class="active-chip"
                data-filter=${o.name}
                data-value=${String(o.value)}
                title=${e("removeFilter")}
                @click=${() => this._removeFilter(o.name, o.value)}
              >
                ${o.label} ×
              </button>`
    )}
          </div>` : c}
      <p class="count">${z(e("records"), this._total, this.hass.language)}</p>
      ${this._records.length === 0 ? l`<p>${e("noRecords")}</p>` : l`<ul class="records ${s ? "grid" : "list"}">
            ${this._records.map((o) => s ? this._renderCell(o) : this._renderRow(o))}
          </ul>`}
      <div class="pager">
        <button ?disabled=${this._offset === 0} @click=${() => this._page(-j)}>${e("previous")}</button>
        <button ?disabled=${this._offset + j >= this._total} @click=${() => this._page(j)}>
          ${e("next")}
        </button>
      </div>
    `;
  }
  _renderCell(e) {
    const t = e.cover_url ?? e.thumb_url;
    return l`<li
      class="record-row cell"
      data-key=${e.key}
      role="button"
      tabindex="0"
      @click=${() => this._openRecord(e.key)}
      @keydown=${this._openOnKey(e.key)}
    >
      <div class="cover">
        ${t ? l`<img src=${t} loading="lazy" alt="" />` : c}
        ${e.trigram ? l`<span class="tri">${e.trigram}</span>` : c}
      </div>
      <strong class="t" title=${e.title}>${e.title}</strong>
      <span class="a">${e.artist} · ${e.year || this.t("none")}</span>
    </li>`;
  }
  _renderRow(e) {
    return l`<li
      class="record-row"
      data-key=${e.key}
      role="button"
      tabindex="0"
      @click=${() => this._openRecord(e.key)}
      @keydown=${this._openOnKey(e.key)}
    >
      ${e.thumb_url ? l`<img class="thumb" src=${e.thumb_url} loading="lazy" alt="" />` : l`<div class="thumb"></div>`}
      <div class="meta">
        <strong class="title">${e.title}</strong>
        ${I(e, this.hass.language, this._cardText())}
      </div>
      <span class="chip">${e.play_count}</span>
    </li>`;
  }
  /** What is ticked, value by value, to show it as chips that can be removed one at a time. */
  _chosenFilters() {
    const e = this._filters, t = new Map(this._facets.owners.map((o) => [o.value, o.label])), s = [];
    for (const o of e.genres ?? []) s.push({ name: "genres", value: o, label: this._genreName(o) });
    for (const o of e.styles ?? []) s.push({ name: "styles", value: o, label: o });
    for (const o of e.owners ?? []) s.push({ name: "owners", value: o, label: t.get(o) ?? o });
    for (const o of e.formats ?? []) s.push({ name: "formats", value: o, label: o });
    for (const o of e.decades ?? []) s.push({ name: "decades", value: o, label: o === 0 ? this.t("noYear") : `${o}s` });
    return s;
  }
  _removeFilter(e, t) {
    const s = this._filters[e] ?? [];
    this._setFilters({ [e]: s.filter((o) => o !== t) });
  }
  _setQuery(e) {
    this._query = e, this._offset = 0, this._run(() => this._loadRecords());
  }
  /** A field with a button that empties it in one tap, shown only when there is something to empty. */
  _clearable(e, t, s, o, i) {
    const a = () => {
      var d;
      return (d = this.renderRoot.querySelector(`#${i}`)) == null ? void 0 : d.focus();
    };
    return l`<span class="clearable">
      ${o}
      ${t ? l`<button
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
    var d;
    const e = this.t, t = this._filters, s = this._facets, o = { searchLabel: e("filterSearch"), clearLabel: e("clearSelection"), emptyLabel: e("noChoice") }, i = (r, m, p) => l`
      <vl-multiselect
        data-filter=${r}
        .label=${e(m)}
        .options=${p}
        .selected=${t[r] ?? []}
        .searchLabel=${o.searchLabel}
        .eraseLabel=${e("erase")}
        .clearLabel=${o.clearLabel}
        .emptyLabel=${o.emptyLabel}
        @change=${($) => this._setFilters({ [r]: $.detail })}
      ></vl-multiselect>`, a = Object.values(t).some((r) => r && r.length > 0);
    return l`
      <div class="filters">
        ${i("genres", "genres", s.genres.map((r) => ({ value: r.value, label: this._genreName(r.value), count: r.count })))}
        ${i("styles", "styles", s.styles.map((r) => ({ value: r.value, label: r.value, count: r.count })))}
        ${s.owners.length > 1 ? i("owners", "owners", s.owners) : c}
        ${(((d = s.formats) == null ? void 0 : d.length) ?? 0) > 1 ? i("formats", "formats", s.formats.map((r) => ({ value: r.value, label: r.value, count: r.count }))) : c}
        ${a ? l`<button type="button" id="clear-filters" @click=${this._clearFilters}>${e("clearFilters")}</button>` : c}
      </div>
      ${s.decades.length > 1 ? l`<div class="decades" role="group" aria-label=${e("decades")}>
            ${s.decades.map((r) => {
      const m = (t.decades ?? []).includes(r.value);
      return l`<button
                type="button"
                class="decade-chip ${m ? "on" : ""}"
                data-decade=${r.value}
                aria-pressed=${m ? "true" : "false"}
                @click=${() => this._toggleDecade(r.value)}
              >
                ${r.value === 0 ? e("noYear") : `${r.value}s`} <small>${r.count}</small>
              </button>`;
    })}
          </div>` : c}
    `;
  }
  _page(e) {
    this._offset = Math.max(0, this._offset + e), this._run(() => this._loadRecords());
  }
  _gradeOptions(e, t) {
    return l`<option value=""></option>${e.map(
      (s) => l`<option value=${s} ?selected=${s === t}>${s}</option>`
    )}`;
  }
  _renderDetail(e) {
    const t = this.t;
    return l`<dialog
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
        ${e.cover_url ? l`<img class="cover" src=${e.cover_url} alt="" />` : c}
        <section class="detail">
          <div>
            <h2>${e.title}</h2>
            ${I(e, this.hass.language, this._cardText())}
            <label>${t("playedAt")}<input id="played-at" type="datetime-local" /></label>
            <button
              id="was-played"
              class="secondary"
              @click=${() => {
      var o;
      const s = (o = this._q("#played-at")) == null ? void 0 : o.value;
      this._wasPlayed(e.key, s ? new Date(s).toISOString() : void 0);
    }}
            >
              ${t("markPlayed")}
            </button>
          </div>
        </section>
        <dl>
          ${e.labels.length ? l`<dt>${t("label")}</dt><dd>${e.labels.join(", ")}</dd>` : c}
          <dt>${t("plays")}</dt><dd>${e.play_count}</dd>
          <dt>${t("mediaCondition")}</dt><dd>${e.media_condition ?? t("none")}</dd>
          <dt>${t("sleeveCondition")}</dt><dd>${e.sleeve_condition ?? t("none")}</dd>
          <dt>${t("notes")}</dt><dd>${e.notes || t("none")}</dd>
        </dl>
        ${this.admin ? l`<details class="edit">
              <summary>${t("edit")}</summary>
              <form id="edit" @submit=${this._saveRecord}>
                <label>${t("mediaCondition")}
                  <select name="media_condition">${this._gradeOptions(ke, e.media_condition)}</select>
                </label>
                <label>${t("sleeveCondition")}
                  <select name="sleeve_condition">${this._gradeOptions(Be, e.sleeve_condition)}</select>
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
      (s) => l`<li>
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
    return l`<label class="override">${this.t("familyOverride")}
      <select id="family-override" @change=${this._setOverride}>
        <option value="" ?selected=${!e.family_override}>${this.t("familyAuto")}</option>
        ${this._choices.filter((t) => t.enabled || t.id === e.family_override).map(
      (t) => l`<option value=${t.id} ?selected=${t.id === e.family_override}>${this._familyLabel(t)}</option>`
    )}
      </select>
    </label>`;
  }
  _renderSortEditor(e) {
    const t = this.t;
    return l`<form class="sort-editor" @submit=${(s) => this._saveSort(s, e)}>
      <h3>${t("sortedUnder")}</h3>
      <p><small>${t("sortHelp")}</small></p>
      <label>${t("sortName")}
        <input id="sort-name" name="name" .value=${e.sort_name ?? ""} />
      </label>
      <label>${t("sortTrigram")}
        <input id="sort-trigram" name="trigram" maxlength="3" size="4" .value=${e.trigram ?? ""} />
      </label>
      <button type="submit" id="sort-save">${t("sortSave")}</button>
      ${e.sort_overridden ? l`<button type="button" id="sort-reset" @click=${() => this._correctSort(e, e.sort_key, null, null)}>
            ${t("sortReset")}
          </button>` : c}
    </form>`;
  }
  async _saveSort(e, t) {
    e.preventDefault();
    const s = e.target, o = s.querySelector("#sort-name").value.trim(), i = s.querySelector("#sort-trigram").value.trim(), a = o !== (t.sort_name ?? ""), d = i.toUpperCase() !== (t.trigram ?? "");
    await this._correctSort(
      t,
      t.sort_key,
      a ? o : null,
      d ? i.toUpperCase() : null
    );
  }
  async _correctSort(e, t, s, o) {
    await this._run(async () => {
      await this.api.setSortOverride(t, s, o), e && await this._openRecord(e.key), this._showArtists && (this._sortArtists = (await this.api.sortArtists()).artists), this._tab === "shelving" && await this._loadShelving();
    });
  }
  async _toggleArtists() {
    this._showArtists = !this._showArtists, this._showArtists && await this._run(async () => {
      this._sortArtists = (await this.api.sortArtists()).artists;
    });
  }
  _renderArtists() {
    const e = this.t;
    return l`<section id="artists" class="artists">
      <p><small>${e("artistsHelp")}</small></p>
      ${this._sortArtists.map(
      (t) => l`<div class="artist-row ${t.overridden ? "corrected" : ""}" data-key=${t.key}>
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
          <small>${t.name !== t.artist ? `→ ${t.name} · ` : ""}${z(e("artistRecords"), t.records, this.hass.language)}</small>
          ${this.admin && t.overridden ? l`<button class="artist-reset" @click=${() => this._correctSort(null, t.key, null, null)}>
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
    const e = this.t, t = this._picked, s = this._filters, o = Object.values(s).reduce((i, a) => i + ((a == null ? void 0 : a.length) ?? 0), 0) + (this._notPlayedDays ? 1 : 0);
    return l`
      <div class="pickcard card">
        ${t ? l`<section class="picked">
              ${FC({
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
          ${t ? l`<button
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
          ${e("refine")}${o ? l` <span class="filters-count">${o}</span>` : c}
        </summary>
        ${this._renderFilters()}
        <div class="filters">
          ${this._clearable(
      "clear-days",
      this._notPlayedDays,
      () => this._notPlayedDays = "",
      l`<input
              id="pick-days"
              type="number"
              min="0"
              placeholder=${e("notPlayedDays")}
              .value=${this._notPlayedDays}
              @input=${(i) => this._notPlayedDays = i.target.value}
              @change=${(i) => this._notPlayedDays = i.target.value}
            />`,
      "pick-days"
    )}
        </div>
      </details>
    `;
  }
  _renderShelving() {
    var a, d;
    const e = this.t, t = this._scopes.find((r) => r.key === this._scope), s = ((a = this._shelving) == null ? void 0 : a.mode) ?? (t == null ? void 0 : t.shelving_mode) ?? "artist", o = (r) => e(`mode${r[0].toUpperCase()}${r.slice(1)}`), i = this.admin ? l`<details class="settings">
          <summary class="pill">${e("settings")}</summary>
          ${this._renderRayons(s)} ${this._renderFamilies()}
        </details>` : c;
    return l`
      <div class="modes">
        <span class="seg" role="group" aria-label=${e("shelvingMode")}>
          ${Ve.map(
      (r) => l`<button
              type="button"
              data-mode=${r}
              aria-pressed=${r === s ? "true" : "false"}
              ?disabled=${!this.admin && !this._allTogether}
              @click=${() => this._setMode(r)}
            >
              ${o(r)}
            </button>`
    )}
        </span>
        <span class="modes-extra">
          ${this._scopes.length > 1 ? l`<label class="all inline">
                <input id="all-accounts" type="checkbox" .checked=${this._allTogether} @change=${this._toggleAll} />
                ${e("allAccounts")}
              </label>` : c}
          <button id="artists-toggle" class="pill" aria-pressed=${this._showArtists} @click=${this._toggleArtists}>
            ${e("artistsTitle")}
          </button>
        </span>
      </div>
      ${i} ${this._showArtists ? this._renderArtists() : c}
      ${this._showArtists ? c : (((d = this._shelving) == null ? void 0 : d.sections) ?? []).map(
      (r, m, p) => {
        var $;
        return l`${r.format && r.format !== (($ = p[m - 1]) == null ? void 0 : $.format) ? l`<h2 class="format-head">
                    ${r.format}
                    (${p.filter((h) => h.format === r.format).reduce((h, y) => h + y.count, 0)})
                  </h2>` : c}<details class="shelf" ?open=${m === 0}>
              <summary>
                <h3>
                  ${r.label}
                  <small>(${r.count} · ${r.first_rank}–${r.last_rank}${r.span && r.count >= 8 ? l` · ${r.span}` : c})</small>
                </h3>
                <span class="chev" aria-hidden="true">›</span>
              </summary>
              <ol start=${r.first_rank}>
                ${r.records.map(
          (h) => l`<li
                    class="shelf-record"
                    data-key=${h.key}
                    role="button"
                    tabindex="0"
                    @click=${() => this._openRecord(h.key)}
                    @keydown=${this._openOnKey(h.key)}
                  >
                    <span class="trigram">${h.trigram ?? ""}</span>
                    <span class="what">${h.title} — ${h.artist}${this._allTogether ? l` <small>(${this._accountName(h.account_id)})</small>` : c}</span>
                    <span class="rank">${h.rank}</span>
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
    const s = this.t, o = t.families.filter((a) => a.optional), i = o.filter((a) => a.enabled).length;
    return l`
      <div class="actions">
        <button id="rayons-toggle" @click=${() => this._showRayons = !this._showRayons}>
          ${s("rayonsTitle")} (${i}/${o.length})
        </button>
      </div>
      ${this._showRayons ? l`<section id="rayons" class="rayons">
            <p><small>${s("rayonsHelp")}</small></p>
            ${o.map(
      (a) => l`<label class="rayon inline">
                <input
                  type="checkbox"
                  data-rayon=${a.id}
                  .checked=${a.enabled}
                  @change=${(d) => this._setRayon(a.id, d.target.checked)}
                />
                ${this._familyLabel(a)} <small>(${z(s("familyRecords"), a.count ?? 0, this.hass.language)})</small>
              </label>`
    )}
          </section>` : c}
    `;
  }
  _renderFamilies() {
    const e = this.t, t = this._families, s = l`<button id="families-toggle" @click=${() => this._toggleFamilies()}>
      ${e("familiesToggle")}
    </button>`;
    return !t || !this._editing ? l`<div class="actions">${s}</div>` : l`
      <div class="actions">${s}</div>
      <section id="families" class="families">
        <h3>${e("familiesTitle")}</h3>
        <p><small>${e("familiesHelp")}</small></p>
        <div class="actions">
          <button id="preset-reset" @click=${() => this._resetShelves()}>${e("resetShelves")}</button>
        </div>
        ${this._draft.map(
      (o, i) => l`<div class="family" data-family=${o.id}>
            <label class="inline">
              <input
                class="f-enabled"
                type="checkbox"
                .checked=${o.enabled}
                @change=${(a) => this._patchFamily(o.id, { enabled: a.target.checked })}
              />
              ${e("familyEnabled")}
            </label>
            <label>${e("familyName")}
              <input
                class="f-name"
                .value=${this._familyLabel(o)}
                @change=${(a) => this._renameFamily(o, a.target.value)}
              />
            </label>
            <label>${e("familyPriority")}
              <input
                class="f-priority"
                type="number"
                .value=${String(o.priority)}
                @change=${(a) => this._patchFamily(o.id, { priority: Number(a.target.value) })}
              />
            </label>
            <fieldset class="genres">
              <legend>${e("familyGenres")}</legend>
              ${t.discogs_genres.map(
        (a) => l`<label class="inline">
                  <input
                    type="checkbox"
                    class="f-genre"
                    data-genre=${a}
                    .checked=${o.genres.includes(a)}
                    @change=${(d) => this._toggleGenre(o.id, a, d.target.checked)}
                  />
                  ${this._genreName(a)}
                </label>`
      )}
            </fieldset>
            <label>${e("familyStyles")}
              <textarea
                class="f-styles"
                .value=${o.styles.join(", ")}
                @change=${(a) => this._patchFamily(o.id, {
        styles: a.target.value.split(",").map((d) => d.trim()).filter(Boolean)
      })}
              ></textarea>
            </label>
            <small>${z(e("familyRecords"), o.count ?? 0, this.hass.language)}</small>
            <div class="actions">
              <button class="f-up" ?disabled=${i === 0} @click=${() => this._moveFamily(o.id, -1)}>${e("familyUp")}</button>
              <button class="f-down" ?disabled=${i === this._draft.length - 1} @click=${() => this._moveFamily(o.id, 1)}>${e("familyDown")}</button>
              <button class="f-delete danger" @click=${() => this._draft = this._draft.filter((a) => a.id !== o.id)}>${e("familyDelete")}</button>
            </div>
          </div>`
    )}
        <div class="actions">
          <button id="family-add" @click=${() => this._addFamily()}>${e("familyAdd")}</button>
          <button id="families-save" @click=${() => this._saveFamilies()}>${e("familiesSave")}</button>
        </div>
        ${this._unclassified().length ? l`<h4>${e("familiesUnclassified")}</h4>
              <ul class="unclassified">
                ${this._unclassified().map(
      (o) => l`<li data-style=${o.style}>
                    ${o.style} <small>(${o.count})</small>
                    <select @change=${(i) => this._fileStyle(o.style, i.target.value)}>
                      <option value="">${e("familiesAddTo")}</option>
                      ${this._draft.map((i) => l`<option value=${i.id}>${this._familyLabel(i)}</option>`)}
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
    const s = (i, a) => l`
      <section>
        <h3>${e(i)}</h3>
        <ol>${a.map((d) => l`<li>${d.name} <small>(${d.plays})</small></li>`)}</ol>
      </section>
    `, o = (i, a, d) => l`<div class="figure"><dd id=${d ?? c}>${a}</dd><dt>${e(i)}</dt></div>`;
    return l`
      <dl class="figures">
        ${o("statsRecords", t.records, "stat-records")} ${o("statsNever", `${t.never_played_share} %`)}
        ${o("statsWeek", t.plays_week)} ${o("statsMonth", t.plays_month)}
        ${o("statsYear", t.plays_year)} ${o("statsTotal", t.plays_total)}
      </dl>
      <div class="tops">
        ${s("topRecords", t.top_records)} ${s("topArtists", t.top_artists)} ${s("topGenres", t.top_genres)}
      </div>
    `;
  }
};
G.properties = {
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
}, G.styles = X`
    :host { display: block; padding: 16px; color: var(--primary-text-color); font-family: var(--paper-font-body1_-_font-family, sans-serif); }
    .page { max-width: 1100px; margin: 0 auto; }
    .muted { color: var(--secondary-text-color); }

    /* header and tabs: text and an underline, no filled buttons */
    header { display: flex; align-items: center; gap: 16px; justify-content: space-between; }
    header h1 { margin: 0 0 4px; font-size: 1.4em; font-weight: 500; }
    nav { display: flex; gap: 22px; margin: 4px 0 16px; border-bottom: 1px solid var(--divider-color, #ddd); overflow-x: auto; scrollbar-width: none; }
    nav::-webkit-scrollbar { display: none; }
    button.tab { background: none; border: 0; border-bottom: 2px solid transparent; border-radius: 0; padding: 10px 0 8px; color: var(--secondary-text-color); white-space: nowrap; flex: none; }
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
    ${OC}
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
let Z = G;
customElements.get("vinyl-library-panel") || customElements.define("vinyl-library-panel", Z);
