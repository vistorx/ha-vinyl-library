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
const Pe = (a) => new fe(typeof a == "string" ? a : a + "", void 0, Q), X = (a, ...e) => {
  const t = a.length === 1 ? a[0] : e.reduce((s, o, n) => s + ((i) => {
    if (i._$cssResult$ === !0) return i.cssText;
    if (typeof i == "number") return i;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + i + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(o) + a[n + 1], a[0]);
  return new fe(t, a, Q);
}, Re = (a, e) => {
  if (J) a.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), o = H.litNonce;
    o !== void 0 && s.setAttribute("nonce", o), s.textContent = t.cssText, a.appendChild(s);
  }
}, se = J ? (a) => a : (a) => a instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return Pe(t);
})(a) : a;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: xe, defineProperty: Te, getOwnPropertyDescriptor: Ne, getOwnPropertyNames: De, getOwnPropertySymbols: Ce, getPrototypeOf: ze } = Object, u = globalThis, oe = u.trustedTypes, Ee = oe ? oe.emptyScript : "", O = u.reactiveElementPolyfillSupport, R = (a, e) => a, W = { toAttribute(a, e) {
  switch (e) {
    case Boolean:
      a = a ? Ee : null;
      break;
    case Object:
    case Array:
      a = a == null ? a : JSON.stringify(a);
  }
  return a;
}, fromAttribute(a, e) {
  let t = a;
  switch (e) {
    case Boolean:
      t = a !== null;
      break;
    case Number:
      t = a === null ? null : Number(a);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(a);
      } catch {
        t = null;
      }
  }
  return t;
} }, ue = (a, e) => !xe(a, e), ie = { attribute: !0, type: String, converter: W, reflect: !1, useDefault: !1, hasChanged: ue };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), u.litPropertyMetadata ?? (u.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let k = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = ie) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), o = this.getPropertyDescriptor(e, s, t);
      o !== void 0 && Te(this.prototype, e, o);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: o, set: n } = Ne(this.prototype, e) ?? { get() {
      return this[t];
    }, set(i) {
      this[t] = i;
    } };
    return { get: o, set(i) {
      const d = o == null ? void 0 : o.call(this);
      n == null || n.call(this, i), this.requestUpdate(e, d, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ie;
  }
  static _$Ei() {
    if (this.hasOwnProperty(R("elementProperties"))) return;
    const e = ze(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(R("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(R("properties"))) {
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
    return Re(e, this.constructor.elementStyles), e;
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
    var n;
    const s = this.constructor.elementProperties.get(e), o = this.constructor._$Eu(e, s);
    if (o !== void 0 && s.reflect === !0) {
      const i = (((n = s.converter) == null ? void 0 : n.toAttribute) !== void 0 ? s.converter : W).toAttribute(t, s.type);
      this._$Em = e, i == null ? this.removeAttribute(o) : this.setAttribute(o, i), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, i;
    const s = this.constructor, o = s._$Eh.get(e);
    if (o !== void 0 && this._$Em !== o) {
      const d = s.getPropertyOptions(o), r = typeof d.converter == "function" ? { fromAttribute: d.converter } : ((n = d.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? d.converter : W;
      this._$Em = o;
      const m = r.fromAttribute(t, d.type);
      this[o] = m ?? ((i = this._$Ej) == null ? void 0 : i.get(o)) ?? m, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, o = !1, n) {
    var i;
    if (e !== void 0) {
      const d = this.constructor;
      if (o === !1 && (n = this[e]), s ?? (s = d.getPropertyOptions(e)), !((s.hasChanged ?? ue)(n, t) || s.useDefault && s.reflect && n === ((i = this._$Ej) == null ? void 0 : i.get(e)) && !this.hasAttribute(d._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: o, wrapped: n }, i) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, i ?? t ?? this[e]), n !== !0 || i !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), o === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [n, i] of this._$Ep) this[n] = i;
        this._$Ep = void 0;
      }
      const o = this.constructor.elementProperties;
      if (o.size > 0) for (const [n, i] of o) {
        const { wrapped: d } = i, r = this[n];
        d !== !0 || this._$AL.has(n) || r === void 0 || this.C(n, void 0, i, r);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((o) => {
        var n;
        return (n = o.hostUpdate) == null ? void 0 : n.call(o);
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
k.elementStyles = [], k.shadowRootOptions = { mode: "open" }, k[R("elementProperties")] = /* @__PURE__ */ new Map(), k[R("finalized")] = /* @__PURE__ */ new Map(), O == null || O({ ReactiveElement: k }), (u.reactiveElementVersions ?? (u.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const x = globalThis, ne = (a) => a, M = x.trustedTypes, ae = M ? M.createPolicy("lit-html", { createHTML: (a) => a }) : void 0, ge = "$lit$", f = `lit$${Math.random().toFixed(9).slice(2)}$`, ve = "?" + f, je = `<${ve}>`, _ = document, T = () => _.createComment(""), N = (a) => a === null || typeof a != "object" && typeof a != "function", ee = Array.isArray, He = (a) => ee(a) || typeof (a == null ? void 0 : a[Symbol.iterator]) == "function", Y = `[ 	
\f\r]`, P = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, re = /-->/g, le = />/g, g = RegExp(`>|${Y}(?:([^\\s"'>=/]+)(${Y}*=${Y}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ce = /'/g, de = /"/g, be = /^(?:script|style|textarea|title)$/i, Fe = (a) => (e, ...t) => ({ _$litType$: a, strings: e, values: t }), l = Fe(1), w = Symbol.for("lit-noChange"), c = Symbol.for("lit-nothing"), me = /* @__PURE__ */ new WeakMap(), v = _.createTreeWalker(_, 129);
function _e(a, e) {
  if (!ee(a) || !a.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ae !== void 0 ? ae.createHTML(e) : e;
}
const Me = (a, e) => {
  const t = a.length - 1, s = [];
  let o, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", i = P;
  for (let d = 0; d < t; d++) {
    const r = a[d];
    let m, p, $ = -1, y = 0;
    for (; y < r.length && (i.lastIndex = y, p = i.exec(r), p !== null); ) y = i.lastIndex, i === P ? p[1] === "!--" ? i = re : p[1] !== void 0 ? i = le : p[2] !== void 0 ? (be.test(p[2]) && (o = RegExp("</" + p[2], "g")), i = g) : p[3] !== void 0 && (i = g) : i === g ? p[0] === ">" ? (i = o ?? P, $ = -1) : p[1] === void 0 ? $ = -2 : ($ = i.lastIndex - p[2].length, m = p[1], i = p[3] === void 0 ? g : p[3] === '"' ? de : ce) : i === de || i === ce ? i = g : i === re || i === le ? i = P : (i = g, o = void 0);
    const h = i === g && a[d + 1].startsWith("/>") ? " " : "";
    n += i === P ? r + je : $ >= 0 ? (s.push(m), r.slice(0, $) + ge + r.slice($) + f + h) : r + f + ($ === -2 ? d : h);
  }
  return [_e(a, n + (a[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class D {
  constructor({ strings: e, _$litType$: t }, s) {
    let o;
    this.parts = [];
    let n = 0, i = 0;
    const d = e.length - 1, r = this.parts, [m, p] = Me(e, t);
    if (this.el = D.createElement(m, s), v.currentNode = this.el.content, t === 2 || t === 3) {
      const $ = this.el.content.firstChild;
      $.replaceWith(...$.childNodes);
    }
    for (; (o = v.nextNode()) !== null && r.length < d; ) {
      if (o.nodeType === 1) {
        if (o.hasAttributes()) for (const $ of o.getAttributeNames()) if ($.endsWith(ge)) {
          const y = p[i++], h = o.getAttribute($).split(f), z = /([.?@])?(.*)/.exec(y);
          r.push({ type: 1, index: n, name: z[2], strings: h, ctor: z[1] === "." ? Le : z[1] === "?" ? Ge : z[1] === "@" ? Oe : G }), o.removeAttribute($);
        } else $.startsWith(f) && (r.push({ type: 6, index: n }), o.removeAttribute($));
        if (be.test(o.tagName)) {
          const $ = o.textContent.split(f), y = $.length - 1;
          if (y > 0) {
            o.textContent = M ? M.emptyScript : "";
            for (let h = 0; h < y; h++) o.append($[h], T()), v.nextNode(), r.push({ type: 2, index: ++n });
            o.append($[y], T());
          }
        }
      } else if (o.nodeType === 8) if (o.data === ve) r.push({ type: 2, index: n });
      else {
        let $ = -1;
        for (; ($ = o.data.indexOf(f, $ + 1)) !== -1; ) r.push({ type: 7, index: n }), $ += f.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const s = _.createElement("template");
    return s.innerHTML = e, s;
  }
}
function A(a, e, t = a, s) {
  var i, d;
  if (e === w) return e;
  let o = s !== void 0 ? (i = t._$Co) == null ? void 0 : i[s] : t._$Cl;
  const n = N(e) ? void 0 : e._$litDirective$;
  return (o == null ? void 0 : o.constructor) !== n && ((d = o == null ? void 0 : o._$AO) == null || d.call(o, !1), n === void 0 ? o = void 0 : (o = new n(a), o._$AT(a, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = o : t._$Cl = o), o !== void 0 && (e = A(a, o._$AS(a, e.values), o, s)), e;
}
class Ue {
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
    let n = v.nextNode(), i = 0, d = 0, r = s[0];
    for (; r !== void 0; ) {
      if (i === r.index) {
        let m;
        r.type === 2 ? m = new C(n, n.nextSibling, this, e) : r.type === 1 ? m = new r.ctor(n, r.name, r.strings, this, e) : r.type === 6 && (m = new Ye(n, this, e)), this._$AV.push(m), r = s[++d];
      }
      i !== (r == null ? void 0 : r.index) && (n = v.nextNode(), i++);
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
    var n;
    const { values: t, _$litType$: s } = e, o = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = D.createElement(_e(s.h, s.h[0]), this.options)), s);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === o) this._$AH.p(t);
    else {
      const i = new Ue(o, this), d = i.u(this.options);
      i.p(t), this.T(d), this._$AH = i;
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
    for (const n of e) o === t.length ? t.push(s = new C(this.O(T()), this.O(T()), this, this.options)) : s = t[o], s._$AI(n), o++;
    o < t.length && (this._$AR(s && s._$AB.nextSibling, o), t.length = o);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const o = ne(e).nextSibling;
      ne(e).remove(), e = o;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
class G {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, o, n) {
    this.type = 1, this._$AH = c, this._$AN = void 0, this.element = e, this.name = t, this._$AM = o, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = c;
  }
  _$AI(e, t = this, s, o) {
    const n = this.strings;
    let i = !1;
    if (n === void 0) e = A(this, e, t, 0), i = !N(e) || e !== this._$AH && e !== w, i && (this._$AH = e);
    else {
      const d = e;
      let r, m;
      for (e = n[0], r = 0; r < n.length - 1; r++) m = A(this, d[s + r], t, r), m === w && (m = this._$AH[r]), i || (i = !N(m) || m !== this._$AH[r]), m === c ? e = c : e !== c && (e += (m ?? "") + n[r + 1]), this._$AH[r] = m;
    }
    i && !o && this.j(e);
  }
  j(e) {
    e === c ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Le extends G {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === c ? void 0 : e;
  }
}
class Ge extends G {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== c);
  }
}
class Oe extends G {
  constructor(e, t, s, o, n) {
    super(e, t, s, o, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = A(this, e, t, 0) ?? c) === w) return;
    const s = this._$AH, o = e === c && s !== c || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, n = e !== c && (s === c || o);
    o && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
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
const q = x.litHtmlPolyfillSupport;
q == null || q(D, C), (x.litHtmlVersions ?? (x.litHtmlVersions = [])).push("3.3.3");
const qe = (a, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let o = s._$litPart$;
  if (o === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = o = new C(e.insertBefore(T(), n), n, void 0, t ?? {});
  }
  return o._$AI(a), o;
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
var he;
S._$litElement$ = !0, S.finalized = !0, (he = b.litElementHydrateSupport) == null || he.call(b, { LitElement: S });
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
    this.hass = e, this.scopes = () => this.call("scopes"), this.sync = () => this.call("sync"), this.records = (t) => this.call("records", t), this.facets = (t) => this.call("facets", { scope: t }), this.record = (t) => this.call("record", { key: t }), this.plays = (t) => this.call("plays", { record: t }), this.pick = (t, s, o) => this.call("pick", { scope: t, rediscovery: o, ...s }), this.logPlay = (t, s) => this.call("log_play", { record: t, ...s && { timestamp: s } }), this.deletePlay = (t) => this.call("delete_play", { play_id: t }), this.stats = (t) => this.call("stats", { scope: t }), this.shelving = (t, s) => this.call("shelving", { scope: t, ...s && { mode: s } }), this.setRayon = (t, s) => this.call("set_rayon", { rayon: t, enabled: s }), this.families = () => this.call("families"), this.applyPreset = (t) => this.call("apply_preset", { preset: t }), this.setFamilies = (t) => this.call("set_families", { families: t }), this.setFamilyOverride = (t, s) => this.call("set_family_override", { record: t, family: s }), this.sortArtists = () => this.call("sort_artists"), this.setSortOverride = (t, s, o) => this.call("set_sort_override", { key: t, name: s, trigram: o }), this.setSetting = (t, s, o) => this.call("set_setting", { scope: t, name: s, value: o }), this.updateRecord = (t, s) => this.call("update_record", { record: t, ...s }), this.remove = (t) => this.call("remove_record", { record: t, confirm: !0 });
  }
  call(e, t = {}) {
    return this.hass.callWS({ type: `vinyl_library/${e}`, ...t });
  }
}
const pe = { zh: "zh-Hans", "zh-cn": "zh-Hans", "zh-sg": "zh-Hans", no: "nb", nn: "nb" }, We = /* @__PURE__ */ new Set(["zh-hant", "zh-tw", "zh-hk", "zh-mo"]);
function Se(a, e) {
  if (!a) return "en";
  const t = a.trim().replace(/_/g, "-").toLowerCase();
  if (We.has(t)) return "en";
  const s = new Map(e.map((n) => [n.toLowerCase(), n])), o = t.split("-")[0];
  for (const n of [t, pe[t], o, pe[o]]) {
    const i = n && s.get(n.toLowerCase());
    if (i) return i;
  }
  return "en";
}
const Ke = "Vinyl Library", Ie = "Sbírka", Ze = "Výběr", Je = "Řazení", Qe = "Statistiky", Xe = "Hledat název nebo interpreta", et = "Ostatní", tt = "Žánry", st = "Styly", ot = "Vlastníci", it = "Formáty", nt = "Desetiletí", at = "Bez roku", rt = "Zrušit filtry", lt = "Filtry", ct = "Odebrat", dt = "Obaly", mt = "Seznam", $t = "Upravit", pt = "Vydavatel", yt = "Nastavení", ht = "Zavřít", ft = "Zrušit vše", ut = "Vymazat pole", gt = "Hledat…", vt = "Nic k výběru", bt = "Přehráno dne (volitelné)", _t = "Nepřehráno už (dny)", kt = "{count, plural, one {# deska} few {# desky} many {# desky} other {# desek}}", St = "Nebyla nalezena žádná deska.", wt = "Předchozí", At = "Další", Pt = "Vlastník", Rt = "Stav desky", xt = "Stav obalu", Tt = "Poznámky", Nt = "Uložit", Dt = "Přehrání", Ct = "Naposledy přehráno:", zt = "Nikdy", Et = "Smazat", jt = "Odebrat z Discogs", Ht = "Odebrat tuto desku z Discogs? Její přehrání zůstanou zachována.", Ft = "Zpět", Mt = "Pustit něco", Ut = "Pustit něco jiného", Lt = "Znovuobjevit něco", Gt = "Znovuobjevit něco jiného", Ot = "Označit jako přehráno", Yt = "Přehráno ✓", qt = "Nikdy nepřehráno", Bt = "Zobrazit podrobnosti", Vt = "Upřesnit výběr", Wt = "Police", Kt = "Režim řazení", It = "Všechny účty dohromady", Zt = "Police", Jt = "Police sdružuje styly a žánry z Discogs. Deska patří na první polici (s nejnižším číslem priority), která uvádí některý z jejích stylů; pokud žádná, pak na první polici, která uvádí některý z jejích žánrů.", Qt = "Pokročilé: upravit police", Xt = "Volitelné police", es = "Zapněte police, které chcete. Deska pak opustí svůj žánr a přejde na polici, která jí sedí lépe.", ts = "Zpět na výchozí police", ss = "Nahradit vaše police výchozími? Vaše volby pro jednotlivé desky zůstanou zachovány.", os = "Zapnutá", is = "Název", ns = "Žánry Discogs (použijí se, když nesedí žádný styl)", as = "Styly (oddělené čárkami, kontrolují se jako první)", rs = "Priorita", ls = "Posunout nahoru", cs = "Posunout dolů", ds = "Smazat", ms = "Přidat polici", $s = "Nová police", ps = "{count, plural, one {# deska} few {# desky} many {# desky} other {# desek}}", ys = "Uložit police", hs = "Police uloženy.", fs = "Styly mimo police", us = "Přidat do…", gs = "Přesunout na jinou polici", vs = "Zařazeno pod", bs = "Jméno pro zařazení", _s = "Trigram", ks = "Uložit", Ss = "Zpět na automatické", ws = "První tři písmena jména, pod kterým je deska zařazena. Změňte jméno a trigram se změní s ním; nebo zadejte vlastní.", As = "Uloženo.", Ps = "Interpreti", Rs = "Všichni interpreti v pořadí polic, s trigramem napsaným na polici. Opravte trigram, chcete-li interpreta zařadit jinam.", xs = "{count, plural, one {# deska} few {# desky} many {# desky} other {# desek}}", Ts = "Automaticky", Ns = "Interpret", Ds = "Žánr", Cs = "Styl", zs = "Rok", Es = "Desky", js = "Nikdy nepřehrané", Hs = "Přehrání tento týden", Fs = "Přehrání tento měsíc", Ms = "Přehrání letos", Us = "Přehrání celkem", Ls = "Nejhranější desky", Gs = "Nejhranější interpreti", Os = "Nejhranější žánry", Ys = "Účet", qs = "—", Bs = "Něco se pokazilo", Vs = "Synchronizovat", Ws = "Synchronizace…", Ks = "Synchronizováno. Přidáno: {added} · Odebráno: {removed}", Is = "Synchronizace se nezdařila:", Zs = {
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
  formats: it,
  decades: nt,
  noYear: at,
  clearFilters: rt,
  filtersButton: lt,
  removeFilter: ct,
  viewCovers: dt,
  viewList: mt,
  edit: $t,
  label: pt,
  settings: yt,
  close: ht,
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
  mediaCondition: Rt,
  sleeveCondition: xt,
  notes: Tt,
  save: Nt,
  plays: Dt,
  lastPlayed: Ct,
  never: zt,
  deletePlay: Et,
  remove: jt,
  confirmRemove: Ht,
  back: Ft,
  pick: Mt,
  reroll: Ut,
  rediscover: Lt,
  rediscoverAgain: Gt,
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
  familyName: is,
  familyGenres: ns,
  familyStyles: as,
  familyPriority: rs,
  familyUp: ls,
  familyDown: cs,
  familyDelete: ds,
  familyAdd: ms,
  familyNew: $s,
  familyRecords: ps,
  familiesSave: ys,
  familiesSaved: hs,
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
  artistsHelp: Rs,
  artistRecords: xs,
  familyAuto: Ts,
  modeArtist: Ns,
  modeGenre: Ds,
  modeStyle: Cs,
  modeYear: zs,
  statsRecords: Es,
  statsNever: js,
  statsWeek: Hs,
  statsMonth: Fs,
  statsYear: Ms,
  statsTotal: Us,
  topRecords: Ls,
  topArtists: Gs,
  topGenres: Os,
  account: Ys,
  none: qs,
  error: Bs,
  sync: Vs,
  syncing: Ws,
  synced: Ks,
  syncFailed: Is
}, Js = "Vinyl Library", Qs = "Samling", Xs = "Valg", eo = "Opstilling", to = "Statistik", so = "Søg efter titel eller kunstner", oo = "Andet", io = "Genrer", no = "Stilarter", ao = "Ejere", ro = "Formater", lo = "Årtier", co = "Uden år", mo = "Ryd filtre", $o = "Filtre", po = "Fjern", yo = "Covers", ho = "Liste", fo = "Rediger", uo = "Label", go = "Indstillinger", vo = "Luk", bo = "Fravælg alle", _o = "Ryd feltet", ko = "Søg…", So = "Intet at vælge", wo = "Afspillet den (valgfrit)", Ao = "Ikke afspillet i (dage)", Po = "{count, plural, one {# plade} other {# plader}}", Ro = "Ingen plader fundet.", xo = "Forrige", To = "Næste", No = "Ejer", Do = "Pladens stand", Co = "Omslagets stand", zo = "Noter", Eo = "Gem", jo = "Afspilninger", Ho = "Sidst afspillet:", Fo = "Aldrig", Mo = "Slet", Uo = "Fjern fra Discogs", Lo = "Vil du fjerne denne plade fra Discogs? Dens afspilninger bevares.", Go = "Tilbage", Oo = "Spil noget", Yo = "Spil noget andet", qo = "Genopdag noget", Bo = "Genopdag noget andet", Vo = "Markér som afspillet", Wo = "Afspillet ✓", Ko = "Aldrig afspillet", Io = "Vis detaljer", Zo = "Præcisér valget", Jo = "Hylde", Qo = "Opstillingsmåde", Xo = "Alle konti samlet", ei = "Hylder", ti = "En hylde samler Discogs-stilarter og -genrer. En plade kommer på den første hylde (laveste prioritetsnummer), der har en af dens stilarter. Hvis ingen har det, kommer den på den første hylde, der har en af dens genrer.", si = "Avanceret: rediger hylderne", oi = "Valgfrie hylder", ii = "Slå de hylder til, du vil have. En plade forlader så sin genre til fordel for den hylde, der passer bedre til den.", ni = "Tilbage til standardhylderne", ai = "Vil du erstatte dine hylder med standardhylderne? Dine valg for de enkelte plader bevares.", ri = "Aktiv", li = "Navn", ci = "Discogs-genrer (bruges, når ingen stil passer)", di = "Stilarter (adskilt med komma, tjekkes først)", mi = "Prioritet", $i = "Flyt op", pi = "Flyt ned", yi = "Slet", hi = "Tilføj en hylde", fi = "Ny hylde", ui = "{count, plural, one {# plade} other {# plader}}", gi = "Gem hylderne", vi = "Hylderne er gemt.", bi = "Stilarter uden hylde", _i = "Føj til…", ki = "Stil på en anden hylde", Si = "Sorteret under", wi = "Navn at sortere under", Ai = "Trigram", Pi = "Gem", Ri = "Tilbage til automatisk", xi = "De første tre bogstaver i det navn, pladen er sorteret under. Ændrer du navnet, følger trigrammet med. Du kan også skrive dit eget.", Ti = "Gemt.", Ni = "Kunstnere", Di = "Alle kunstnere i hyldernes rækkefølge, med det trigram, der står på hylden. Ret et trigram for at sortere en kunstner et andet sted.", Ci = "{count, plural, one {# plade} other {# plader}}", zi = "Automatisk", Ei = "Kunstner", ji = "Genre", Hi = "Stil", Fi = "År", Mi = "Plader", Ui = "Aldrig afspillet", Li = "Afspilninger denne uge", Gi = "Afspilninger denne måned", Oi = "Afspilninger i år", Yi = "Afspilninger i alt", qi = "Mest afspillede plader", Bi = "Mest afspillede kunstnere", Vi = "Mest afspillede genrer", Wi = "Konto", Ki = "—", Ii = "Noget gik galt", Zi = "Synkroniser", Ji = "Synkroniserer…", Qi = "Synkroniseret. Tilføjet: {added} · Fjernet: {removed}", Xi = "Kunne ikke synkronisere:", en = {
  title: Js,
  tabCollection: Qs,
  tabPick: Xs,
  tabShelving: eo,
  tabStats: to,
  search: so,
  genreNonMusic: oo,
  genres: io,
  styles: no,
  owners: ao,
  formats: ro,
  decades: lo,
  noYear: co,
  clearFilters: mo,
  filtersButton: $o,
  removeFilter: po,
  viewCovers: yo,
  viewList: ho,
  edit: fo,
  label: uo,
  settings: go,
  close: vo,
  clearSelection: bo,
  erase: _o,
  filterSearch: ko,
  noChoice: So,
  playedAt: wo,
  notPlayedDays: Ao,
  records: Po,
  noRecords: Ro,
  previous: xo,
  next: To,
  owner: No,
  mediaCondition: Do,
  sleeveCondition: Co,
  notes: zo,
  save: Eo,
  plays: jo,
  lastPlayed: Ho,
  never: Fo,
  deletePlay: Mo,
  remove: Uo,
  confirmRemove: Lo,
  back: Go,
  pick: Oo,
  reroll: Yo,
  rediscover: qo,
  rediscoverAgain: Bo,
  markPlayed: Vo,
  played: Wo,
  neverPlayed: Ko,
  openDetails: Io,
  refine: Zo,
  shelfPosition: Jo,
  shelvingMode: Qo,
  allAccounts: Xo,
  familiesTitle: ei,
  familiesHelp: ti,
  familiesToggle: si,
  rayonsTitle: oi,
  rayonsHelp: ii,
  resetShelves: ni,
  confirmReset: ai,
  familyEnabled: ri,
  familyName: li,
  familyGenres: ci,
  familyStyles: di,
  familyPriority: mi,
  familyUp: $i,
  familyDown: pi,
  familyDelete: yi,
  familyAdd: hi,
  familyNew: fi,
  familyRecords: ui,
  familiesSave: gi,
  familiesSaved: vi,
  familiesUnclassified: bi,
  familiesAddTo: _i,
  familyOverride: ki,
  sortedUnder: Si,
  sortName: wi,
  sortTrigram: Ai,
  sortSave: Pi,
  sortReset: Ri,
  sortHelp: xi,
  sortSaved: Ti,
  artistsTitle: Ni,
  artistsHelp: Di,
  artistRecords: Ci,
  familyAuto: zi,
  modeArtist: Ei,
  modeGenre: ji,
  modeStyle: Hi,
  modeYear: Fi,
  statsRecords: Mi,
  statsNever: Ui,
  statsWeek: Li,
  statsMonth: Gi,
  statsYear: Oi,
  statsTotal: Yi,
  topRecords: qi,
  topArtists: Bi,
  topGenres: Vi,
  account: Wi,
  none: Ki,
  error: Ii,
  sync: Zi,
  syncing: Ji,
  synced: Qi,
  syncFailed: Xi
}, tn = "Vinyl Library", sn = "Sammlung", on = "Auswahl", nn = "Regalordnung", an = "Statistik", rn = "Titel oder Künstler suchen", ln = "Sonstiges", cn = "Genres", dn = "Stile", mn = "Besitzer", $n = "Formate", pn = "Jahrzehnte", yn = "Ohne Jahr", hn = "Filter löschen", fn = "Filter", un = "Entfernen", gn = "Cover", vn = "Liste", bn = "Bearbeiten", _n = "Label", kn = "Einstellungen", Sn = "Schließen", wn = "Auswahl löschen", An = "Feld leeren", Pn = "Suchen…", Rn = "Nichts vorhanden", xn = "Gespielt am (optional)", Tn = "Nicht gespielt seit (Tagen)", Nn = "{count, plural, one {# Platte} other {# Platten}}", Dn = "Keine Platte gefunden.", Cn = "Zurück", zn = "Weiter", En = "Besitzer", jn = "Zustand der Platte", Hn = "Zustand der Hülle", Fn = "Notizen", Mn = "Speichern", Un = "Wiedergaben", Ln = "Zuletzt gespielt:", Gn = "Nie", On = "Löschen", Yn = "Aus Discogs entfernen", qn = "Diese Platte aus Discogs entfernen? Ihre Wiedergaben bleiben erhalten.", Bn = "Zurück", Vn = "Etwas auflegen", Wn = "Etwas anderes auflegen", Kn = "Etwas wiederentdecken", In = "Etwas anderes wiederentdecken", Zn = "Als gespielt markieren", Jn = "Gespielt ✓", Qn = "Nie gespielt", Xn = "Details anzeigen", ea = "Auswahl eingrenzen", ta = "Regal", sa = "Regalmodus", oa = "Alle Konten zusammen", ia = "Regale", na = "Ein Regal fasst Discogs-Stile und -Genres zusammen. Eine Platte kommt in das erste Regal (mit der niedrigsten Prioritätsnummer), das einen ihrer Stile enthält. Gibt es keins, kommt sie in das erste Regal, das eines ihrer Genres enthält.", aa = "Erweitert: Regale bearbeiten", ra = "Zusatzregale", la = "Schalte die Regale ein, die dir gefallen. Eine Platte wechselt dann von ihrem Genre in das Regal, das besser zu ihr passt.", ca = "Zurück zu den Standardregalen", da = "Deine Regale durch die Standardregale ersetzen? Deine Entscheidungen für einzelne Platten bleiben erhalten.", ma = "Aktiv", $a = "Name", pa = "Discogs-Genres (gelten, wenn kein Stil passt)", ya = "Stile (durch Kommas getrennt, werden zuerst geprüft)", ha = "Priorität", fa = "Nach oben", ua = "Nach unten", ga = "Löschen", va = "Regal hinzufügen", ba = "Neues Regal", _a = "{count, plural, one {# Platte} other {# Platten}}", ka = "Regale speichern", Sa = "Regale gespeichert.", wa = "Stile ohne Regal", Aa = "Hinzufügen zu…", Pa = "In ein anderes Regal stellen", Ra = "Einsortiert unter", xa = "Name zum Einsortieren", Ta = "Kürzel", Na = "Speichern", Da = "Zurück zu automatisch", Ca = "Die ersten drei Buchstaben des Namens, unter dem die Platte einsortiert ist. Ändere den Namen, dann folgt das Kürzel, oder gib ein eigenes ein.", za = "Gespeichert.", Ea = "Künstler", ja = "Alle Künstler in der Reihenfolge der Regale, mit dem Kürzel, das am Regal steht. Korrigiere ein Kürzel, um einen Künstler woanders einzusortieren.", Ha = "{count, plural, one {# Platte} other {# Platten}}", Fa = "Automatisch", Ma = "Künstler", Ua = "Genre", La = "Stil", Ga = "Jahr", Oa = "Platten", Ya = "Nie gespielt", qa = "Wiedergaben diese Woche", Ba = "Wiedergaben diesen Monat", Va = "Wiedergaben dieses Jahr", Wa = "Wiedergaben insgesamt", Ka = "Meistgespielte Platten", Ia = "Meistgespielte Künstler", Za = "Meistgespielte Genres", Ja = "Konto", Qa = "—", Xa = "Etwas ist schiefgelaufen", er = "Synchronisieren", tr = "Wird synchronisiert…", sr = "Synchronisiert. Hinzugefügt: {added} · Entfernt: {removed}", or = "Synchronisierung fehlgeschlagen:", ir = {
  title: tn,
  tabCollection: sn,
  tabPick: on,
  tabShelving: nn,
  tabStats: an,
  search: rn,
  genreNonMusic: ln,
  genres: cn,
  styles: dn,
  owners: mn,
  formats: $n,
  decades: pn,
  noYear: yn,
  clearFilters: hn,
  filtersButton: fn,
  removeFilter: un,
  viewCovers: gn,
  viewList: vn,
  edit: bn,
  label: _n,
  settings: kn,
  close: Sn,
  clearSelection: wn,
  erase: An,
  filterSearch: Pn,
  noChoice: Rn,
  playedAt: xn,
  notPlayedDays: Tn,
  records: Nn,
  noRecords: Dn,
  previous: Cn,
  next: zn,
  owner: En,
  mediaCondition: jn,
  sleeveCondition: Hn,
  notes: Fn,
  save: Mn,
  plays: Un,
  lastPlayed: Ln,
  never: Gn,
  deletePlay: On,
  remove: Yn,
  confirmRemove: qn,
  back: Bn,
  pick: Vn,
  reroll: Wn,
  rediscover: Kn,
  rediscoverAgain: In,
  markPlayed: Zn,
  played: Jn,
  neverPlayed: Qn,
  openDetails: Xn,
  refine: ea,
  shelfPosition: ta,
  shelvingMode: sa,
  allAccounts: oa,
  familiesTitle: ia,
  familiesHelp: na,
  familiesToggle: aa,
  rayonsTitle: ra,
  rayonsHelp: la,
  resetShelves: ca,
  confirmReset: da,
  familyEnabled: ma,
  familyName: $a,
  familyGenres: pa,
  familyStyles: ya,
  familyPriority: ha,
  familyUp: fa,
  familyDown: ua,
  familyDelete: ga,
  familyAdd: va,
  familyNew: ba,
  familyRecords: _a,
  familiesSave: ka,
  familiesSaved: Sa,
  familiesUnclassified: wa,
  familiesAddTo: Aa,
  familyOverride: Pa,
  sortedUnder: Ra,
  sortName: xa,
  sortTrigram: Ta,
  sortSave: Na,
  sortReset: Da,
  sortHelp: Ca,
  sortSaved: za,
  artistsTitle: Ea,
  artistsHelp: ja,
  artistRecords: Ha,
  familyAuto: Fa,
  modeArtist: Ma,
  modeGenre: Ua,
  modeStyle: La,
  modeYear: Ga,
  statsRecords: Oa,
  statsNever: Ya,
  statsWeek: qa,
  statsMonth: Ba,
  statsYear: Va,
  statsTotal: Wa,
  topRecords: Ka,
  topArtists: Ia,
  topGenres: Za,
  account: Ja,
  none: Qa,
  error: Xa,
  sync: er,
  syncing: tr,
  synced: sr,
  syncFailed: or
}, nr = "Vinyl Library", ar = "Collection", rr = "Pick", lr = "Shelving", cr = "Stats", dr = "Search title or artist", mr = "Other", $r = "Genres", pr = "Styles", yr = "Owners", hr = "Formats", fr = "Decades", ur = "No year", gr = "Clear filters", vr = "Filters", br = "Remove", _r = "Covers", kr = "List", Sr = "Edit", wr = "Label", Ar = "Settings", Pr = "Close", Rr = "Clear", xr = "Clear the field", Tr = "Search…", Nr = "Nothing here", Dr = "Played on (optional)", Cr = "Not played for (days)", zr = "{count, plural, one {# record} other {# records}}", Er = "No record found.", jr = "Previous", Hr = "Next", Fr = "Owner", Mr = "Media condition", Ur = "Sleeve condition", Lr = "Notes", Gr = "Save", Or = "Plays", Yr = "Last played", qr = "Never", Br = "Delete", Vr = "Remove from Discogs", Wr = "Remove this record from Discogs? Its plays are kept.", Kr = "Back", Ir = "Play something", Zr = "Play something else", Jr = "Rediscover something", Qr = "Rediscover something else", Xr = "Mark as played", el = "Played ✓", tl = "Never played", sl = "Show the details", ol = "Refine the pick", il = "Shelf", nl = "Shelving mode", al = "All accounts together", rl = "Shelves", ll = "A shelf gathers Discogs styles and genres. A record goes on the first shelf (lowest priority number) that lists one of its styles; if none does, on the first shelf that lists one of its genres.", cl = "Advanced: edit the shelves", dl = "Optional shelves", ml = "Switch on the shelves you want. A record then leaves its genre for the shelf that fits it better.", $l = "Back to the default shelves", pl = "Replace your shelves by the default ones? Your record-by-record choices are kept.", yl = "Enabled", hl = "Name", fl = "Discogs genres (used when no style matches)", ul = "Styles (comma-separated, checked first)", gl = "Priority", vl = "Move up", bl = "Move down", _l = "Delete", kl = "Add a shelf", Sl = "New shelf", wl = "{count, plural, one {# record} other {# records}}", Al = "Save the shelves", Pl = "Shelves saved.", Rl = "Styles on no shelf", xl = "Add to…", Tl = "Put on another shelf", Nl = "Filed under", Dl = "Name to file under", Cl = "Trigram", zl = "Save", El = "Back to automatic", jl = "The first three letters of the name the record is filed under. Change the name and the trigram follows; or type your own.", Hl = "Saved.", Fl = "Artists", Ml = "Every artist in shelf order, with the trigram written on the shelf. Correct a trigram to file an artist elsewhere.", Ul = "{count, plural, one {# record} other {# records}}", Ll = "Automatic", Gl = "Artist", Ol = "Genre", Yl = "Style", ql = "Year", Bl = "Records", Vl = "Never played", Wl = "Plays this week", Kl = "Plays this month", Il = "Plays this year", Zl = "Plays in total", Jl = "Top records", Ql = "Top artists", Xl = "Top genres", ec = "Account", tc = "—", sc = "Something went wrong", oc = "Sync", ic = "Syncing…", nc = "Synced. Added: {added} · Removed: {removed}", ac = "Could not sync:", we = {
  title: nr,
  tabCollection: ar,
  tabPick: rr,
  tabShelving: lr,
  tabStats: cr,
  search: dr,
  genreNonMusic: mr,
  genres: $r,
  styles: pr,
  owners: yr,
  formats: hr,
  decades: fr,
  noYear: ur,
  clearFilters: gr,
  filtersButton: vr,
  removeFilter: br,
  viewCovers: _r,
  viewList: kr,
  edit: Sr,
  label: wr,
  settings: Ar,
  close: Pr,
  clearSelection: Rr,
  erase: xr,
  filterSearch: Tr,
  noChoice: Nr,
  playedAt: Dr,
  notPlayedDays: Cr,
  records: zr,
  noRecords: Er,
  previous: jr,
  next: Hr,
  owner: Fr,
  mediaCondition: Mr,
  sleeveCondition: Ur,
  notes: Lr,
  save: Gr,
  plays: Or,
  lastPlayed: Yr,
  never: qr,
  deletePlay: Br,
  remove: Vr,
  confirmRemove: Wr,
  back: Kr,
  pick: Ir,
  reroll: Zr,
  rediscover: Jr,
  rediscoverAgain: Qr,
  markPlayed: Xr,
  played: el,
  neverPlayed: tl,
  openDetails: sl,
  refine: ol,
  shelfPosition: il,
  shelvingMode: nl,
  allAccounts: al,
  familiesTitle: rl,
  familiesHelp: ll,
  familiesToggle: cl,
  rayonsTitle: dl,
  rayonsHelp: ml,
  resetShelves: $l,
  confirmReset: pl,
  familyEnabled: yl,
  familyName: hl,
  familyGenres: fl,
  familyStyles: ul,
  familyPriority: gl,
  familyUp: vl,
  familyDown: bl,
  familyDelete: _l,
  familyAdd: kl,
  familyNew: Sl,
  familyRecords: wl,
  familiesSave: Al,
  familiesSaved: Pl,
  familiesUnclassified: Rl,
  familiesAddTo: xl,
  familyOverride: Tl,
  sortedUnder: Nl,
  sortName: Dl,
  sortTrigram: Cl,
  sortSave: zl,
  sortReset: El,
  sortHelp: jl,
  sortSaved: Hl,
  artistsTitle: Fl,
  artistsHelp: Ml,
  artistRecords: Ul,
  familyAuto: Ll,
  modeArtist: Gl,
  modeGenre: Ol,
  modeStyle: Yl,
  modeYear: ql,
  statsRecords: Bl,
  statsNever: Vl,
  statsWeek: Wl,
  statsMonth: Kl,
  statsYear: Il,
  statsTotal: Zl,
  topRecords: Jl,
  topArtists: Ql,
  topGenres: Xl,
  account: ec,
  none: tc,
  error: sc,
  sync: oc,
  syncing: ic,
  synced: nc,
  syncFailed: ac
}, rc = "Vinyl Library", lc = "Colección", cc = "Elegir", dc = "Estantería", mc = "Estadísticas", $c = "Buscar título o artista", pc = "Otros", yc = "Géneros", hc = "Estilos", fc = "Propietarios", uc = "Formatos", gc = "Décadas", vc = "Sin año", bc = "Quitar filtros", _c = "Filtros", kc = "Quitar", Sc = "Portadas", wc = "Lista", Ac = "Editar", Pc = "Sello", Rc = "Ajustes", xc = "Cerrar", Tc = "Borrar", Nc = "Vaciar el campo", Dc = "Buscar…", Cc = "Nada por aquí", zc = "Escuchado el (opcional)", Ec = "Sin escuchar desde hace (días)", jc = "{count, plural, one {# disco} other {# discos}}", Hc = "No se ha encontrado ningún disco.", Fc = "Anterior", Mc = "Siguiente", Uc = "Propietario", Lc = "Estado del disco", Gc = "Estado de la funda", Oc = "Notas", Yc = "Guardar", qc = "Escuchas", Bc = "Última escucha:", Vc = "Nunca", Wc = "Eliminar", Kc = "Quitar de Discogs", Ic = "¿Quitar este disco de Discogs? Sus escuchas se conservan.", Zc = "Volver", Jc = "Escuchar algo", Qc = "Escuchar otra cosa", Xc = "Redescubrir algo", ed = "Redescubrir otra cosa", td = "Marcar como escuchado", sd = "Escuchado ✓", od = "Nunca escuchado", id = "Ver los detalles", nd = "Afinar la elección", ad = "Estante", rd = "Modo de estantería", ld = "Todas las cuentas juntas", cd = "Estantes", dd = "Un estante reúne estilos y géneros de Discogs. Un disco va al primer estante (el de número de prioridad más bajo) que incluye uno de sus estilos; si ninguno lo hace, al primer estante que incluye uno de sus géneros.", md = "Avanzado: editar los estantes", $d = "Estantes opcionales", pd = "Activa los estantes que quieras. Así, un disco deja su género para ir al estante que mejor le encaje.", yd = "Volver a los estantes por defecto", hd = "¿Sustituir tus estantes por los de por defecto? Se conservan las elecciones que hayas hecho disco a disco.", fd = "Activado", ud = "Nombre", gd = "Géneros de Discogs (se usan si ningún estilo coincide)", vd = "Estilos (separados por comas, se comprueban primero)", bd = "Prioridad", _d = "Subir", kd = "Bajar", Sd = "Eliminar", wd = "Añadir un estante", Ad = "Estante nuevo", Pd = "{count, plural, one {# disco} other {# discos}}", Rd = "Guardar los estantes", xd = "Estantes guardados.", Td = "Estilos sin estante", Nd = "Añadir a…", Dd = "Poner en otro estante", Cd = "Archivado como", zd = "Nombre para archivar", Ed = "Trigrama", jd = "Guardar", Hd = "Volver a automático", Fd = "Las tres primeras letras del nombre con el que se archiva el disco. Cambia el nombre y el trigrama lo sigue; o escribe el tuyo.", Md = "Guardado.", Ud = "Artistas", Ld = "Todos los artistas en el orden de los estantes, con el trigrama escrito en el estante. Corrige un trigrama para archivar a un artista en otro sitio.", Gd = "{count, plural, one {# disco} other {# discos}}", Od = "Automático", Yd = "Artista", qd = "Género", Bd = "Estilo", Vd = "Año", Wd = "Discos", Kd = "Nunca escuchados", Id = "Escuchas esta semana", Zd = "Escuchas este mes", Jd = "Escuchas este año", Qd = "Escuchas en total", Xd = "Discos más escuchados", em = "Artistas más escuchados", tm = "Géneros más escuchados", sm = "Cuenta", om = "—", im = "Algo ha salido mal", nm = "Sincronizar", am = "Sincronizando…", rm = "Sincronizado. Añadidos: {added} · Quitados: {removed}", lm = "No se pudo sincronizar:", cm = {
  title: rc,
  tabCollection: lc,
  tabPick: cc,
  tabShelving: dc,
  tabStats: mc,
  search: $c,
  genreNonMusic: pc,
  genres: yc,
  styles: hc,
  owners: fc,
  formats: uc,
  decades: gc,
  noYear: vc,
  clearFilters: bc,
  filtersButton: _c,
  removeFilter: kc,
  viewCovers: Sc,
  viewList: wc,
  edit: Ac,
  label: Pc,
  settings: Rc,
  close: xc,
  clearSelection: Tc,
  erase: Nc,
  filterSearch: Dc,
  noChoice: Cc,
  playedAt: zc,
  notPlayedDays: Ec,
  records: jc,
  noRecords: Hc,
  previous: Fc,
  next: Mc,
  owner: Uc,
  mediaCondition: Lc,
  sleeveCondition: Gc,
  notes: Oc,
  save: Yc,
  plays: qc,
  lastPlayed: Bc,
  never: Vc,
  deletePlay: Wc,
  remove: Kc,
  confirmRemove: Ic,
  back: Zc,
  pick: Jc,
  reroll: Qc,
  rediscover: Xc,
  rediscoverAgain: ed,
  markPlayed: td,
  played: sd,
  neverPlayed: od,
  openDetails: id,
  refine: nd,
  shelfPosition: ad,
  shelvingMode: rd,
  allAccounts: ld,
  familiesTitle: cd,
  familiesHelp: dd,
  familiesToggle: md,
  rayonsTitle: $d,
  rayonsHelp: pd,
  resetShelves: yd,
  confirmReset: hd,
  familyEnabled: fd,
  familyName: ud,
  familyGenres: gd,
  familyStyles: vd,
  familyPriority: bd,
  familyUp: _d,
  familyDown: kd,
  familyDelete: Sd,
  familyAdd: wd,
  familyNew: Ad,
  familyRecords: Pd,
  familiesSave: Rd,
  familiesSaved: xd,
  familiesUnclassified: Td,
  familiesAddTo: Nd,
  familyOverride: Dd,
  sortedUnder: Cd,
  sortName: zd,
  sortTrigram: Ed,
  sortSave: jd,
  sortReset: Hd,
  sortHelp: Fd,
  sortSaved: Md,
  artistsTitle: Ud,
  artistsHelp: Ld,
  artistRecords: Gd,
  familyAuto: Od,
  modeArtist: Yd,
  modeGenre: qd,
  modeStyle: Bd,
  modeYear: Vd,
  statsRecords: Wd,
  statsNever: Kd,
  statsWeek: Id,
  statsMonth: Zd,
  statsYear: Jd,
  statsTotal: Qd,
  topRecords: Xd,
  topArtists: em,
  topGenres: tm,
  account: sm,
  none: om,
  error: im,
  sync: nm,
  syncing: am,
  synced: rm,
  syncFailed: lm
}, dm = "Vinyl Library", mm = "Kokoelma", $m = "Valinta", pm = "Hyllytys", ym = "Tilastot", hm = "Hae nimeä tai esittäjää", fm = "Muut", um = "Genret", gm = "Tyylit", vm = "Omistajat", bm = "Formaatit", _m = "Vuosikymmenet", km = "Ei vuotta", Sm = "Tyhjennä suodattimet", wm = "Suodattimet", Am = "Poista", Pm = "Kannet", Rm = "Lista", xm = "Muokkaa", Tm = "Levy-yhtiö", Nm = "Asetukset", Dm = "Sulje", Cm = "Tyhjennä", zm = "Tyhjennä kenttä", Em = "Hae…", jm = "Ei vaihtoehtoja", Hm = "Soitettu (valinnainen)", Fm = "Soittamatta (päivää)", Mm = "{count, plural, one {# levy} other {# levyä}}", Um = "Levyjä ei löytynyt.", Lm = "Edellinen", Gm = "Seuraava", Om = "Omistaja", Ym = "Levyn kunto", qm = "Kannen kunto", Bm = "Muistiinpanot", Vm = "Tallenna", Wm = "Soitot", Km = "Viimeksi soitettu:", Im = "Ei koskaan", Zm = "Poista", Jm = "Poista Discogsista", Qm = "Poistetaanko tämä levy Discogsista? Sen soitot säilyvät.", Xm = "Takaisin", e$ = "Soita jotain", t$ = "Soita jotain muuta", s$ = "Löydä uudelleen jotain", o$ = "Löydä uudelleen jotain muuta", i$ = "Merkitse soitetuksi", n$ = "Soitettu ✓", a$ = "Ei koskaan soitettu", r$ = "Näytä tiedot", l$ = "Tarkenna valintaa", c$ = "Hylly", d$ = "Hyllytystapa", m$ = "Kaikki tilit yhdessä", $$ = "Hyllyt", p$ = "Hylly kokoaa yhteen Discogsin tyylejä ja genrejä. Levy menee ensimmäiselle hyllylle (pienin tärkeysnumero), joka listaa jonkin sen tyyleistä. Jos mikään ei listaa, levy menee ensimmäiselle hyllylle, joka listaa jonkin sen genreistä.", y$ = "Lisäasetus: muokkaa hyllyjä", h$ = "Valinnaiset hyllyt", f$ = "Ota käyttöön haluamasi hyllyt. Levy siirtyy silloin genrestään hyllylle, joka sopii sille paremmin.", u$ = "Palauta oletushyllyt", g$ = "Korvataanko hyllysi oletushyllyillä? Levykohtaiset valintasi säilyvät.", v$ = "Käytössä", b$ = "Nimi", _$ = "Discogs-genret (käytetään, kun tyyli ei täsmää)", k$ = "Tyylit (pilkulla erotettuina, tarkistetaan ensin)", S$ = "Tärkeys", w$ = "Siirrä ylös", A$ = "Siirrä alas", P$ = "Poista", R$ = "Lisää hylly", x$ = "Uusi hylly", T$ = "{count, plural, one {# levy} other {# levyä}}", N$ = "Tallenna hyllyt", D$ = "Hyllyt tallennettu.", C$ = "Tyylit ilman hyllyä", z$ = "Lisää hyllylle…", E$ = "Siirrä toiselle hyllylle", j$ = "Hyllytetty nimellä", H$ = "Hyllytysnimi", F$ = "Kolmikirjain", M$ = "Tallenna", U$ = "Takaisin automaattiseen", L$ = "Kolme ensimmäistä kirjainta nimestä, jolla levy hyllytetään. Kun muutat nimeä, kolmikirjain seuraa mukana, tai voit kirjoittaa oman.", G$ = "Tallennettu.", O$ = "Esittäjät", Y$ = "Kaikki esittäjät hyllyjärjestyksessä sekä hyllyyn merkitty kolmikirjain. Korjaa kolmikirjain, jos haluat hyllyttää esittäjän muualle.", q$ = "{count, plural, one {# levy} other {# levyä}}", B$ = "Automaattinen", V$ = "Esittäjä", W$ = "Genre", K$ = "Tyyli", I$ = "Vuosi", Z$ = "Levyt", J$ = "Ei koskaan soitettu", Q$ = "Soitot tällä viikolla", X$ = "Soitot tässä kuussa", ep = "Soitot tänä vuonna", tp = "Soitot yhteensä", sp = "Suosituimmat levyt", op = "Suosituimmat esittäjät", ip = "Suosituimmat genret", np = "Tili", ap = "—", rp = "Jokin meni pieleen", lp = "Synkronoi", cp = "Synkronoidaan…", dp = "Synkronoitu. Lisätty: {added} · Poistettu: {removed}", mp = "Synkronointi epäonnistui:", $p = {
  title: dm,
  tabCollection: mm,
  tabPick: $m,
  tabShelving: pm,
  tabStats: ym,
  search: hm,
  genreNonMusic: fm,
  genres: um,
  styles: gm,
  owners: vm,
  formats: bm,
  decades: _m,
  noYear: km,
  clearFilters: Sm,
  filtersButton: wm,
  removeFilter: Am,
  viewCovers: Pm,
  viewList: Rm,
  edit: xm,
  label: Tm,
  settings: Nm,
  close: Dm,
  clearSelection: Cm,
  erase: zm,
  filterSearch: Em,
  noChoice: jm,
  playedAt: Hm,
  notPlayedDays: Fm,
  records: Mm,
  noRecords: Um,
  previous: Lm,
  next: Gm,
  owner: Om,
  mediaCondition: Ym,
  sleeveCondition: qm,
  notes: Bm,
  save: Vm,
  plays: Wm,
  lastPlayed: Km,
  never: Im,
  deletePlay: Zm,
  remove: Jm,
  confirmRemove: Qm,
  back: Xm,
  pick: e$,
  reroll: t$,
  rediscover: s$,
  rediscoverAgain: o$,
  markPlayed: i$,
  played: n$,
  neverPlayed: a$,
  openDetails: r$,
  refine: l$,
  shelfPosition: c$,
  shelvingMode: d$,
  allAccounts: m$,
  familiesTitle: $$,
  familiesHelp: p$,
  familiesToggle: y$,
  rayonsTitle: h$,
  rayonsHelp: f$,
  resetShelves: u$,
  confirmReset: g$,
  familyEnabled: v$,
  familyName: b$,
  familyGenres: _$,
  familyStyles: k$,
  familyPriority: S$,
  familyUp: w$,
  familyDown: A$,
  familyDelete: P$,
  familyAdd: R$,
  familyNew: x$,
  familyRecords: T$,
  familiesSave: N$,
  familiesSaved: D$,
  familiesUnclassified: C$,
  familiesAddTo: z$,
  familyOverride: E$,
  sortedUnder: j$,
  sortName: H$,
  sortTrigram: F$,
  sortSave: M$,
  sortReset: U$,
  sortHelp: L$,
  sortSaved: G$,
  artistsTitle: O$,
  artistsHelp: Y$,
  artistRecords: q$,
  familyAuto: B$,
  modeArtist: V$,
  modeGenre: W$,
  modeStyle: K$,
  modeYear: I$,
  statsRecords: Z$,
  statsNever: J$,
  statsWeek: Q$,
  statsMonth: X$,
  statsYear: ep,
  statsTotal: tp,
  topRecords: sp,
  topArtists: op,
  topGenres: ip,
  account: np,
  none: ap,
  error: rp,
  sync: lp,
  syncing: cp,
  synced: dp,
  syncFailed: mp
}, pp = "Vinyl Library", yp = "Collection", hp = "Tirage", fp = "Rangement", up = "Stats", gp = "Rechercher un titre ou un artiste", vp = "Autre", bp = "Genres", _p = "Styles", kp = "Propriétaires", Sp = "Formats", wp = "Décennies", Ap = "Sans année", Pp = "Effacer les filtres", Rp = "Filtres", xp = "Retirer", Tp = "Pochettes", Np = "Liste", Dp = "Modifier", Cp = "Label", zp = "Réglages", Ep = "Fermer", jp = "Tout décocher", Hp = "Vider le champ", Fp = "Rechercher…", Mp = "Rien à choisir", Up = "Écouté le (facultatif)", Lp = "Non écouté depuis (jours)", Gp = "{count, plural, one {# disque} other {# disques}}", Op = "Aucun disque trouvé.", Yp = "Précédent", qp = "Suivant", Bp = "Propriétaire", Vp = "État du disque", Wp = "État de la pochette", Kp = "Notes", Ip = "Enregistrer", Zp = "Écoutes", Jp = "Dernière écoute :", Qp = "Jamais", Xp = "Supprimer", ey = "Retirer de Discogs", ty = "Retirer ce disque de Discogs ? Ses écoutes sont conservées.", sy = "Retour", oy = "Écouter quelque chose", iy = "Écouter autre chose", ny = "Redécouvrir quelque chose", ay = "Redécouvrir autre chose", ry = "Indiquer comme écouté", ly = "Écouté ✓", cy = "Jamais écouté", dy = "Voir le détail", my = "Affiner le tirage", $y = "Étagère", py = "Mode de rangement", yy = "Tous les comptes ensemble", hy = "Étagères", fy = "Une étagère réunit des styles et des genres Discogs. Un disque va sur la première étagère (numéro de priorité le plus bas) qui contient l'un de ses styles ; sinon, sur la première qui contient l'un de ses genres.", uy = "Avancé : modifier les étagères", gy = "Rayons en option", vy = "Activez les rayons qui vous conviennent. Un disque quitte alors son genre pour le rayon qui lui va mieux.", by = "Revenir aux étagères d'origine", _y = "Remplacer vos étagères par celles d'origine ? Vos choix disque par disque sont conservés.", ky = "Activée", Sy = "Nom", wy = "Genres Discogs (utilisés si aucun style ne correspond)", Ay = "Styles (séparés par des virgules, vérifiés en premier)", Py = "Priorité", Ry = "Monter", xy = "Descendre", Ty = "Supprimer", Ny = "Ajouter une étagère", Dy = "Nouvelle étagère", Cy = "{count, plural, one {# disque} other {# disques}}", zy = "Enregistrer les étagères", Ey = "Étagères enregistrées.", jy = "Styles sur aucune étagère", Hy = "Ajouter à…", Fy = "Ranger sur une autre étagère", My = "Rangé sous", Uy = "Nom de rangement", Ly = "Trigramme", Gy = "Enregistrer", Oy = "Revenir au calcul automatique", Yy = "Les trois premières lettres du nom sous lequel le disque est rangé. Changez le nom et le trigramme suit ; ou saisissez le vôtre.", qy = "Enregistré.", By = "Artistes", Vy = "Tous les artistes dans l'ordre des étagères, avec le trigramme écrit sur l'étagère. Corrigez un trigramme pour ranger un artiste ailleurs.", Wy = "{count, plural, one {# disque} other {# disques}}", Ky = "Automatique", Iy = "Artiste", Zy = "Genre", Jy = "Style", Qy = "Année", Xy = "Disques", eh = "Jamais écoutés", th = "Écoutes cette semaine", sh = "Écoutes ce mois-ci", oh = "Écoutes cette année", ih = "Écoutes au total", nh = "Disques les plus écoutés", ah = "Artistes les plus écoutés", rh = "Genres les plus écoutés", lh = "Compte", ch = "—", dh = "Une erreur est survenue", mh = "Synchroniser", $h = "Synchronisation…", ph = "Collection synchronisée. Ajoutés : {added} · Retirés : {removed}", yh = "Échec de la synchronisation :", hh = {
  title: pp,
  tabCollection: yp,
  tabPick: hp,
  tabShelving: fp,
  tabStats: up,
  search: gp,
  genreNonMusic: vp,
  genres: bp,
  styles: _p,
  owners: kp,
  formats: Sp,
  decades: wp,
  noYear: Ap,
  clearFilters: Pp,
  filtersButton: Rp,
  removeFilter: xp,
  viewCovers: Tp,
  viewList: Np,
  edit: Dp,
  label: Cp,
  settings: zp,
  close: Ep,
  clearSelection: jp,
  erase: Hp,
  filterSearch: Fp,
  noChoice: Mp,
  playedAt: Up,
  notPlayedDays: Lp,
  records: Gp,
  noRecords: Op,
  previous: Yp,
  next: qp,
  owner: Bp,
  mediaCondition: Vp,
  sleeveCondition: Wp,
  notes: Kp,
  save: Ip,
  plays: Zp,
  lastPlayed: Jp,
  never: Qp,
  deletePlay: Xp,
  remove: ey,
  confirmRemove: ty,
  back: sy,
  pick: oy,
  reroll: iy,
  rediscover: ny,
  rediscoverAgain: ay,
  markPlayed: ry,
  played: ly,
  neverPlayed: cy,
  openDetails: dy,
  refine: my,
  shelfPosition: $y,
  shelvingMode: py,
  allAccounts: yy,
  familiesTitle: hy,
  familiesHelp: fy,
  familiesToggle: uy,
  rayonsTitle: gy,
  rayonsHelp: vy,
  resetShelves: by,
  confirmReset: _y,
  familyEnabled: ky,
  familyName: Sy,
  familyGenres: wy,
  familyStyles: Ay,
  familyPriority: Py,
  familyUp: Ry,
  familyDown: xy,
  familyDelete: Ty,
  familyAdd: Ny,
  familyNew: Dy,
  familyRecords: Cy,
  familiesSave: zy,
  familiesSaved: Ey,
  familiesUnclassified: jy,
  familiesAddTo: Hy,
  familyOverride: Fy,
  sortedUnder: My,
  sortName: Uy,
  sortTrigram: Ly,
  sortSave: Gy,
  sortReset: Oy,
  sortHelp: Yy,
  sortSaved: qy,
  artistsTitle: By,
  artistsHelp: Vy,
  artistRecords: Wy,
  familyAuto: Ky,
  modeArtist: Iy,
  modeGenre: Zy,
  modeStyle: Jy,
  modeYear: Qy,
  statsRecords: Xy,
  statsNever: eh,
  statsWeek: th,
  statsMonth: sh,
  statsYear: oh,
  statsTotal: ih,
  topRecords: nh,
  topArtists: ah,
  topGenres: rh,
  account: lh,
  none: ch,
  error: dh,
  sync: mh,
  syncing: $h,
  synced: ph,
  syncFailed: yh
}, fh = "Vinyl Library", uh = "Collezione", gh = "Scelta", vh = "Scaffali", bh = "Statistiche", _h = "Cerca titolo o artista", kh = "Altro", Sh = "Generi", wh = "Stili", Ah = "Proprietari", Ph = "Formati", Rh = "Decenni", xh = "Senza anno", Th = "Cancella filtri", Nh = "Filtri", Dh = "Rimuovi", Ch = "Copertine", zh = "Elenco", Eh = "Modifica", jh = "Etichetta", Hh = "Impostazioni", Fh = "Chiudi", Mh = "Azzera", Uh = "Svuota il campo", Lh = "Cerca…", Gh = "Niente da scegliere", Oh = "Ascoltato il (opzionale)", Yh = "Non ascoltato da (giorni)", qh = "{count, plural, one {# disco} other {# dischi}}", Bh = "Nessun disco trovato.", Vh = "Precedente", Wh = "Successivo", Kh = "Proprietario", Ih = "Condizione del disco", Zh = "Condizione della copertina", Jh = "Note", Qh = "Salva", Xh = "Ascolti", ef = "Ultimo ascolto:", tf = "Mai", sf = "Elimina", of = "Rimuovi da Discogs", nf = "Rimuovere questo disco da Discogs? I suoi ascolti vengono conservati.", af = "Indietro", rf = "Ascolta qualcosa", lf = "Ascolta altro", cf = "Riscopri qualcosa", df = "Riscopri altro", mf = "Segna come ascoltato", $f = "Ascoltato ✓", pf = "Mai ascoltato", yf = "Mostra i dettagli", hf = "Affina la scelta", ff = "Scaffale", uf = "Modalità di disposizione", gf = "Tutti gli account insieme", vf = "Scaffali", bf = "Uno scaffale raccoglie stili e generi Discogs. Un disco va sul primo scaffale (numero di priorità più basso) che elenca uno dei suoi stili; se nessuno lo fa, sul primo scaffale che elenca uno dei suoi generi.", _f = "Avanzate: modifica gli scaffali", kf = "Scaffali opzionali", Sf = "Attiva gli scaffali che vuoi. Un disco lascia così il suo genere per lo scaffale che gli si addice di più.", wf = "Torna agli scaffali predefiniti", Af = "Sostituire i tuoi scaffali con quelli predefiniti? Le scelte fatte disco per disco vengono conservate.", Pf = "Attivo", Rf = "Nome", xf = "Generi Discogs (usati se nessuno stile corrisponde)", Tf = "Stili (separati da virgole, controllati per primi)", Nf = "Priorità", Df = "Sposta su", Cf = "Sposta giù", zf = "Elimina", Ef = "Aggiungi uno scaffale", jf = "Nuovo scaffale", Hf = "{count, plural, one {# disco} other {# dischi}}", Ff = "Salva gli scaffali", Mf = "Scaffali salvati.", Uf = "Stili senza scaffale", Lf = "Aggiungi a…", Gf = "Metti su un altro scaffale", Of = "Archiviato sotto", Yf = "Nome di archiviazione", qf = "Trigramma", Bf = "Salva", Vf = "Torna all'automatico", Wf = "Le prime tre lettere del nome sotto cui il disco è archiviato. Cambia il nome e il trigramma si adegua; oppure scrivi il tuo.", Kf = "Salvato.", If = "Artisti", Zf = "Tutti gli artisti nell'ordine degli scaffali, con il trigramma scritto sullo scaffale. Correggi un trigramma per archiviare un artista altrove.", Jf = "{count, plural, one {# disco} other {# dischi}}", Qf = "Automatico", Xf = "Artista", eu = "Genere", tu = "Stile", su = "Anno", ou = "Dischi", iu = "Mai ascoltati", nu = "Ascolti questa settimana", au = "Ascolti questo mese", ru = "Ascolti quest'anno", lu = "Ascolti in totale", cu = "Dischi più ascoltati", du = "Artisti più ascoltati", mu = "Generi più ascoltati", $u = "Account", pu = "—", yu = "Qualcosa è andato storto", hu = "Sincronizza", fu = "Sincronizzazione…", uu = "Sincronizzato. Aggiunti: {added} · Rimossi: {removed}", gu = "Sincronizzazione non riuscita:", vu = {
  title: fh,
  tabCollection: uh,
  tabPick: gh,
  tabShelving: vh,
  tabStats: bh,
  search: _h,
  genreNonMusic: kh,
  genres: Sh,
  styles: wh,
  owners: Ah,
  formats: Ph,
  decades: Rh,
  noYear: xh,
  clearFilters: Th,
  filtersButton: Nh,
  removeFilter: Dh,
  viewCovers: Ch,
  viewList: zh,
  edit: Eh,
  label: jh,
  settings: Hh,
  close: Fh,
  clearSelection: Mh,
  erase: Uh,
  filterSearch: Lh,
  noChoice: Gh,
  playedAt: Oh,
  notPlayedDays: Yh,
  records: qh,
  noRecords: Bh,
  previous: Vh,
  next: Wh,
  owner: Kh,
  mediaCondition: Ih,
  sleeveCondition: Zh,
  notes: Jh,
  save: Qh,
  plays: Xh,
  lastPlayed: ef,
  never: tf,
  deletePlay: sf,
  remove: of,
  confirmRemove: nf,
  back: af,
  pick: rf,
  reroll: lf,
  rediscover: cf,
  rediscoverAgain: df,
  markPlayed: mf,
  played: $f,
  neverPlayed: pf,
  openDetails: yf,
  refine: hf,
  shelfPosition: ff,
  shelvingMode: uf,
  allAccounts: gf,
  familiesTitle: vf,
  familiesHelp: bf,
  familiesToggle: _f,
  rayonsTitle: kf,
  rayonsHelp: Sf,
  resetShelves: wf,
  confirmReset: Af,
  familyEnabled: Pf,
  familyName: Rf,
  familyGenres: xf,
  familyStyles: Tf,
  familyPriority: Nf,
  familyUp: Df,
  familyDown: Cf,
  familyDelete: zf,
  familyAdd: Ef,
  familyNew: jf,
  familyRecords: Hf,
  familiesSave: Ff,
  familiesSaved: Mf,
  familiesUnclassified: Uf,
  familiesAddTo: Lf,
  familyOverride: Gf,
  sortedUnder: Of,
  sortName: Yf,
  sortTrigram: qf,
  sortSave: Bf,
  sortReset: Vf,
  sortHelp: Wf,
  sortSaved: Kf,
  artistsTitle: If,
  artistsHelp: Zf,
  artistRecords: Jf,
  familyAuto: Qf,
  modeArtist: Xf,
  modeGenre: eu,
  modeStyle: tu,
  modeYear: su,
  statsRecords: ou,
  statsNever: iu,
  statsWeek: nu,
  statsMonth: au,
  statsYear: ru,
  statsTotal: lu,
  topRecords: cu,
  topArtists: du,
  topGenres: mu,
  account: $u,
  none: pu,
  error: yu,
  sync: hu,
  syncing: fu,
  synced: uu,
  syncFailed: gu
}, bu = "Vinyl Library", _u = "コレクション", ku = "おまかせ", Su = "棚割り", wu = "統計", Au = "タイトルまたはアーティストを検索", Pu = "その他", Ru = "ジャンル", xu = "スタイル", Tu = "所有者", Nu = "フォーマット", Du = "年代", Cu = "年なし", zu = "フィルターをクリア", Eu = "フィルター", ju = "外す", Hu = "ジャケット", Fu = "リスト", Mu = "編集", Uu = "レーベル", Lu = "設定", Gu = "閉じる", Ou = "選択を解除", Yu = "入力を消去", qu = "検索…", Bu = "選択肢がありません", Vu = "再生日（任意）", Wu = "未再生の日数", Ku = "{count, plural, other {#枚}}", Iu = "レコードが見つかりません。", Zu = "前へ", Ju = "次へ", Qu = "所有者", Xu = "盤のコンディション", eg = "ジャケットのコンディション", tg = "メモ", sg = "保存", og = "再生", ig = "最終再生：", ng = "なし", ag = "削除", rg = "Discogsから削除", lg = "このレコードをDiscogsから削除しますか？再生の記録は残ります。", cg = "戻る", dg = "何か聴く", mg = "別のを聴く", $g = "何か再発見", pg = "別のを再発見", yg = "再生済みにする", hg = "再生済み ✓", fg = "未再生", ug = "詳細を表示", gg = "おまかせを絞り込む", vg = "棚", bg = "棚割りモード", _g = "すべてのアカウントをまとめる", kg = "棚", Sg = "棚はDiscogsのスタイルとジャンルをまとめたものです。レコードは、スタイルのどれかを含む最初の棚（優先度の番号が最も小さい棚）に入ります。該当する棚がなければ、ジャンルのどれかを含む最初の棚に入ります。", wg = "詳細設定：棚を編集", Ag = "オプション棚", Pg = "使いたい棚をオンにしてください。レコードはジャンルの棚から、より合う棚に移ります。", Rg = "デフォルトの棚に戻す", xg = "棚をデフォルトのものに置き換えますか？レコードごとの設定は残ります。", Tg = "有効", Ng = "名前", Dg = "Discogsのジャンル（合うスタイルがないときに使用）", Cg = "スタイル（カンマ区切り、最優先で判定）", zg = "優先度", Eg = "上へ", jg = "下へ", Hg = "削除", Fg = "棚を追加", Mg = "新しい棚", Ug = "{count, plural, other {#枚}}", Lg = "棚を保存", Gg = "棚を保存しました。", Og = "どの棚にもないスタイル", Yg = "追加先…", qg = "別の棚に入れる", Bg = "分類名", Vg = "分類に使う名前", Wg = "3文字コード", Kg = "保存", Ig = "自動に戻す", Zg = "レコードを分類する名前の最初の3文字です。名前を変えると3文字コードも変わります。自分で入力することもできます。", Jg = "保存しました。", Qg = "アーティスト", Xg = "すべてのアーティストを棚の順に表示します。棚に書かれている3文字コードも一緒に表示されます。3文字コードを直すと、アーティストを別の場所に分類できます。", ev = "{count, plural, other {#枚}}", tv = "自動", sv = "アーティスト", ov = "ジャンル", iv = "スタイル", nv = "年", av = "レコード", rv = "未再生", lv = "今週の再生", cv = "今月の再生", dv = "今年の再生", mv = "再生の合計", $v = "よく聴くレコード", pv = "よく聴くアーティスト", yv = "よく聴くジャンル", hv = "アカウント", fv = "—", uv = "問題が発生しました", gv = "同期", vv = "同期中…", bv = "同期しました。追加：{added} · 削除：{removed}", _v = "同期できませんでした：", kv = {
  title: bu,
  tabCollection: _u,
  tabPick: ku,
  tabShelving: Su,
  tabStats: wu,
  search: Au,
  genreNonMusic: Pu,
  genres: Ru,
  styles: xu,
  owners: Tu,
  formats: Nu,
  decades: Du,
  noYear: Cu,
  clearFilters: zu,
  filtersButton: Eu,
  removeFilter: ju,
  viewCovers: Hu,
  viewList: Fu,
  edit: Mu,
  label: Uu,
  settings: Lu,
  close: Gu,
  clearSelection: Ou,
  erase: Yu,
  filterSearch: qu,
  noChoice: Bu,
  playedAt: Vu,
  notPlayedDays: Wu,
  records: Ku,
  noRecords: Iu,
  previous: Zu,
  next: Ju,
  owner: Qu,
  mediaCondition: Xu,
  sleeveCondition: eg,
  notes: tg,
  save: sg,
  plays: og,
  lastPlayed: ig,
  never: ng,
  deletePlay: ag,
  remove: rg,
  confirmRemove: lg,
  back: cg,
  pick: dg,
  reroll: mg,
  rediscover: $g,
  rediscoverAgain: pg,
  markPlayed: yg,
  played: hg,
  neverPlayed: fg,
  openDetails: ug,
  refine: gg,
  shelfPosition: vg,
  shelvingMode: bg,
  allAccounts: _g,
  familiesTitle: kg,
  familiesHelp: Sg,
  familiesToggle: wg,
  rayonsTitle: Ag,
  rayonsHelp: Pg,
  resetShelves: Rg,
  confirmReset: xg,
  familyEnabled: Tg,
  familyName: Ng,
  familyGenres: Dg,
  familyStyles: Cg,
  familyPriority: zg,
  familyUp: Eg,
  familyDown: jg,
  familyDelete: Hg,
  familyAdd: Fg,
  familyNew: Mg,
  familyRecords: Ug,
  familiesSave: Lg,
  familiesSaved: Gg,
  familiesUnclassified: Og,
  familiesAddTo: Yg,
  familyOverride: qg,
  sortedUnder: Bg,
  sortName: Vg,
  sortTrigram: Wg,
  sortSave: Kg,
  sortReset: Ig,
  sortHelp: Zg,
  sortSaved: Jg,
  artistsTitle: Qg,
  artistsHelp: Xg,
  artistRecords: ev,
  familyAuto: tv,
  modeArtist: sv,
  modeGenre: ov,
  modeStyle: iv,
  modeYear: nv,
  statsRecords: av,
  statsNever: rv,
  statsWeek: lv,
  statsMonth: cv,
  statsYear: dv,
  statsTotal: mv,
  topRecords: $v,
  topArtists: pv,
  topGenres: yv,
  account: hv,
  none: fv,
  error: uv,
  sync: gv,
  syncing: vv,
  synced: bv,
  syncFailed: _v
}, Sv = "Vinyl Library", wv = "Samling", Av = "Velg", Pv = "Hyller", Rv = "Statistikk", xv = "Søk etter tittel eller artist", Tv = "Annet", Nv = "Sjangere", Dv = "Stiler", Cv = "Eiere", zv = "Formater", Ev = "Tiår", jv = "Uten år", Hv = "Fjern filtre", Fv = "Filtre", Mv = "Fjern", Uv = "Omslag", Lv = "Liste", Gv = "Rediger", Ov = "Plateselskap", Yv = "Innstillinger", qv = "Lukk", Bv = "Tøm", Vv = "Tøm feltet", Wv = "Søk…", Kv = "Ingenting her", Iv = "Spilt den (valgfritt)", Zv = "Ikke spilt på (dager)", Jv = "{count, plural, one {# plate} other {# plater}}", Qv = "Ingen plater funnet.", Xv = "Forrige", eb = "Neste", tb = "Eier", sb = "Tilstand, plate", ob = "Tilstand, omslag", ib = "Notater", nb = "Lagre", ab = "Avspillinger", rb = "Sist spilt:", lb = "Aldri", cb = "Slett", db = "Fjern fra Discogs", mb = "Fjerne denne platen fra Discogs? Avspillingene beholdes.", $b = "Tilbake", pb = "Spill noe", yb = "Spill noe annet", hb = "Gjenoppdag noe", fb = "Gjenoppdag noe annet", ub = "Merk som spilt", gb = "Spilt ✓", vb = "Aldri spilt", bb = "Vis detaljer", _b = "Begrens valget", kb = "Hylle", Sb = "Hyllemodus", wb = "Alle kontoer samlet", Ab = "Hyller", Pb = "En hylle samler Discogs-stiler og -sjangere. En plate havner på den første hyllen (laveste prioritetsnummer) som har en av stilene dens. Hvis ingen har det, havner den på den første hyllen som har en av sjangrene dens.", Rb = "Avansert: rediger hyllene", xb = "Valgfrie hyller", Tb = "Slå på hyllene du vil ha. En plate forlater da sjangeren sin for hyllen som passer bedre.", Nb = "Tilbake til standardhyllene", Db = "Erstatte hyllene dine med standardhyllene? Valgene dine for enkeltplater beholdes.", Cb = "På", zb = "Navn", Eb = "Discogs-sjangere (brukes når ingen stil passer)", jb = "Stiler (kommaseparert, sjekkes først)", Hb = "Prioritet", Fb = "Flytt opp", Mb = "Flytt ned", Ub = "Slett", Lb = "Legg til en hylle", Gb = "Ny hylle", Ob = "{count, plural, one {# plate} other {# plater}}", Yb = "Lagre hyllene", qb = "Hyllene er lagret.", Bb = "Stiler uten hylle", Vb = "Legg til i…", Wb = "Legg på en annen hylle", Kb = "Sortert under", Ib = "Navn å sortere under", Zb = "Trigram", Jb = "Lagre", Qb = "Tilbake til automatisk", Xb = "De tre første bokstavene i navnet platen er sortert under. Endre navnet, så følger trigrammet med, eller skriv inn ditt eget.", e_ = "Lagret.", t_ = "Artister", s_ = "Alle artister i hyllerekkefølge, med trigrammet som står på hyllen. Rett et trigram for å sortere en artist et annet sted.", o_ = "{count, plural, one {# plate} other {# plater}}", i_ = "Automatisk", n_ = "Artist", a_ = "Sjanger", r_ = "Stil", l_ = "År", c_ = "Plater", d_ = "Aldri spilt", m_ = "Avspillinger denne uken", $_ = "Avspillinger denne måneden", p_ = "Avspillinger i år", y_ = "Avspillinger totalt", h_ = "Mest spilte plater", f_ = "Mest spilte artister", u_ = "Mest spilte sjangere", g_ = "Konto", v_ = "—", b_ = "Noe gikk galt", __ = "Synkroniser", k_ = "Synkroniserer…", S_ = "Synkronisert. Lagt til: {added} · Fjernet: {removed}", w_ = "Kunne ikke synkronisere:", A_ = {
  title: Sv,
  tabCollection: wv,
  tabPick: Av,
  tabShelving: Pv,
  tabStats: Rv,
  search: xv,
  genreNonMusic: Tv,
  genres: Nv,
  styles: Dv,
  owners: Cv,
  formats: zv,
  decades: Ev,
  noYear: jv,
  clearFilters: Hv,
  filtersButton: Fv,
  removeFilter: Mv,
  viewCovers: Uv,
  viewList: Lv,
  edit: Gv,
  label: Ov,
  settings: Yv,
  close: qv,
  clearSelection: Bv,
  erase: Vv,
  filterSearch: Wv,
  noChoice: Kv,
  playedAt: Iv,
  notPlayedDays: Zv,
  records: Jv,
  noRecords: Qv,
  previous: Xv,
  next: eb,
  owner: tb,
  mediaCondition: sb,
  sleeveCondition: ob,
  notes: ib,
  save: nb,
  plays: ab,
  lastPlayed: rb,
  never: lb,
  deletePlay: cb,
  remove: db,
  confirmRemove: mb,
  back: $b,
  pick: pb,
  reroll: yb,
  rediscover: hb,
  rediscoverAgain: fb,
  markPlayed: ub,
  played: gb,
  neverPlayed: vb,
  openDetails: bb,
  refine: _b,
  shelfPosition: kb,
  shelvingMode: Sb,
  allAccounts: wb,
  familiesTitle: Ab,
  familiesHelp: Pb,
  familiesToggle: Rb,
  rayonsTitle: xb,
  rayonsHelp: Tb,
  resetShelves: Nb,
  confirmReset: Db,
  familyEnabled: Cb,
  familyName: zb,
  familyGenres: Eb,
  familyStyles: jb,
  familyPriority: Hb,
  familyUp: Fb,
  familyDown: Mb,
  familyDelete: Ub,
  familyAdd: Lb,
  familyNew: Gb,
  familyRecords: Ob,
  familiesSave: Yb,
  familiesSaved: qb,
  familiesUnclassified: Bb,
  familiesAddTo: Vb,
  familyOverride: Wb,
  sortedUnder: Kb,
  sortName: Ib,
  sortTrigram: Zb,
  sortSave: Jb,
  sortReset: Qb,
  sortHelp: Xb,
  sortSaved: e_,
  artistsTitle: t_,
  artistsHelp: s_,
  artistRecords: o_,
  familyAuto: i_,
  modeArtist: n_,
  modeGenre: a_,
  modeStyle: r_,
  modeYear: l_,
  statsRecords: c_,
  statsNever: d_,
  statsWeek: m_,
  statsMonth: $_,
  statsYear: p_,
  statsTotal: y_,
  topRecords: h_,
  topArtists: f_,
  topGenres: u_,
  account: g_,
  none: v_,
  error: b_,
  sync: __,
  syncing: k_,
  synced: S_,
  syncFailed: w_
}, P_ = "Vinyl Library", R_ = "Collectie", x_ = "Keuze", T_ = "Indeling", N_ = "Statistieken", D_ = "Zoek op titel of artiest", C_ = "Overig", z_ = "Genres", E_ = "Stijlen", j_ = "Eigenaren", H_ = "Formaten", F_ = "Decennia", M_ = "Geen jaar", U_ = "Filters wissen", L_ = "Filters", G_ = "Verwijderen", O_ = "Hoezen", Y_ = "Lijst", q_ = "Bewerken", B_ = "Label", V_ = "Instellingen", W_ = "Sluiten", K_ = "Wissen", I_ = "Veld leegmaken", Z_ = "Zoeken…", J_ = "Niets te kiezen", Q_ = "Gedraaid op (optioneel)", X_ = "Niet gedraaid sinds (dagen)", ek = "{count, plural, one {# plaat} other {# platen}}", tk = "Geen platen gevonden.", sk = "Vorige", ok = "Volgende", ik = "Eigenaar", nk = "Conditie van de plaat", ak = "Conditie van de hoes", rk = "Notities", lk = "Opslaan", ck = "Draaibeurten", dk = "Laatst gedraaid:", mk = "Nooit", $k = "Verwijderen", pk = "Verwijderen uit Discogs", yk = "Deze plaat uit Discogs verwijderen? De draaibeurten blijven bewaard.", hk = "Terug", fk = "Draai iets", uk = "Draai iets anders", gk = "Herontdek iets", vk = "Herontdek iets anders", bk = "Markeer als gedraaid", _k = "Gedraaid ✓", kk = "Nooit gedraaid", Sk = "Toon de details", wk = "Keuze verfijnen", Ak = "Plank", Pk = "Indelingsmodus", Rk = "Alle accounts samen", xk = "Planken", Tk = "Een plank bundelt Discogs-stijlen en -genres. Een plaat komt op de eerste plank (laagste prioriteitsnummer) die een van haar stijlen bevat; is er geen, dan op de eerste plank die een van haar genres bevat.", Nk = "Geavanceerd: planken bewerken", Dk = "Optionele planken", Ck = "Zet de planken aan die je wilt. Een plaat verlaat dan haar genre voor de plank die beter bij haar past.", zk = "Terug naar de standaardplanken", Ek = "Je planken vervangen door de standaardplanken? Je keuzes per plaat blijven bewaard.", jk = "Ingeschakeld", Hk = "Naam", Fk = "Discogs-genres (gebruikt als geen stijl past)", Mk = "Stijlen (gescheiden door komma's, eerst gecontroleerd)", Uk = "Prioriteit", Lk = "Omhoog", Gk = "Omlaag", Ok = "Verwijderen", Yk = "Plank toevoegen", qk = "Nieuwe plank", Bk = "{count, plural, one {# plaat} other {# platen}}", Vk = "Planken opslaan", Wk = "Planken opgeslagen.", Kk = "Stijlen zonder plank", Ik = "Toevoegen aan…", Zk = "Op een andere plank zetten", Jk = "Gesorteerd onder", Qk = "Sorteernaam", Xk = "Lettercode", eS = "Opslaan", tS = "Terug naar automatisch", sS = "De eerste drie letters van de naam waaronder de plaat is gesorteerd. Pas de naam aan en de lettercode volgt vanzelf; of typ er zelf een.", oS = "Opgeslagen.", iS = "Artiesten", nS = "Alle artiesten in plankvolgorde, met de lettercode die op de plank staat. Corrigeer een lettercode om een artiest elders te sorteren.", aS = "{count, plural, one {# plaat} other {# platen}}", rS = "Automatisch", lS = "Artiest", cS = "Genre", dS = "Stijl", mS = "Jaar", $S = "Platen", pS = "Nooit gedraaid", yS = "Draaibeurten deze week", hS = "Draaibeurten deze maand", fS = "Draaibeurten dit jaar", uS = "Draaibeurten in totaal", gS = "Topplaten", vS = "Topartiesten", bS = "Topgenres", _S = "Account", kS = "—", SS = "Er ging iets mis", wS = "Synchroniseren", AS = "Bezig met synchroniseren…", PS = "Gesynchroniseerd. Toegevoegd: {added} · Verwijderd: {removed}", RS = "Synchroniseren mislukt:", xS = {
  title: P_,
  tabCollection: R_,
  tabPick: x_,
  tabShelving: T_,
  tabStats: N_,
  search: D_,
  genreNonMusic: C_,
  genres: z_,
  styles: E_,
  owners: j_,
  formats: H_,
  decades: F_,
  noYear: M_,
  clearFilters: U_,
  filtersButton: L_,
  removeFilter: G_,
  viewCovers: O_,
  viewList: Y_,
  edit: q_,
  label: B_,
  settings: V_,
  close: W_,
  clearSelection: K_,
  erase: I_,
  filterSearch: Z_,
  noChoice: J_,
  playedAt: Q_,
  notPlayedDays: X_,
  records: ek,
  noRecords: tk,
  previous: sk,
  next: ok,
  owner: ik,
  mediaCondition: nk,
  sleeveCondition: ak,
  notes: rk,
  save: lk,
  plays: ck,
  lastPlayed: dk,
  never: mk,
  deletePlay: $k,
  remove: pk,
  confirmRemove: yk,
  back: hk,
  pick: fk,
  reroll: uk,
  rediscover: gk,
  rediscoverAgain: vk,
  markPlayed: bk,
  played: _k,
  neverPlayed: kk,
  openDetails: Sk,
  refine: wk,
  shelfPosition: Ak,
  shelvingMode: Pk,
  allAccounts: Rk,
  familiesTitle: xk,
  familiesHelp: Tk,
  familiesToggle: Nk,
  rayonsTitle: Dk,
  rayonsHelp: Ck,
  resetShelves: zk,
  confirmReset: Ek,
  familyEnabled: jk,
  familyName: Hk,
  familyGenres: Fk,
  familyStyles: Mk,
  familyPriority: Uk,
  familyUp: Lk,
  familyDown: Gk,
  familyDelete: Ok,
  familyAdd: Yk,
  familyNew: qk,
  familyRecords: Bk,
  familiesSave: Vk,
  familiesSaved: Wk,
  familiesUnclassified: Kk,
  familiesAddTo: Ik,
  familyOverride: Zk,
  sortedUnder: Jk,
  sortName: Qk,
  sortTrigram: Xk,
  sortSave: eS,
  sortReset: tS,
  sortHelp: sS,
  sortSaved: oS,
  artistsTitle: iS,
  artistsHelp: nS,
  artistRecords: aS,
  familyAuto: rS,
  modeArtist: lS,
  modeGenre: cS,
  modeStyle: dS,
  modeYear: mS,
  statsRecords: $S,
  statsNever: pS,
  statsWeek: yS,
  statsMonth: hS,
  statsYear: fS,
  statsTotal: uS,
  topRecords: gS,
  topArtists: vS,
  topGenres: bS,
  account: _S,
  none: kS,
  error: SS,
  sync: wS,
  syncing: AS,
  synced: PS,
  syncFailed: RS
}, TS = "Vinyl Library", NS = "Kolekcja", DS = "Losowanie", CS = "Ułożenie", zS = "Statystyki", ES = "Szukaj tytułu lub wykonawcy", jS = "Inne", HS = "Gatunki", FS = "Style", MS = "Właściciele", US = "Formaty", LS = "Dekady", GS = "Bez roku", OS = "Wyczyść filtry", YS = "Filtry", qS = "Usuń", BS = "Okładki", VS = "Lista", WS = "Edytuj", KS = "Wytwórnia", IS = "Ustawienia", ZS = "Zamknij", JS = "Wyczyść", QS = "Wyczyść pole", XS = "Szukaj…", ew = "Nic tu nie ma", tw = "Odtworzona dnia (opcjonalnie)", sw = "Nie odtwarzana od (dni)", ow = "{count, plural, one {# płyta} few {# płyty} many {# płyt} other {# płyty}}", iw = "Nie znaleziono żadnej płyty.", nw = "Poprzednia", aw = "Następna", rw = "Właściciel", lw = "Stan nośnika", cw = "Stan okładki", dw = "Notatki", mw = "Zapisz", $w = "Odtworzenia", pw = "Ostatnie odtworzenie:", yw = "Nigdy", hw = "Usuń", fw = "Usuń z Discogs", uw = "Usunąć tę płytę z Discogs? Jej odtworzenia zostaną zachowane.", gw = "Wstecz", vw = "Zagraj coś", bw = "Zagraj coś innego", _w = "Odkryj coś na nowo", kw = "Odkryj coś innego na nowo", Sw = "Oznacz jako odtworzoną", ww = "Odtworzona ✓", Aw = "Nigdy nie odtwarzana", Pw = "Pokaż szczegóły", Rw = "Doprecyzuj losowanie", xw = "Półka", Tw = "Tryb ułożenia", Nw = "Wszystkie konta razem", Dw = "Półki", Cw = "Półka zbiera style i gatunki Discogs. Płyta trafia na pierwszą półkę (o najniższym numerze priorytetu), która wymienia jeden z jej stylów; jeśli żadna nie wymienia, na pierwszą półkę, która wymienia jeden z jej gatunków.", zw = "Zaawansowane: edytuj półki", Ew = "Półki opcjonalne", jw = "Włącz półki, które chcesz mieć. Płyta opuści wtedy swój gatunek i trafi na półkę, która pasuje do niej lepiej.", Hw = "Wróć do domyślnych półek", Fw = "Zastąpić Twoje półki domyślnymi? Twoje wybory dla poszczególnych płyt zostaną zachowane.", Mw = "Włączona", Uw = "Nazwa", Lw = "Gatunki Discogs (gdy żaden styl nie pasuje)", Gw = "Style (oddzielone przecinkami, sprawdzane najpierw)", Ow = "Priorytet", Yw = "Przesuń w górę", qw = "Przesuń w dół", Bw = "Usuń", Vw = "Dodaj półkę", Ww = "Nowa półka", Kw = "{count, plural, one {# płyta} few {# płyty} many {# płyt} other {# płyty}}", Iw = "Zapisz półki", Zw = "Zapisano półki.", Jw = "Style bez półki", Qw = "Dodaj do…", Xw = "Przenieś na inną półkę", eA = "Ułożona pod", tA = "Nazwa do ułożenia", sA = "Trygram", oA = "Zapisz", iA = "Wróć do automatycznego", nA = "Pierwsze trzy litery nazwy, pod którą ułożona jest płyta. Zmień nazwę, a trygram zmieni się razem z nią; albo wpisz własny.", aA = "Zapisano.", rA = "Wykonawcy", lA = "Wszyscy wykonawcy w kolejności na półkach, z trygramem zapisanym na półce. Popraw trygram, aby ułożyć wykonawcę gdzie indziej.", cA = "{count, plural, one {# płyta} few {# płyty} many {# płyt} other {# płyty}}", dA = "Automatycznie", mA = "Wykonawca", $A = "Gatunek", pA = "Styl", yA = "Rok", hA = "Płyty", fA = "Nigdy nie odtwarzane", uA = "Odtworzenia w tym tygodniu", gA = "Odtworzenia w tym miesiącu", vA = "Odtworzenia w tym roku", bA = "Odtworzenia łącznie", _A = "Najczęściej odtwarzane płyty", kA = "Najczęstsi wykonawcy", SA = "Najczęstsze gatunki", wA = "Konto", AA = "—", PA = "Coś poszło nie tak", RA = "Synchronizuj", xA = "Synchronizowanie…", TA = "Zsynchronizowano. Dodane: {added} · Usunięte: {removed}", NA = "Nie udało się zsynchronizować:", DA = {
  title: TS,
  tabCollection: NS,
  tabPick: DS,
  tabShelving: CS,
  tabStats: zS,
  search: ES,
  genreNonMusic: jS,
  genres: HS,
  styles: FS,
  owners: MS,
  formats: US,
  decades: LS,
  noYear: GS,
  clearFilters: OS,
  filtersButton: YS,
  removeFilter: qS,
  viewCovers: BS,
  viewList: VS,
  edit: WS,
  label: KS,
  settings: IS,
  close: ZS,
  clearSelection: JS,
  erase: QS,
  filterSearch: XS,
  noChoice: ew,
  playedAt: tw,
  notPlayedDays: sw,
  records: ow,
  noRecords: iw,
  previous: nw,
  next: aw,
  owner: rw,
  mediaCondition: lw,
  sleeveCondition: cw,
  notes: dw,
  save: mw,
  plays: $w,
  lastPlayed: pw,
  never: yw,
  deletePlay: hw,
  remove: fw,
  confirmRemove: uw,
  back: gw,
  pick: vw,
  reroll: bw,
  rediscover: _w,
  rediscoverAgain: kw,
  markPlayed: Sw,
  played: ww,
  neverPlayed: Aw,
  openDetails: Pw,
  refine: Rw,
  shelfPosition: xw,
  shelvingMode: Tw,
  allAccounts: Nw,
  familiesTitle: Dw,
  familiesHelp: Cw,
  familiesToggle: zw,
  rayonsTitle: Ew,
  rayonsHelp: jw,
  resetShelves: Hw,
  confirmReset: Fw,
  familyEnabled: Mw,
  familyName: Uw,
  familyGenres: Lw,
  familyStyles: Gw,
  familyPriority: Ow,
  familyUp: Yw,
  familyDown: qw,
  familyDelete: Bw,
  familyAdd: Vw,
  familyNew: Ww,
  familyRecords: Kw,
  familiesSave: Iw,
  familiesSaved: Zw,
  familiesUnclassified: Jw,
  familiesAddTo: Qw,
  familyOverride: Xw,
  sortedUnder: eA,
  sortName: tA,
  sortTrigram: sA,
  sortSave: oA,
  sortReset: iA,
  sortHelp: nA,
  sortSaved: aA,
  artistsTitle: rA,
  artistsHelp: lA,
  artistRecords: cA,
  familyAuto: dA,
  modeArtist: mA,
  modeGenre: $A,
  modeStyle: pA,
  modeYear: yA,
  statsRecords: hA,
  statsNever: fA,
  statsWeek: uA,
  statsMonth: gA,
  statsYear: vA,
  statsTotal: bA,
  topRecords: _A,
  topArtists: kA,
  topGenres: SA,
  account: wA,
  none: AA,
  error: PA,
  sync: RA,
  syncing: xA,
  synced: TA,
  syncFailed: NA
}, CA = "Vinyl Library", zA = "Coleção", EA = "Sorteio", jA = "Organização", HA = "Estatísticas", FA = "Pesquisar título ou artista", MA = "Outros", UA = "Gêneros", LA = "Estilos", GA = "Proprietários", OA = "Formatos", YA = "Décadas", qA = "Sem ano", BA = "Limpar filtros", VA = "Filtros", WA = "Remover", KA = "Capas", IA = "Lista", ZA = "Editar", JA = "Selo", QA = "Configurações", XA = "Fechar", eP = "Limpar", tP = "Limpar o campo", sP = "Pesquisar…", oP = "Nada para escolher", iP = "Ouvido em (opcional)", nP = "Não ouvido há (dias)", aP = "{count, plural, one {# disco} other {# discos}}", rP = "Nenhum disco encontrado.", lP = "Anterior", cP = "Próximo", dP = "Proprietário", mP = "Condição do disco", $P = "Condição da capa", pP = "Notas", yP = "Salvar", hP = "Audições", fP = "Última audição:", uP = "Nunca", gP = "Excluir", vP = "Remover do Discogs", bP = "Remover este disco do Discogs? As audições dele são mantidas.", _P = "Voltar", kP = "Ouvir algo", SP = "Ouvir outra coisa", wP = "Redescobrir algo", AP = "Redescobrir outra coisa", PP = "Marcar como ouvido", RP = "Ouvido ✓", xP = "Nunca ouvido", TP = "Ver detalhes", NP = "Refinar o sorteio", DP = "Prateleira", CP = "Modo de organização", zP = "Todas as contas juntas", EP = "Prateleiras", jP = "Uma prateleira reúne estilos e gêneros do Discogs. Um disco vai para a primeira prateleira (menor número de prioridade) que lista um dos seus estilos; se nenhuma listar, vai para a primeira que listar um dos seus gêneros.", HP = "Avançado: editar as prateleiras", FP = "Prateleiras opcionais", MP = "Ative as prateleiras que quiser. Um disco então sai do seu gênero e vai para a prateleira que combina melhor com ele.", UP = "Voltar às prateleiras padrão", LP = "Substituir suas prateleiras pelas padrão? Suas escolhas disco a disco são mantidas.", GP = "Ativada", OP = "Nome", YP = "Gêneros do Discogs (usados quando nenhum estilo corresponde)", qP = "Estilos (separados por vírgulas, verificados primeiro)", BP = "Prioridade", VP = "Subir", WP = "Descer", KP = "Excluir", IP = "Adicionar uma prateleira", ZP = "Nova prateleira", JP = "{count, plural, one {# disco} other {# discos}}", QP = "Salvar as prateleiras", XP = "Prateleiras salvas.", eR = "Estilos sem prateleira", tR = "Adicionar a…", sR = "Colocar em outra prateleira", oR = "Arquivado em", iR = "Nome para arquivar", nR = "Trigrama", aR = "Salvar", rR = "Voltar ao automático", lR = "As três primeiras letras do nome sob o qual o disco é arquivado. Mude o nome e o trigrama acompanha; ou digite o seu.", cR = "Salvo.", dR = "Artistas", mR = "Todos os artistas na ordem das prateleiras, com o trigrama escrito na prateleira. Corrija um trigrama para arquivar um artista em outro lugar.", $R = "{count, plural, one {# disco} other {# discos}}", pR = "Automática", yR = "Artista", hR = "Gênero", fR = "Estilo", uR = "Ano", gR = "Discos", vR = "Nunca ouvidos", bR = "Audições esta semana", _R = "Audições este mês", kR = "Audições este ano", SR = "Audições no total", wR = "Discos mais ouvidos", AR = "Artistas mais ouvidos", PR = "Gêneros mais ouvidos", RR = "Conta", xR = "—", TR = "Algo deu errado", NR = "Sincronizar", DR = "Sincronizando…", CR = "Sincronizado. Adicionados: {added} · Removidos: {removed}", zR = "Falha ao sincronizar:", ER = {
  title: CA,
  tabCollection: zA,
  tabPick: EA,
  tabShelving: jA,
  tabStats: HA,
  search: FA,
  genreNonMusic: MA,
  genres: UA,
  styles: LA,
  owners: GA,
  formats: OA,
  decades: YA,
  noYear: qA,
  clearFilters: BA,
  filtersButton: VA,
  removeFilter: WA,
  viewCovers: KA,
  viewList: IA,
  edit: ZA,
  label: JA,
  settings: QA,
  close: XA,
  clearSelection: eP,
  erase: tP,
  filterSearch: sP,
  noChoice: oP,
  playedAt: iP,
  notPlayedDays: nP,
  records: aP,
  noRecords: rP,
  previous: lP,
  next: cP,
  owner: dP,
  mediaCondition: mP,
  sleeveCondition: $P,
  notes: pP,
  save: yP,
  plays: hP,
  lastPlayed: fP,
  never: uP,
  deletePlay: gP,
  remove: vP,
  confirmRemove: bP,
  back: _P,
  pick: kP,
  reroll: SP,
  rediscover: wP,
  rediscoverAgain: AP,
  markPlayed: PP,
  played: RP,
  neverPlayed: xP,
  openDetails: TP,
  refine: NP,
  shelfPosition: DP,
  shelvingMode: CP,
  allAccounts: zP,
  familiesTitle: EP,
  familiesHelp: jP,
  familiesToggle: HP,
  rayonsTitle: FP,
  rayonsHelp: MP,
  resetShelves: UP,
  confirmReset: LP,
  familyEnabled: GP,
  familyName: OP,
  familyGenres: YP,
  familyStyles: qP,
  familyPriority: BP,
  familyUp: VP,
  familyDown: WP,
  familyDelete: KP,
  familyAdd: IP,
  familyNew: ZP,
  familyRecords: JP,
  familiesSave: QP,
  familiesSaved: XP,
  familiesUnclassified: eR,
  familiesAddTo: tR,
  familyOverride: sR,
  sortedUnder: oR,
  sortName: iR,
  sortTrigram: nR,
  sortSave: aR,
  sortReset: rR,
  sortHelp: lR,
  sortSaved: cR,
  artistsTitle: dR,
  artistsHelp: mR,
  artistRecords: $R,
  familyAuto: pR,
  modeArtist: yR,
  modeGenre: hR,
  modeStyle: fR,
  modeYear: uR,
  statsRecords: gR,
  statsNever: vR,
  statsWeek: bR,
  statsMonth: _R,
  statsYear: kR,
  statsTotal: SR,
  topRecords: wR,
  topArtists: AR,
  topGenres: PR,
  account: RR,
  none: xR,
  error: TR,
  sync: NR,
  syncing: DR,
  synced: CR,
  syncFailed: zR
}, jR = "Vinyl Library", HR = "Коллекция", FR = "Выбор", MR = "Расстановка", UR = "Статистика", LR = "Поиск по названию или исполнителю", GR = "Другое", OR = "Жанры", YR = "Стили", qR = "Владельцы", BR = "Форматы", VR = "Десятилетия", WR = "Без года", KR = "Сбросить фильтры", IR = "Фильтры", ZR = "Убрать", JR = "Обложки", QR = "Список", XR = "Изменить", ex = "Лейбл", tx = "Настройки", sx = "Закрыть", ox = "Снять все", ix = "Очистить поле", nx = "Поиск…", ax = "Выбирать не из чего", rx = "Дата прослушивания (необязательно)", lx = "Не прослушана (дней)", cx = "{count, plural, one {# пластинка} few {# пластинки} many {# пластинок} other {# пластинки}}", dx = "Пластинки не найдены.", mx = "Назад", $x = "Далее", px = "Владелец", yx = "Состояние диска", hx = "Состояние конверта", fx = "Заметки", ux = "Сохранить", gx = "Прослушивания", vx = "Последнее прослушивание:", bx = "Никогда", _x = "Удалить", kx = "Удалить из Discogs", Sx = "Удалить эту пластинку из Discogs? Её прослушивания сохранятся.", wx = "Назад", Ax = "Поставить что-нибудь", Px = "Поставить что-то другое", Rx = "Переоткрыть что-нибудь", xx = "Переоткрыть что-то другое", Tx = "Отметить как прослушанную", Nx = "Прослушана ✓", Dx = "Не прослушивалась", Cx = "Показать подробности", zx = "Уточнить выбор", Ex = "Полка", jx = "Режим расстановки", Hx = "Все аккаунты вместе", Fx = "Полки", Mx = "Полка объединяет стили и жанры Discogs. Пластинка попадает на первую полку (с наименьшим номером приоритета), в которой указан один из её стилей; если такой нет, то на первую полку, в которой указан один из её жанров.", Ux = "Дополнительно: изменить полки", Lx = "Дополнительные полки", Gx = "Включите нужные вам полки. Тогда пластинка уйдёт из своего жанра на полку, которая подходит ей лучше.", Ox = "Вернуть стандартные полки", Yx = "Заменить ваши полки стандартными? Ваш выбор для отдельных пластинок сохранится.", qx = "Включена", Bx = "Название", Vx = "Жанры Discogs (если ни один стиль не подходит)", Wx = "Стили (через запятую, проверяются первыми)", Kx = "Приоритет", Ix = "Выше", Zx = "Ниже", Jx = "Удалить", Qx = "Добавить полку", Xx = "Новая полка", eT = "{count, plural, one {# пластинка} few {# пластинки} many {# пластинок} other {# пластинки}}", tT = "Сохранить полки", sT = "Полки сохранены.", oT = "Стили без полки", iT = "Добавить на…", nT = "Поставить на другую полку", aT = "Расставлено как", rT = "Имя для расстановки", lT = "Триграмма", cT = "Сохранить", dT = "Вернуть автоматически", mT = "Первые три буквы имени, под которым расставлена пластинка. Измените имя, и триграмма изменится вслед за ним, или введите свою.", $T = "Сохранено.", pT = "Исполнители", yT = "Все исполнители в порядке расстановки, с триграммой, указанной на полке. Измените триграмму, чтобы поставить исполнителя в другое место.", hT = "{count, plural, one {# пластинка} few {# пластинки} many {# пластинок} other {# пластинки}}", fT = "Автоматически", uT = "Исполнитель", gT = "Жанр", vT = "Стиль", bT = "Год", _T = "Пластинки", kT = "Не прослушаны", ST = "Прослушиваний за неделю", wT = "Прослушиваний за месяц", AT = "Прослушиваний за год", PT = "Прослушиваний всего", RT = "Лучшие пластинки", xT = "Лучшие исполнители", TT = "Лучшие жанры", NT = "Аккаунт", DT = "—", CT = "Что-то пошло не так", zT = "Синхронизировать", ET = "Синхронизация…", jT = "Синхронизировано. Добавлено: {added} · Удалено: {removed}", HT = "Не удалось синхронизировать:", FT = {
  title: jR,
  tabCollection: HR,
  tabPick: FR,
  tabShelving: MR,
  tabStats: UR,
  search: LR,
  genreNonMusic: GR,
  genres: OR,
  styles: YR,
  owners: qR,
  formats: BR,
  decades: VR,
  noYear: WR,
  clearFilters: KR,
  filtersButton: IR,
  removeFilter: ZR,
  viewCovers: JR,
  viewList: QR,
  edit: XR,
  label: ex,
  settings: tx,
  close: sx,
  clearSelection: ox,
  erase: ix,
  filterSearch: nx,
  noChoice: ax,
  playedAt: rx,
  notPlayedDays: lx,
  records: cx,
  noRecords: dx,
  previous: mx,
  next: $x,
  owner: px,
  mediaCondition: yx,
  sleeveCondition: hx,
  notes: fx,
  save: ux,
  plays: gx,
  lastPlayed: vx,
  never: bx,
  deletePlay: _x,
  remove: kx,
  confirmRemove: Sx,
  back: wx,
  pick: Ax,
  reroll: Px,
  rediscover: Rx,
  rediscoverAgain: xx,
  markPlayed: Tx,
  played: Nx,
  neverPlayed: Dx,
  openDetails: Cx,
  refine: zx,
  shelfPosition: Ex,
  shelvingMode: jx,
  allAccounts: Hx,
  familiesTitle: Fx,
  familiesHelp: Mx,
  familiesToggle: Ux,
  rayonsTitle: Lx,
  rayonsHelp: Gx,
  resetShelves: Ox,
  confirmReset: Yx,
  familyEnabled: qx,
  familyName: Bx,
  familyGenres: Vx,
  familyStyles: Wx,
  familyPriority: Kx,
  familyUp: Ix,
  familyDown: Zx,
  familyDelete: Jx,
  familyAdd: Qx,
  familyNew: Xx,
  familyRecords: eT,
  familiesSave: tT,
  familiesSaved: sT,
  familiesUnclassified: oT,
  familiesAddTo: iT,
  familyOverride: nT,
  sortedUnder: aT,
  sortName: rT,
  sortTrigram: lT,
  sortSave: cT,
  sortReset: dT,
  sortHelp: mT,
  sortSaved: $T,
  artistsTitle: pT,
  artistsHelp: yT,
  artistRecords: hT,
  familyAuto: fT,
  modeArtist: uT,
  modeGenre: gT,
  modeStyle: vT,
  modeYear: bT,
  statsRecords: _T,
  statsNever: kT,
  statsWeek: ST,
  statsMonth: wT,
  statsYear: AT,
  statsTotal: PT,
  topRecords: RT,
  topArtists: xT,
  topGenres: TT,
  account: NT,
  none: DT,
  error: CT,
  sync: zT,
  syncing: ET,
  synced: jT,
  syncFailed: HT
}, MT = "Vinyl Library", UT = "Samling", LT = "Slumpa", GT = "Hyllordning", OT = "Statistik", YT = "Sök titel eller artist", qT = "Övrigt", BT = "Genrer", VT = "Stilar", WT = "Ägare", KT = "Format", IT = "Årtionden", ZT = "Inget år", JT = "Rensa filter", QT = "Filter", XT = "Ta bort", e0 = "Omslag", t0 = "Lista", s0 = "Redigera", o0 = "Skivbolag", i0 = "Inställningar", n0 = "Stäng", a0 = "Avmarkera allt", r0 = "Töm fältet", l0 = "Sök…", c0 = "Inget att välja", d0 = "Spelad den (valfritt)", m0 = "Inte spelad på (dagar)", $0 = "{count, plural, one {# skiva} other {# skivor}}", p0 = "Ingen skiva hittades.", y0 = "Föregående", h0 = "Nästa", f0 = "Ägare", u0 = "Skivans skick", g0 = "Omslagets skick", v0 = "Anteckningar", b0 = "Spara", _0 = "Lyssningar", k0 = "Senast spelad:", S0 = "Aldrig", w0 = "Ta bort", A0 = "Ta bort från Discogs", P0 = "Ta bort den här skivan från Discogs? Lyssningarna behålls.", R0 = "Tillbaka", x0 = "Spela något", T0 = "Spela något annat", N0 = "Återupptäck något", D0 = "Återupptäck något annat", C0 = "Markera som spelad", z0 = "Spelad ✓", E0 = "Aldrig spelad", j0 = "Visa detaljer", H0 = "Förfina slumpvalet", F0 = "Hylla", M0 = "Läge för hyllordning", U0 = "Alla konton tillsammans", L0 = "Hyllor", G0 = "En hylla samlar Discogs-stilar och -genrer. En skiva hamnar på den första hyllan (lägst prioritetsnummer) som listar någon av dess stilar. Om ingen gör det hamnar den på den första hyllan som listar någon av dess genrer.", O0 = "Avancerat: redigera hyllorna", Y0 = "Valfria hyllor", q0 = "Slå på de hyllor du vill ha. En skiva lämnar då sin genre för den hylla som passar den bättre.", B0 = "Tillbaka till standardhyllorna", V0 = "Ersätta dina hyllor med standardhyllorna? Dina val skiva för skiva behålls.", W0 = "Aktiv", K0 = "Namn", I0 = "Discogs-genrer (används när ingen stil matchar)", Z0 = "Stilar (kommaseparerade, kontrolleras först)", J0 = "Prioritet", Q0 = "Flytta upp", X0 = "Flytta ned", eN = "Ta bort", tN = "Lägg till en hylla", sN = "Ny hylla", oN = "{count, plural, one {# skiva} other {# skivor}}", iN = "Spara hyllorna", nN = "Hyllorna är sparade.", aN = "Stilar utan hylla", rN = "Lägg till i…", lN = "Ställ på en annan hylla", cN = "Sorterad under", dN = "Namn att sortera under", mN = "Trigram", $N = "Spara", pN = "Tillbaka till automatiskt", yN = "De tre första bokstäverna i namnet som skivan sorteras under. Ändra namnet så följer trigrammet med, eller skriv ett eget.", hN = "Sparat.", fN = "Artister", uN = "Alla artister i hyllordning, med trigrammet som står på hyllan. Rätta ett trigram för att sortera in en artist någon annanstans.", gN = "{count, plural, one {# skiva} other {# skivor}}", vN = "Automatisk", bN = "Artist", _N = "Genre", kN = "Stil", SN = "År", wN = "Skivor", AN = "Aldrig spelade", PN = "Lyssningar den här veckan", RN = "Lyssningar den här månaden", xN = "Lyssningar i år", TN = "Lyssningar totalt", NN = "Mest spelade skivor", DN = "Mest spelade artister", CN = "Mest spelade genrer", zN = "Konto", EN = "—", jN = "Något gick fel", HN = "Synkronisera", FN = "Synkroniserar…", MN = "Synkroniserat. Tillagda: {added} · Borttagna: {removed}", UN = "Kunde inte synkronisera:", LN = {
  title: MT,
  tabCollection: UT,
  tabPick: LT,
  tabShelving: GT,
  tabStats: OT,
  search: YT,
  genreNonMusic: qT,
  genres: BT,
  styles: VT,
  owners: WT,
  formats: KT,
  decades: IT,
  noYear: ZT,
  clearFilters: JT,
  filtersButton: QT,
  removeFilter: XT,
  viewCovers: e0,
  viewList: t0,
  edit: s0,
  label: o0,
  settings: i0,
  close: n0,
  clearSelection: a0,
  erase: r0,
  filterSearch: l0,
  noChoice: c0,
  playedAt: d0,
  notPlayedDays: m0,
  records: $0,
  noRecords: p0,
  previous: y0,
  next: h0,
  owner: f0,
  mediaCondition: u0,
  sleeveCondition: g0,
  notes: v0,
  save: b0,
  plays: _0,
  lastPlayed: k0,
  never: S0,
  deletePlay: w0,
  remove: A0,
  confirmRemove: P0,
  back: R0,
  pick: x0,
  reroll: T0,
  rediscover: N0,
  rediscoverAgain: D0,
  markPlayed: C0,
  played: z0,
  neverPlayed: E0,
  openDetails: j0,
  refine: H0,
  shelfPosition: F0,
  shelvingMode: M0,
  allAccounts: U0,
  familiesTitle: L0,
  familiesHelp: G0,
  familiesToggle: O0,
  rayonsTitle: Y0,
  rayonsHelp: q0,
  resetShelves: B0,
  confirmReset: V0,
  familyEnabled: W0,
  familyName: K0,
  familyGenres: I0,
  familyStyles: Z0,
  familyPriority: J0,
  familyUp: Q0,
  familyDown: X0,
  familyDelete: eN,
  familyAdd: tN,
  familyNew: sN,
  familyRecords: oN,
  familiesSave: iN,
  familiesSaved: nN,
  familiesUnclassified: aN,
  familiesAddTo: rN,
  familyOverride: lN,
  sortedUnder: cN,
  sortName: dN,
  sortTrigram: mN,
  sortSave: $N,
  sortReset: pN,
  sortHelp: yN,
  sortSaved: hN,
  artistsTitle: fN,
  artistsHelp: uN,
  artistRecords: gN,
  familyAuto: vN,
  modeArtist: bN,
  modeGenre: _N,
  modeStyle: kN,
  modeYear: SN,
  statsRecords: wN,
  statsNever: AN,
  statsWeek: PN,
  statsMonth: RN,
  statsYear: xN,
  statsTotal: TN,
  topRecords: NN,
  topArtists: DN,
  topGenres: CN,
  account: zN,
  none: EN,
  error: jN,
  sync: HN,
  syncing: FN,
  synced: MN,
  syncFailed: UN
}, GN = "Vinyl Library", ON = "Koleksiyon", YN = "Seçim", qN = "Raf düzeni", BN = "İstatistik", VN = "Başlık veya sanatçı ara", WN = "Diğer", KN = "Türler", IN = "Stiller", ZN = "Sahipler", JN = "Formatlar", QN = "On yıllar", XN = "Yılsız", e1 = "Filtreleri temizle", t1 = "Filtreler", s1 = "Kaldır", o1 = "Kapaklar", i1 = "Liste", n1 = "Düzenle", a1 = "Plak şirketi", r1 = "Ayarlar", l1 = "Kapat", c1 = "Temizle", d1 = "Alanı temizle", m1 = "Ara…", $1 = "Burada hiçbir şey yok", p1 = "Dinlenme tarihi (isteğe bağlı)", y1 = "Kaç gündür dinlenmedi", h1 = "{count, plural, one {# plak} other {# plak}}", f1 = "Plak bulunamadı.", u1 = "Önceki", g1 = "Sonraki", v1 = "Sahibi", b1 = "Plak durumu", _1 = "Kapak durumu", k1 = "Notlar", S1 = "Kaydet", w1 = "Dinlemeler", A1 = "Son dinleme:", P1 = "Hiç", R1 = "Sil", x1 = "Discogs'tan kaldır", T1 = "Bu plak Discogs'tan kaldırılsın mı? Dinlemeleri saklanır.", N1 = "Geri", D1 = "Bir şey dinle", C1 = "Başka bir şey dinle", z1 = "Bir şeyi yeniden keşfet", E1 = "Başka birini yeniden keşfet", j1 = "Dinlendi olarak işaretle", H1 = "Dinlendi ✓", F1 = "Hiç dinlenmedi", M1 = "Ayrıntıları göster", U1 = "Seçimi daralt", L1 = "Raf", G1 = "Raf düzeni modu", O1 = "Tüm hesaplar birlikte", Y1 = "Raflar", q1 = "Bir raf, Discogs stillerini ve türlerini bir araya getirir. Bir plak, stillerinden birini listeleyen ilk rafa (öncelik numarası en düşük olana) gider; hiçbiri yoksa türlerinden birini listeleyen ilk rafa gider.", B1 = "Gelişmiş: rafları düzenle", V1 = "İsteğe bağlı raflar", W1 = "İstediğiniz rafları açın. Böylece plak, türünden ayrılıp kendisine daha uygun olan rafa geçer.", K1 = "Varsayılan raflara dön", I1 = "Raflarınız varsayılan raflarla değiştirilsin mi? Plak plak yaptığınız seçimler saklanır.", Z1 = "Açık", J1 = "Ad", Q1 = "Discogs türleri (hiçbir stil uymazsa kullanılır)", X1 = "Stiller (virgülle ayrılmış, önce bunlara bakılır)", eD = "Öncelik", tD = "Yukarı taşı", sD = "Aşağı taşı", oD = "Sil", iD = "Raf ekle", nD = "Yeni raf", aD = "{count, plural, one {# plak} other {# plak}}", rD = "Rafları kaydet", lD = "Raflar kaydedildi.", cD = "Hiçbir rafta olmayan stiller", dD = "Şuraya ekle…", mD = "Başka bir rafa koy", $D = "Şu adla dizili", pD = "Dizilecek ad", yD = "Üç harfli kod", hD = "Kaydet", fD = "Otomatiğe dön", uD = "Plağın dizildiği adın ilk üç harfi. Adı değiştirirseniz üç harfli kod da değişir; ya da kendi kodunuzu yazın.", gD = "Kaydedildi.", vD = "Sanatçılar", bD = "Tüm sanatçılar raf sırasıyla, rafta yazan üç harfli kodla birlikte. Bir sanatçıyı başka bir yere dizmek için kodu düzeltin.", _D = "{count, plural, one {# plak} other {# plak}}", kD = "Otomatik", SD = "Sanatçı", wD = "Tür", AD = "Stil", PD = "Yıl", RD = "Plaklar", xD = "Hiç dinlenmeyenler", TD = "Bu haftaki dinlemeler", ND = "Bu ayki dinlemeler", DD = "Bu yılki dinlemeler", CD = "Toplam dinleme", zD = "En çok dinlenen plaklar", ED = "En çok dinlenen sanatçılar", jD = "En çok dinlenen türler", HD = "Hesap", FD = "—", MD = "Bir şeyler ters gitti", UD = "Eşitle", LD = "Eşitleniyor…", GD = "Eşitlendi. Eklenen: {added} · Kaldırılan: {removed}", OD = "Eşitlenemedi:", YD = {
  title: GN,
  tabCollection: ON,
  tabPick: YN,
  tabShelving: qN,
  tabStats: BN,
  search: VN,
  genreNonMusic: WN,
  genres: KN,
  styles: IN,
  owners: ZN,
  formats: JN,
  decades: QN,
  noYear: XN,
  clearFilters: e1,
  filtersButton: t1,
  removeFilter: s1,
  viewCovers: o1,
  viewList: i1,
  edit: n1,
  label: a1,
  settings: r1,
  close: l1,
  clearSelection: c1,
  erase: d1,
  filterSearch: m1,
  noChoice: $1,
  playedAt: p1,
  notPlayedDays: y1,
  records: h1,
  noRecords: f1,
  previous: u1,
  next: g1,
  owner: v1,
  mediaCondition: b1,
  sleeveCondition: _1,
  notes: k1,
  save: S1,
  plays: w1,
  lastPlayed: A1,
  never: P1,
  deletePlay: R1,
  remove: x1,
  confirmRemove: T1,
  back: N1,
  pick: D1,
  reroll: C1,
  rediscover: z1,
  rediscoverAgain: E1,
  markPlayed: j1,
  played: H1,
  neverPlayed: F1,
  openDetails: M1,
  refine: U1,
  shelfPosition: L1,
  shelvingMode: G1,
  allAccounts: O1,
  familiesTitle: Y1,
  familiesHelp: q1,
  familiesToggle: B1,
  rayonsTitle: V1,
  rayonsHelp: W1,
  resetShelves: K1,
  confirmReset: I1,
  familyEnabled: Z1,
  familyName: J1,
  familyGenres: Q1,
  familyStyles: X1,
  familyPriority: eD,
  familyUp: tD,
  familyDown: sD,
  familyDelete: oD,
  familyAdd: iD,
  familyNew: nD,
  familyRecords: aD,
  familiesSave: rD,
  familiesSaved: lD,
  familiesUnclassified: cD,
  familiesAddTo: dD,
  familyOverride: mD,
  sortedUnder: $D,
  sortName: pD,
  sortTrigram: yD,
  sortSave: hD,
  sortReset: fD,
  sortHelp: uD,
  sortSaved: gD,
  artistsTitle: vD,
  artistsHelp: bD,
  artistRecords: _D,
  familyAuto: kD,
  modeArtist: SD,
  modeGenre: wD,
  modeStyle: AD,
  modeYear: PD,
  statsRecords: RD,
  statsNever: xD,
  statsWeek: TD,
  statsMonth: ND,
  statsYear: DD,
  statsTotal: CD,
  topRecords: zD,
  topArtists: ED,
  topGenres: jD,
  account: HD,
  none: FD,
  error: MD,
  sync: UD,
  syncing: LD,
  synced: GD,
  syncFailed: OD
}, qD = "Vinyl Library", BD = "收藏", VD = "挑选", WD = "排架", KD = "统计", ID = "搜索标题或艺术家", ZD = "其他", JD = "流派", QD = "风格", XD = "所有者", eC = "格式", tC = "年代", sC = "无年份", oC = "清除筛选", iC = "筛选", nC = "移除", aC = "封面", rC = "列表", lC = "编辑", cC = "厂牌", dC = "设置", mC = "关闭", $C = "清除", pC = "清空此栏", yC = "搜索…", hC = "这里没有内容", fC = "播放时间（可选）", uC = "未播放天数", gC = "{count, plural, other {#张唱片}}", vC = "没有找到唱片。", bC = "上一页", _C = "下一页", kC = "所有者", SC = "唱片成色", wC = "封套成色", AC = "备注", PC = "保存", RC = "播放", xC = "上次播放", TC = "从未", NC = "删除", DC = "从 Discogs 移除", CC = "要从 Discogs 移除这张唱片吗？其播放记录会保留。", zC = "返回", EC = "听点什么", jC = "换一张听听", HC = "重温点什么", FC = "再重温一张", MC = "标记为已播放", UC = "已播放 ✓", LC = "从未播放", GC = "查看详情", OC = "细化挑选", YC = "架位", qC = "排架模式", BC = "所有账户合并", VC = "架位", WC = "一个架位汇集若干 Discogs 风格和流派。唱片会放在第一个列出其某个风格的架位（优先级数字最小）；若没有，则放在第一个列出其某个流派的架位。", KC = "高级：编辑架位", IC = "可选架位", ZC = "开启你想要的架位。之后，唱片会离开其所属流派，移到更适合它的架位。", JC = "恢复默认架位", QC = "要用默认架位替换你的架位吗？你为单张唱片所做的选择会保留。", XC = "启用", ez = "名称", tz = "Discogs 流派（没有风格匹配时使用）", sz = "风格（用逗号分隔，优先检查）", oz = "优先级", iz = "上移", nz = "下移", az = "删除", rz = "添加架位", lz = "新架位", cz = "{count, plural, other {#张唱片}}", dz = "保存架位", mz = "架位已保存。", $z = "未归入任何架位的风格", pz = "添加到…", yz = "放到其他架位", hz = "归档于", fz = "归档名称", uz = "三字码", gz = "保存", vz = "恢复自动", bz = "唱片归档名称的前三个字母。修改名称，三字码会随之改变；也可以自己输入。", _z = "已保存。", kz = "艺术家", Sz = "所有艺术家按架位顺序排列，并附上写在架位上的三字码。修改三字码，即可把艺术家归到别处。", wz = "{count, plural, other {#张唱片}}", Az = "自动", Pz = "艺术家", Rz = "流派", xz = "风格", Tz = "年份", Nz = "唱片", Dz = "从未播放", Cz = "本周播放", zz = "本月播放", Ez = "今年播放", jz = "累计播放", Hz = "热门唱片", Fz = "热门艺术家", Mz = "热门流派", Uz = "账户", Lz = "—", Gz = "出了点问题", Oz = "同步", Yz = "同步中…", qz = "已同步。新增：{added} · 移除：{removed}", Bz = "同步失败：", Vz = {
  title: qD,
  tabCollection: BD,
  tabPick: VD,
  tabShelving: WD,
  tabStats: KD,
  search: ID,
  genreNonMusic: ZD,
  genres: JD,
  styles: QD,
  owners: XD,
  formats: eC,
  decades: tC,
  noYear: sC,
  clearFilters: oC,
  filtersButton: iC,
  removeFilter: nC,
  viewCovers: aC,
  viewList: rC,
  edit: lC,
  label: cC,
  settings: dC,
  close: mC,
  clearSelection: $C,
  erase: pC,
  filterSearch: yC,
  noChoice: hC,
  playedAt: fC,
  notPlayedDays: uC,
  records: gC,
  noRecords: vC,
  previous: bC,
  next: _C,
  owner: kC,
  mediaCondition: SC,
  sleeveCondition: wC,
  notes: AC,
  save: PC,
  plays: RC,
  lastPlayed: xC,
  never: TC,
  deletePlay: NC,
  remove: DC,
  confirmRemove: CC,
  back: zC,
  pick: EC,
  reroll: jC,
  rediscover: HC,
  rediscoverAgain: FC,
  markPlayed: MC,
  played: UC,
  neverPlayed: LC,
  openDetails: GC,
  refine: OC,
  shelfPosition: YC,
  shelvingMode: qC,
  allAccounts: BC,
  familiesTitle: VC,
  familiesHelp: WC,
  familiesToggle: KC,
  rayonsTitle: IC,
  rayonsHelp: ZC,
  resetShelves: JC,
  confirmReset: QC,
  familyEnabled: XC,
  familyName: ez,
  familyGenres: tz,
  familyStyles: sz,
  familyPriority: oz,
  familyUp: iz,
  familyDown: nz,
  familyDelete: az,
  familyAdd: rz,
  familyNew: lz,
  familyRecords: cz,
  familiesSave: dz,
  familiesSaved: mz,
  familiesUnclassified: $z,
  familiesAddTo: pz,
  familyOverride: yz,
  sortedUnder: hz,
  sortName: fz,
  sortTrigram: uz,
  sortSave: gz,
  sortReset: vz,
  sortHelp: bz,
  sortSaved: _z,
  artistsTitle: kz,
  artistsHelp: Sz,
  artistRecords: wz,
  familyAuto: Az,
  modeArtist: Pz,
  modeGenre: Rz,
  modeStyle: xz,
  modeYear: Tz,
  statsRecords: Nz,
  statsNever: Dz,
  statsWeek: Cz,
  statsMonth: zz,
  statsYear: Ez,
  statsTotal: jz,
  topRecords: Hz,
  topArtists: Fz,
  topGenres: Mz,
  account: Uz,
  none: Lz,
  error: Gz,
  sync: Oz,
  syncing: Yz,
  synced: qz,
  syncFailed: Bz
}, Wz = /* @__PURE__ */ Object.assign({ "./cs.json": Zs, "./da.json": en, "./de.json": ir, "./en.json": we, "./es.json": cm, "./fi.json": $p, "./fr.json": hh, "./it.json": vu, "./ja.json": kv, "./nb.json": A_, "./nl.json": xS, "./pl.json": DA, "./pt.json": ER, "./ru.json": FT, "./sv.json": LN, "./tr.json": YD, "./zh-Hans.json": Vz }), F = { en: we };
for (const [a, e] of Object.entries(Wz).sort(([t], [s]) => t.localeCompare(s))) {
  const t = a.replace(/^.*\/([^/]+)\.json$/, "$1");
  t !== "en" && (F[t] = e);
}
function Kz(a) {
  const e = F[Se(a, Object.keys(F))];
  return (t) => e[t] ?? F.en[t];
}
const Iz = /\{count, plural,((?:\s*(?:=\d+|\w+)\s*\{[^{}]*\})+)\s*\}/g, Zz = /(=\d+|\w+)\s*\{([^{}]*)\}/g;
function Jz(a) {
  try {
    return new Intl.PluralRules(a);
  } catch {
    return new Intl.PluralRules("en");
  }
}
function E(a, e, t) {
  return a.replace(Iz, (s, o) => {
    const n = /* @__PURE__ */ new Map();
    for (const p of o.matchAll(Zz)) n.set(p[1], p[2]);
    const i = `=${e}`, d = n.has(i) ? i : Jz(t).select(e), r = n.get(d) ?? n.get("other") ?? "";
    let m;
    try {
      m = e.toLocaleString(t);
    } catch {
      m = String(e);
    }
    return r.replace(/#/g, m);
  });
}
const Qz = 8, ye = (a) => a.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), U = class U extends S {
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
    var i, d;
    const e = (i = this.shadowRoot) == null ? void 0 : i.querySelector(".ms-panel");
    if (!e) return;
    e.style.left = "";
    const t = this.getRootNode(), s = (d = t instanceof ShadowRoot ? t.host : this.parentElement) == null ? void 0 : d.getBoundingClientRect();
    if (!s) return;
    const o = e.getBoundingClientRect(), n = Math.min(0, s.right - 8 - o.right);
    e.style.left = n ? `${Math.max(n, s.left - o.left)}px` : "";
  }
  render() {
    const e = this._all(), t = this._query ? e.filter((o) => ye(o.label).includes(ye(this._query))) : e, s = this.selected.length;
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
            ${e.length >= Qz ? l`<span class="ms-searchbox">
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
                    @change=${(n) => this._toggle(o.value, n.target.checked)}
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
U.properties = {
  label: { type: String },
  options: { attribute: !1 },
  selected: { attribute: !1 },
  searchLabel: { type: String },
  clearLabel: { type: String },
  emptyLabel: { type: String },
  eraseLabel: { type: String },
  _open: { state: !0 },
  _query: { state: !0 }
}, U.styles = X`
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
let K = U;
customElements.get("vl-multiselect") || customElements.define("vl-multiselect", K);
function Xz(a, e, t = /* @__PURE__ */ new Date()) {
  const s = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), o = Math.round((s(t) - s(new Date(a))) / 864e5), n = new Intl.RelativeTimeFormat(e, { numeric: "auto" });
  if (o < 45) return n.format(-o, "day");
  const i = Math.round(o / 30.44);
  return i < 24 ? n.format(-i, "month") : n.format(-Math.round(o / 365.25), "year");
}
function eE(a, e = "Non-Music") {
  const t = a.shelf;
  if (!t) return c;
  const s = t.section === "Non-Music" ? e : t.section;
  return l`${t.format ? l`${t.format} · ` : c}<strong>${s}</strong> · ${t.rank} / ${t.of}${a.trigram ? l` · <span class="trigram">${a.trigram}</span>` : c}`;
}
function I(a, e, t) {
  const s = (o) => o === "Non-Music" ? t.genreNonMusic : o;
  return l`<div class="record-lines">
    <p>${a.artist} · ${a.year || t.none}</p>
    <p class="muted">${[...a.genres.map(s), ...a.styles].join(" · ")}</p>
    ${a.shelf ? l`<p class="place">${eE(a, t.genreNonMusic)}</p>` : c}
    <p
      class="last-played muted"
      title=${a.last_played ? new Date(a.last_played).toLocaleDateString(e, { dateStyle: "long" }) : ""}
    >
      ${a.last_played ? l`${t.lastPlayed} ${Xz(a.last_played, e)}` : t.neverPlayed}
    </p>
  </div>`;
}
function tE(a) {
  const { record: e, text: t } = a, s = (o) => {
    o.key !== "Enter" && o.key !== " " || (o.preventDefault(), a.onOpen());
  };
  return l`<div class="body">
    <div
      class="cover-frame ${a.played ? "played" : ""}"
      role="button"
      tabindex="0"
      aria-label=${t.openDetails}
      @click=${a.onOpen}
      @keydown=${s}
    >
      ${e.cover_url ? l`<img class="cover" src=${e.cover_url} alt="" />` : l`<div class="cover-empty"></div>`}
    </div>
    <div class="info">
      <h2 class="open" @click=${a.onOpen}>${e.title}</h2>
      ${I(e, a.language, t)}
    </div>
  </div>`;
}
const sE = X`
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
function oE() {
  try {
    return localStorage.getItem(Ae) === "list" ? "list" : "grid";
  } catch {
    return "grid";
  }
}
const L = class L extends S {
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
    }, this._sync = async () => {
      this._syncing = !0, this._message = "", await this._run(async () => {
        const { added: e, removed: t, failed: s } = await this.api.sync();
        await this._loadFacets(), await this._refreshCurrentTab(), s.length ? this._error = `${this.t("syncFailed")} ${s.join(", ")}` : this._message = this.t("synced").replace("{added}", `${e}`).replace("{removed}", `${t}`);
      }), this._syncing = !1;
    }, this._openOnKey = (e) => (t) => {
      (t.key === "Enter" || t.key === " ") && (t.preventDefault(), this._openRecord(e));
    }, this._scopes = [], this._scope = "", this._tab = "collection", this._records = [], this._total = 0, this._offset = 0, this._query = "", this._selected = null, this._plays = [], this._picked = null, this._filters = {}, this._facets = { genres: [], styles: [], owners: [], decades: [], formats: [] }, this._notPlayedDays = "", this._lastRediscovery = !1, this._pickedPlayed = !1, this._shelving = null, this._allTogether = !1, this._families = null, this._choices = [], this._editing = !1, this._view = oE(), this._filtersOpen = !1, this._showRayons = !1, this._showArtists = !1, this._sortArtists = [], this._draft = [], this._stats = null, this._message = "", this._error = "", this._syncing = !1;
  }
  get api() {
    return this._api ?? (this._api = new $e(this.hass)), this._api;
  }
  get t() {
    var e;
    return Kz((e = this.hass) == null ? void 0 : e.language);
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
    const s = this._draft.findIndex((i) => i.id === e), o = s + t;
    if (s < 0 || o < 0 || o >= this._draft.length) return;
    const n = [...this._draft];
    [n[s], n[o]] = [n[o], n[s]], this._draft = n;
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
    const o = this._draft.find((i) => i.id === e);
    if (!o) return;
    const n = o.genres.filter((i) => i !== t);
    this._patchFamily(e, { genres: s ? [...n, t].sort() : n });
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
    for (const n of ["media_condition", "sleeve_condition"]) {
      const i = t.get(n);
      typeof i == "string" && i !== "" && (s[n] = i);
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
          <button class="sync pill" ?disabled=${this._syncing} @click=${this._sync}>
            ${e(this._syncing ? "syncing" : "sync")}
          </button>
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
      <p class="count">${E(e("records"), this._total, this.hass.language)}</p>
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
  _clearable(e, t, s, o, n) {
    const i = () => {
      var d;
      return (d = this.renderRoot.querySelector(`#${n}`)) == null ? void 0 : d.focus();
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
      s(), this.updateComplete.then(i);
    }}
          >
            ×
          </button>` : c}
    </span>`;
  }
  /** The same filters on every tab: genres, styles, owners (when there are several), decades. */
  _renderFilters() {
    var d;
    const e = this.t, t = this._filters, s = this._facets, o = { searchLabel: e("filterSearch"), clearLabel: e("clearSelection"), emptyLabel: e("noChoice") }, n = (r, m, p) => l`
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
      ></vl-multiselect>`, i = Object.values(t).some((r) => r && r.length > 0);
    return l`
      <div class="filters">
        ${n("genres", "genres", s.genres.map((r) => ({ value: r.value, label: this._genreName(r.value), count: r.count })))}
        ${n("styles", "styles", s.styles.map((r) => ({ value: r.value, label: r.value, count: r.count })))}
        ${s.owners.length > 1 ? n("owners", "owners", s.owners) : c}
        ${(((d = s.formats) == null ? void 0 : d.length) ?? 0) > 1 ? n("formats", "formats", s.formats.map((r) => ({ value: r.value, label: r.value, count: r.count }))) : c}
        ${i ? l`<button type="button" id="clear-filters" @click=${this._clearFilters}>${e("clearFilters")}</button>` : c}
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
    const s = e.target, o = s.querySelector("#sort-name").value.trim(), n = s.querySelector("#sort-trigram").value.trim(), i = o !== (t.sort_name ?? ""), d = n.toUpperCase() !== (t.trigram ?? "");
    await this._correctSort(
      t,
      t.sort_key,
      i ? o : null,
      d ? n.toUpperCase() : null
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
          <small>${t.name !== t.artist ? `→ ${t.name} · ` : ""}${E(e("artistRecords"), t.records, this.hass.language)}</small>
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
    const e = this.t, t = this._picked, s = this._filters, o = Object.values(s).reduce((n, i) => n + ((i == null ? void 0 : i.length) ?? 0), 0) + (this._notPlayedDays ? 1 : 0);
    return l`
      <div class="pickcard card">
        ${t ? l`<section class="picked">
              ${tE({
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
              @input=${(n) => this._notPlayedDays = n.target.value}
              @change=${(n) => this._notPlayedDays = n.target.value}
            />`,
      "pick-days"
    )}
        </div>
      </details>
    `;
  }
  _renderShelving() {
    var i, d;
    const e = this.t, t = this._scopes.find((r) => r.key === this._scope), s = ((i = this._shelving) == null ? void 0 : i.mode) ?? (t == null ? void 0 : t.shelving_mode) ?? "artist", o = (r) => e(`mode${r[0].toUpperCase()}${r.slice(1)}`), n = this.admin ? l`<details class="settings">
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
      ${n} ${this._showArtists ? this._renderArtists() : c}
      ${this._showArtists ? c : (((d = this._shelving) == null ? void 0 : d.sections) ?? []).map(
      (r, m, p) => {
        var $;
        return l`${r.format && r.format !== (($ = p[m - 1]) == null ? void 0 : $.format) ? l`<h2 class="format-head">
                    ${r.format}
                    (${p.filter((y) => y.format === r.format).reduce((y, h) => y + h.count, 0)})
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
          (y) => l`<li
                    class="shelf-record"
                    data-key=${y.key}
                    role="button"
                    tabindex="0"
                    @click=${() => this._openRecord(y.key)}
                    @keydown=${this._openOnKey(y.key)}
                  >
                    <span class="trigram">${y.trigram ?? ""}</span>
                    <span class="what">${y.title} — ${y.artist}${this._allTogether ? l` <small>(${this._accountName(y.account_id)})</small>` : c}</span>
                    <span class="rank">${y.rank}</span>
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
    const s = this.t, o = t.families.filter((i) => i.optional), n = o.filter((i) => i.enabled).length;
    return l`
      <div class="actions">
        <button id="rayons-toggle" @click=${() => this._showRayons = !this._showRayons}>
          ${s("rayonsTitle")} (${n}/${o.length})
        </button>
      </div>
      ${this._showRayons ? l`<section id="rayons" class="rayons">
            <p><small>${s("rayonsHelp")}</small></p>
            ${o.map(
      (i) => l`<label class="rayon inline">
                <input
                  type="checkbox"
                  data-rayon=${i.id}
                  .checked=${i.enabled}
                  @change=${(d) => this._setRayon(i.id, d.target.checked)}
                />
                ${this._familyLabel(i)} <small>(${E(s("familyRecords"), i.count ?? 0, this.hass.language)})</small>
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
      (o, n) => l`<div class="family" data-family=${o.id}>
            <label class="inline">
              <input
                class="f-enabled"
                type="checkbox"
                .checked=${o.enabled}
                @change=${(i) => this._patchFamily(o.id, { enabled: i.target.checked })}
              />
              ${e("familyEnabled")}
            </label>
            <label>${e("familyName")}
              <input
                class="f-name"
                .value=${this._familyLabel(o)}
                @change=${(i) => this._renameFamily(o, i.target.value)}
              />
            </label>
            <label>${e("familyPriority")}
              <input
                class="f-priority"
                type="number"
                .value=${String(o.priority)}
                @change=${(i) => this._patchFamily(o.id, { priority: Number(i.target.value) })}
              />
            </label>
            <fieldset class="genres">
              <legend>${e("familyGenres")}</legend>
              ${t.discogs_genres.map(
        (i) => l`<label class="inline">
                  <input
                    type="checkbox"
                    class="f-genre"
                    data-genre=${i}
                    .checked=${o.genres.includes(i)}
                    @change=${(d) => this._toggleGenre(o.id, i, d.target.checked)}
                  />
                  ${this._genreName(i)}
                </label>`
      )}
            </fieldset>
            <label>${e("familyStyles")}
              <textarea
                class="f-styles"
                .value=${o.styles.join(", ")}
                @change=${(i) => this._patchFamily(o.id, {
        styles: i.target.value.split(",").map((d) => d.trim()).filter(Boolean)
      })}
              ></textarea>
            </label>
            <small>${E(e("familyRecords"), o.count ?? 0, this.hass.language)}</small>
            <div class="actions">
              <button class="f-up" ?disabled=${n === 0} @click=${() => this._moveFamily(o.id, -1)}>${e("familyUp")}</button>
              <button class="f-down" ?disabled=${n === this._draft.length - 1} @click=${() => this._moveFamily(o.id, 1)}>${e("familyDown")}</button>
              <button class="f-delete danger" @click=${() => this._draft = this._draft.filter((i) => i.id !== o.id)}>${e("familyDelete")}</button>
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
                    <select @change=${(n) => this._fileStyle(o.style, n.target.value)}>
                      <option value="">${e("familiesAddTo")}</option>
                      ${this._draft.map((n) => l`<option value=${n.id}>${this._familyLabel(n)}</option>`)}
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
    const s = (n, i) => l`
      <section>
        <h3>${e(n)}</h3>
        <ol>${i.map((d) => l`<li>${d.name} <small>(${d.plays})</small></li>`)}</ol>
      </section>
    `, o = (n, i, d) => l`<div class="figure"><dd id=${d ?? c}>${i}</dd><dt>${e(n)}</dt></div>`;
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
L.properties = {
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
  _syncing: { state: !0 },
  _error: { state: !0 }
}, L.styles = X`
    :host { display: block; padding: 16px; color: var(--primary-text-color); font-family: var(--paper-font-body1_-_font-family, sans-serif); }
    .page { max-width: 1100px; margin: 0 auto; }
    .muted { color: var(--secondary-text-color); }

    /* header and tabs: text and an underline, no filled buttons */
    header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; justify-content: space-between; }
    header h1 { margin: 0 auto 4px 0; font-size: 1.4em; font-weight: 500; }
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
    ${sE}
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
let Z = L;
customElements.get("vinyl-library-panel") || customElements.define("vinyl-library-panel", Z);
