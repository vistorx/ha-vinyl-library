/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const T = globalThis, Z = T.ShadowRoot && (T.ShadyCSS === void 0 || T.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, G = Symbol(), ee = /* @__PURE__ */ new WeakMap();
let ue = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== G) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (Z && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = ee.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && ee.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const be = (o) => new ue(typeof o == "string" ? o : o + "", void 0, G), fe = (o, ...e) => {
  const t = o.length === 1 ? o[0] : e.reduce((s, i, n) => s + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + o[n + 1], o[0]);
  return new ue(t, o, G);
}, Ae = (o, e) => {
  if (Z) o.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), i = T.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = t.cssText, o.appendChild(s);
  }
}, te = Z ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return be(t);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: we, defineProperty: xe, getOwnPropertyDescriptor: Se, getOwnPropertyNames: Ee, getOwnPropertySymbols: Ce, getPrototypeOf: ke } = Object, g = globalThis, se = g.trustedTypes, Pe = se ? se.emptyScript : "", I = g.reactiveElementPolyfillSupport, k = (o, e) => o, J = { toAttribute(o, e) {
  switch (e) {
    case Boolean:
      o = o ? Pe : null;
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
} }, _e = (o, e) => !we(o, e), ie = { attribute: !0, type: String, converter: J, reflect: !1, useDefault: !1, hasChanged: _e };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), g.litPropertyMetadata ?? (g.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let w = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = ie) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(e, s, t);
      i !== void 0 && xe(this.prototype, e, i);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: i, set: n } = Se(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: i, set(r) {
      const l = i == null ? void 0 : i.call(this);
      n == null || n.call(this, r), this.requestUpdate(e, l, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? ie;
  }
  static _$Ei() {
    if (this.hasOwnProperty(k("elementProperties"))) return;
    const e = ke(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(k("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(k("properties"))) {
      const t = this.properties, s = [...Ee(t), ...Ce(t)];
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
      for (const i of s) t.unshift(te(i));
    } else e !== void 0 && t.push(te(e));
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
    return Ae(e, this.constructor.elementStyles), e;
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
    const s = this.constructor.elementProperties.get(e), i = this.constructor._$Eu(e, s);
    if (i !== void 0 && s.reflect === !0) {
      const r = (((n = s.converter) == null ? void 0 : n.toAttribute) !== void 0 ? s.converter : J).toAttribute(t, s.type);
      this._$Em = e, r == null ? this.removeAttribute(i) : this.setAttribute(i, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var n, r;
    const s = this.constructor, i = s._$Eh.get(e);
    if (i !== void 0 && this._$Em !== i) {
      const l = s.getPropertyOptions(i), a = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((n = l.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? l.converter : J;
      this._$Em = i;
      const d = a.fromAttribute(t, l.type);
      this[i] = d ?? ((r = this._$Ej) == null ? void 0 : r.get(i)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, i = !1, n) {
    var r;
    if (e !== void 0) {
      const l = this.constructor;
      if (i === !1 && (n = this[e]), s ?? (s = l.getPropertyOptions(e)), !((s.hasChanged ?? _e)(n, t) || s.useDefault && s.reflect && n === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(l._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: i, wrapped: n }, r) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), n !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), i === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [n, r] of this._$Ep) this[n] = r;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [n, r] of i) {
        const { wrapped: l } = r, a = this[n];
        l !== !0 || this._$AL.has(n) || a === void 0 || this.C(n, void 0, r, a);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((i) => {
        var n;
        return (n = i.hostUpdate) == null ? void 0 : n.call(i);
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
w.elementStyles = [], w.shadowRootOptions = { mode: "open" }, w[k("elementProperties")] = /* @__PURE__ */ new Map(), w[k("finalized")] = /* @__PURE__ */ new Map(), I == null || I({ ReactiveElement: w }), (g.reactiveElementVersions ?? (g.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const P = globalThis, oe = (o) => o, z = P.trustedTypes, ne = z ? z.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, $e = "$lit$", $ = `lit$${Math.random().toFixed(9).slice(2)}$`, ge = "?" + $, Re = `<${ge}>`, A = document, R = () => A.createComment(""), M = (o) => o === null || typeof o != "object" && typeof o != "function", Y = Array.isArray, Me = (o) => Y(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", V = `[ 	
\f\r]`, C = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, re = /-->/g, ae = />/g, y = RegExp(`>|${V}(?:([^\\s"'>=/]+)(${V}*=${V}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), le = /'/g, ce = /"/g, ye = /^(?:script|style|textarea|title)$/i, Oe = (o) => (e, ...t) => ({ _$litType$: o, strings: e, values: t }), p = Oe(1), S = Symbol.for("lit-noChange"), c = Symbol.for("lit-nothing"), he = /* @__PURE__ */ new WeakMap(), v = A.createTreeWalker(A, 129);
function me(o, e) {
  if (!Y(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ne !== void 0 ? ne.createHTML(e) : e;
}
const Ne = (o, e) => {
  const t = o.length - 1, s = [];
  let i, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = C;
  for (let l = 0; l < t; l++) {
    const a = o[l];
    let d, u, h = -1, f = 0;
    for (; f < a.length && (r.lastIndex = f, u = r.exec(a), u !== null); ) f = r.lastIndex, r === C ? u[1] === "!--" ? r = re : u[1] !== void 0 ? r = ae : u[2] !== void 0 ? (ye.test(u[2]) && (i = RegExp("</" + u[2], "g")), r = y) : u[3] !== void 0 && (r = y) : r === y ? u[0] === ">" ? (r = i ?? C, h = -1) : u[1] === void 0 ? h = -2 : (h = r.lastIndex - u[2].length, d = u[1], r = u[3] === void 0 ? y : u[3] === '"' ? ce : le) : r === ce || r === le ? r = y : r === re || r === ae ? r = C : (r = y, i = void 0);
    const _ = r === y && o[l + 1].startsWith("/>") ? " " : "";
    n += r === C ? a + Re : h >= 0 ? (s.push(d), a.slice(0, h) + $e + a.slice(h) + $ + _) : a + $ + (h === -2 ? l : _);
  }
  return [me(o, n + (o[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class O {
  constructor({ strings: e, _$litType$: t }, s) {
    let i;
    this.parts = [];
    let n = 0, r = 0;
    const l = e.length - 1, a = this.parts, [d, u] = Ne(e, t);
    if (this.el = O.createElement(d, s), v.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (i = v.nextNode()) !== null && a.length < l; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const h of i.getAttributeNames()) if (h.endsWith($e)) {
          const f = u[r++], _ = i.getAttribute(h).split($), U = /([.?@])?(.*)/.exec(f);
          a.push({ type: 1, index: n, name: U[2], strings: _, ctor: U[1] === "." ? He : U[1] === "?" ? Te : U[1] === "@" ? ze : j }), i.removeAttribute(h);
        } else h.startsWith($) && (a.push({ type: 6, index: n }), i.removeAttribute(h));
        if (ye.test(i.tagName)) {
          const h = i.textContent.split($), f = h.length - 1;
          if (f > 0) {
            i.textContent = z ? z.emptyScript : "";
            for (let _ = 0; _ < f; _++) i.append(h[_], R()), v.nextNode(), a.push({ type: 2, index: ++n });
            i.append(h[f], R());
          }
        }
      } else if (i.nodeType === 8) if (i.data === ge) a.push({ type: 2, index: n });
      else {
        let h = -1;
        for (; (h = i.data.indexOf($, h + 1)) !== -1; ) a.push({ type: 7, index: n }), h += $.length - 1;
      }
      n++;
    }
  }
  static createElement(e, t) {
    const s = A.createElement("template");
    return s.innerHTML = e, s;
  }
}
function E(o, e, t = o, s) {
  var r, l;
  if (e === S) return e;
  let i = s !== void 0 ? (r = t._$Co) == null ? void 0 : r[s] : t._$Cl;
  const n = M(e) ? void 0 : e._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== n && ((l = i == null ? void 0 : i._$AO) == null || l.call(i, !1), n === void 0 ? i = void 0 : (i = new n(o), i._$AT(o, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = i : t._$Cl = i), i !== void 0 && (e = E(o, i._$AS(o, e.values), i, s)), e;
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
    const { el: { content: t }, parts: s } = this._$AD, i = ((e == null ? void 0 : e.creationScope) ?? A).importNode(t, !0);
    v.currentNode = i;
    let n = v.nextNode(), r = 0, l = 0, a = s[0];
    for (; a !== void 0; ) {
      if (r === a.index) {
        let d;
        a.type === 2 ? d = new N(n, n.nextSibling, this, e) : a.type === 1 ? d = new a.ctor(n, a.name, a.strings, this, e) : a.type === 6 && (d = new Le(n, this, e)), this._$AV.push(d), a = s[++l];
      }
      r !== (a == null ? void 0 : a.index) && (n = v.nextNode(), r++);
    }
    return v.currentNode = A, i;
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
    e = E(this, e, t), M(e) ? e === c || e == null || e === "" ? (this._$AH !== c && this._$AR(), this._$AH = c) : e !== this._$AH && e !== S && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Me(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== c && M(this._$AH) ? this._$AA.nextSibling.data = e : this.T(A.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: t, _$litType$: s } = e, i = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = O.createElement(me(s.h, s.h[0]), this.options)), s);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === i) this._$AH.p(t);
    else {
      const r = new Ue(i, this), l = r.u(this.options);
      r.p(t), this.T(l), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = he.get(e.strings);
    return t === void 0 && he.set(e.strings, t = new O(e)), t;
  }
  k(e) {
    Y(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, i = 0;
    for (const n of e) i === t.length ? t.push(s = new N(this.O(R()), this.O(R()), this, this.options)) : s = t[i], s._$AI(n), i++;
    i < t.length && (this._$AR(s && s._$AB.nextSibling, i), t.length = i);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, t); e !== this._$AB; ) {
      const i = oe(e).nextSibling;
      oe(e).remove(), e = i;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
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
    this.type = 1, this._$AH = c, this._$AN = void 0, this.element = e, this.name = t, this._$AM = i, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = c;
  }
  _$AI(e, t = this, s, i) {
    const n = this.strings;
    let r = !1;
    if (n === void 0) e = E(this, e, t, 0), r = !M(e) || e !== this._$AH && e !== S, r && (this._$AH = e);
    else {
      const l = e;
      let a, d;
      for (e = n[0], a = 0; a < n.length - 1; a++) d = E(this, l[s + a], t, a), d === S && (d = this._$AH[a]), r || (r = !M(d) || d !== this._$AH[a]), d === c ? e = c : e !== c && (e += (d ?? "") + n[a + 1]), this._$AH[a] = d;
    }
    r && !i && this.j(e);
  }
  j(e) {
    e === c ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class He extends j {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === c ? void 0 : e;
  }
}
class Te extends j {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== c);
  }
}
class ze extends j {
  constructor(e, t, s, i, n) {
    super(e, t, s, i, n), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = E(this, e, t, 0) ?? c) === S) return;
    const s = this._$AH, i = e === c && s !== c || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, n = e !== c && (s === c || i);
    i && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Le {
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
const W = P.litHtmlPolyfillSupport;
W == null || W(O, N), (P.litHtmlVersions ?? (P.litHtmlVersions = [])).push("3.3.3");
const De = (o, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let i = s._$litPart$;
  if (i === void 0) {
    const n = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = i = new N(e.insertBefore(R(), n), n, void 0, t ?? {});
  }
  return i._$AI(o), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const b = globalThis;
class x extends w {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = De(t, this.renderRoot, this.renderOptions);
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
    return S;
  }
}
var pe;
x._$litElement$ = !0, x.finalized = !0, (pe = b.litElementHydrateSupport) == null || pe.call(b, { LitElement: x });
const B = b.litElementPolyfillSupport;
B == null || B({ LitElement: x });
(b.litElementVersions ?? (b.litElementVersions = [])).push("4.2.2");
const de = { zh: "zh-Hans", "zh-cn": "zh-Hans", "zh-sg": "zh-Hans", no: "nb", nn: "nb" }, qe = /* @__PURE__ */ new Set(["zh-hant", "zh-tw", "zh-hk", "zh-mo"]);
function je(o, e) {
  if (!o) return "en";
  const t = o.trim().replace(/_/g, "-").toLowerCase();
  if (qe.has(t)) return "en";
  const s = new Map(e.map((n) => [n.toLowerCase(), n])), i = t.split("-")[0];
  for (const n of [t, de[t], i, de[i]]) {
    const r = n && s.get(n.toLowerCase());
    if (r) return r;
  }
  return "en";
}
const Ie = "Play something", Ve = "Play something else", We = "Rediscover something", Be = "Rediscover something else", Fe = "Mark as played", Je = "Played ✓", Ke = "Never played", Ze = "Last played", Ge = "Other", Ye = "Close", Qe = "Plays", Xe = "Label", et = "Media condition", tt = "Sleeve condition", st = "Notes", it = "Show the details", ot = "Something went wrong.", nt = "Collection", rt = "Title (optional)", at = "Vinyl Library: Play something", lt = "Vinyl Library: Rediscover something", ct = "A record picked at random, to play now. Mark it as played, or ask for another one.", ht = "A record you never or rarely play, to rediscover. Shows when you last played it.", dt = {
  playSomething: Ie,
  playSomethingElse: Ve,
  rediscoverSomething: We,
  rediscoverSomethingElse: Be,
  markPlayed: Fe,
  played: Je,
  neverPlayed: Ke,
  lastPlayed: Ze,
  genreNonMusic: Ge,
  close: Ye,
  plays: Qe,
  label: Xe,
  mediaCondition: et,
  sleeveCondition: tt,
  notes: st,
  openDetails: it,
  error: ot,
  collection: nt,
  titleOptional: rt,
  nameRandom: at,
  nameRediscovery: lt,
  descRandom: ct,
  descRediscovery: ht
}, pt = "Écouter quelque chose", ut = "Écouter autre chose", ft = "Redécouvrir quelque chose", _t = "Redécouvrir autre chose", $t = "Indiquer comme écouté", gt = "Écouté ✓", yt = "Jamais écouté", mt = "Dernière écoute :", vt = "Autre", bt = "Fermer", At = "Écoutes", wt = "Label", xt = "État du disque", St = "État de la pochette", Et = "Notes", Ct = "Voir le détail", kt = "Une erreur est survenue.", Pt = "Collection", Rt = "Titre (facultatif)", Mt = "Vinyl Library : Écouter quelque chose", Ot = "Vinyl Library : Redécouvrir quelque chose", Nt = "Un disque tiré au hasard, à écouter maintenant. Indiquez-le comme écouté, ou demandez-en un autre.", Ut = "Un disque que vous n'écoutez jamais ou rarement, à redécouvrir. Montre sa dernière écoute.", Ht = {
  playSomething: pt,
  playSomethingElse: ut,
  rediscoverSomething: ft,
  rediscoverSomethingElse: _t,
  markPlayed: $t,
  played: gt,
  neverPlayed: yt,
  lastPlayed: mt,
  genreNonMusic: vt,
  close: bt,
  plays: At,
  label: wt,
  mediaCondition: xt,
  sleeveCondition: St,
  notes: Et,
  openDetails: Ct,
  error: kt,
  collection: Pt,
  titleOptional: Rt,
  nameRandom: Mt,
  nameRediscovery: Ot,
  descRandom: Nt,
  descRediscovery: Ut
}, F = { en: dt, fr: Ht };
function Tt(o, e, t = /* @__PURE__ */ new Date()) {
  const s = (l) => new Date(l.getFullYear(), l.getMonth(), l.getDate()).getTime(), i = Math.round((s(t) - s(new Date(o))) / 864e5), n = new Intl.RelativeTimeFormat(e, { numeric: "auto" });
  if (i < 45) return n.format(-i, "day");
  const r = Math.round(i / 30.44);
  return r < 24 ? n.format(-r, "month") : n.format(-Math.round(i / 365.25), "year");
}
function m(o) {
  const e = F[je(o, Object.keys(F))];
  return (t) => e[t] ?? F.en[t];
}
const zt = (o) => o === "random" ? { first: "playSomething", again: "playSomethingElse" } : { first: "rediscoverSomething", again: "rediscoverSomethingElse" }, X = class X extends x {
  constructor() {
    super(), this._asked = !1, this._label = (e) => {
      var s;
      const t = m((s = this._hass) == null ? void 0 : s.language);
      return e.name === "collection" ? t("collection") : t("titleOptional");
    }, this._changed = (e) => {
      const t = { ...this._config, ...e.detail.value };
      for (const s of ["collection", "title"]) t[s] || delete t[s];
      this._config = t, this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: t }, bubbles: !0, composed: !0 }));
    }, this._config = { type: "" }, this._scopes = [];
  }
  set hass(e) {
    this._hass = e, this.requestUpdate(), this._asked || (this._asked = !0, e.callWS({ type: "vinyl_library/scopes" }).then((t) => this._scopes = t).catch(() => this._asked = !1));
  }
  setConfig(e) {
    this._config = { ...e };
  }
  render() {
    const e = [
      {
        name: "collection",
        selector: {
          select: { mode: "dropdown", options: this._scopes.map((t) => ({ value: t.key, label: t.name })) }
        }
      },
      { name: "title", selector: { text: {} } }
    ];
    return p`<ha-form
      .hass=${this._hass}
      .data=${this._config}
      .schema=${e}
      .computeLabel=${this._label}
      @value-changed=${this._changed}
    ></ha-form>`;
  }
};
X.properties = {
  _config: { state: !0 },
  _scopes: { state: !0 }
};
let K = X;
function Lt(o, e = "Non-Music") {
  const t = o.shelf;
  if (!t) return c;
  const s = t.section === "Non-Music" ? e : t.section;
  return p`${t.format ? p`${t.format} · ` : c}<strong>${s}</strong> · ${t.rank} / ${t.of}${o.trigram ? p` · <span class="trigram">${o.trigram}</span>` : c}`;
}
function ve(o, e, t) {
  const s = (i) => i === "Non-Music" ? t.genreNonMusic : i;
  return p`<div class="record-lines">
    <p>${o.artist} · ${o.year || t.none}</p>
    <p class="muted">${[...o.genres.map(s), ...o.styles].join(" · ")}</p>
    ${o.shelf ? p`<p class="place">${Lt(o, t.genreNonMusic)}</p>` : c}
    <p
      class="last-played muted"
      title=${o.last_played ? new Date(o.last_played).toLocaleDateString(e, { dateStyle: "long" }) : ""}
    >
      ${o.last_played ? p`${t.lastPlayed} ${Tt(o.last_played, e)}` : t.neverPlayed}
    </p>
  </div>`;
}
function Dt(o) {
  const { record: e, text: t } = o, s = (i) => {
    i.key !== "Enter" && i.key !== " " || (i.preventDefault(), o.onOpen());
  };
  return p`<div class="body">
    <div
      class="cover-frame ${o.played ? "played" : ""}"
      role="button"
      tabindex="0"
      aria-label=${t.openDetails}
      @click=${o.onOpen}
      @keydown=${s}
    >
      ${e.cover_url ? p`<img class="cover" src=${e.cover_url} alt="" />` : p`<div class="cover-empty"></div>`}
    </div>
    <div class="info">
      <h2 class="open" @click=${o.onOpen}>${e.title}</h2>
      ${ve(e, o.language, t)}
    </div>
  </div>`;
}
const qt = fe`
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
`, q = class q extends x {
  constructor() {
    super(), this._following = "", this._generation = 0, this._again = () => this._run(async () => {
      this._state = await this._hass.callWS({
        type: "vinyl_library/daily_pick",
        kind: this.kind,
        ...this._scope
      });
    }), this._show = () => {
      this._open = !0;
    }, this._hide = () => {
      this._open = !1;
    }, this._markPlayed = () => this._run(async () => {
      this._state = await this._hass.callWS({
        type: "vinyl_library/daily_played",
        kind: this.kind,
        ...this._scope
      });
    }), this._config = { type: "" }, this._state = null, this._busy = !1, this._error = "", this._open = !1;
  }
  set hass(e) {
    var s;
    const t = (s = this._hass) == null ? void 0 : s.language;
    this._hass = e, this._follow(), t !== e.language && this.requestUpdate();
  }
  get hass() {
    return this._hass;
  }
  setConfig(e) {
    this._config = { ...e }, this._follow();
  }
  getCardSize() {
    return 6;
  }
  getGridOptions() {
    return { columns: 6, rows: "auto", min_columns: 3 };
  }
  static getStubConfig() {
    return {};
  }
  static getConfigElement() {
    return document.createElement("vinyl-library-card-editor");
  }
  connectedCallback() {
    super.connectedCallback(), this._follow();
  }
  disconnectedCallback() {
    this._stop(), super.disconnectedCallback();
  }
  get _scope() {
    return this._config.collection ? { scope: this._config.collection } : {};
  }
  _stop() {
    var e;
    this._generation++, (e = this._unsubscribe) == null || e.call(this), this._unsubscribe = void 0, this._following = "";
  }
  /** Follow the record of this kind and collection; once, whatever the number of hass updates. */
  _follow() {
    const e = this._hass;
    if (!e || !this.isConnected) return;
    const t = `${this.kind}|${this._config.collection ?? ""}`;
    if (t === this._following) return;
    this._stop(), this._following = t;
    const s = this._generation, i = { type: "vinyl_library/subscribe_daily", kind: this.kind, ...this._scope };
    if (!e.connection) {
      this._run(async () => {
        const n = await e.callWS({ type: "vinyl_library/daily", kind: this.kind, ...this._scope });
        s === this._generation && (this._state = n);
      });
      return;
    }
    e.connection.subscribeMessage((n) => {
      s === this._generation && (this._state = n);
    }, i).then(
      (n) => {
        s === this._generation ? this._unsubscribe = n : n();
      },
      (n) => {
        s === this._generation && (this._error = (n == null ? void 0 : n.message) ?? m(e.language)("error"));
      }
    );
  }
  async _run(e) {
    var t;
    if (!this._busy) {
      this._busy = !0, this._error = "";
      try {
        await e();
      } catch (s) {
        this._error = (s == null ? void 0 : s.message) ?? m((t = this._hass) == null ? void 0 : t.language)("error");
      } finally {
        this._busy = !1;
      }
    }
  }
  /** A modal dialog goes in the browser's top layer: no dashboard container can clip or cover it. */
  updated() {
    var t;
    const e = (t = this.shadowRoot) == null ? void 0 : t.querySelector("dialog.popin");
    !e || e.open || (typeof e.showModal == "function" ? e.showModal() : e.setAttribute("open", ""));
  }
  _text(e) {
    const t = m(e);
    return {
      openDetails: t("openDetails"),
      lastPlayed: t("lastPlayed"),
      neverPlayed: t("neverPlayed"),
      none: "—",
      genreNonMusic: t("genreNonMusic")
    };
  }
  _renderPopin(e, t) {
    const s = m(t), i = (n, r) => r ? p`<dt>${n}</dt><dd>${r}</dd>` : c;
    return p`<dialog
      class="popin"
      aria-label=${e.title}
      @cancel=${(n) => {
      n.preventDefault(), this._hide();
    }}
      @click=${(n) => {
      n.target === n.currentTarget && this._hide();
    }}
    >
      <div class="sheet">
        <button class="close" aria-label=${s("close")} @click=${this._hide}>×</button>
        ${e.cover_url ? p`<img class="big-cover" src=${e.cover_url} alt="" />` : c}
        <h2>${e.title}</h2>
        ${ve(e, t, this._text(t))}
        <dl>
          ${i(s("label"), e.labels.join(", "))}
          <dt>${s("plays")}</dt><dd>${e.play_count}</dd>
          ${i(s("mediaCondition"), e.media_condition)} ${i(s("sleeveCondition"), e.sleeve_condition)}
          ${i(s("notes"), e.notes)}
        </dl>
      </div>
    </dialog>`;
  }
  render() {
    var r;
    const e = ((r = this._hass) == null ? void 0 : r.language) ?? "en", t = m(e), s = zt(this.kind), i = this._state, n = (i == null ? void 0 : i.record) ?? null;
    return p`
      <ha-card>
        ${this._config.title ? p`<h1 class="card-title">${this._config.title}</h1>` : c}
        ${n ? Dt({
      record: n,
      played: i.played,
      language: e,
      text: this._text(e),
      onOpen: this._show
    }) : c}
        ${this._error ? p`<p class="error">${this._error}</p>` : c}
        ${this._open && n ? this._renderPopin(n, e) : c}
        <div class="actions">
          <button id="again" class="primary" ?disabled=${this._busy} @click=${this._again}>
            ${t(n ? s.again : s.first)}
          </button>
          ${n ? p`<button id="played" class="secondary" ?disabled=${this._busy || i.played} @click=${this._markPlayed}>
                ${i.played ? t("played") : t("markPlayed")}
              </button>` : c}
        </div>
      </ha-card>
    `;
  }
};
q.properties = {
  _config: { state: !0 },
  _state: { state: !0 },
  _busy: { state: !0 },
  _error: { state: !0 },
  _open: { state: !0 }
}, q.styles = fe`
    ${qt}
    ha-card { display: block; padding: 16px; }
    .card-title { margin: 0 0 12px; font-size: 1.2em; font-weight: 500; }
    dialog.popin { padding: 0; border: none; border-radius: 16px; width: min(92vw, 440px); max-height: 90vh; overflow: auto; background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121); box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4); }
    dialog.popin::backdrop { background: rgba(0, 0, 0, 0.6); }
    .sheet { position: relative; padding: 16px 20px 20px; }
    .sheet img.big-cover { display: block; width: 100%; height: auto; border-radius: 10px; margin-bottom: 12px; }
    .sheet h2 { margin: 0 0 4px; font-size: 1.3em; font-weight: 500; overflow-wrap: anywhere; }
    .sheet p { margin: 2px 0; overflow-wrap: anywhere; }
    .sheet dl { display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; margin: 14px 0 0; }
    .sheet dt { color: var(--secondary-text-color); }
    .sheet dd { margin: 0; overflow-wrap: anywhere; white-space: pre-line; }
    button.close { position: absolute; top: 10px; right: 10px; z-index: 1; flex: none; width: 36px; height: 36px; padding: 0; border-radius: 50%; font-size: 1.4em; line-height: 1; background: var(--card-background-color, #fff); box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4); }
    .error { color: var(--error-color, #b00020); margin: 8px 0 0; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
    button { flex: 1 1 140px; font: inherit; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; cursor: pointer; }
    button.primary { background: var(--primary-color); color: var(--text-primary-color, #fff); border-color: var(--primary-color); }
    button:disabled { opacity: 0.6; cursor: default; }
    button.secondary { background: transparent; color: var(--primary-text-color); border-color: var(--divider-color, #727272); }
    button.secondary:disabled { opacity: 0.7; }
  `;
let L = q;
class jt extends L {
  get kind() {
    return "random";
  }
}
class It extends L {
  get kind() {
    return "rediscovery";
  }
}
function Q(o, e) {
  customElements.get(o) || customElements.define(o, e);
}
Q("vinyl-library-random-card", jt);
Q("vinyl-library-rediscovery-card", It);
Q("vinyl-library-card-editor", K);
const H = m(typeof navigator > "u" ? "en" : navigator.language), D = window;
D.customCards = D.customCards ?? [];
for (const [o, e, t] of [
  ["vinyl-library-random-card", H("nameRandom"), H("descRandom")],
  ["vinyl-library-rediscovery-card", H("nameRediscovery"), H("descRediscovery")]
])
  D.customCards.some((s) => s.type === o) || D.customCards.push({ type: o, name: e, description: t, preview: !1 });
