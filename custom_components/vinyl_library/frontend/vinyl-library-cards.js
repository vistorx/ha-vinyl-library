/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const H = globalThis, J = H.ShadowRoot && (H.ShadyCSS === void 0 || H.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, G = Symbol(), et = /* @__PURE__ */ new WeakMap();
let ft = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== G) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (J && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = et.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && et.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const St = (i) => new ft(typeof i == "string" ? i : i + "", void 0, G), gt = (i, ...t) => {
  const e = i.length === 1 ? i[0] : t.reduce((s, o, n) => s + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(o) + i[n + 1], i[0]);
  return new ft(e, i, G);
}, Et = (i, t) => {
  if (J) i.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), o = H.litNonce;
    o !== void 0 && s.setAttribute("nonce", o), s.textContent = e.cssText, i.appendChild(s);
  }
}, st = J ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return St(e);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: kt, defineProperty: Ct, getOwnPropertyDescriptor: Pt, getOwnPropertyNames: Mt, getOwnPropertySymbols: Ot, getPrototypeOf: Rt } = Object, $ = globalThis, it = $.trustedTypes, Ut = it ? it.emptyScript : "", I = $.reactiveElementPolyfillSupport, C = (i, t) => i, V = { toAttribute(i, t) {
  switch (t) {
    case Boolean:
      i = i ? Ut : null;
      break;
    case Object:
    case Array:
      i = i == null ? i : JSON.stringify(i);
  }
  return i;
}, fromAttribute(i, t) {
  let e = i;
  switch (t) {
    case Boolean:
      e = i !== null;
      break;
    case Number:
      e = i === null ? null : Number(i);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(i);
      } catch {
        e = null;
      }
  }
  return e;
} }, _t = (i, t) => !kt(i, t), ot = { attribute: !0, type: String, converter: V, reflect: !1, useDefault: !1, hasChanged: _t };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), $.litPropertyMetadata ?? ($.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let A = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = ot) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), o = this.getPropertyDescriptor(t, s, e);
      o !== void 0 && Ct(this.prototype, t, o);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: o, set: n } = Pt(this.prototype, t) ?? { get() {
      return this[e];
    }, set(r) {
      this[e] = r;
    } };
    return { get: o, set(r) {
      const l = o == null ? void 0 : o.call(this);
      n == null || n.call(this, r), this.requestUpdate(t, l, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? ot;
  }
  static _$Ei() {
    if (this.hasOwnProperty(C("elementProperties"))) return;
    const t = Rt(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(C("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(C("properties"))) {
      const e = this.properties, s = [...Mt(e), ...Ot(e)];
      for (const o of s) this.createProperty(o, e[o]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [s, o] of e) this.elementProperties.set(s, o);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, s] of this.elementProperties) {
      const o = this._$Eu(e, s);
      o !== void 0 && this._$Eh.set(o, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const s = new Set(t.flat(1 / 0).reverse());
      for (const o of s) e.unshift(st(o));
    } else t !== void 0 && e.push(st(t));
    return e;
  }
  static _$Eu(t, e) {
    const s = e.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof t == "string" ? t.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var t;
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (t = this.constructor.l) == null || t.forEach((e) => e(this));
  }
  addController(t) {
    var e;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t), this.renderRoot !== void 0 && this.isConnected && ((e = t.hostConnected) == null || e.call(t));
  }
  removeController(t) {
    var e;
    (e = this._$EO) == null || e.delete(t);
  }
  _$E_() {
    const t = /* @__PURE__ */ new Map(), e = this.constructor.elementProperties;
    for (const s of e.keys()) this.hasOwnProperty(s) && (t.set(s, this[s]), delete this[s]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Et(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    var t;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (t = this._$EO) == null || t.forEach((e) => {
      var s;
      return (s = e.hostConnected) == null ? void 0 : s.call(e);
    });
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    var t;
    (t = this._$EO) == null || t.forEach((e) => {
      var s;
      return (s = e.hostDisconnected) == null ? void 0 : s.call(e);
    });
  }
  attributeChangedCallback(t, e, s) {
    this._$AK(t, s);
  }
  _$ET(t, e) {
    var n;
    const s = this.constructor.elementProperties.get(t), o = this.constructor._$Eu(t, s);
    if (o !== void 0 && s.reflect === !0) {
      const r = (((n = s.converter) == null ? void 0 : n.toAttribute) !== void 0 ? s.converter : V).toAttribute(e, s.type);
      this._$Em = t, r == null ? this.removeAttribute(o) : this.setAttribute(o, r), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var n, r;
    const s = this.constructor, o = s._$Eh.get(t);
    if (o !== void 0 && this._$Em !== o) {
      const l = s.getPropertyOptions(o), a = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((n = l.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? l.converter : V;
      this._$Em = o;
      const d = a.fromAttribute(e, l.type);
      this[o] = d ?? ((r = this._$Ej) == null ? void 0 : r.get(o)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, o = !1, n) {
    var r;
    if (t !== void 0) {
      const l = this.constructor;
      if (o === !1 && (n = this[t]), s ?? (s = l.getPropertyOptions(t)), !((s.hasChanged ?? _t)(n, e) || s.useDefault && s.reflect && n === ((r = this._$Ej) == null ? void 0 : r.get(t)) && !this.hasAttribute(l._$Eu(t, s)))) return;
      this.C(t, e, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: s, reflect: o, wrapped: n }, r) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, r ?? e ?? this[t]), n !== !0 || r !== void 0) || (this._$AL.has(t) || (this.hasUpdated || s || (e = void 0), this._$AL.set(t, e)), o === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (e) {
      Promise.reject(e);
    }
    const t = this.scheduleUpdate();
    return t != null && await t, !this.isUpdatePending;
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
      const o = this.constructor.elementProperties;
      if (o.size > 0) for (const [n, r] of o) {
        const { wrapped: l } = r, a = this[n];
        l !== !0 || this._$AL.has(n) || a === void 0 || this.C(n, void 0, r, a);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (s = this._$EO) == null || s.forEach((o) => {
        var n;
        return (n = o.hostUpdate) == null ? void 0 : n.call(o);
      }), this.update(e)) : this._$EM();
    } catch (o) {
      throw t = !1, this._$EM(), o;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    var e;
    (e = this._$EO) == null || e.forEach((s) => {
      var o;
      return (o = s.hostUpdated) == null ? void 0 : o.call(s);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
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
  shouldUpdate(t) {
    return !0;
  }
  update(t) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((e) => this._$ET(e, this[e]))), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
A.elementStyles = [], A.shadowRootOptions = { mode: "open" }, A[C("elementProperties")] = /* @__PURE__ */ new Map(), A[C("finalized")] = /* @__PURE__ */ new Map(), I == null || I({ ReactiveElement: A }), ($.reactiveElementVersions ?? ($.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const P = globalThis, nt = (i) => i, j = P.trustedTypes, rt = j ? j.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, $t = "$lit$", _ = `lit$${Math.random().toFixed(9).slice(2)}$`, yt = "?" + _, Nt = `<${yt}>`, w = document, M = () => w.createComment(""), O = (i) => i === null || typeof i != "object" && typeof i != "function", Y = Array.isArray, Ht = (i) => Y(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", W = `[ 	
\f\r]`, k = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, at = /-->/g, lt = />/g, y = RegExp(`>|${W}(?:([^\\s"'>=/]+)(${W}*=${W}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ct = /'/g, ht = /"/g, mt = /^(?:script|style|textarea|title)$/i, jt = (i) => (t, ...e) => ({ _$litType$: i, strings: t, values: e }), p = jt(1), S = Symbol.for("lit-noChange"), c = Symbol.for("lit-nothing"), dt = /* @__PURE__ */ new WeakMap(), v = w.createTreeWalker(w, 129);
function vt(i, t) {
  if (!Y(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return rt !== void 0 ? rt.createHTML(t) : t;
}
const Tt = (i, t) => {
  const e = i.length - 1, s = [];
  let o, n = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", r = k;
  for (let l = 0; l < e; l++) {
    const a = i[l];
    let d, u, h = -1, f = 0;
    for (; f < a.length && (r.lastIndex = f, u = r.exec(a), u !== null); ) f = r.lastIndex, r === k ? u[1] === "!--" ? r = at : u[1] !== void 0 ? r = lt : u[2] !== void 0 ? (mt.test(u[2]) && (o = RegExp("</" + u[2], "g")), r = y) : u[3] !== void 0 && (r = y) : r === y ? u[0] === ">" ? (r = o ?? k, h = -1) : u[1] === void 0 ? h = -2 : (h = r.lastIndex - u[2].length, d = u[1], r = u[3] === void 0 ? y : u[3] === '"' ? ht : ct) : r === ht || r === ct ? r = y : r === at || r === lt ? r = k : (r = y, o = void 0);
    const g = r === y && i[l + 1].startsWith("/>") ? " " : "";
    n += r === k ? a + Nt : h >= 0 ? (s.push(d), a.slice(0, h) + $t + a.slice(h) + _ + g) : a + _ + (h === -2 ? l : g);
  }
  return [vt(i, n + (i[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class R {
  constructor({ strings: t, _$litType$: e }, s) {
    let o;
    this.parts = [];
    let n = 0, r = 0;
    const l = t.length - 1, a = this.parts, [d, u] = Tt(t, e);
    if (this.el = R.createElement(d, s), v.currentNode = this.el.content, e === 2 || e === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (o = v.nextNode()) !== null && a.length < l; ) {
      if (o.nodeType === 1) {
        if (o.hasAttributes()) for (const h of o.getAttributeNames()) if (h.endsWith($t)) {
          const f = u[r++], g = o.getAttribute(h).split(_), N = /([.?@])?(.*)/.exec(f);
          a.push({ type: 1, index: n, name: N[2], strings: g, ctor: N[1] === "." ? Lt : N[1] === "?" ? Dt : N[1] === "@" ? It : D }), o.removeAttribute(h);
        } else h.startsWith(_) && (a.push({ type: 6, index: n }), o.removeAttribute(h));
        if (mt.test(o.tagName)) {
          const h = o.textContent.split(_), f = h.length - 1;
          if (f > 0) {
            o.textContent = j ? j.emptyScript : "";
            for (let g = 0; g < f; g++) o.append(h[g], M()), v.nextNode(), a.push({ type: 2, index: ++n });
            o.append(h[f], M());
          }
        }
      } else if (o.nodeType === 8) if (o.data === yt) a.push({ type: 2, index: n });
      else {
        let h = -1;
        for (; (h = o.data.indexOf(_, h + 1)) !== -1; ) a.push({ type: 7, index: n }), h += _.length - 1;
      }
      n++;
    }
  }
  static createElement(t, e) {
    const s = w.createElement("template");
    return s.innerHTML = t, s;
  }
}
function E(i, t, e = i, s) {
  var r, l;
  if (t === S) return t;
  let o = s !== void 0 ? (r = e._$Co) == null ? void 0 : r[s] : e._$Cl;
  const n = O(t) ? void 0 : t._$litDirective$;
  return (o == null ? void 0 : o.constructor) !== n && ((l = o == null ? void 0 : o._$AO) == null || l.call(o, !1), n === void 0 ? o = void 0 : (o = new n(i), o._$AT(i, e, s)), s !== void 0 ? (e._$Co ?? (e._$Co = []))[s] = o : e._$Cl = o), o !== void 0 && (t = E(i, o._$AS(i, t.values), o, s)), t;
}
class zt {
  constructor(t, e) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = e;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: e }, parts: s } = this._$AD, o = ((t == null ? void 0 : t.creationScope) ?? w).importNode(e, !0);
    v.currentNode = o;
    let n = v.nextNode(), r = 0, l = 0, a = s[0];
    for (; a !== void 0; ) {
      if (r === a.index) {
        let d;
        a.type === 2 ? d = new U(n, n.nextSibling, this, t) : a.type === 1 ? d = new a.ctor(n, a.name, a.strings, this, t) : a.type === 6 && (d = new Wt(n, this, t)), this._$AV.push(d), a = s[++l];
      }
      r !== (a == null ? void 0 : a.index) && (n = v.nextNode(), r++);
    }
    return v.currentNode = w, o;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
}
class U {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, s, o) {
    this.type = 2, this._$AH = c, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = s, this.options = o, this._$Cv = (o == null ? void 0 : o.isConnected) ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const e = this._$AM;
    return e !== void 0 && (t == null ? void 0 : t.nodeType) === 11 && (t = e.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, e = this) {
    t = E(this, t, e), O(t) ? t === c || t == null || t === "" ? (this._$AH !== c && this._$AR(), this._$AH = c) : t !== this._$AH && t !== S && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Ht(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== c && O(this._$AH) ? this._$AA.nextSibling.data = t : this.T(w.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var n;
    const { values: e, _$litType$: s } = t, o = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = R.createElement(vt(s.h, s.h[0]), this.options)), s);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === o) this._$AH.p(e);
    else {
      const r = new zt(o, this), l = r.u(this.options);
      r.p(e), this.T(l), this._$AH = r;
    }
  }
  _$AC(t) {
    let e = dt.get(t.strings);
    return e === void 0 && dt.set(t.strings, e = new R(t)), e;
  }
  k(t) {
    Y(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, o = 0;
    for (const n of t) o === e.length ? e.push(s = new U(this.O(M()), this.O(M()), this, this.options)) : s = e[o], s._$AI(n), o++;
    o < e.length && (this._$AR(s && s._$AB.nextSibling, o), e.length = o);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, e); t !== this._$AB; ) {
      const o = nt(t).nextSibling;
      nt(t).remove(), t = o;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
class D {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, s, o, n) {
    this.type = 1, this._$AH = c, this._$AN = void 0, this.element = t, this.name = e, this._$AM = o, this.options = n, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = c;
  }
  _$AI(t, e = this, s, o) {
    const n = this.strings;
    let r = !1;
    if (n === void 0) t = E(this, t, e, 0), r = !O(t) || t !== this._$AH && t !== S, r && (this._$AH = t);
    else {
      const l = t;
      let a, d;
      for (t = n[0], a = 0; a < n.length - 1; a++) d = E(this, l[s + a], e, a), d === S && (d = this._$AH[a]), r || (r = !O(d) || d !== this._$AH[a]), d === c ? t = c : t !== c && (t += (d ?? "") + n[a + 1]), this._$AH[a] = d;
    }
    r && !o && this.j(t);
  }
  j(t) {
    t === c ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class Lt extends D {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === c ? void 0 : t;
  }
}
class Dt extends D {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== c);
  }
}
class It extends D {
  constructor(t, e, s, o, n) {
    super(t, e, s, o, n), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = E(this, t, e, 0) ?? c) === S) return;
    const s = this._$AH, o = t === c && s !== c || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, n = t !== c && (s === c || o);
    o && this.element.removeEventListener(this.name, this, s), n && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Wt {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    E(this, t);
  }
}
const q = P.litHtmlPolyfillSupport;
q == null || q(R, U), (P.litHtmlVersions ?? (P.litHtmlVersions = [])).push("3.3.3");
const qt = (i, t, e) => {
  const s = (e == null ? void 0 : e.renderBefore) ?? t;
  let o = s._$litPart$;
  if (o === void 0) {
    const n = (e == null ? void 0 : e.renderBefore) ?? null;
    s._$litPart$ = o = new U(t.insertBefore(M(), n), n, void 0, e ?? {});
  }
  return o._$AI(i), o;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const b = globalThis;
class x extends A {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var e;
    const t = super.createRenderRoot();
    return (e = this.renderOptions).renderBefore ?? (e.renderBefore = t.firstChild), t;
  }
  update(t) {
    const e = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = qt(e, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var t;
    super.connectedCallback(), (t = this._$Do) == null || t.setConnected(!0);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this._$Do) == null || t.setConnected(!1);
  }
  render() {
    return S;
  }
}
var ut;
x._$litElement$ = !0, x.finalized = !0, (ut = b.litElementHydrateSupport) == null || ut.call(b, { LitElement: x });
const B = b.litElementPolyfillSupport;
B == null || B({ LitElement: x });
(b.litElementVersions ?? (b.litElementVersions = [])).push("4.2.2");
const Bt = "Play something", Vt = "Play something else", Ft = "Rediscover something", Kt = "Rediscover something else", Zt = "Mark as played", Jt = "Played ✓", Gt = "Never played", Yt = "Last played", Qt = "Other", Xt = "Close", te = "Plays", ee = "Label", se = "Media condition", ie = "Sleeve condition", oe = "Notes", ne = "Show the details", re = "Something went wrong.", ae = "Collection", le = "Title (optional)", ce = "Vinyl Library: Play something", he = "Vinyl Library: Rediscover something", de = "A record picked at random, to play now. Mark it as played, or ask for another one.", pe = "A record you never or rarely play, to rediscover. Shows when you last played it.", F = {
  playSomething: Bt,
  playSomethingElse: Vt,
  rediscoverSomething: Ft,
  rediscoverSomethingElse: Kt,
  markPlayed: Zt,
  played: Jt,
  neverPlayed: Gt,
  lastPlayed: Yt,
  genreNonMusic: Qt,
  close: Xt,
  plays: te,
  label: ee,
  mediaCondition: se,
  sleeveCondition: ie,
  notes: oe,
  openDetails: ne,
  error: re,
  collection: ae,
  titleOptional: le,
  nameRandom: ce,
  nameRediscovery: he,
  descRandom: de,
  descRediscovery: pe
}, pt = { zh: "zh-Hans", "zh-cn": "zh-Hans", "zh-sg": "zh-Hans", no: "nb", nn: "nb" }, ue = /* @__PURE__ */ new Set(["zh-hant", "zh-tw", "zh-hk", "zh-mo"]);
function fe(i, t) {
  if (!i) return "en";
  const e = i.trim().replace(/_/g, "-").toLowerCase();
  if (ue.has(e)) return "en";
  const s = new Map(t.map((n) => [n.toLowerCase(), n])), o = e.split("-")[0];
  for (const n of [e, pt[e], o, pt[o]]) {
    const r = n && s.get(n.toLowerCase());
    if (r) return r;
  }
  return "en";
}
function ge(i, t, e = /* @__PURE__ */ new Date()) {
  const s = (l) => new Date(l.getFullYear(), l.getMonth(), l.getDate()).getTime(), o = Math.round((s(e) - s(new Date(i))) / 864e5), n = new Intl.RelativeTimeFormat(t, { numeric: "auto" });
  if (o < 45) return n.format(-o, "day");
  const r = Math.round(o / 30.44);
  return r < 24 ? n.format(-r, "month") : n.format(-Math.round(o / 365.25), "year");
}
const bt = new Map(
  Object.entries(
    /* @__PURE__ */ Object.assign({ "../locales/cards/cs.json": () => import("./cs-D1lioqS9.js").then((i) => i.default), "../locales/cards/da.json": () => import("./da-B1h6NxiP.js").then((i) => i.default), "../locales/cards/de.json": () => import("./de-Bw4DTqgw.js").then((i) => i.default), "../locales/cards/es.json": () => import("./es-CMlKWt0S.js").then((i) => i.default), "../locales/cards/fi.json": () => import("./fi-BwGvpZyj.js").then((i) => i.default), "../locales/cards/fr.json": () => import("./fr-vzwls_bb.js").then((i) => i.default), "../locales/cards/it.json": () => import("./it-rTzctxAi.js").then((i) => i.default), "../locales/cards/ja.json": () => import("./ja-BFNoxCiF.js").then((i) => i.default), "../locales/cards/nb.json": () => import("./nb-Drb-GWri.js").then((i) => i.default), "../locales/cards/nl.json": () => import("./nl-CBjJsHVB.js").then((i) => i.default), "../locales/cards/pl.json": () => import("./pl-LyFPqC1d.js").then((i) => i.default), "../locales/cards/pt.json": () => import("./pt-CS-muqY-.js").then((i) => i.default), "../locales/cards/ru.json": () => import("./ru-CZC4KfVD.js").then((i) => i.default), "../locales/cards/sv.json": () => import("./sv-CCH_WCU_.js").then((i) => i.default), "../locales/cards/tr.json": () => import("./tr-DsNMbGiq.js").then((i) => i.default), "../locales/cards/zh-Hans.json": () => import("./zh-Hans-CTHuzZ-G.js").then((i) => i.default) })
  ).map(([i, t]) => [i.replace(/^.*\/([^/]+)\.json$/, "$1"), t])
), _e = ["en", ...bt.keys()], K = /* @__PURE__ */ new Map([["en", F]]), wt = (i) => fe(i, _e);
async function Q(i) {
  const t = wt(i);
  if (K.has(t)) return !1;
  try {
    return K.set(t, await bt.get(t)()), !0;
  } catch {
    return !1;
  }
}
function m(i) {
  const t = K.get(wt(i)) ?? F;
  return (e) => t[e] ?? F[e];
}
const $e = (i) => i === "random" ? { first: "playSomething", again: "playSomethingElse" } : { first: "rediscoverSomething", again: "rediscoverSomethingElse" }, tt = class tt extends x {
  constructor() {
    super(), this._asked = !1, this._label = (t) => {
      var s;
      const e = m((s = this._hass) == null ? void 0 : s.language);
      return t.name === "collection" ? e("collection") : e("titleOptional");
    }, this._changed = (t) => {
      const e = { ...this._config, ...t.detail.value };
      for (const s of ["collection", "title"]) e[s] || delete e[s];
      this._config = e, this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: e }, bubbles: !0, composed: !0 }));
    }, this._config = { type: "" }, this._scopes = [];
  }
  set hass(t) {
    var s;
    const e = (s = this._hass) == null ? void 0 : s.language;
    this._hass = t, this.requestUpdate(), e !== t.language && Q(t.language).then((o) => o && this.requestUpdate()), this._asked || (this._asked = !0, t.callWS({ type: "vinyl_library/scopes" }).then((o) => this._scopes = o).catch(() => this._asked = !1));
  }
  setConfig(t) {
    this._config = { ...t };
  }
  render() {
    const t = [
      {
        name: "collection",
        selector: {
          select: { mode: "dropdown", options: this._scopes.map((e) => ({ value: e.key, label: e.name })) }
        }
      },
      { name: "title", selector: { text: {} } }
    ];
    return p`<ha-form
      .hass=${this._hass}
      .data=${this._config}
      .schema=${t}
      .computeLabel=${this._label}
      @value-changed=${this._changed}
    ></ha-form>`;
  }
};
tt.properties = {
  _config: { state: !0 },
  _scopes: { state: !0 }
};
let Z = tt;
function ye(i, t = "Non-Music") {
  const e = i.shelf;
  if (!e) return c;
  const s = e.section === "Non-Music" ? t : e.section;
  return p`${e.format ? p`${e.format} · ` : c}<strong>${s}</strong> · ${e.rank} / ${e.of}${i.trigram ? p` · <span class="trigram">${i.trigram}</span>` : c}`;
}
function At(i, t, e) {
  const s = (o) => o === "Non-Music" ? e.genreNonMusic : o;
  return p`<div class="record-lines">
    <p>${i.artist} · ${i.year || e.none}</p>
    <p class="muted">${[...i.genres.map(s), ...i.styles].join(" · ")}</p>
    ${i.shelf ? p`<p class="place">${ye(i, e.genreNonMusic)}</p>` : c}
    <p
      class="last-played muted"
      title=${i.last_played ? new Date(i.last_played).toLocaleDateString(t, { dateStyle: "long" }) : ""}
    >
      ${i.last_played ? p`${e.lastPlayed} ${ge(i.last_played, t)}` : e.neverPlayed}
    </p>
  </div>`;
}
function me(i) {
  const { record: t, text: e } = i, s = (o) => {
    o.key !== "Enter" && o.key !== " " || (o.preventDefault(), i.onOpen());
  };
  return p`<div class="body">
    <div
      class="cover-frame ${i.played ? "played" : ""}"
      role="button"
      tabindex="0"
      aria-label=${e.openDetails}
      @click=${i.onOpen}
      @keydown=${s}
    >
      ${t.cover_url ? p`<img class="cover" src=${t.cover_url} alt="" />` : p`<div class="cover-empty"></div>`}
    </div>
    <div class="info">
      <h2 class="open" @click=${i.onOpen}>${t.title}</h2>
      ${At(t, i.language, e)}
    </div>
  </div>`;
}
const ve = gt`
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
`, L = class L extends x {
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
  set hass(t) {
    var s;
    const e = (s = this._hass) == null ? void 0 : s.language;
    this._hass = t, this._follow(), e !== t.language && (this.requestUpdate(), Q(t.language).then((o) => o && this.requestUpdate()));
  }
  get hass() {
    return this._hass;
  }
  setConfig(t) {
    this._config = { ...t }, this._follow();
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
    var t;
    this._generation++, (t = this._unsubscribe) == null || t.call(this), this._unsubscribe = void 0, this._following = "";
  }
  /** Follow the record of this kind and collection; once, whatever the number of hass updates. */
  _follow() {
    const t = this._hass;
    if (!t || !this.isConnected) return;
    const e = `${this.kind}|${this._config.collection ?? ""}`;
    if (e === this._following) return;
    this._stop(), this._following = e;
    const s = this._generation, o = { type: "vinyl_library/subscribe_daily", kind: this.kind, ...this._scope };
    if (!t.connection) {
      this._run(async () => {
        const n = await t.callWS({ type: "vinyl_library/daily", kind: this.kind, ...this._scope });
        s === this._generation && (this._state = n);
      });
      return;
    }
    t.connection.subscribeMessage((n) => {
      s === this._generation && (this._state = n);
    }, o).then(
      (n) => {
        s === this._generation ? this._unsubscribe = n : n();
      },
      (n) => {
        s === this._generation && (this._error = (n == null ? void 0 : n.message) ?? m(t.language)("error"));
      }
    );
  }
  async _run(t) {
    var e;
    if (!this._busy) {
      this._busy = !0, this._error = "";
      try {
        await t();
      } catch (s) {
        this._error = (s == null ? void 0 : s.message) ?? m((e = this._hass) == null ? void 0 : e.language)("error");
      } finally {
        this._busy = !1;
      }
    }
  }
  /** A modal dialog goes in the browser's top layer: no dashboard container can clip or cover it. */
  updated() {
    var e;
    const t = (e = this.shadowRoot) == null ? void 0 : e.querySelector("dialog.popin");
    !t || t.open || (typeof t.showModal == "function" ? t.showModal() : t.setAttribute("open", ""));
  }
  _text(t) {
    const e = m(t);
    return {
      openDetails: e("openDetails"),
      lastPlayed: e("lastPlayed"),
      neverPlayed: e("neverPlayed"),
      none: "—",
      genreNonMusic: e("genreNonMusic")
    };
  }
  _renderPopin(t, e) {
    const s = m(e), o = (n, r) => r ? p`<dt>${n}</dt><dd>${r}</dd>` : c;
    return p`<dialog
      class="popin"
      aria-label=${t.title}
      @cancel=${(n) => {
      n.preventDefault(), this._hide();
    }}
      @click=${(n) => {
      n.target === n.currentTarget && this._hide();
    }}
    >
      <div class="sheet">
        <button class="close" aria-label=${s("close")} @click=${this._hide}>×</button>
        ${t.cover_url ? p`<img class="big-cover" src=${t.cover_url} alt="" />` : c}
        <h2>${t.title}</h2>
        ${At(t, e, this._text(e))}
        <dl>
          ${o(s("label"), t.labels.join(", "))}
          <dt>${s("plays")}</dt><dd>${t.play_count}</dd>
          ${o(s("mediaCondition"), t.media_condition)} ${o(s("sleeveCondition"), t.sleeve_condition)}
          ${o(s("notes"), t.notes)}
        </dl>
      </div>
    </dialog>`;
  }
  render() {
    var r;
    const t = ((r = this._hass) == null ? void 0 : r.language) ?? "en", e = m(t), s = $e(this.kind), o = this._state, n = (o == null ? void 0 : o.record) ?? null;
    return p`
      <ha-card>
        ${this._config.title ? p`<h1 class="card-title">${this._config.title}</h1>` : c}
        ${n ? me({
      record: n,
      played: o.played,
      language: t,
      text: this._text(t),
      onOpen: this._show
    }) : c}
        ${this._error ? p`<p class="error">${this._error}</p>` : c}
        ${this._open && n ? this._renderPopin(n, t) : c}
        <div class="actions">
          <button id="again" class="primary" ?disabled=${this._busy} @click=${this._again}>
            ${e(n ? s.again : s.first)}
          </button>
          ${n ? p`<button id="played" class="secondary" ?disabled=${this._busy || o.played} @click=${this._markPlayed}>
                ${o.played ? e("played") : e("markPlayed")}
              </button>` : c}
        </div>
      </ha-card>
    `;
  }
};
L.properties = {
  _config: { state: !0 },
  _state: { state: !0 },
  _busy: { state: !0 },
  _error: { state: !0 },
  _open: { state: !0 }
}, L.styles = gt`
    ${ve}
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
let T = L;
class be extends T {
  get kind() {
    return "random";
  }
}
class we extends T {
  get kind() {
    return "rediscovery";
  }
}
function X(i, t) {
  customElements.get(i) || customElements.define(i, t);
}
X("vinyl-library-random-card", be);
X("vinyl-library-rediscovery-card", we);
X("vinyl-library-card-editor", Z);
const z = window;
z.customCards = z.customCards ?? [];
const Ae = [
  ["vinyl-library-random-card", "nameRandom", "descRandom"],
  ["vinyl-library-rediscovery-card", "nameRediscovery", "descRediscovery"]
], xt = () => {
  const i = m(typeof navigator > "u" ? "en" : navigator.language);
  for (const [t, e, s] of Ae) {
    const o = z.customCards.find(
      (n) => n.type === t
    );
    o ? Object.assign(o, { name: i(e), description: i(s) }) : z.customCards.push({ type: t, name: i(e), description: i(s), preview: !1 });
  }
};
xt();
typeof navigator < "u" && Q(navigator.language).then((i) => i && xt());
