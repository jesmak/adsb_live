/*! adsb-receiver-card 2.0.1 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t3, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t3, this.t = e5;
  }
  get styleSheet() {
    let t3 = this.o;
    const s4 = this.t;
    if (e && void 0 === t3) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t3 = o.get(s4)), void 0 === t3 && ((this.o = t3 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t3));
    }
    return t3;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t3) => new n("string" == typeof t3 ? t3 : t3 + "", void 0, s);
var i = (t3, ...e5) => {
  const o6 = 1 === t3.length ? t3[0] : e5.reduce((e6, s4, o7) => e6 + ((t4) => {
    if (true === t4._$cssResult$) return t4.cssText;
    if ("number" == typeof t4) return t4;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t4 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t3[o7 + 1], t3[0]);
  return new n(o6, t3, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t3) => t3 instanceof CSSStyleSheet ? t3 : t3.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t3) => t3 : (t3) => t3 instanceof CSSStyleSheet ? ((t4) => {
  let e5 = "";
  for (const s4 of t4.cssRules) e5 += s4.cssText;
  return r(e5);
})(t3) : t3;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t3, s4) => t3;
var u = { toAttribute(t3, s4) {
  switch (s4) {
    case Boolean:
      t3 = t3 ? l : null;
      break;
    case Object:
    case Array:
      t3 = null == t3 ? t3 : JSON.stringify(t3);
  }
  return t3;
}, fromAttribute(t3, s4) {
  let i5 = t3;
  switch (s4) {
    case Boolean:
      i5 = null !== t3;
      break;
    case Number:
      i5 = null === t3 ? null : Number(t3);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t3);
      } catch (t4) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t3, s4) => !i2(t3, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t3) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t3);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t3, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t3) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t3, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t3, i5, s4);
      void 0 !== h3 && e2(this.prototype, t3, h3);
    }
  }
  static getPropertyDescriptor(t3, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t3) ?? { get() {
      return this[s4];
    }, set(t4) {
      this[s4] = t4;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t3, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t3) {
    return this.elementProperties.get(t3) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t3 = n2(this);
    t3.finalize(), void 0 !== t3.l && (this.l = [...t3.l]), this.elementProperties = new Map(t3.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t4 = this.properties, s4 = [...r2(t4), ...o2(t4)];
      for (const i5 of s4) this.createProperty(i5, t4[i5]);
    }
    const t3 = this[Symbol.metadata];
    if (null !== t3) {
      const s4 = litPropertyMetadata.get(t3);
      if (void 0 !== s4) for (const [t4, i5] of s4) this.elementProperties.set(t4, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t4, s4] of this.elementProperties) {
      const i5 = this._$Eu(t4, s4);
      void 0 !== i5 && this._$Eh.set(i5, t4);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t3, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t3 ? t3.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t3) => this.enableUpdating = t3), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t3) => t3(this));
  }
  addController(t3) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t3), void 0 !== this.renderRoot && this.isConnected && t3.hostConnected?.();
  }
  removeController(t3) {
    this._$EO?.delete(t3);
  }
  _$E_() {
    const t3 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t3.set(i5, this[i5]), delete this[i5]);
    t3.size > 0 && (this._$Ep = t3);
  }
  createRenderRoot() {
    const t3 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t3, this.constructor.elementStyles), t3;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t3) => t3.hostConnected?.());
  }
  enableUpdating(t3) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t3) => t3.hostDisconnected?.());
  }
  attributeChangedCallback(t3, s4, i5) {
    this._$AK(t3, i5);
  }
  _$ET(t3, s4) {
    const i5 = this.constructor.elementProperties.get(t3), e5 = this.constructor._$Eu(t3, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t3, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t3, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t3);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t4 = i5.getPropertyOptions(e5), h3 = "function" == typeof t4.converter ? { fromAttribute: t4.converter } : void 0 !== t4.converter?.fromAttribute ? t4.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t4.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t3, s4, i5, e5 = false, h3) {
    if (void 0 !== t3) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t3]), i5 ?? (i5 = r6.getPropertyOptions(t3)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t3) && !this.hasAttribute(r6._$Eu(t3, i5)))) return;
      this.C(t3, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t3, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t3) && (this._$Ej.set(t3, r6 ?? s4 ?? this[t3]), true !== h3 || void 0 !== r6) || (this._$AL.has(t3) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t3, s4)), true === e5 && this._$Em !== t3 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t3));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t4) {
      Promise.reject(t4);
    }
    const t3 = this.scheduleUpdate();
    return null != t3 && await t3, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t5, s5] of this._$Ep) this[t5] = s5;
        this._$Ep = void 0;
      }
      const t4 = this.constructor.elementProperties;
      if (t4.size > 0) for (const [s5, i5] of t4) {
        const { wrapped: t5 } = i5, e5 = this[s5];
        true !== t5 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t3 = false;
    const s4 = this._$AL;
    try {
      t3 = this.shouldUpdate(s4), t3 ? (this.willUpdate(s4), this._$EO?.forEach((t4) => t4.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t3 = false, this._$EM(), s5;
    }
    t3 && this._$AE(s4);
  }
  willUpdate(t3) {
  }
  _$AE(t3) {
    this._$EO?.forEach((t4) => t4.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t3)), this.updated(t3);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t3) {
    return true;
  }
  update(t3) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t4) => this._$ET(t4, this[t4]))), this._$EM();
  }
  updated(t3) {
  }
  firstUpdated(t3) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t3) => t3;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t3) => t3 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t3) => null === t3 || "object" != typeof t3 && "function" != typeof t3;
var u2 = Array.isArray;
var d2 = (t3) => u2(t3) || "function" == typeof t3?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t3) => (i5, ...s4) => ({ _$litType$: t3, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t3, i5) {
  if (!u2(t3) || !t3.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t3, i5) => {
  const s4 = t3.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t3[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t3[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t3, l3 + (t3[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t3, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t3.length - 1, d3 = this.parts, [f3, v2] = N(t3, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t4 = this.el.content.firstChild;
      t4.replaceWith(...t4.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t4 of r6.getAttributeNames()) if (t4.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t4).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t4);
        } else t4.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t4));
        if (y2.test(r6.tagName)) {
          const t4 = r6.textContent.split(o3), i6 = t4.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t4[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t4[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t4 = -1;
        for (; -1 !== (t4 = r6.data.indexOf(o3, t4 + 1)); ) d3.push({ type: 7, index: l3 }), t4 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t3, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t3, s4;
  }
};
function M(t3, i5, s4 = t3, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t3), h3._$AT(t3, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t3, h3._$AS(t3, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t3, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t3, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t3) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t3?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t3) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t3) : 6 === r6.type && (i6 = new Z(h3, this, t3)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t3) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t3, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t3[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t3, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t3, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t3 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t3?.nodeType && (t3 = i5.parentNode), t3;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t3, i5 = this) {
    t3 = M(this, t3, i5), a2(t3) ? t3 === A || null == t3 || "" === t3 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t3 !== this._$AH && t3 !== E && this._(t3) : void 0 !== t3._$litType$ ? this.$(t3) : void 0 !== t3.nodeType ? this.T(t3) : d2(t3) ? this.k(t3) : this._(t3);
  }
  O(t3) {
    return this._$AA.parentNode.insertBefore(t3, this._$AB);
  }
  T(t3) {
    this._$AH !== t3 && (this._$AR(), this._$AH = this.O(t3));
  }
  _(t3) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t3 : this.T(l2.createTextNode(t3)), this._$AH = t3;
  }
  $(t3) {
    const { values: i5, _$litType$: s4 } = t3, e5 = "number" == typeof s4 ? this._$AC(t3) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t4 = new R(e5, this), s5 = t4.u(this.options);
      t4.p(i5), this.T(s5), this._$AH = t4;
    }
  }
  _$AC(t3) {
    let i5 = C.get(t3.strings);
    return void 0 === i5 && C.set(t3.strings, i5 = new S2(t3)), i5;
  }
  k(t3) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t3) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t3 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t3 !== this._$AB; ) {
      const s5 = i3(t3).nextSibling;
      i3(t3).remove(), t3 = s5;
    }
  }
  setConnected(t3) {
    void 0 === this._$AM && (this._$Cv = t3, this._$AP?.(t3));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t3, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t3, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t3, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t3 = M(this, t3, i5, 0), o6 = !a2(t3) || t3 !== this._$AH && t3 !== E, o6 && (this._$AH = t3);
    else {
      const e6 = t3;
      let n5, r6;
      for (t3 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t3 = A : t3 !== A && (t3 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t3);
  }
  j(t3) {
    t3 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t3 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t3) {
    this.element[this.name] = t3 === A ? void 0 : t3;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t3) {
    this.element.toggleAttribute(this.name, !!t3 && t3 !== A);
  }
};
var z = class extends H {
  constructor(t3, i5, s4, e5, h3) {
    super(t3, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t3, i5 = this) {
    if ((t3 = M(this, t3, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t3 === A && s4 !== A || t3.capture !== s4.capture || t3.once !== s4.once || t3.passive !== s4.passive, h3 = t3 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t3), this._$AH = t3;
  }
  handleEvent(t3) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t3) : this._$AH.handleEvent(t3);
  }
};
var Z = class {
  constructor(t3, i5, s4) {
    this.element = t3, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t3) {
    M(this, t3);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t3, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t4 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t4), t4, void 0, s4 ?? {});
  }
  return h3._$AI(t3), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t3 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t3.firstChild), t3;
  }
  update(t3) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t3), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t3 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t3 = Object.create(t3)).wrapped = true), s4.set(r6.name, t3), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t3, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t3, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t3, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t3) {
  return (e5, o6) => "object" == typeof o6 ? r4(t3, e5, o6) : ((t4, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t4), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t3, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// src/const.ts
var CARD_VERSION = "2.0.1";
var PLATFORM = "adsb_live";
var RECEIVER_MANUFACTURER = "readsb";
var SENSORS = [
  "aircraft_tracked",
  "aircraft_with_position",
  "messages_per_second",
  "positions_per_minute",
  "max_range",
  "signal",
  "noise"
];
var FEEDER_CONNECTION = "feeder_connection";
var FEEDER_DETAILS = ["reported_aircraft", "mlat_peers", "mlat_status"];
var HISTORY_HOURS = 24;
var HISTORY_REFRESH_MS = 10 * 6e4;
var AIRCRAFT_REFRESH_MS = 1e4;
var RANGE_MINUTES = 15;
var METER_MIN_DBFS = -50;
var METER_MAX_DBFS = 0;

// src/aircraft.ts
var RECEIVER_AIRCRAFT_SERVICE = "get_receiver_aircraft";
function hasReceiverAircraft(hass) {
  return !!hass.services?.[PLATFORM]?.[RECEIVER_AIRCRAFT_SERVICE];
}
async function fetchReceiverAircraft(hass, device) {
  if (!hass.callWS) {
    throw new Error("Home Assistant has no websocket to ask with");
  }
  const result = await hass.callWS({
    type: "call_service",
    domain: PLATFORM,
    service: RECEIVER_AIRCRAFT_SERVICE,
    service_data: { device },
    return_response: true
  });
  const answer = result?.response;
  if (!answer || !Array.isArray(answer.aircraft)) {
    throw new Error("ADS-B Live answered without a list of aircraft");
  }
  return answer;
}
function byHeard(aircraft) {
  return [...aircraft].sort((one, other) => Date.parse(other.heard) - Date.parse(one.heard) || one.name.localeCompare(other.name));
}
function heardAgo(heard, now) {
  const seconds = Math.floor((now - Date.parse(heard)) / 1e3);
  if (!Number.isFinite(seconds)) {
    return null;
  }
  if (seconds < 2) {
    return { unit: "now", value: 0 };
  }
  return seconds < 60 ? { unit: "seconds", value: seconds } : { unit: "minutes", value: Math.floor(seconds / 60) };
}

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
function shownField(offered, label) {
  return {
    name: "shown",
    selector: { select: { multiple: true, mode: "list", options: offered.map((value) => ({ value, label: label(value) })) } }
  };
}
var editorHelperStyle = /* @__PURE__ */ (() => i`
    .editor-helper {
        margin: 8px 0 24px;
        padding: 0 16px;
        font-size: 12px;
        line-height: 1.4;
        color: var(--secondary-text-color);
    }
`)();
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};
function editorTools(index, count, texts, move, remove) {
  return b2`<button class="editor-act" title=${texts.up} ?disabled=${index === 0} @click=${() => move(-1)}>
            <ha-icon icon="mdi:arrow-up"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.down} ?disabled=${index === count - 1} @click=${() => move(1)}>
            <ha-icon icon="mdi:arrow-down"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.remove} @click=${remove}>
            <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>`;
}
function itemRow(item, nested) {
  return b2`<div class="editor-item ${item.open ? "open" : ""}">
            <button class="editor-pick" aria-expanded=${item.open ? "true" : "false"} @click=${item.toggle}>
                <span class="editor-icon"><ha-icon icon=${item.icon}></ha-icon></span>
                <span class="editor-text"><b>${item.title}</b>${item.sub ? b2`<small>${item.sub}</small>` : A}</span>
                ${nested ? A : b2`<ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>`}
            </button>
            ${item.tools}
        </div>
        ${item.open ? b2`<div class="editor-item-form">${item.form()}</div>` : A}`;
}
function editorList(items, texts, add, options = {}) {
  const nested = options.nested ?? false;
  return b2`<div class="editor-list ${nested ? "nested" : ""}">
        <div class="editor-heading">${texts.heading}<span>${items.length}</span></div>
        ${items.length ? items.map((item) => itemRow(item, nested)) : b2`<div class="editor-none">${texts.none}</div>`}
        <button class="editor-add" aria-expanded=${options.adding === void 0 ? A : String(options.adding)} @click=${add}>
            <ha-icon icon=${options.adding ? "mdi:close" : "mdi:plus"}></ha-icon>${texts.add}
        </button>
        ${options.after ?? A}
    </div>`;
}
var editorListStyle = /* @__PURE__ */ (() => i`
    .editor-list {
        margin: 16px 0;
        --editor-panel: var(--secondary-background-color);
    }
    .editor-list.nested {
        margin: 12px 0 4px;
        --editor-panel: var(--card-background-color);
    }
    .editor-heading {
        display: flex;
        justify-content: space-between;
        font-weight: 500;
        margin-bottom: 6px;
    }
    .editor-heading span,
    .editor-none {
        color: var(--secondary-text-color);
        font-weight: 400;
    }
    .editor-item {
        display: flex;
        align-items: center;
        gap: 4px;
        border-radius: 8px;
    }
    .editor-item.open {
        background: var(--editor-panel);
        border-radius: 8px 8px 0 0;
    }
    .editor-pick,
    .editor-act,
    .editor-add {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
    }
    .editor-act:disabled {
        cursor: default;
        opacity: 0.35;
    }
    .editor-pick {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px;
        text-align: left;
        border-radius: 8px;
    }
    .editor-list.nested .editor-pick {
        padding: 4px;
    }
    .editor-icon {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--editor-panel);
        color: var(--state-icon-color);
        --mdc-icon-size: 18px;
        line-height: 0;
    }
    .editor-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }
    .editor-text b {
        font-weight: 500;
    }
    .editor-text b,
    .editor-text small {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .editor-text small {
        color: var(--secondary-text-color);
        font-size: 12px;
    }
    .editor-chevron {
        flex: none;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
        transition: transform var(--ha-animation-duration-normal, 250ms) ease;
    }
    .editor-item.open .editor-chevron {
        transform: rotate(90deg);
    }
    .editor-act {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }
    .editor-item-form {
        background: var(--editor-panel);
        border-radius: 0 0 8px 8px;
        padding: 4px 12px 12px;
        margin-bottom: 6px;
    }
    .editor-list.nested .editor-item-form {
        padding: 4px 8px;
    }
    .editor-add {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        color: var(--primary-color);
        border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
        --mdc-icon-size: 18px;
    }
    @media (hover: hover) {
        .editor-item:not(.open) .editor-pick:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        .editor-pick:hover .editor-chevron {
            color: var(--primary-text-color);
        }
        .editor-act:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            color: var(--primary-text-color);
        }
        .editor-add:hover {
            border-color: var(--secondary-text-color);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .editor-chevron {
            transition: none;
        }
    }
`)();

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "ADS-B receiver",
    description: "The state of an ADS-B receiver from the ADS-B Live integration",
    invalid_configuration: "Invalid configuration",
    invalid_height: "Invalid height. height must be a positive number of pixels.",
    choose_receiver: "Select a receiver in the card's settings",
    no_receiver: "Receiver not found",
    no_entity: "Entity not found",
    invalid_layout: "Invalid layout. layout must be full or line.",
    invalid_rows: "Invalid number of rows. {option} must be a whole number from {least} to {most}.",
    removed_options: "These options are no longer in use, {options}. Remove them. The README's section on upgrading tells more.",
    close: "Close"
  },
  status: {
    receiving: "Receiving",
    quiet: "Quiet",
    unavailable: "Unavailable"
  },
  rates: {
    messages: "{value} msg/s",
    positions: "{value} positions/min",
    positions_one: "{value} position/min"
  },
  figures: {
    tracked: "Tracked",
    with_position: "Positioned",
    range: "Range",
    range_window: "{minutes} min"
  },
  curve: {
    label: "The aircraft tracked over the last day",
    past: "{hours} h ago",
    middle: "{hours} h",
    now: "now",
    peak: "Peak",
    mean: "Average",
    most: "At most",
    tracked: "Tracked",
    present: "Now"
  },
  meter: {
    signal: "Signal",
    noise: "Noise"
  },
  list: {
    title: "Aircraft",
    signal: "Signal",
    not_located: "No position",
    ground: "on the ground",
    now: "just now",
    seconds: "{value} s ago",
    minutes: "{value} min ago",
    speed: "Speed",
    empty: "No aircraft heard in the last minute",
    failed: "The aircraft couldn't be read",
    type: "Type",
    registration: "Registration",
    position: "Position",
    heard: "Heard",
    unknown: "unknown"
  },
  feeders: {
    title: "Feeders",
    problem: "A feeder has a problem",
    none: "The receiver has no feeders",
    down: "{name} down",
    several_down: "{count} feeders down",
    status: "Status",
    detail: "Detail"
  },
  editor: {
    layout: "Layout",
    layout_full: "Full",
    layout_line: "Line",
    title: "Title",
    title_helper: "Left empty, the title shown is the receiver's name. If a space is set as its content, the title is hidden.",
    icon: "Icon",
    icon_color: "Colour the icon by state",
    device: "Receiver",
    shown: "Details shown",
    show_figures: "Aircraft counts and range",
    show_curve: "The last day's curve",
    show_meter: "Signal and noise",
    show_aircraft: "Aircraft heard",
    show_feeders: "Feeders",
    chart_rows: "Height of the curve, in rows",
    chart_rows_helper: "Rows mean the rows of a sections view",
    list_rows: "Height of the list, in rows",
    list_rows_helper: "Rows mean the rows of a sections view. A list longer than this scrolls.",
    feeders: "Other feeders",
    feeders_none: "No other feeders",
    feeders_add: "Add a feeder",
    feeders_new: "New feeder",
    feeders_helper: "The feeders added to the receiver in the ADS-B Live integration are shown automatically. Here you can add feeders from other sources.",
    up: "Move up",
    down: "Move down",
    remove: "Remove",
    feeder_entity: "Status",
    feeder_entity_helper: "Whether the feeder is up",
    feeder_name: "Name",
    feeder_name_helper: "Replaces the entity's name",
    feeder_detail: "Detail",
    feeder_detail_helper: "Shown after the status, such as the aircraft the feeder reports"
  },
  quiet: {
    minutes: "Last heard {value} min ago",
    hours: "Last heard {value} h ago",
    nothing: "Nothing heard in {hours} hours"
  },
  unavailable: "No data from the receiver"
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "ADS-B-vastaanotin",
    description: "ADS-B-vastaanottimen tila ADS-B Live -integraatiosta",
    invalid_configuration: "Virheellinen konfiguraatio",
    invalid_height: "Virheellinen korkeus. Korkeuden (height) on oltava positiivinen luku pikselein\xE4.",
    choose_receiver: "Valitse vastaanotin kortin asetuksista",
    no_receiver: "Vastaanotinta ei l\xF6ydy",
    no_entity: "Entiteetti\xE4 ei l\xF6ydy",
    invalid_layout: "Virheellinen asettelu. Asettelun (layout) on oltava full tai line.",
    invalid_rows: "Virheellinen rivim\xE4\xE4r\xE4. Asetuksen {option} on oltava kokonaisluku v\xE4lilt\xE4 {least}\u2013{most}.",
    removed_options: "N\xE4m\xE4 asetukset eiv\xE4t ole en\xE4\xE4 k\xE4yt\xF6ss\xE4, {options}. Poista ne. Lis\xE4tietoja README:n p\xE4ivitysosiosta.",
    close: "Sulje"
  },
  status: {
    receiving: "Kuulee",
    quiet: "Hiljaista",
    unavailable: "Ei saatavilla"
  },
  rates: {
    messages: "{value} viesti\xE4/s",
    positions: "{value} sijaintia/min",
    positions_one: "{value} sijainti/min"
  },
  figures: {
    tracked: "Seurannassa",
    with_position: "Sijainnilla",
    range: "Kantama",
    range_window: "{minutes} min"
  },
  curve: {
    label: "Seurannassa olleet koneet viimeisen vuorokauden aikana",
    past: "{hours} h sitten",
    middle: "{hours} h",
    now: "nyt",
    peak: "Huippu",
    mean: "Keskim\xE4\xE4rin",
    most: "Enint\xE4\xE4n",
    tracked: "Seurannassa",
    present: "Nyt"
  },
  meter: {
    signal: "Signaali",
    noise: "Kohina"
  },
  list: {
    title: "Koneet",
    signal: "Signaali",
    not_located: "Ei sijaintia",
    ground: "maassa",
    now: "juuri nyt",
    seconds: "{value} s sitten",
    minutes: "{value} min sitten",
    speed: "Nopeus",
    empty: "Viimeisen minuutin aikana ei ole kuultu koneita",
    failed: "Koneita ei saatu luettua",
    type: "Tyyppi",
    registration: "Rekisteritunnus",
    position: "Sijainti",
    heard: "Kuultu",
    unknown: "ei tiedossa"
  },
  feeders: {
    title: "Sy\xF6tteet",
    problem: "Sy\xF6tteess\xE4 on ongelma",
    none: "Vastaanottimella ei ole sy\xF6tteit\xE4",
    down: "{name} poikki",
    several_down: "{count} sy\xF6tett\xE4 poikki",
    status: "Tila",
    detail: "Lis\xE4tieto"
  },
  editor: {
    layout: "Asettelu",
    layout_full: "T\xE4ysi",
    layout_line: "Rivi",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n vastaanottimen nimi. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan.",
    icon: "Kuvake",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    device: "Vastaanotin",
    shown: "N\xE4ytett\xE4v\xE4t tiedot",
    show_figures: "Koneiden m\xE4\xE4r\xE4t ja kantama",
    show_curve: "Vuorokauden k\xE4yr\xE4",
    show_meter: "Signaali ja kohina",
    show_aircraft: "Kuultavat koneet",
    show_feeders: "Sy\xF6tteet",
    chart_rows: "K\xE4yr\xE4n korkeus rivein\xE4",
    chart_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4",
    list_rows: "Listan korkeus rivein\xE4",
    list_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4. T\xE4t\xE4 pidempi lista vierii.",
    feeders: "Muut sy\xF6tteet",
    feeders_none: "Ei muita sy\xF6tteit\xE4",
    feeders_add: "Lis\xE4\xE4 sy\xF6te",
    feeders_new: "Uusi sy\xF6te",
    feeders_helper: "ADS-B Live -integraatiossa vastaanottimelle lis\xE4tyt sy\xF6tt\xE4j\xE4t n\xE4kyv\xE4t automaattisesti. T\xE4h\xE4n voit lis\xE4t\xE4 sy\xF6tt\xE4ji\xE4 muista l\xE4hteist\xE4.",
    up: "Siirr\xE4 yl\xF6s",
    down: "Siirr\xE4 alas",
    remove: "Poista",
    feeder_entity: "Tila",
    feeder_entity_helper: "Onko sy\xF6tt\xE4j\xE4 toiminnassa",
    feeder_name: "Nimi",
    feeder_name_helper: "Korvaa entiteetin nimen",
    feeder_detail: "Lis\xE4tieto",
    feeder_detail_helper: "N\xE4ytet\xE4\xE4n tilan per\xE4ss\xE4, esimerkiksi sy\xF6tt\xE4j\xE4n raportoimat koneet"
  },
  quiet: {
    minutes: "Viimeksi kuultu {value} min sitten",
    hours: "Viimeksi kuultu {value} h sitten",
    nothing: "Mit\xE4\xE4n ei ole kuultu {hours} tuntiin"
  },
  unavailable: "Vastaanottimelta ei saada tietoja"
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/types.ts
var LAYOUTS = ["full", "line"];
var PARTS = ["show_figures", "show_curve", "show_meter", "show_aircraft", "show_feeders"];
var CHART_ROWS = { least: 1, most: 8, preferred: 1 };
var LIST_ROWS = { least: 1, most: 20, preferred: 2 };
function shows(config, part) {
  return config?.[part] !== false;
}

// src/size.ts
var ROW = 56;
var ROW_GAP = 8;
var SIDES = 34;
var HEADER = 32;
var SUB = 14;
var FIGURES = 62;
var METER = 28;
var TABS = 38;
var GAP = 12;
var WIDEST_GAP = 24;
function tabbed(config) {
  return shows(config, "show_aircraft") && shows(config, "show_feeders");
}
function hasList(config) {
  return shows(config, "show_aircraft") || shows(config, "show_feeders");
}
function hasTitle(config) {
  return config.title?.trim() !== "";
}
function listHeight(config) {
  return (config.list_rows ?? LIST_ROWS.preferred) * (ROW + ROW_GAP);
}
function partHeights(config) {
  return [
    HEADER + (hasTitle(config) ? SUB : 0),
    ...shows(config, "show_figures") ? [FIGURES] : [],
    ...shows(config, "show_curve") ? [heightOf(config.chart_rows ?? CHART_ROWS.preferred)] : [],
    ...shows(config, "show_meter") ? [METER] : [],
    ...hasList(config) ? [listHeight(config) + (tabbed(config) ? TABS : 0)] : []
  ];
}
function leastHeight(config) {
  const parts = partHeights(config);
  return SIDES + parts.reduce((sum, height) => sum + height, 0) + GAP * (parts.length - 1);
}
function rowsOf(config) {
  if (config.layout === "line") {
    return 1;
  }
  return Math.ceil((Math.max(config.height ?? 0, leastHeight(config)) + ROW_GAP) / (ROW + ROW_GAP));
}
function heightOf(rows) {
  return rows * (ROW + ROW_GAP) - ROW_GAP;
}
function heightPx(config, inSections) {
  return config.height && !inSections && config.layout !== "line" ? Math.max(config.height, leastHeight(config)) : heightOf(rowsOf(config));
}
function gapOf(config, height) {
  const gaps = partHeights(config).length - 1;
  const grows = shows(config, "show_curve") || hasList(config);
  return grows || gaps < 1 ? GAP : Math.min(WIDEST_GAP, GAP + Math.floor((height - leastHeight(config)) / gaps));
}
function validRows(rows, range) {
  return rows === void 0 || rows === null || Number.isInteger(rows) && Number(rows) >= range.least && Number(rows) <= range.most;
}
function validHeight(height) {
  return height === void 0 || height === null || typeof height === "number" && Number.isFinite(height) && height > 0;
}
var REMOVED_OPTIONS = ["name", "height_mode", "max_height", "row_step", "scroll_indicator"];
function removedOptions(config) {
  return REMOVED_OPTIONS.filter((name) => name in config);
}

// src/editor.ts
var DEFAULTS = { layout: "full", icon_color: true, chart_rows: CHART_ROWS.preferred, list_rows: LIST_ROWS.preferred };
function rowsField(name, range) {
  return { name, selector: { number: { min: range.least, max: range.most, step: 1, mode: "box" } } };
}
var FEEDER_SCHEMA = [
  { name: "entity", required: true, selector: { entity: {} } },
  { name: "name", selector: { text: {} } },
  { name: "detail", selector: { entity: {} } }
];
function compactFeeder(feeder) {
  return {
    entity: feeder.entity ?? "",
    ...feeder.name ? { name: feeder.name } : {},
    ...feeder.detail ? { detail: feeder.detail } : {}
  };
}
var AdsbReceiverCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.typing = new Typing(this, () => this.send());
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    const { config, hass } = this;
    if (!hass || !config) {
      return A;
    }
    const text = (key) => this.text(key);
    const schema = [
      layoutField(LAYOUTS, text),
      { name: "title", selector: { text: {} } },
      { name: "icon", selector: { icon: {} } },
      ...config.icon?.trim() ? [{ name: "icon_color", selector: { boolean: {} } }] : [],
      {
        name: "device",
        required: true,
        selector: { device: { filter: { integration: PLATFORM, manufacturer: RECEIVER_MANUFACTURER } } }
      },
      shownField(PARTS, (part) => text(`editor.${part}`)),
      ...shows(config, "show_curve") ? [rowsField("chart_rows", CHART_ROWS)] : [],
      ...hasList(config) ? [rowsField("list_rows", LIST_ROWS)] : []
    ];
    return b2`<ha-form
                .hass=${hass}
                .data=${{ ...DEFAULTS, ...config, shown: PARTS.filter((part) => shows(config, part)) }}
                .schema=${schema}
                .computeLabel=${(entry) => text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => helperOf(text, entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
            ${shows(config, "show_feeders") ? this.feeders(hass, text) : A}`;
  }
  feeders(hass, text) {
    const feeders = this.config?.feeders ?? [];
    const tools = { up: text("editor.up"), down: text("editor.down"), remove: text("editor.remove") };
    return b2`${editorList(
      feeders.map((feeder, index) => {
        const entity = hass.states[feeder.entity];
        const title = feeder.name || entity?.attributes.friendly_name || feeder.entity;
        return {
          icon: "mdi:upload-network-outline",
          title: title || text("editor.feeders_new"),
          sub: title && title !== feeder.entity ? feeder.entity : void 0,
          open: this.open === index,
          toggle: () => this.open = this.open === index ? void 0 : index,
          tools: editorTools(
            index,
            feeders.length,
            tools,
            (by) => this.move(index, by),
            () => this.removeFeeder(index)
          ),
          form: () => b2`<ha-form
                                .hass=${hass}
                                .data=${feeder}
                                .schema=${FEEDER_SCHEMA}
                                .computeLabel=${(entry) => text(`editor.feeder_${entry.name}`)}
                                .computeHelper=${(entry) => helperOf(text, `feeder_${entry.name}`)}
                                @value-changed=${(event) => this.feederChanged(event, index)}
                            ></ha-form>`
        };
      }),
      { heading: text("editor.feeders"), none: text("editor.feeders_none"), add: text("editor.feeders_add") },
      () => {
        this.open = feeders.length;
        this.setFeeders([...feeders, { entity: "" }], false);
      }
    )}
            <div class="editor-helper">${text("editor.feeders_helper")}</div>`;
  }
  move(index, by) {
    const feeders = [...this.config?.feeders ?? []];
    const [moved] = feeders.splice(index, 1);
    feeders.splice(index + by, 0, moved);
    if (this.open === index) {
      this.open = index + by;
    } else if (this.open === index + by) {
      this.open = index;
    }
    this.setFeeders(feeders, false);
  }
  removeFeeder(index) {
    if (this.open !== void 0 && this.open >= index) {
      this.open = this.open === index ? void 0 : this.open - 1;
    }
    this.setFeeders(
      (this.config?.feeders ?? []).filter((_2, at) => at !== index),
      false
    );
  }
  feederChanged(event, index) {
    event.stopPropagation();
    const feeders = this.config?.feeders ?? [];
    const changed = compactFeeder(event.detail.value);
    this.setFeeders(
      feeders.map((feeder, at) => at === index ? changed : feeder),
      typedOnly(changed, feeders[index], ["name"])
    );
  }
  setFeeders(feeders, typed) {
    const config = { ...this.config, feeders };
    if (!feeders.length) {
      delete config.feeders;
    }
    this.config = config;
    this.typing.changed(typed);
  }
  valueChanged(event) {
    event.stopPropagation();
    const { shown, ...value } = event.detail.value;
    const before = this.config;
    const order = [...Object.keys(before).filter((key) => key in value), ...Object.keys(value)];
    const config = Object.fromEntries(order.map((key) => [key, value[key]]));
    for (const part of PARTS) {
      if ((shown ?? []).includes(part)) {
        delete config[part];
      } else {
        config[part] = false;
      }
    }
    for (const [key, set] of Object.entries(config)) {
      if (set === void 0 || set === null || set === "" || set === DEFAULTS[key]) {
        delete config[key];
      }
    }
    if (before.title === "" && value.title === "") {
      config.title = "";
    }
    const waits = typedOnly(config, before, ["title", "chart_rows", "list_rows"]);
    this.config = config;
    this.typing.changed(waits);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage(), key);
  }
};
AdsbReceiverCardEditor.styles = [editorListStyle, editorHelperStyle];
__decorateClass([
  n4({ attribute: false })
], AdsbReceiverCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], AdsbReceiverCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], AdsbReceiverCardEditor.prototype, "open", 2);
if (!customElements.get("adsb-receiver-card-editor")) {
  customElements.define("adsb-receiver-card-editor", AdsbReceiverCardEditor);
}

// src/history.ts
async function fetchStatistics(hass, id, start, now) {
  if (!hass.callWS) {
    return [];
  }
  const answer = await hass.callWS({
    type: "recorder/statistics_during_period",
    start_time: new Date(start).toISOString(),
    end_time: new Date(now).toISOString(),
    statistic_ids: [id],
    period: "hour",
    types: ["mean", "max"]
  });
  return answer?.[id] ?? [];
}

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookScroll = /* @__PURE__ */ (() => i`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        --look-before-bar: max(4px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
        margin-inline-end: calc(-1 * (var(--look-before-bar) + var(--look-bar, 0px)));
        padding-inline-end: var(--look-before-bar);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();
function markBar(host, scroller) {
  host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
function lineRest(parts, fit) {
  const icon = (part) => {
    const title = part.title ?? part.long ?? "";
    return b2`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
  };
  const worded = parts.filter((part) => part.long);
  return b2`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
    (part, index) => b2`${index ? " \xB7 " : ""}<span class=${part.tone ?? ""} title=${part.title ?? A}>${part.long}</span>`
  )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts.filter((part) => part.icon && !part.minor).map(
    (part) => part.long || part.short !== void 0 ? b2`<span
                              class="look-rest-item ${part.tone ?? ""}"
                              title=${part.title ?? part.long ?? ""}
                              aria-label=${part.title ?? part.long ?? ""}
                              ><ha-icon icon=${part.icon}></ha-icon>${part.short ?? A}</span
                          >` : icon(part)
  )}
        </span>
    </span>`;
}
var SLACK_PX = 0.01;
var LABEL_ROOM_PX = 24;
function measureLine(root, drawn) {
  const cut = (part) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX;
  const empty = (part) => !part || !part.textContent?.trim() && !part.childElementCount;
  const main = root.querySelector(".look-line-main");
  const text = root.querySelector(".look-line-label");
  let label = true;
  if (text && main) {
    if (drawn.label) {
      label = !cut(main);
    } else {
      const free = root.querySelector(".look-line-rest")?.clientWidth ?? 0;
      label = !cut(main) && free >= text.offsetWidth + LABEL_ROOM_PX;
    }
  }
  const long = root.querySelector(".look-rest-long");
  const short = root.querySelector(".look-rest-short");
  const rest = empty(long) || !cut(long) ? "words" : !empty(short) && !cut(short) ? "icons" : "none";
  return { rest, label };
}
var lookPlot = /* @__PURE__ */ (() => i`
    .look-plot {
        position: relative;
        box-sizing: border-box;
        overflow: hidden;
        border: 1px solid var(--plot-border, color-mix(in srgb, var(--secondary-text-color) 22%, transparent));
        border-radius: var(--plot-radius, 7px);
        background: var(--plot-ground, color-mix(in srgb, var(--secondary-text-color) 6%, transparent));
    }

    .look-plate {
        position: absolute;
        padding: 0 3px;
        border-radius: 3px;
        font-size: 10.5px;
        line-height: 15px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
        pointer-events: none;
    }

    .look-plate.look-legend {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 5px;
        font-size: 11px;
        line-height: 18px;
    }

    .look-axis-in {
        position: absolute;
        inset: auto 3px 3px;
        height: 15px;
        pointer-events: none;
    }

    .look-axis-in > .look-plate {
        bottom: 0;
        transform: translateX(-50%);
    }

    .look-axis-in > .look-plate:first-child {
        transform: none;
    }

    .look-axis-in > .look-plate:last-child {
        transform: translateX(-100%);
    }
`)();
var lookTip = /* @__PURE__ */ (() => i`
    .look-tip {
        position: absolute;
        z-index: 2;
        box-sizing: border-box;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        white-space: nowrap;
        pointer-events: none;
    }

    .look-tip[hidden] {
        display: none;
    }
`)();
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
function nothingToShow(icon, text, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text, []);
}
var DIALOG_MIN_PX = 320;
var DIALOG_EDGE_PX = 8;
var lookDialog = /* @__PURE__ */ (() => i`
    .look-dialog {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        flex-direction: column;
        /* The browser's own limit leaves a dialog narrower than its card in a narrow window. */
        max-width: none;
        max-height: min(70vh, 480px);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
        border-radius: var(--ha-card-border-radius, 12px);
        background:
            linear-gradient(
                var(--ha-card-background, var(--card-background-color, #fff)),
                var(--ha-card-background, var(--card-background-color, #fff))
            ),
            var(--primary-background-color, #fff);
        color: var(--primary-text-color);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        /* The dialog itself takes the focus after a press on nothing in it, and a key then outlines all of it. */
        outline: none;
        animation: look-dialog-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    .look-dialog[open] {
        display: flex;
    }

    .look-dialog::backdrop {
        background: rgba(0, 0, 0, 0.2);
    }

    /* A dialog over a whole card dims that card alone. The backdrop stays, clear, as it takes the clicks beside it. */
    .look-dims {
        position: relative;
    }

    .look-dims dialog::backdrop {
        background: none;
    }

    .look-dims:has(dialog:modal)::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 10;
        border-radius: inherit;
        background: rgba(0, 0, 0, 0.6);
        animation: look-dim-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    @keyframes look-dim-in {
        from {
            opacity: 0;
        }
    }

    @keyframes look-dialog-in {
        from {
            opacity: 0;
            transform: scale(0.97);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-dialog,
        .look-dims:has(dialog:modal)::after {
            animation: none;
        }
    }
`)();
function placeDialog(dialog, line) {
  const box = line.getBoundingClientRect();
  const width = Math.min(Math.max(box.width, DIALOG_MIN_PX), window.innerWidth - 2 * DIALOG_EDGE_PX);
  dialog.style.width = `${width}px`;
  dialog.style.left = `${Math.min(Math.max(box.left, DIALOG_EDGE_PX), window.innerWidth - width - DIALOG_EDGE_PX)}px`;
  const lowest = window.innerHeight - dialog.offsetHeight - DIALOG_EDGE_PX;
  dialog.style.top = `${Math.max(Math.min(box.top, lowest), DIALOG_EDGE_PX)}px`;
}
var pressedBeside = /* @__PURE__ */ new WeakSet();
function closeBeside(event) {
  const dialog = event.currentTarget;
  const { clientX: x2, clientY: y3 } = event;
  const box = dialog.getBoundingClientRect();
  const beside = event.target === dialog && (x2 < box.left || x2 > box.right || y3 < box.top || y3 > box.bottom);
  if (event.type === "pointerdown") {
    pressedBeside[beside ? "add" : "delete"](dialog);
  } else if (beside && pressedBeside.has(dialog)) {
    dialog.close();
  }
}

// src/receiver.ts
function receiverDevices(hass) {
  const devices = Object.values(hass.entities ?? {}).filter((entry) => entry?.platform === PLATFORM && entry.translation_key === "messages_per_second" && entry.device_id).map((entry) => entry?.device_id).filter((device) => hass.devices?.[device]?.manufacturer === RECEIVER_MANUFACTURER);
  return [...new Set(devices)];
}
var sensorsByRegistry = /* @__PURE__ */ new WeakMap();
function receiverSensors(hass, device) {
  const registry = hass.entities;
  if (!registry) {
    return {};
  }
  let byDevice = sensorsByRegistry.get(registry);
  if (!byDevice) {
    byDevice = /* @__PURE__ */ new Map();
    sensorsByRegistry.set(registry, byDevice);
  }
  let found = byDevice.get(device);
  if (!found) {
    found = findSensors(hass, device);
    byDevice.set(device, found);
  }
  return found;
}
function findSensors(hass, device) {
  const found = {};
  for (const entry of Object.values(hass.entities ?? {})) {
    const key = entry?.translation_key;
    if (entry && entry.device_id === device && entry.platform === PLATFORM && key && SENSORS.includes(key)) {
      found[key] = entry.entity_id;
    }
  }
  return found;
}
function integrationFeeders(hass, device) {
  const feeders = [];
  for (const feederDevice of Object.values(hass.devices ?? {})) {
    if (!feederDevice || feederDevice.via_device_id !== device) {
      continue;
    }
    const own = Object.values(hass.entities ?? {}).filter(
      (entry) => entry?.device_id === feederDevice.id && entry.platform === PLATFORM
    );
    const connection = own.find((entry) => entry?.translation_key === FEEDER_CONNECTION);
    const detail = own.find((entry) => FEEDER_DETAILS.includes(entry?.translation_key ?? ""));
    if (connection) {
      feeders.push({
        entity: connection.entity_id,
        name: feederDevice.name_by_user || feederDevice.name || void 0,
        ...detail ? { detail: detail.entity_id } : {}
      });
    }
  }
  return feeders.sort((one, other) => (one.name ?? one.entity).localeCompare(other.name ?? other.entity));
}
function feederRows(hass, config) {
  const found = hass ? integrationFeeders(hass, config.device) : [];
  const shown = new Set(found.map((feeder) => feeder.entity));
  return [...found, ...(config.feeders ?? []).filter((feeder) => !shown.has(feeder.entity))];
}
function receiverName(hass, config) {
  const device = hass.devices?.[config.device];
  return config.title ?? (device?.name_by_user || device?.name || config.device);
}
function valueOf(hass, entityId) {
  const state = entityId ? hass.states[entityId]?.state : void 0;
  const value = state === void 0 ? Number.NaN : Number.parseFloat(state);
  return Number.isFinite(value) ? value : null;
}
function receiverStatus(hass, sensors) {
  const positions = sensors.positions_per_minute ? hass.states[sensors.positions_per_minute] : void 0;
  if (!positions || positions.state === "unavailable") {
    return "unavailable";
  }
  return (valueOf(hass, sensors.positions_per_minute) ?? 0) > 0 ? "receiving" : "quiet";
}
function numberLocale(format) {
  switch (format.number_format) {
    case "comma_decimal":
      return ["en-US", "en"];
    case "decimal_comma":
      return ["de", "es", "it"];
    case "space_comma":
      return ["fr", "sv", "cs"];
    case "quote_decimal":
      return ["de-CH"];
    case "none":
      return "en-US";
    case "system":
      return void 0;
    default:
      return format.language;
  }
}
var formatters = /* @__PURE__ */ new Map();
function formatNumber(value, format, precision) {
  const key = `${format.language}|${format.number_format}|${precision}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(numberLocale(format), {
      ...precision === void 0 ? {} : { minimumFractionDigits: precision, maximumFractionDigits: precision },
      ...format.number_format === "none" ? { useGrouping: false } : {}
    });
    formatters.set(key, formatter);
  }
  return formatter.format(value);
}
function meter(signal, noise) {
  if (noise === null) {
    return null;
  }
  return { noise: meterPlace(noise), signal: signal === null ? null : meterPlace(signal) };
}
function meterPlace(level) {
  return (Math.min(Math.max(level, METER_MIN_DBFS), METER_MAX_DBFS) - METER_MIN_DBFS) / (METER_MAX_DBFS - METER_MIN_DBFS) * 100;
}
var UP = ["on", "connected", "online", "ok", "home"];
var DOWN = ["off", "disconnected", "offline", "not_home"];
function feederState(entity) {
  if (!entity || entity.state === "unavailable") {
    return "error";
  }
  const state = entity.state.toLowerCase();
  const inverted = entity.entity_id.startsWith("binary_sensor.") && entity.attributes.device_class === "problem";
  if (UP.includes(state)) {
    return inverted ? "error" : "ok";
  }
  if (DOWN.includes(state)) {
    return inverted ? "ok" : "error";
  }
  return "unknown";
}
var HALF_HOUR = 30 * 6e4;
function curvePoints(rows, start, now, current) {
  const all = rows.filter((row) => typeof row.mean === "number" && row.start <= now).map((row) => ({
    time: Math.min(row.start + HALF_HOUR, now),
    value: row.mean,
    hour: row.start,
    ...typeof row.max === "number" ? { max: row.max } : {}
  })).sort((one, other) => one.time - other.time);
  const first = all.findIndex((point) => point.time >= start);
  const points = first < 0 ? all.slice(-1) : all.slice(Math.max(first - 1, 0));
  if (current !== null) {
    points.push({ time: now, value: current });
  }
  return points;
}
function peakOf(rows, start, current) {
  const maximums = rows.filter((row) => row.start + 2 * HALF_HOUR > start).map((row) => row.max ?? row.mean ?? 0);
  return Math.max(0, current ?? 0, ...maximums);
}
function lastHeard(rows, changed) {
  const most = (row) => row.max ?? row.mean ?? 0;
  const hour = rows.find((row) => row.start <= changed && changed < row.start + 2 * HALF_HOUR);
  if (Number.isFinite(changed) && (!hour || most(hour) > 0)) {
    return changed;
  }
  const heard = rows.filter((row) => most(row) > 0).map((row) => row.start + 2 * HALF_HOUR);
  return heard.length ? Math.max(...heard) : null;
}
function linePath(points, start, end, width, height, max) {
  if (!points.length || end <= start) {
    return "";
  }
  const x2 = (time) => (Math.min(Math.max(time, start), end) - start) / (end - start) * width;
  const y3 = (value) => 1 + (1 - Math.min(Math.max(value, 0), max) / max) * (height - 2);
  const [lead, next] = points;
  const entering = next && lead.time < start && next.time > lead.time;
  const edge = entering ? { time: start, value: lead.value + (next.value - lead.value) * (start - lead.time) / (next.time - lead.time) } : lead;
  const drawn = points.length === 1 ? [edge, edge] : [edge, ...points.slice(1)];
  return drawn.map((point, index) => `${index ? "L" : "M"}${x2(point.time).toFixed(1)},${y3(point.value).toFixed(1)}`).join("");
}

// src/styles.ts
var styles = [
  lookHeader,
  lookScroll,
  lookPlot,
  lookTip,
  lookLine,
  lookDialog,
  lookMessage,
  i`
        :host {
            display: block;
        }

        ha-card {
            --tone: var(--secondary-text-color);
            /* ha-card's own transition covers every property, so a change in the card's height would slide. */
            transition: none;
            box-sizing: border-box;
            overflow: hidden;
            container: adsb-receiver / inline-size;
            font-variant-numeric: tabular-nums;
        }
        ha-card.tinted {
            --look-state: var(--tone);
        }
        ha-card.receiving {
            --tone: var(--success-color, #43a047);
        }
        ha-card.unavailable {
            --tone: var(--error-color, #db4437);
        }

        /* The parts' heights and gaps are what size.ts adds up. What the rows leave over goes to the curve or the list, and
           with neither of them evenly above and below the parts. */
        .card {
            --pad: 16px;
            --look-pad: var(--pad);
            position: relative;
            box-sizing: border-box;
            height: 100%;
            padding: var(--pad);
            display: flex;
            flex-direction: column;
            justify-content: center;
        }
        .card > * {
            flex: none;
            min-width: 0;
        }

        .cut {
            min-width: 0;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }

        button {
            font: inherit;
            color: inherit;
            background: none;
            border: 0;
            padding: 0;
            margin: 0;
            text-align: inherit;
            cursor: pointer;
        }
        button:focus-visible,
        .plot:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }

        /* ---- The header ---- */

        .pill {
            flex: none;
            padding: 0 8px;
            border-radius: 999px;
            font-size: 12px;
            line-height: 18px;
            white-space: nowrap;
            color: var(--tone);
            background: color-mix(in srgb, var(--tone) 15%, transparent);
        }
        .quiet .pill {
            background: color-mix(in srgb, var(--tone) 12%, transparent);
        }
        /* In the place of a title that is hidden. */
        .look-header > .look-sub {
            flex: 1 1 auto;
            margin: 0;
            font-size: 13px;
        }
        .close {
            flex: none;
            display: grid;
            place-items: center;
            width: 40px;
            height: 40px;
            margin: -4px -8px -4px 0;
            border-radius: 50%;
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
            line-height: 0;
        }

        /* ---- The figures ---- */

        .figures {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 8px;
        }
        .tile {
            box-sizing: border-box;
            height: 62px;
            padding: 8px 10px;
            border-radius: 12px;
            background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            display: flex;
            flex-direction: column;
        }
        .tile-name {
            max-width: 100%;
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .tile-value {
            max-width: 100%;
            font-size: 24px;
            line-height: 30px;
        }
        .unit {
            font-size: 13px;
            /* A smaller font on the line would otherwise make the line taller. */
            line-height: 0;
            color: var(--secondary-text-color);
        }

        /* ---- The curve ---- */

        .card > .curve {
            position: relative;
            flex: 1 0 calc(var(--chart-rows) * 64px - 8px);
            display: flex;
            flex-direction: column;
        }
        .plot {
            flex: 1 1 0;
            min-height: 0;
            cursor: crosshair;
            /* A finger drawn sideways moves along the curve, up and down it still scrolls the page. */
            touch-action: pan-y;
        }
        .plot svg {
            position: absolute;
            inset: 0;
            display: block;
            width: 100%;
            height: 100%;
        }
        .grid {
            stroke: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
            vector-effect: non-scaling-stroke;
        }
        .series {
            fill: none;
            stroke: var(--primary-color);
            stroke-width: 2;
            stroke-linejoin: round;
            stroke-linecap: round;
            vector-effect: non-scaling-stroke;
        }
        /* Only the present value, before the recorder has an hour: a dot that shows. */
        .series.lone {
            stroke-width: 6;
        }
        .plot .look-legend {
            top: 3px;
            left: 3px;
            gap: 4px;
        }
        .look-legend b {
            font-weight: 500;
            color: var(--primary-text-color);
        }
        .cursor {
            position: absolute;
            top: 0;
            bottom: 0;
            width: 1px;
            margin-left: -0.5px;
            background: var(--secondary-text-color);
            opacity: 0.6;
            pointer-events: none;
        }
        .point {
            position: absolute;
            box-sizing: border-box;
            width: 10px;
            height: 10px;
            margin: -5px 0 0 -5px;
            border: 2px solid var(--card-background-color, #fff);
            border-radius: 50%;
            background: var(--primary-color);
            pointer-events: none;
        }
        .axis {
            flex: none;
            position: relative;
            display: flex;
            justify-content: space-between;
            height: 18px;
            font-size: 10.5px;
            line-height: 18px;
            white-space: nowrap;
            color: var(--secondary-text-color);
        }
        .axis .middle {
            position: absolute;
            left: 50%;
            transform: translateX(-50%);
        }
        .look-tip b {
            font-weight: 600;
        }
        .look-tip > span {
            display: flex;
            justify-content: space-between;
            gap: 12px;
        }

        /* Over a row of the list, as wide as its texts, which wrap when the card isn't. */
        .row-tip {
            width: max-content;
            max-width: calc(100% - 8px);
            white-space: normal;
            overflow-wrap: anywhere;
        }
        .look-tip > span > :first-child {
            flex: none;
            color: var(--secondary-text-color);
        }
        .row-tip > span > :last-child {
            text-align: end;
        }

        /* ---- Signal and noise ---- */

        .levels {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        .levels button {
            border-radius: 4px;
        }
        .levels b {
            font-weight: 400;
            color: var(--primary-text-color);
        }
        .bar {
            position: relative;
            height: 8px;
            margin-top: 4px;
            border-radius: 4px;
            background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
        }
        /* From the noise to the signal, square at both ends, as each has a mark of its own there. */
        .gap {
            position: absolute;
            inset-block: 0;
            background: var(--primary-color);
            transition:
                left 0.6s ease-out,
                width 0.6s ease-out;
        }
        .mark {
            position: absolute;
            top: -2px;
            width: 2px;
            height: 12px;
            margin-left: -1px;
            border-radius: 1px;
            background: var(--primary-text-color);
            transition: left 0.6s ease-out;
        }

        /* ---- The tabs ---- */

        .tabs {
            display: flex;
            gap: 4px;
            box-shadow: inset 0 -1px var(--divider-color);
        }
        .tabs button {
            flex: 1 1 auto;
            position: relative;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            min-width: 0;
            padding: 6px 10px;
            border-bottom: 2px solid transparent;
            font-size: 13px;
            line-height: 20px;
            white-space: nowrap;
            color: var(--secondary-text-color);
        }
        .tabs button.on {
            color: var(--primary-color);
            border-color: var(--primary-color);
            font-weight: 500;
        }
        .tabs button:focus-visible {
            outline-offset: -2px;
        }
        .tabs ha-icon {
            flex: none;
            display: flex;
            --mdc-icon-size: 18px;
        }
        /* Hidden, the name keeps its width to be measured by. The button's label names the tab. */
        .tabs.show-icons .tab-name {
            position: absolute;
            visibility: hidden;
            pointer-events: none;
        }

        .dot {
            flex: none;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--disabled-text-color, #9e9e9e);
        }
        .dot.ok {
            background: var(--success-color, #43a047);
        }
        .dot.error {
            background: var(--error-color, #db4437);
        }

        /* ---- The list ---- */

        /* It reaches past the rows' start too, where a row's lit area and focus ring are drawn. */
        .card > .pane {
            min-height: 0;
            margin-inline-start: -6px;
            padding-inline-start: 6px;
        }
        /* Level with the rows' texts at both ends of the list. */
        .pane::-webkit-scrollbar-track {
            margin-block: 6px;
        }
        .tabs + .pane {
            margin-top: calc(4px - var(--gap));
        }
        .plane,
        .feeder {
            position: relative;
            box-sizing: border-box;
            width: 100%;
            height: 32px;
            font-size: 14px;
            line-height: 20px;
            white-space: nowrap;
        }
        .plane + .plane,
        .feeder + .feeder {
            border-top: 1px solid var(--divider-color);
        }
        .plane {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto 56px;
            align-items: center;
            gap: 12px;
        }
        .ident {
            display: flex;
            align-items: center;
            gap: 6px;
            min-width: 0;
        }
        .type {
            font-size: 13px;
            color: var(--secondary-text-color);
        }
        .position {
            flex: none;
            display: flex;
            --mdc-icon-size: 14px;
        }
        .altitude {
            font-size: 13px;
        }
        /* Heard without a position, as the card's figures count it apart. */
        .nopos {
            color: var(--secondary-text-color);
        }
        .signal {
            height: 4px;
            border-radius: 2px;
            overflow: hidden;
            background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
        }
        .signal i {
            display: block;
            height: 100%;
            background: var(--primary-color);
            transition: width 0.6s ease-out;
        }
        .feeder {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .feeder-name {
            flex: none;
            max-width: 55%;
        }
        .feeder-value {
            flex: 1 1 0;
            text-align: end;
            font-size: 13px;
            color: var(--secondary-text-color);
        }
        /* A row with the info button of a missing entity after it. */
        .feeder-main {
            flex: 1 1 0;
            min-width: 0;
            height: 100%;
            display: flex;
            align-items: center;
            gap: 10px;
            position: relative;
        }
        /* The lit area, 4 px past the row's texts and 2 px off the rules. */
        button.feeder::after,
        button.feeder-main::after {
            content: "";
            position: absolute;
            inset: 2px -4px;
            border-radius: 8px;
            pointer-events: none;
        }
        button.feeder:focus-visible,
        button.feeder-main:focus-visible {
            outline: none;
        }
        button.feeder:focus-visible::after,
        button.feeder-main:focus-visible::after {
            outline: 2px solid var(--primary-color);
            outline-offset: -2px;
        }

        .pane > .look-message {
            padding: 6px 0;
        }
        /* A problem on the line. */
        ha-card > .look-message {
            height: 100%;
            padding: 0 12px;
        }

        /* ---- The line and the whole card over it ---- */

        .look-line {
            cursor: pointer;
        }
        .look-line:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: -2px;
            border-radius: var(--ha-card-border-radius, 12px);
        }
        .look-line-rest .error {
            color: var(--primary-text-color);
        }
        .look-line-rest .error ha-icon,
        .look-line-rest ha-icon.error {
            color: var(--error-color, #db4437);
        }

        /* As wide as the card and as high as the window lets it be. */
        .look-dialog {
            padding: 0;
            max-width: none;
            max-height: calc(100dvh - 16px);
            overflow: auto;
        }
        .look-dialog > * {
            flex: none;
            width: 100%;
        }
        /* The dialog is its card's frame. Set on the card, as the dialog's own background reads the same variable. */
        :host([in-dialog]) ha-card {
            --ha-card-border-width: 0;
            --ha-card-box-shadow: none;
            --ha-card-background: transparent;
        }

        /* ---- Narrower cards. A container query measures the card inside its border. ---- */

        /* Under 400 px. */
        @container adsb-receiver (max-width: 397px) {
            .card {
                --pad: 12px;
            }
            /* The scrollbar is 1 px out of the padding's middle, so it stays off a row's lit area. */
            .pane {
                --look-before-bar: 5px;
            }
        }
        /* Under 370 px the range's tile has no room for its minutes, which its tooltip keeps. */
        @container adsb-receiver (max-width: 367px) {
            .range-window {
                display: none;
            }
        }
        /* Under 310 px. */
        @container adsb-receiver (max-width: 307px) {
            .tile {
                padding: 8px 6px;
            }
            .tile-value {
                font-size: 18px;
            }
            .plane {
                grid-template-columns: minmax(0, 1fr) auto 32px;
            }
        }

        @media (hover: hover) {
            .close:hover {
                color: var(--primary-text-color);
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .tile:hover,
            button.feeder-main:hover::after,
            button.feeder:hover::after,
            .look-line:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .levels button:hover,
            .tabs button:not(.on):hover {
                color: var(--primary-text-color);
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .gap,
            .mark,
            .signal i {
                transition: none;
            }
        }
    `
];

// src/adsb-receiver-card.ts
var MINUTE = 6e4;
var HOUR = 60 * MINUTE;
var CURVE = { width: 360, height: 40 };
var CURVE_GRID = [0.25, 0.5, 0.75];
var LEAST_TOP = 4;
var TAB_ICONS = { aircraft: "mdi:airplane", feeders: "mdi:upload-network-outline" };
var TAB_PAD_PX = 20;
var TAB_ICON_PX = 18;
var TAB_PART_GAP_PX = 6;
var TAB_GAP_PX = 4;
var BOLD_ROOM = 1.06;
var SLACK_PX2 = 0.01;
var TIP_EDGE_PX = 4;
var LINE_OPTIONS = ["layout", "grid_options", "layout_options", "visibility"];
var AdsbReceiverCard = class extends i4 {
  constructor() {
    super(...arguments);
    this.history = [];
    this.historyLoaded = false;
    this.aircraftFailed = false;
    this.lineFit = { rest: "words", label: true };
    this.tabsShow = "both";
    this.aircraftReading = false;
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measure());
    // ---- The popup over a row ----
    /** A mouse shows the popup of the row under it. A touch shows an aircraft's until the next touch, and opens a feeder. */
    this.pointAtRow = (event) => {
      const touch = event.pointerType === "touch";
      if (touch && event.type !== "pointerdown") {
        return;
      }
      const pane = event.currentTarget;
      const target = event.target;
      const row = target.closest(touch ? ".plane" : ".plane, .feeder");
      if (!row || target.closest(".look-ids-button, .look-ids")) {
        this.leaveRow();
        return;
      }
      const card = pane.parentElement.getBoundingClientRect();
      const box = row.getBoundingClientRect();
      const index = [...pane.children].indexOf(row);
      const at = { x: event.clientX - card.left, top: box.top - card.top, bottom: box.bottom - card.top };
      if (this.row?.index === index) {
        Object.assign(this.row, at);
        this.placeRowTip();
      } else {
        this.row = { index, ...at };
      }
      if (touch) {
        window.addEventListener("pointerdown", this.touchElsewhere, true);
      }
    };
    this.leaveRow = () => {
      this.row = void 0;
      window.removeEventListener("pointerdown", this.touchElsewhere, true);
    };
    this.touchElsewhere = (event) => {
      if (!event.composedPath().includes(this.renderRoot.querySelector(".pane"))) {
        this.leaveRow();
      }
    };
    this.openWhole = () => {
      const dialog = this.renderRoot.querySelector(".look-dialog");
      if (!dialog || dialog.open || !this.config) {
        return;
      }
      const inner = document.createElement("adsb-receiver-card");
      inner.toggleAttribute("in-dialog", true);
      inner.setConfig(
        Object.fromEntries(Object.entries(this.config).filter(([key]) => !LINE_OPTIONS.includes(key)))
      );
      inner.hass = this.hass;
      this.inner = inner;
      dialog.replaceChildren(inner);
      dialog.showModal();
      this.place();
      this.dialogResizes?.observe(dialog);
      window.addEventListener("resize", this.place);
      window.addEventListener("scroll", this.place, true);
      void inner.updateComplete.then(this.place);
    };
    /** Over the card, where it stays through scrolls and resizes. */
    this.place = () => {
      const dialog = this.renderRoot.querySelector("dialog[open]");
      const card = this.renderRoot.querySelector("ha-card");
      if (dialog && card) {
        placeDialog(dialog, card);
      }
    };
    this.dialogResizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(this.place);
    this.wholeClosed = () => {
      this.stopFollowing();
      this.renderRoot.querySelector(".look-dialog")?.replaceChildren();
      this.inner = void 0;
      this.renderRoot.querySelector(".look-line")?.focus();
    };
  }
  static getConfigElement() {
    return document.createElement("adsb-receiver-card-editor");
  }
  /** Offers the first receiver there is when the card is added from the picker. */
  static getStubConfig(hass) {
    return { device: hass ? receiverDevices(hass)[0] ?? "" : "", icon: "mdi:radar" };
  }
  setConfig(config) {
    const fail = (key, values = {}) => {
      throw new Error(fill(translate(browserLanguage(), `common.${key}`), values));
    };
    if (!config) {
      fail("invalid_configuration");
    }
    const removed = removedOptions(config);
    if (removed.length) {
      fail("removed_options", { options: removed.join(", ") });
    }
    if (config.device != null && typeof config.device !== "string" || config.icon != null && typeof config.icon !== "string" || config.icon_color != null && typeof config.icon_color !== "boolean") {
      fail("invalid_configuration");
    }
    if (!LAYOUTS.includes(config.layout ?? "full")) {
      fail("invalid_layout");
    }
    for (const [option, range] of [
      ["chart_rows", CHART_ROWS],
      ["list_rows", LIST_ROWS]
    ]) {
      if (!validRows(config[option], range)) {
        fail("invalid_rows", { option, least: String(range.least), most: String(range.most) });
      }
    }
    if (!validHeight(config.height)) {
      fail("invalid_height");
    }
    if (this.config && this.config.device !== config.device) {
      this.aircraft = void 0;
      this.aircraftFailed = false;
      this.aircraftOf = config.device;
      this.stopList();
    }
    this.config = {
      ...config,
      device: config.device ?? "",
      icon: config.icon?.trim() || void 0,
      // YAML reads a title such as 1090 as a number.
      title: config.title === void 0 || config.title === null ? void 0 : String(config.title),
      feeders: Array.isArray(config.feeders) ? config.feeders.filter((feeder) => !!feeder?.entity) : []
    };
  }
  // ---- The height ----
  /** In units of 50 px, for a masonry view. */
  getCardSize() {
    return Math.ceil(heightPx(this.config ?? {}, false) / 50);
  }
  /** The rows follow from the configuration, and a card wider than one section would only have more air in it. */
  getGridOptions() {
    const rows = rowsOf(this.config ?? {});
    return { columns: 12, min_columns: this.isLine() ? 6 : 9, max_columns: 12, rows, min_rows: rows, max_rows: rows };
  }
  isLine() {
    return this.config?.layout === "line";
  }
  // ---- The card's life ----
  /** The curve is read when the card comes on the page and every few minutes while it stays there. */
  connectedCallback() {
    super.connectedCallback();
    this.historyTimer = setInterval(() => void this.loadHistory(true), HISTORY_REFRESH_MS);
    void this.loadHistory(true);
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this.historyTimer);
    this.stopList();
    this.resizes?.disconnect();
    this.observed = void 0;
    this.hover = void 0;
    this.leaveRow();
    this.stopFollowing();
    this.renderRoot.querySelector("dialog[open]")?.close();
  }
  /** Home Assistant hands over a new `hass` at every change of any state, and few of them are the card's. */
  shouldUpdate(changed) {
    const previous = changed.get("hass");
    const hass = this.hass;
    if (!this.config || !hass || !previous || [...changed.keys()].some((key) => key !== "hass")) {
      return true;
    }
    return previous.entities !== hass.entities || previous.devices !== hass.devices || previous.locale !== hass.locale || previous.language !== hass.language || previous.services !== hass.services || previous.formatEntityState !== hass.formatEntityState || this.watched().some((id) => previous.states[id] !== hass.states[id]);
  }
  watched() {
    const feeders = this.feederList().flatMap((feeder) => [feeder.entity, feeder.detail]);
    return [...Object.values(this.sensors()), ...feeders].filter((id) => !!id);
  }
  updated(changed) {
    if (this.inner && changed.has("hass")) {
      this.inner.hass = this.hass;
    }
    void this.loadHistory(false);
    this.followPane();
    const card = this.renderRoot.querySelector("ha-card") ?? void 0;
    if (this.isConnected && card !== this.observed) {
      this.resizes?.disconnect();
      if (card) {
        this.resizes?.observe(card);
      }
      this.observed = card;
    }
    this.measure();
  }
  measure() {
    if (this.isLine()) {
      const fit = measureLine(this.renderRoot, this.lineFit);
      if (fit.rest !== this.lineFit.rest) {
        this.lineFit = fit;
      }
      return;
    }
    markBar(this, this.renderRoot.querySelector(".pane"));
    this.measureTabs();
    this.placeRowTip();
  }
  /**
   * Picks what the tabs show, from widths measured whatever they show now: a name stays measurable while hidden, and the
   * chosen tab's bolder name is counted for every tab, so choosing one never changes what they show.
   */
  measureTabs() {
    const tabs = this.renderRoot.querySelector(".tabs");
    if (!tabs) {
      return;
    }
    const buttons = [...tabs.querySelectorAll("button")].map((button) => {
      const others = [...button.querySelectorAll(".count, .dot")];
      return {
        name: button.querySelector(".tab-name").getBoundingClientRect().width * BOLD_ROOM,
        rest: TAB_PAD_PX + others.reduce((sum, part) => sum + TAB_PART_GAP_PX + part.getBoundingClientRect().width, 0)
      };
    });
    const names = buttons.reduce((sum, { name, rest }) => sum + name + rest, (buttons.length - 1) * TAB_GAP_PX);
    const room = tabs.clientWidth + SLACK_PX2;
    const show = names + buttons.length * (TAB_ICON_PX + TAB_PART_GAP_PX) <= room ? "both" : names <= room ? "names" : "icons";
    if (show !== this.tabsShow) {
      this.tabsShow = show;
    }
  }
  // ---- The data ----
  sensors() {
    return this.hass && this.config ? receiverSensors(this.hass, this.config.device) : {};
  }
  /**
   * The feeders' rows: those added in the integration, then the card's own. Kept until the registries or the
   * configuration change, as finding them reads every entity, and shouldUpdate asks on every state change in the house.
   */
  feederList() {
    if (!this.config) {
      return [];
    }
    const cached = this.feederCache;
    if (cached?.config === this.config && cached.entities === this.hass?.entities && cached.devices === this.hass?.devices) {
      return cached.rows;
    }
    const rows = feederRows(this.hass, this.config);
    this.feederCache = { config: this.config, entities: this.hass?.entities, devices: this.hass?.devices, rows };
    return rows;
  }
  /** The feeders that are down, unavailable or missing. */
  feedersDown() {
    return this.feederList().filter((feeder) => feederState(this.hass?.states[feeder.entity]) === "error");
  }
  /** Reads the curve again when `again`, otherwise only when its sensor has changed since the last read. */
  async loadHistory(again) {
    const hass = this.hass;
    const id = this.sensors().aircraft_tracked;
    if (!hass || !id || !again && this.historyOf === id) {
      return;
    }
    if (this.historyOf !== id) {
      this.history = [];
      this.historyLoaded = false;
      this.historyOf = id;
    }
    const now = Date.now();
    try {
      const rows = await fetchStatistics(hass, id, now - (HISTORY_HOURS + 2) * HOUR, now);
      if (this.historyOf === id) {
        this.history = rows;
        this.historyLoaded = true;
      }
    } catch (error) {
      console.warn("adsb-receiver-card: could not read the history of", id, error);
    }
  }
  /**
   * Whether the card has the aircraft and they can be read, with ADS-B Live's action, of a receiver that answers. Behind the
   * feeders' tab they are read too, for their own tab's count.
   */
  aircraftRead() {
    const hass = this.hass;
    return !!hass && this.isConnected && !this.isLine() && this.panes().includes("aircraft") && hasReceiverAircraft(hass) && receiverStatus(hass, this.sensors()) !== "unavailable";
  }
  /** Reads the aircraft now and every AIRCRAFT_REFRESH_MS while they can be, and stops when they can't. */
  followPane() {
    if (!this.aircraftRead()) {
      this.stopList();
    } else if (!this.listTimer) {
      void this.loadAircraft();
      this.listTimer = setInterval(() => void this.loadAircraft(), AIRCRAFT_REFRESH_MS);
    }
  }
  stopList() {
    clearInterval(this.listTimer);
    this.listTimer = void 0;
  }
  async loadAircraft() {
    const hass = this.hass;
    const device = this.config?.device;
    if (!hass || !device || this.aircraftReading) {
      return;
    }
    this.aircraftOf = device;
    this.aircraftReading = true;
    try {
      const answer = await fetchReceiverAircraft(hass, device);
      if (this.aircraftOf === device) {
        this.aircraft = answer;
        this.aircraftFailed = false;
      }
    } catch (error) {
      console.warn("adsb-receiver-card: could not read the aircraft of", device, error);
      if (this.aircraftOf === device && !this.aircraft) {
        this.aircraftFailed = true;
      }
    } finally {
      this.aircraftReading = false;
    }
    if (this.aircraftOf !== device && this.aircraftRead()) {
      void this.loadAircraft();
    }
  }
  // ---- Drawing ----
  render() {
    const { config, hass } = this;
    if (!hass || !config) {
      return A;
    }
    const sensors = this.sensors();
    const status = receiverStatus(hass, sensors);
    const height = heightPx(config, this.layout === "grid");
    const card = (content, classes = `${status} ${config.icon_color === false ? "" : "tinted"}`) => b2`<ha-card class=${classes} style="height: ${height}px">${content}</ha-card>`;
    if (!hass.devices?.[config.device] || !Object.keys(sensors).length) {
      return card(this.trouble(), "");
    }
    if (this.isLine()) {
      return b2`${card(this.line(sensors, status))}
                <dialog
                    class="look-dialog"
                    aria-label=${receiverName(hass, config)}
                    @close=${this.wholeClosed}
                    @pointerdown=${closeBeside}
                    @click=${closeBeside}
                ></dialog>`;
    }
    const gap = gapOf(config, height);
    return card(
      b2`<div class="card" style="--gap: ${gap}px; gap: ${gap}px">
                ${this.header(sensors, status)} ${shows(config, "show_figures") ? this.figures(sensors) : A}
                ${shows(config, "show_curve") ? this.curve(sensors) : A}
                ${shows(config, "show_meter") ? this.meter(sensors) : A} ${hasList(config) ? this.list(sensors) : A}
                ${this.rowTip()}
            </div>`
    );
  }
  /** The card when no receiver is chosen or the one chosen isn't there, with only its own icon and title over it. */
  trouble() {
    const { device, icon, title } = this.config;
    const beside = this.isLine();
    const message2 = device ? problem("missing", this.text("common.no_receiver"), { beside }) : problem("setup", this.text("common.choose_receiver"), { beside });
    if (beside) {
      return message2;
    }
    const header = icon || title?.trim() ? b2`<div class="look-header">
                      ${this.disc()} ${title?.trim() ? b2`<span class="look-title" title=${title}>${title}</span>` : A}
                  </div>` : A;
    return b2`<div class="card">${header} ${message2}</div>`;
  }
  disc() {
    const icon = this.config?.icon;
    return icon ? b2`<div class="look-disc"><ha-icon .icon=${icon}></ha-icon></div>` : A;
  }
  header(sensors, status) {
    const { config, hass } = this;
    const title = receiverName(hass, config);
    const news = this.news(sensors, status);
    const sub = b2`<div class="look-sub cut" title=${news}>${news}</div>`;
    const titled = hasTitle(config);
    return b2`<div>
            <div class="look-header">
                ${this.disc()} ${titled ? b2`<span class="look-title" title=${title}>${title}</span>` : sub}
                <span class="pill">${this.text(`status.${status}`)}</span>
                ${this.hasAttribute("in-dialog") ? b2`<button
                              class="close"
                              title=${this.text("common.close")}
                              aria-label=${this.text("common.close")}
                              @click=${() => this.closest("dialog")?.close()}
                          >
                              <ha-icon icon="mdi:close"></ha-icon>
                          </button>` : A}
            </div>
            ${titled ? sub : A}
        </div>`;
  }
  /** What comes in from the receiver, or when it last heard an aircraft while it tracks none. */
  news(sensors, status) {
    if (status === "unavailable") {
      return this.text("unavailable");
    }
    const silence = this.silence(sensors);
    if (silence) {
      return silence;
    }
    const positions = valueOf(this.hass, sensors.positions_per_minute);
    return [
      this.text("rates.messages", { value: this.number(sensors.messages_per_second) }),
      this.text(positions === 1 ? "rates.positions_one" : "rates.positions", { value: this.number(sensors.positions_per_minute) })
    ].join(" \xB7 ");
  }
  /** When an aircraft was last heard, once the recorder has answered, or nothing while one is tracked. */
  silence(sensors) {
    const id = sensors.aircraft_tracked;
    if (!id || valueOf(this.hass, id) !== 0 || !this.historyLoaded) {
      return void 0;
    }
    const heard = lastHeard(this.history, Date.parse(this.hass.states[id].last_changed));
    if (heard === null) {
      return this.text("quiet.nothing", { hours: this.whole(HISTORY_HOURS) });
    }
    const ago = Math.max(Date.now() - heard, MINUTE);
    return ago < HOUR ? this.text("quiet.minutes", { value: this.whole(Math.floor(ago / MINUTE)) }) : this.text("quiet.hours", { value: this.whole(Math.floor(ago / HOUR)) });
  }
  figures(sensors) {
    const tile = (entityId, name, unit = "", minutes = "") => {
      const label = this.text(`figures.${name}`);
      const shown = this.number(entityId);
      return b2`<button
                class="tile"
                title=${[label, minutes].filter(Boolean).join(" ")}
                ?disabled=${!entityId}
                @click=${() => this.moreInfo(entityId)}
            >
                <span class="cut tile-name">${label}${minutes ? b2`<span class="range-window"> ${minutes}</span>` : A}</span>
                <span class="cut tile-value">${shown}${unit && shown !== "\u2013" ? b2`<span class="unit"> ${unit}</span>` : A}</span>
            </button>`;
    };
    const range = sensors.max_range;
    return b2`<div class="figures">
            ${tile(sensors.aircraft_tracked, "tracked")} ${tile(sensors.aircraft_with_position, "with_position")}
            ${tile(
      range,
      "range",
      String((range && this.hass.states[range]?.attributes.unit_of_measurement) ?? ""),
      this.text("figures.range_window", { minutes: this.whole(RANGE_MINUTES) })
    )}
        </div>`;
  }
  // ---- The curve ----
  curveOf(entityId) {
    const now = Date.now();
    const start = now - HISTORY_HOURS * HOUR;
    if (!this.historyLoaded || !entityId) {
      return { path: "", peak: 0, lone: false, points: [], max: LEAST_TOP, start, now };
    }
    const current = valueOf(this.hass, entityId);
    const points = curvePoints(this.history, start, now, current);
    const peak = peakOf(this.history, start, current);
    const max = Math.max(peak, LEAST_TOP);
    return {
      path: linePath(points, start, now, CURVE.width, CURVE.height, max),
      peak,
      lone: points.length === 1,
      // The point before the start is only where the line comes from, never one to point at.
      points: points.filter((point) => point.time >= start),
      max,
      start,
      now
    };
  }
  curve(sensors) {
    const curve = this.curveOf(sensors.aircraft_tracked);
    const { path, peak, lone, max } = curve;
    const hovered = this.hover === void 0 ? void 0 : nearest(curve.points, this.hover);
    const x2 = hovered ? (hovered.time - curve.start) / (curve.now - curve.start) * 100 : 0;
    const y3 = hovered ? (1 + (1 - Math.min(hovered.value, max) / max) * (CURVE.height - 2)) / CURVE.height * 100 : 0;
    return b2`<div class="curve" style="--chart-rows: ${this.config?.chart_rows ?? CHART_ROWS.preferred}">
            <div
                class="plot look-plot"
                tabindex="0"
                role="img"
                aria-label=${this.text("curve.label")}
                @pointerdown=${(event) => this.pointAt(event, curve)}
                @pointermove=${(event) => this.pointAt(event, curve)}
                @pointerleave=${(event) => {
      if (event.pointerType !== "touch") {
        this.hover = void 0;
      }
    }}
                @keydown=${(event) => this.moveAlong(event, curve.points)}
                @blur=${() => this.hover = void 0}
            >
                <svg viewBox="0 0 ${CURVE.width} ${CURVE.height}" preserveAspectRatio="none" aria-hidden="true">
                    ${CURVE_GRID.map(
      (at) => w`<line class="grid" x1=${CURVE.width * at} x2=${CURVE.width * at} y1="0" y2=${CURVE.height}></line>`
    )}
                    <line class="grid" x1="0" x2=${CURVE.width} y1=${CURVE.height / 2} y2=${CURVE.height / 2}></line>
                    <path class="series ${lone ? "lone" : ""}" d=${path}></path>
                </svg>
                ${peak > 0 ? b2`<div class="look-plate look-legend">${this.text("curve.peak")} <b>${this.whole(peak)}</b></div>` : A}
                ${hovered ? b2`<i class="cursor" style="left: ${x2.toFixed(2)}%"></i
                              ><i class="point" style="left: ${x2.toFixed(2)}%; top: ${y3.toFixed(2)}%"></i>` : A}
            </div>
            <div class="axis">
                <span>${this.text("curve.past", { hours: this.whole(HISTORY_HOURS) })}</span>
                <span class="middle">${this.text("curve.middle", { hours: this.whole(HISTORY_HOURS / 2) })}</span>
                <span>${this.text("curve.now")}</span>
            </div>
            ${hovered ? this.tip(hovered, x2) : A}
        </div>`;
  }
  /** The hour pointed at with its mean and maximum, or the present value. */
  tip(point, x2) {
    const place = x2 < 50 ? `left: calc(${x2.toFixed(2)}% + 12px)` : `right: calc(${(100 - x2).toFixed(2)}% + 12px)`;
    const line = (key, value) => b2`<span><span>${this.text(`curve.${key}`)}</span><span>${this.oneDecimal(value)}</span></span>`;
    const { hour } = point;
    return b2`<div class="look-tip" style="${place}; top: 0" aria-hidden="true">
            <b>${hour === void 0 ? this.text("curve.present") : `${this.clock(hour)}\u2013${this.clock(hour + HOUR)}`}</b>
            ${hour === void 0 ? line("tracked", point.value) : b2`${line("mean", point.value)} ${point.max === void 0 ? A : line("most", point.max)}`}
        </div>`;
  }
  pointAt(event, curve) {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width && curve.points.length) {
      const share = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
      this.hover = nearest(curve.points, curve.start + share * (curve.now - curve.start))?.time;
    }
  }
  /** The arrow keys move along the curve's points, Home and End to their ends. */
  moveAlong(event, points) {
    const last = points.length - 1;
    const at = this.hover === void 0 ? -1 : points.indexOf(nearest(points, this.hover));
    const next = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: last }[event.key];
    if (next !== void 0 && last >= 0) {
      event.preventDefault();
      this.hover = points[Math.min(Math.max(next, 0), last)].time;
    }
  }
  // ---- Signal and noise ----
  meter(sensors) {
    const places = meter(valueOf(this.hass, sensors.signal), valueOf(this.hass, sensors.noise));
    const level = (key) => b2`<button class="cut" ?disabled=${!sensors[key]} @click=${() => this.moreInfo(sensors[key])}>
                ${this.text(`meter.${key}`)} <b>${this.withUnit(sensors[key])}</b>
            </button>`;
    const mark = (at) => b2`<i class="mark" style="left: ${at.toFixed(1)}%"></i>`;
    return b2`<div>
            <div class="levels">${level("noise")} ${level("signal")}</div>
            <div class="bar">
                ${places && places.signal !== null ? b2`<i
                                  class="gap"
                                  style="left: ${Math.min(places.noise, places.signal).toFixed(1)}%; width: ${Math.abs(
      places.signal - places.noise
    ).toFixed(1)}%"
                              ></i
                              >${mark(places.signal)}` : A}
                ${places ? mark(places.noise) : A}
            </div>
        </div>`;
  }
  // ---- The aircraft and the feeders ----
  /** The panes there are. The tabs go when the receiver has no feeders, unless the feeders are all the list has. */
  panes() {
    const aircraft = shows(this.config, "show_aircraft");
    const feeders = shows(this.config, "show_feeders") && (!aircraft || this.feederList().length > 0);
    return [...aircraft ? ["aircraft"] : [], ...feeders ? ["feeders"] : []];
  }
  /** The pane picked from its tab, or else the feeders while one of them has a problem, and the aircraft otherwise. */
  shownPane() {
    const panes = this.panes();
    if (this.picked && panes.includes(this.picked)) {
      return this.picked;
    }
    return panes.includes("feeders") && this.feedersDown().length ? "feeders" : panes[0];
  }
  list(sensors) {
    const tabs = this.panes().length > 1;
    const height = listHeight(this.config) + (tabbed(this.config) && !tabs ? TABS : 0);
    const grows = shows(this.config, "show_curve") ? 0 : 1;
    return b2`${tabs ? this.tabs(sensors) : A}
            <div
                class="pane look-scroll"
                style="flex: ${grows} 0 ${height}px"
                @pointerdown=${this.pointAtRow}
                @pointermove=${this.pointAtRow}
                @pointerleave=${(event) => event.pointerType !== "touch" && this.leaveRow()}
                @scroll=${this.leaveRow}
            >
                ${this.shownPane() === "aircraft" ? this.planes() : this.feeders()}
            </div>`;
  }
  tabs(sensors) {
    const shown = this.shownPane();
    const counts = {
      aircraft: this.aircraft && this.aircraftRead() ? this.whole(this.aircraft.aircraft.length) : this.number(sensors.aircraft_tracked),
      feeders: this.whole(this.feederList().length)
    };
    const problem2 = this.text("feeders.problem");
    return b2`<div class="tabs show-${this.tabsShow}" role="tablist">
            ${this.panes().map((pane) => {
      const name = this.text(pane === "aircraft" ? "list.title" : "feeders.title");
      return b2`<button
                    class=${shown === pane ? "on" : ""}
                    role="tab"
                    aria-selected=${shown === pane ? "true" : "false"}
                    aria-label="${name} ${counts[pane]}"
                    title=${this.tabsShow === "icons" ? name : A}
                    @click=${() => {
        this.picked = pane;
        this.leaveRow();
      }}
                >
                    ${this.tabsShow === "names" ? A : b2`<ha-icon .icon=${TAB_ICONS[pane]}></ha-icon>`}
                    <span class="tab-name">${name}</span><span class="count">${counts[pane]}</span>
                    ${pane === "feeders" && this.feedersDown().length ? b2`<span class="dot error" role="img" aria-label=${problem2} title=${problem2}></span>` : A}
                </button>`;
    })}
        </div>`;
  }
  planes() {
    const failed = () => nothingToShow("mdi:cloud-off-outline", this.text("list.failed"));
    if (receiverStatus(this.hass, this.sensors()) === "unavailable" || !hasReceiverAircraft(this.hass)) {
      return failed();
    }
    if (!this.aircraft) {
      return this.aircraftFailed ? failed() : A;
    }
    const { aircraft, altitude_unit } = this.aircraft;
    return aircraft.length ? byHeard(aircraft).map((plane) => this.plane(plane, altitude_unit)) : nothingToShow("mdi:airplane-off", this.text("list.empty"));
  }
  plane(plane, unit) {
    const altitude = plane.on_ground ? this.text("list.ground") : plane.altitude === void 0 ? "\u2013" : `${this.whole(plane.altitude)} ${unit}`;
    const nowhere = this.text("list.not_located");
    return b2`<div class="plane ${plane.position ? "" : "nopos"}">
            <span class="ident"
                ><span class="cut"
                    ><span class="callsign">${plane.name}</span>${plane.type ? b2` <span class="type">${plane.type}</span>` : A}</span
                >${plane.position ? A : b2`<ha-icon class="position" icon="mdi:crosshairs-question" role="img" aria-label=${nowhere}></ha-icon>`}</span
            >
            <span class="altitude">${altitude}</span>
            <span class="signal"
                >${plane.rssi === void 0 ? A : b2`<i style="width: ${meterPlace(plane.rssi).toFixed(1)}%"></i>`}</span
            >
        </div>`;
  }
  feeders() {
    const feeders = this.feederList();
    return feeders.length ? feeders.map((feeder) => this.feeder(feeder)) : nothingToShow("mdi:upload-off-outline", this.text("feeders.none"));
  }
  feeder(feeder) {
    const { states } = this.hass;
    const ids = [feeder.entity, feeder.detail].filter((id) => !!id);
    const missing = ids.filter((id) => !states[id]);
    const values = (this.nameless(feeder) ? ids.filter((id) => states[id]) : ids).map((id) => this.stateText(id));
    const content = b2`<span class="dot ${feederState(states[feeder.entity])}"></span>
            <span class="feeder-name cut">${this.feederName(feeder)}</span>
            <span class="feeder-value cut">${[...new Set(values)].join(", ")}</span>`;
    const open = () => this.moreInfo(feeder.entity);
    if (!missing.length) {
      return b2`<button class="feeder" @click=${open}>${content}</button>`;
    }
    return b2`<div class="feeder">
            ${states[feeder.entity] ? b2`<button class="feeder-main" @click=${open}>${content}</button>` : b2`<div class="feeder-main">${content}</div>`}
            ${idsInfo(missing)}
        </div>`;
  }
  /** Whether the feeder's entity is missing and the card has no name for it either. */
  nameless(feeder) {
    return !feeder.name && !this.hass?.states[feeder.entity];
  }
  stateText(entityId) {
    const entity = this.hass.states[entityId];
    return entity ? this.hass.formatEntityState?.(entity) ?? entity.state : this.text("common.no_entity");
  }
  feederName(feeder) {
    const entity = this.hass?.states[feeder.entity];
    return feeder.name || entity && this.hass?.formatEntityName?.(entity, [{ type: "device" }, { type: "entity" }]) || entity?.attributes.friendly_name || (entity ? feeder.entity : this.text("common.no_entity"));
  }
  rowTip() {
    const index = this.row?.index;
    if (index === void 0) {
      return A;
    }
    const aircraft = this.shownPane() === "aircraft";
    const plane = aircraft && this.aircraft ? byHeard(this.aircraft.aircraft)[index] : void 0;
    const feeder = aircraft ? void 0 : this.feederList()[index];
    if (!plane && (!feeder || this.nameless(feeder))) {
      return A;
    }
    const lines = plane ? this.planeLines(plane) : this.feederLines(feeder);
    return b2`<div class="look-tip row-tip" aria-hidden="true">
            <b>${plane ? plane.name : this.feederName(feeder)}</b>
            ${lines.map(([name, value]) => b2`<span><span>${name}</span><span>${value}</span></span>`)}
        </div>`;
  }
  /** What is known of an aircraft besides its altitude, which its row always shows whole. */
  planeLines(plane) {
    const ago = heardAgo(plane.heard, Date.now());
    const lines = [
      ["type", plane.type],
      ["registration", plane.registration === plane.name ? void 0 : plane.registration],
      ["speed", plane.speed_kmh === void 0 ? void 0 : `${this.whole(plane.speed_kmh)} km/h`],
      ["signal", plane.rssi === void 0 ? void 0 : `${this.oneDecimal(plane.rssi)} dBFS`],
      ["position", plane.position ? void 0 : this.text("list.unknown")],
      ["heard", ago ? this.text(`list.${ago.unit}`, { value: this.whole(ago.value) }) : void 0]
    ];
    return lines.flatMap(([key, value]) => value ? [[this.text(`list.${key}`), value]] : []);
  }
  feederLines(feeder) {
    const detail = feeder.detail ? this.hass.states[feeder.detail] : void 0;
    const name = detail && this.hass.formatEntityName?.(detail, [{ type: "entity" }]);
    return [
      [this.text("feeders.status"), this.stateText(feeder.entity)],
      ...feeder.detail ? [[name || this.text("feeders.detail"), this.stateText(feeder.detail)]] : []
    ];
  }
  /** Above the row, or under it where there is no room above, and whole inside the card. */
  placeRowTip() {
    const tip = this.renderRoot.querySelector(".row-tip");
    const card = tip?.parentElement;
    if (!tip || !card || !this.row) {
      return;
    }
    const { x: x2, top, bottom } = this.row;
    const within = (at, size, room) => Math.max(TIP_EDGE_PX, Math.min(at, room - size - TIP_EDGE_PX));
    const above = top - tip.offsetHeight - TIP_EDGE_PX;
    tip.style.left = `${within(x2 - tip.offsetWidth / 2, tip.offsetWidth, card.clientWidth)}px`;
    tip.style.top = `${above >= TIP_EDGE_PX ? above : within(bottom + TIP_EDGE_PX, tip.offsetHeight, card.clientHeight)}px`;
  }
  // ---- The line ----
  /** The receiver's status on one row with its figures, or what is wrong in their place, which opens the whole card. */
  line(sensors, status) {
    const text = this.text(`status.${status}`);
    const rest = this.lineParts(sensors, status);
    const label = [text, ...rest.map((part) => part.long)].join(", ");
    return b2`<div
            class="look-line look-line-inset look-fit-${this.lineFit.rest}"
            role="button"
            tabindex="0"
            aria-haspopup="dialog"
            aria-label=${label}
            title=${label}
            @click=${this.openWhole}
            @keydown=${(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this.openWhole();
      }
    }}
        >
            ${this.disc()}
            <span class="look-line-main">${text}</span>
            ${lineRest(rest, this.lineFit)}
        </div>`;
  }
  lineParts(sensors, status) {
    const down = shows(this.config, "show_feeders") ? this.feedersDown() : [];
    if (down.length) {
      const long = down.length === 1 ? this.nameless(down[0]) ? this.feederName(down[0]) : this.text("feeders.down", { name: this.feederName(down[0]) }) : this.text("feeders.several_down", { count: this.whole(down.length) });
      return [
        { short: this.whole(down.length), icon: "mdi:alert-circle", tone: "error", title: long },
        { long, tone: "error" }
      ];
    }
    if (status === "unavailable") {
      return [];
    }
    const silence = this.silence(sensors);
    if (silence) {
      return [{ long: silence }];
    }
    const part = (id, key, icon) => ({
      long: `${this.number(id)} ${this.text(`figures.${key}`).toLocaleLowerCase(this.language())}`,
      short: this.number(id),
      icon
    });
    return [
      part(sensors.aircraft_tracked, "tracked", "mdi:airplane"),
      part(sensors.aircraft_with_position, "with_position", "mdi:crosshairs-gps")
    ];
  }
  stopFollowing() {
    this.dialogResizes?.disconnect();
    window.removeEventListener("resize", this.place);
    window.removeEventListener("scroll", this.place, true);
  }
  // ---- Texts ----
  moreInfo(entityId) {
    if (entityId) {
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }
  }
  /** The sensor's number in the viewer's format, or a dash when it has none. */
  number(entityId) {
    const value = valueOf(this.hass, entityId);
    return value === null ? "\u2013" : formatNumber(value, this.numberFormat(), entityId ? this.hass?.entities?.[entityId]?.display_precision : void 0);
  }
  withUnit(entityId) {
    const shown = this.number(entityId);
    const unit = entityId ? this.hass?.states[entityId]?.attributes.unit_of_measurement : void 0;
    return unit && shown !== "\u2013" ? `${shown} ${unit}` : shown;
  }
  whole(value) {
    return formatNumber(value, this.numberFormat(), 0);
  }
  /** With a decimal only when the number isn't whole. */
  oneDecimal(value) {
    return formatNumber(value, this.numberFormat(), Number.isInteger(value) ? 0 : 1);
  }
  clock(time) {
    const language = this.language();
    if (this.clockFormat?.language !== language) {
      this.clockFormat = { language, format: new Intl.DateTimeFormat(language, { hour: "numeric", minute: "2-digit" }) };
    }
    return this.clockFormat.format.format(time);
  }
  numberFormat() {
    return { language: this.language(), number_format: this.hass?.locale?.number_format };
  }
  text(key, values = {}) {
    return fill(translate(this.language(), key), values);
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
AdsbReceiverCard.styles = styles;
__decorateClass([
  n4({ attribute: false })
], AdsbReceiverCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], AdsbReceiverCard.prototype, "layout", 2);
__decorateClass([
  r5()
], AdsbReceiverCard.prototype, "config", 2);
__decorateClass([
  r5()
], AdsbReceiverCard.prototype, "history", 2);
__decorateClass([
  r5()
], AdsbReceiverCard.prototype, "historyLoaded", 2);
__decorateClass([
  r5()
], AdsbReceiverCard.prototype, "picked", 2);
__decorateClass([
  r5()
], AdsbReceiverCard.prototype, "aircraft", 2);
__decorateClass([
  r5()
], AdsbReceiverCard.prototype, "aircraftFailed", 2);
__decorateClass([
  r5()
], AdsbReceiverCard.prototype, "hover", 2);
__decorateClass([
  r5()
], AdsbReceiverCard.prototype, "row", 2);
__decorateClass([
  r5()
], AdsbReceiverCard.prototype, "lineFit", 2);
__decorateClass([
  r5()
], AdsbReceiverCard.prototype, "tabsShow", 2);
function fill(text, values) {
  return text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}
function nearest(points, time) {
  return points.length ? points.reduce((best, point) => Math.abs(point.time - time) < Math.abs(best.time - time) ? point : best) : void 0;
}
if (!customElements.get("adsb-receiver-card")) {
  console.info(
    `%c  ADSB-RECEIVER-CARD 
%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray"
  );
  const registry = window;
  registry.customCards = registry.customCards ?? [];
  registry.customCards.push({
    type: "adsb-receiver-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/adsb_live#receiver-card",
    preview: true
  });
  customElements.define("adsb-receiver-card", AdsbReceiverCard);
}
export {
  AdsbReceiverCard
};
