/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const H = globalThis, J = H.ShadowRoot && (H.ShadyCSS === void 0 || H.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Z = Symbol(), X = /* @__PURE__ */ new WeakMap();
let pe = class {
  constructor(e, t, s) {
    if (this._$cssResult$ = !0, s !== Z) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (J && e === void 0) {
      const s = t !== void 0 && t.length === 1;
      s && (e = X.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), s && X.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const ye = (r) => new pe(typeof r == "string" ? r : r + "", void 0, Z), me = (r, ...e) => {
  const t = r.length === 1 ? r[0] : e.reduce((s, i, o) => s + ((n) => {
    if (n._$cssResult$ === !0) return n.cssText;
    if (typeof n == "number") return n;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + n + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + r[o + 1], r[0]);
  return new pe(t, r, Z);
}, ve = (r, e) => {
  if (J) r.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const s = document.createElement("style"), i = H.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = t.cssText, r.appendChild(s);
  }
}, ee = J ? (r) => r : (r) => r instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const s of e.cssRules) t += s.cssText;
  return ye(t);
})(r) : r;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: be, defineProperty: we, getOwnPropertyDescriptor: Ae, getOwnPropertyNames: xe, getOwnPropertySymbols: Se, getPrototypeOf: Ee } = Object, $ = globalThis, te = $.trustedTypes, ke = te ? te.emptyScript : "", I = $.reactiveElementPolyfillSupport, C = (r, e) => r, F = { toAttribute(r, e) {
  switch (e) {
    case Boolean:
      r = r ? ke : null;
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
} }, ue = (r, e) => !be(r, e), se = { attribute: !0, type: String, converter: F, reflect: !1, useDefault: !1, hasChanged: ue };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), $.litPropertyMetadata ?? ($.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let w = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = se) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(e, s, t);
      i !== void 0 && we(this.prototype, e, i);
    }
  }
  static getPropertyDescriptor(e, t, s) {
    const { get: i, set: o } = Ae(this.prototype, e) ?? { get() {
      return this[t];
    }, set(n) {
      this[t] = n;
    } };
    return { get: i, set(n) {
      const l = i == null ? void 0 : i.call(this);
      o == null || o.call(this, n), this.requestUpdate(e, l, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? se;
  }
  static _$Ei() {
    if (this.hasOwnProperty(C("elementProperties"))) return;
    const e = Ee(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(C("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(C("properties"))) {
      const t = this.properties, s = [...xe(t), ...Se(t)];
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
    var o;
    const s = this.constructor.elementProperties.get(e), i = this.constructor._$Eu(e, s);
    if (i !== void 0 && s.reflect === !0) {
      const n = (((o = s.converter) == null ? void 0 : o.toAttribute) !== void 0 ? s.converter : F).toAttribute(t, s.type);
      this._$Em = e, n == null ? this.removeAttribute(i) : this.setAttribute(i, n), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var o, n;
    const s = this.constructor, i = s._$Eh.get(e);
    if (i !== void 0 && this._$Em !== i) {
      const l = s.getPropertyOptions(i), a = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((o = l.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? l.converter : F;
      this._$Em = i;
      const d = a.fromAttribute(t, l.type);
      this[i] = d ?? ((n = this._$Ej) == null ? void 0 : n.get(i)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, t, s, i = !1, o) {
    var n;
    if (e !== void 0) {
      const l = this.constructor;
      if (i === !1 && (o = this[e]), s ?? (s = l.getPropertyOptions(e)), !((s.hasChanged ?? ue)(o, t) || s.useDefault && s.reflect && o === ((n = this._$Ej) == null ? void 0 : n.get(e)) && !this.hasAttribute(l._$Eu(e, s)))) return;
      this.C(e, t, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: s, reflect: i, wrapped: o }, n) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, n ?? t ?? this[e]), o !== !0 || n !== void 0) || (this._$AL.has(e) || (this.hasUpdated || s || (t = void 0), this._$AL.set(e, t)), i === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [o, n] of this._$Ep) this[o] = n;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [o, n] of i) {
        const { wrapped: l } = n, a = this[o];
        l !== !0 || this._$AL.has(o) || a === void 0 || this.C(o, void 0, n, a);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (s = this._$EO) == null || s.forEach((i) => {
        var o;
        return (o = i.hostUpdate) == null ? void 0 : o.call(i);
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
w.elementStyles = [], w.shadowRootOptions = { mode: "open" }, w[C("elementProperties")] = /* @__PURE__ */ new Map(), w[C("finalized")] = /* @__PURE__ */ new Map(), I == null || I({ ReactiveElement: w }), ($.reactiveElementVersions ?? ($.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const P = globalThis, ie = (r) => r, z = P.trustedTypes, oe = z ? z.createPolicy("lit-html", { createHTML: (r) => r }) : void 0, fe = "$lit$", g = `lit$${Math.random().toFixed(9).slice(2)}$`, _e = "?" + g, Ce = `<${_e}>`, b = document, R = () => b.createComment(""), M = (r) => r === null || typeof r != "object" && typeof r != "function", G = Array.isArray, Pe = (r) => G(r) || typeof (r == null ? void 0 : r[Symbol.iterator]) == "function", V = `[ 	
\f\r]`, k = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, re = /-->/g, ne = />/g, y = RegExp(`>|${V}(?:([^\\s"'>=/]+)(${V}*=${V}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ae = /'/g, le = /"/g, ge = /^(?:script|style|textarea|title)$/i, Re = (r) => (e, ...t) => ({ _$litType$: r, strings: e, values: t }), p = Re(1), S = Symbol.for("lit-noChange"), c = Symbol.for("lit-nothing"), ce = /* @__PURE__ */ new WeakMap(), m = b.createTreeWalker(b, 129);
function $e(r, e) {
  if (!G(r) || !r.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return oe !== void 0 ? oe.createHTML(e) : e;
}
const Me = (r, e) => {
  const t = r.length - 1, s = [];
  let i, o = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", n = k;
  for (let l = 0; l < t; l++) {
    const a = r[l];
    let d, u, h = -1, f = 0;
    for (; f < a.length && (n.lastIndex = f, u = n.exec(a), u !== null); ) f = n.lastIndex, n === k ? u[1] === "!--" ? n = re : u[1] !== void 0 ? n = ne : u[2] !== void 0 ? (ge.test(u[2]) && (i = RegExp("</" + u[2], "g")), n = y) : u[3] !== void 0 && (n = y) : n === y ? u[0] === ">" ? (n = i ?? k, h = -1) : u[1] === void 0 ? h = -2 : (h = n.lastIndex - u[2].length, d = u[1], n = u[3] === void 0 ? y : u[3] === '"' ? le : ae) : n === le || n === ae ? n = y : n === re || n === ne ? n = k : (n = y, i = void 0);
    const _ = n === y && r[l + 1].startsWith("/>") ? " " : "";
    o += n === k ? a + Ce : h >= 0 ? (s.push(d), a.slice(0, h) + fe + a.slice(h) + g + _) : a + g + (h === -2 ? l : _);
  }
  return [$e(r, o + (r[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), s];
};
class U {
  constructor({ strings: e, _$litType$: t }, s) {
    let i;
    this.parts = [];
    let o = 0, n = 0;
    const l = e.length - 1, a = this.parts, [d, u] = Me(e, t);
    if (this.el = U.createElement(d, s), m.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (i = m.nextNode()) !== null && a.length < l; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const h of i.getAttributeNames()) if (h.endsWith(fe)) {
          const f = u[n++], _ = i.getAttribute(h).split(g), O = /([.?@])?(.*)/.exec(f);
          a.push({ type: 1, index: o, name: O[2], strings: _, ctor: O[1] === "." ? Ne : O[1] === "?" ? Oe : O[1] === "@" ? Te : j }), i.removeAttribute(h);
        } else h.startsWith(g) && (a.push({ type: 6, index: o }), i.removeAttribute(h));
        if (ge.test(i.tagName)) {
          const h = i.textContent.split(g), f = h.length - 1;
          if (f > 0) {
            i.textContent = z ? z.emptyScript : "";
            for (let _ = 0; _ < f; _++) i.append(h[_], R()), m.nextNode(), a.push({ type: 2, index: ++o });
            i.append(h[f], R());
          }
        }
      } else if (i.nodeType === 8) if (i.data === _e) a.push({ type: 2, index: o });
      else {
        let h = -1;
        for (; (h = i.data.indexOf(g, h + 1)) !== -1; ) a.push({ type: 7, index: o }), h += g.length - 1;
      }
      o++;
    }
  }
  static createElement(e, t) {
    const s = b.createElement("template");
    return s.innerHTML = e, s;
  }
}
function E(r, e, t = r, s) {
  var n, l;
  if (e === S) return e;
  let i = s !== void 0 ? (n = t._$Co) == null ? void 0 : n[s] : t._$Cl;
  const o = M(e) ? void 0 : e._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== o && ((l = i == null ? void 0 : i._$AO) == null || l.call(i, !1), o === void 0 ? i = void 0 : (i = new o(r), i._$AT(r, t, s)), s !== void 0 ? (t._$Co ?? (t._$Co = []))[s] = i : t._$Cl = i), i !== void 0 && (e = E(r, i._$AS(r, e.values), i, s)), e;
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
    const { el: { content: t }, parts: s } = this._$AD, i = ((e == null ? void 0 : e.creationScope) ?? b).importNode(t, !0);
    m.currentNode = i;
    let o = m.nextNode(), n = 0, l = 0, a = s[0];
    for (; a !== void 0; ) {
      if (n === a.index) {
        let d;
        a.type === 2 ? d = new N(o, o.nextSibling, this, e) : a.type === 1 ? d = new a.ctor(o, a.name, a.strings, this, e) : a.type === 6 && (d = new He(o, this, e)), this._$AV.push(d), a = s[++l];
      }
      n !== (a == null ? void 0 : a.index) && (o = m.nextNode(), n++);
    }
    return m.currentNode = b, i;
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
    e = E(this, e, t), M(e) ? e === c || e == null || e === "" ? (this._$AH !== c && this._$AR(), this._$AH = c) : e !== this._$AH && e !== S && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Pe(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== c && M(this._$AH) ? this._$AA.nextSibling.data = e : this.T(b.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var o;
    const { values: t, _$litType$: s } = e, i = typeof s == "number" ? this._$AC(e) : (s.el === void 0 && (s.el = U.createElement($e(s.h, s.h[0]), this.options)), s);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === i) this._$AH.p(t);
    else {
      const n = new Ue(i, this), l = n.u(this.options);
      n.p(t), this.T(l), this._$AH = n;
    }
  }
  _$AC(e) {
    let t = ce.get(e.strings);
    return t === void 0 && ce.set(e.strings, t = new U(e)), t;
  }
  k(e) {
    G(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let s, i = 0;
    for (const o of e) i === t.length ? t.push(s = new N(this.O(R()), this.O(R()), this, this.options)) : s = t[i], s._$AI(o), i++;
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
class j {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, s, i, o) {
    this.type = 1, this._$AH = c, this._$AN = void 0, this.element = e, this.name = t, this._$AM = i, this.options = o, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = c;
  }
  _$AI(e, t = this, s, i) {
    const o = this.strings;
    let n = !1;
    if (o === void 0) e = E(this, e, t, 0), n = !M(e) || e !== this._$AH && e !== S, n && (this._$AH = e);
    else {
      const l = e;
      let a, d;
      for (e = o[0], a = 0; a < o.length - 1; a++) d = E(this, l[s + a], t, a), d === S && (d = this._$AH[a]), n || (n = !M(d) || d !== this._$AH[a]), d === c ? e = c : e !== c && (e += (d ?? "") + o[a + 1]), this._$AH[a] = d;
    }
    n && !i && this.j(e);
  }
  j(e) {
    e === c ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Ne extends j {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === c ? void 0 : e;
  }
}
class Oe extends j {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== c);
  }
}
class Te extends j {
  constructor(e, t, s, i, o) {
    super(e, t, s, i, o), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = E(this, e, t, 0) ?? c) === S) return;
    const s = this._$AH, i = e === c && s !== c || e.capture !== s.capture || e.once !== s.once || e.passive !== s.passive, o = e !== c && (s === c || i);
    i && this.element.removeEventListener(this.name, this, s), o && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class He {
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
W == null || W(U, N), (P.litHtmlVersions ?? (P.litHtmlVersions = [])).push("3.3.3");
const ze = (r, e, t) => {
  const s = (t == null ? void 0 : t.renderBefore) ?? e;
  let i = s._$litPart$;
  if (i === void 0) {
    const o = (t == null ? void 0 : t.renderBefore) ?? null;
    s._$litPart$ = i = new N(e.insertBefore(R(), o), o, void 0, t ?? {});
  }
  return i._$AI(r), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const v = globalThis;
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = ze(t, this.renderRoot, this.renderOptions);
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
var de;
x._$litElement$ = !0, x.finalized = !0, (de = v.litElementHydrateSupport) == null || de.call(v, { LitElement: x });
const B = v.litElementPolyfillSupport;
B == null || B({ LitElement: x });
(v.litElementVersions ?? (v.litElementVersions = [])).push("4.2.2");
const De = {
  playSomething: "Play something",
  playSomethingElse: "Play something else",
  rediscoverSomething: "Rediscover something",
  rediscoverSomethingElse: "Rediscover something else",
  markPlayed: "Mark as played",
  played: "Played ✓",
  neverPlayed: "Never played",
  lastPlayed: "Last played",
  genreNonMusic: "Other",
  close: "Close",
  plays: "Plays",
  label: "Label",
  owner: "Owner",
  mediaCondition: "Media condition",
  sleeveCondition: "Sleeve condition",
  notes: "Notes",
  openDetails: "Show the details",
  error: "Something went wrong.",
  collection: "Collection",
  titleOptional: "Title (optional)",
  nameRandom: "Vinyl Library: Play something",
  nameRediscovery: "Vinyl Library: Rediscover something",
  descRandom: "A record picked at random, to play now. Mark it as played, or ask for another one.",
  descRediscovery: "A record you never or rarely play, to rediscover. Shows when you last played it."
}, Le = {
  playSomething: "Écouter quelque chose",
  playSomethingElse: "Écouter autre chose",
  rediscoverSomething: "Redécouvrir quelque chose",
  rediscoverSomethingElse: "Redécouvrir autre chose",
  markPlayed: "Indiquer comme écouté",
  played: "Écouté ✓",
  neverPlayed: "Jamais écouté",
  lastPlayed: "Dernière écoute :",
  genreNonMusic: "Autre",
  close: "Fermer",
  plays: "Écoutes",
  label: "Label",
  owner: "Propriétaire",
  mediaCondition: "État du disque",
  sleeveCondition: "État de la pochette",
  notes: "Notes",
  openDetails: "Voir le détail",
  error: "Une erreur est survenue.",
  collection: "Collection",
  titleOptional: "Titre (facultatif)",
  nameRandom: "Vinyl Library : Écouter quelque chose",
  nameRediscovery: "Vinyl Library : Redécouvrir quelque chose",
  descRandom: "Un disque tiré au hasard, à écouter maintenant. Indiquez-le comme écouté, ou demandez-en un autre.",
  descRediscovery: "Un disque que vous n'écoutez jamais ou rarement, à redécouvrir. Montre sa dernière écoute."
};
function A(r) {
  const e = (r ?? "en").toLowerCase().startsWith("fr") ? Le : De;
  return (t) => e[t];
}
const qe = (r) => r === "random" ? { first: "playSomething", again: "playSomethingElse" } : { first: "rediscoverSomething", again: "rediscoverSomethingElse" };
function he(r, e, t = /* @__PURE__ */ new Date()) {
  const s = (l) => new Date(l.getFullYear(), l.getMonth(), l.getDate()).getTime(), i = Math.round((s(t) - s(new Date(r))) / 864e5), o = new Intl.RelativeTimeFormat(e, { numeric: "auto" });
  if (i < 45) return o.format(-i, "day");
  const n = Math.round(i / 30.44);
  return n < 24 ? o.format(-n, "month") : o.format(-Math.round(i / 365.25), "year");
}
const Q = class Q extends x {
  constructor() {
    super(), this._asked = !1, this._label = (e) => {
      var s;
      const t = A((s = this._hass) == null ? void 0 : s.language);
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
Q.properties = {
  _config: { state: !0 },
  _scopes: { state: !0 }
};
let K = Q;
const q = class q extends x {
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
    }, this._onKey = (e) => {
      e.key !== "Enter" && e.key !== " " || (e.preventDefault(), this._show());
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
        const o = await e.callWS({ type: "vinyl_library/daily", kind: this.kind, ...this._scope });
        s === this._generation && (this._state = o);
      });
      return;
    }
    e.connection.subscribeMessage((o) => {
      s === this._generation && (this._state = o);
    }, i).then(
      (o) => {
        s === this._generation ? this._unsubscribe = o : o();
      },
      (o) => {
        s === this._generation && (this._error = (o == null ? void 0 : o.message) ?? A(e.language)("error"));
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
        this._error = (s == null ? void 0 : s.message) ?? A((t = this._hass) == null ? void 0 : t.language)("error");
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
  _renderPopin(e, t) {
    const s = A(t), i = (l) => l === "Non-Music" ? s("genreNonMusic") : l, o = (l, a) => a ? p`<dt>${l}</dt><dd>${a}</dd>` : c, n = e.last_played ? p`${s("lastPlayed")} ${he(e.last_played, t)}` : s("neverPlayed");
    return p`<dialog
      class="popin"
      aria-label=${e.title}
      @cancel=${(l) => {
      l.preventDefault(), this._hide();
    }}
      @click=${(l) => {
      l.target === l.currentTarget && this._hide();
    }}
    >
      <div class="sheet">
        <button class="close" aria-label=${s("close")} @click=${this._hide}>×</button>
        ${e.cover_url ? p`<img class="big-cover" src=${e.cover_url} alt="" />` : c}
        <h2>${e.title}</h2>
        <p>${e.artist} · ${e.year || "—"}</p>
        <p class="muted">${[...e.genres.map(i), ...e.styles].join(" · ")}</p>
        ${e.shelf ? p`<p class="place">${this._place(e)}</p>` : c}
        <dl>
          ${o(s("label"), e.labels.join(", "))}
          ${o(s("owner"), e.owner)}
          <dt>${s("plays")}</dt><dd>${e.play_count} · ${n}</dd>
          ${o(s("mediaCondition"), e.media_condition)}
          ${o(s("sleeveCondition"), e.sleeve_condition)}
          ${o(s("notes"), e.notes)}
        </dl>
      </div>
    </dialog>`;
  }
  _place(e) {
    const t = e.shelf;
    return p`<strong>${t.section}</strong> · ${t.rank} / ${t.of}${e.trigram ? p` · <span class="trigram">${e.trigram}</span>` : c}`;
  }
  render() {
    var l;
    const e = ((l = this._hass) == null ? void 0 : l.language) ?? "en", t = A(e), s = qe(this.kind), i = this._state, o = (i == null ? void 0 : i.record) ?? null, n = (a) => a === "Non-Music" ? t("genreNonMusic") : a;
    return p`
      <ha-card>
        ${this._config.title ? p`<h1 class="card-title">${this._config.title}</h1>` : c}
        ${o ? p`<div class="body">
              <div
                class="cover-frame ${i.played ? "played" : ""}"
                role="button"
                tabindex="0"
                aria-label=${t("openDetails")}
                @click=${this._show}
                @keydown=${this._onKey}
              >
                ${o.cover_url ? p`<img class="cover" src=${o.cover_url} alt="" />` : p`<div class="cover-empty"></div>`}
              </div>
              <div class="info">
                <h2 class="open" @click=${this._show}>${o.title}</h2>
                <p>${o.artist} · ${o.year || "—"}</p>
                <p class="muted">${[...o.genres.map(n), ...o.styles].join(" · ")}</p>
                ${o.shelf ? p`<p class="place" title=${o.shelf.section}>
                      <strong>${o.shelf.section}</strong> · ${o.shelf.rank} / ${o.shelf.of}${o.trigram ? p` · <span class="trigram">${o.trigram}</span>` : c}
                    </p>` : c}
                ${this.kind === "rediscovery" ? p`<p
                      class="last-played muted"
                      title=${o.last_played ? new Date(o.last_played).toLocaleDateString(e, { dateStyle: "long" }) : ""}
                    >
                      ${o.last_played ? p`${t("lastPlayed")} ${he(o.last_played, e)}` : t("neverPlayed")}
                    </p>` : c}
                <p class="muted owner">${o.owner}</p>
              </div>
            </div>` : c}
        ${this._error ? p`<p class="error">${this._error}</p>` : c}
        ${this._open && o ? this._renderPopin(o, e) : c}
        <div class="actions">
          ${o ? p`<button id="played" class=${i.played ? "done" : "primary"} ?disabled=${this._busy || i.played} @click=${this._markPlayed}>
                ${i.played ? t("played") : t("markPlayed")}
              </button>` : c}
          <button id="again" class=${o ? "" : "primary"} ?disabled=${this._busy} @click=${this._again}>
            ${t(o ? s.again : s.first)}
          </button>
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
}, q.styles = me`
    ha-card { display: block; padding: 16px; }
    .card-title { margin: 0 0 12px; font-size: 1.2em; font-weight: 500; }
    .body { display: flex; gap: 16px; align-items: flex-start; }
    .cover-frame { flex: 0 0 38%; max-width: 220px; aspect-ratio: 1; border-radius: 10px; border: 4px solid transparent; box-sizing: border-box; overflow: hidden; background: var(--secondary-background-color, #eee); transition: border-color 0.3s; }
    .cover-frame.played { border-color: var(--success-color, #43a047); }
    img.cover, .cover-empty { display: block; width: 100%; height: 100%; object-fit: cover; }
    .cover-frame { cursor: pointer; }
    .cover-frame:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .info h2.open { cursor: pointer; }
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
    .info { min-width: 0; flex: 1; }
    .info h2 { margin: 0 0 4px; font-size: 1.25em; font-weight: 500; overflow-wrap: anywhere; }
    .info p { margin: 2px 0; overflow-wrap: anywhere; }
    .muted { color: var(--secondary-text-color); font-size: 0.9em; }
    .place { margin-top: 8px; padding: 4px 10px; display: inline-block; border-radius: 999px; background: var(--secondary-background-color, #eee); }
    .trigram { font-family: monospace; font-weight: 600; letter-spacing: 0.05em; }
    .error { color: var(--error-color, #b00020); margin: 8px 0 0; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
    button { flex: 1 1 140px; font: inherit; padding: 10px 14px; border-radius: 10px; border: 1px solid var(--divider-color, #ccc); background: var(--card-background-color, #fff); color: inherit; cursor: pointer; }
    button.primary { background: var(--primary-color); color: var(--text-primary-color, #fff); border-color: var(--primary-color); }
    button:disabled { opacity: 0.6; cursor: default; }
    button.done { background: var(--success-color, #43a047); border-color: var(--success-color, #43a047); color: #fff; opacity: 1; }
    @media (max-width: 420px) { .body { flex-direction: column; } .cover-frame { flex-basis: auto; width: 70%; max-width: none; align-self: center; } }
  `;
let D = q;
class je extends D {
  get kind() {
    return "random";
  }
}
class Ie extends D {
  get kind() {
    return "rediscovery";
  }
}
function Y(r, e) {
  customElements.get(r) || customElements.define(r, e);
}
Y("vinyl-library-random-card", je);
Y("vinyl-library-rediscovery-card", Ie);
Y("vinyl-library-card-editor", K);
const T = A(typeof navigator > "u" ? "en" : navigator.language), L = window;
L.customCards = L.customCards ?? [];
for (const [r, e, t] of [
  ["vinyl-library-random-card", T("nameRandom"), T("descRandom")],
  ["vinyl-library-rediscovery-card", T("nameRediscovery"), T("descRediscovery")]
])
  L.customCards.some((s) => s.type === r) || L.customCards.push({ type: r, name: e, description: t, preview: !1 });
