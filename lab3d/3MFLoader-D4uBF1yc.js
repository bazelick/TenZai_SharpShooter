import { $ as e, A as t, F as n, Ft as r, Kn as i, St as a, Tn as o, Vn as s, bt as c, c as l, d as u, et as d, f, ft as p, it as m, jn as h, k as g, or as _, pt as v, s as y, v as b, vt as x, xt as S } from "./three.core-CDY7vLG-.js";
import { t as C } from "./BufferGeometryUtils-DH1CnHEY.js";
import { unzipSync as w } from "./fflate.module-JnETcu5X.js";
//#region node_modules/three/examples/jsm/loaders/3MFLoader.js
var T = h, E = "http://schemas.microsoft.com/3dmanufacturing/beamlattice/2017/02", D = "http://schemas.microsoft.com/3dmanufacturing/beamlattice/balls/2020/07", O = class extends m {
	constructor(e) {
		super(e), this.availableExtensions = [];
	}
	load(e, t, n, r) {
		let i = this, a = new g(i.manager);
		a.setPath(i.path), a.setResponseType("arraybuffer"), a.setRequestHeader(i.requestHeader), a.setWithCredentials(i.withCredentials), a.load(e, function(n) {
			try {
				t(i.parse(n));
			} catch (t) {
				r ? r(t) : console.error(t), i.manager.itemError(e);
			}
		}, n, r);
	}
	parse(h) {
		let g = this, O = new i(this.manager);
		function k(e) {
			let t = null, n = null, r, i, a = [], o = [], s, c = {}, l = {}, u = {}, d = new TextDecoder();
			try {
				t = w(new Uint8Array(e));
			} catch (e) {
				if (e instanceof ReferenceError) return console.error("THREE.3MFLoader: fflate missing and file is compressed."), null;
			}
			let f = null;
			for (n in t) n.match(/\_rels\/.rels$/) ? r = n : n.match(/3D\/_rels\/.*\.model\.rels$/) ? i = n : n.match(/^3D\/[^\/]*\.model$/) ? f = n : n.match(/^3D\/.*\/.*\.model$/) ? a.push(n) : n.match(/^3D\/Textures?\/.*/) && o.push(n);
			if (a.push(f), r === void 0) throw Error("THREE.ThreeMFLoader: Cannot find relationship file `rels` in 3MF archive.");
			let p = t[r], m = A(d.decode(p));
			if (i) {
				let e = t[i];
				s = A(d.decode(e));
			}
			for (let e = 0; e < a.length; e++) {
				let n = a[e], r = t[n], i = d.decode(r), o = new DOMParser().parseFromString(i, "application/xml");
				o.documentElement.nodeName.toLowerCase() !== "model" && console.error("THREE.3MFLoader: Error loading 3MF - no 3MF document found: ", n);
				let s = o.querySelector("model"), l = {};
				for (let e = 0; e < s.attributes.length; e++) {
					let t = s.attributes[e];
					t.name.match(/^xmlns:(.+)$/) && (l[t.value] = RegExp.$1);
				}
				let u = W(s);
				u.xml = s, 0 < Object.keys(l).length && (u.extensions = l), c[n] = u;
			}
			for (let e = 0; e < o.length; e++) {
				let n = o[e];
				u[n] = t[n].buffer;
			}
			return {
				rels: m,
				modelRels: s,
				model: c,
				printTicket: l,
				texture: u
			};
		}
		function A(e) {
			let t = [], n = new DOMParser().parseFromString(e, "application/xml").querySelectorAll("Relationship");
			for (let e = 0; e < n.length; e++) {
				let r = n[e], i = {
					target: r.getAttribute("Target"),
					id: r.getAttribute("Id"),
					type: r.getAttribute("Type")
				};
				t.push(i);
			}
			return t;
		}
		function j(e) {
			let t = {};
			for (let n = 0; n < e.length; n++) {
				let r = e[n], i = r.getAttribute("name");
				0 <= [
					"Title",
					"Designer",
					"Description",
					"Copyright",
					"LicenseTerms",
					"Rating",
					"CreationDate",
					"ModificationDate"
				].indexOf(i) && (t[i] = r.textContent);
			}
			return t;
		}
		function ee(e) {
			let t = {
				id: e.getAttribute("id"),
				basematerials: []
			}, n = e.querySelectorAll("base");
			for (let e = 0; e < n.length; e++) {
				let r = n[e], i = F(r);
				i.index = e, t.basematerials.push(i);
			}
			return t;
		}
		function te(e) {
			return {
				id: e.getAttribute("id"),
				path: e.getAttribute("path"),
				contenttype: e.getAttribute("contenttype"),
				tilestyleu: e.getAttribute("tilestyleu"),
				tilestylev: e.getAttribute("tilestylev"),
				filter: e.getAttribute("filter")
			};
		}
		function ne(e) {
			let t = {
				id: e.getAttribute("id"),
				texid: e.getAttribute("texid"),
				displaypropertiesid: e.getAttribute("displaypropertiesid")
			}, n = e.querySelectorAll("tex2coord"), r = [];
			for (let e = 0; e < n.length; e++) {
				let t = n[e], i = t.getAttribute("u"), a = t.getAttribute("v");
				r.push(parseFloat(i), parseFloat(a));
			}
			return t.uvs = new Float32Array(r), t;
		}
		function re(e) {
			let t = {
				id: e.getAttribute("id"),
				displaypropertiesid: e.getAttribute("displaypropertiesid")
			}, n = e.querySelectorAll("color"), r = [], i = new f();
			for (let e = 0; e < n.length; e++) {
				let t = n[e].getAttribute("color");
				i.setStyle(t.substring(0, 7), T), r.push(i.r, i.g, i.b);
			}
			return t.colors = new Float32Array(r), t;
		}
		function M(e) {
			let t = e.children, n = {};
			for (let e = 0; e < t.length; e++) {
				let r = { type: t[e].nodeName.substring(2) };
				for (let n = 0; n < t[e].attributes.length; n++) {
					let i = t[e].attributes[n];
					i.specified && (r[i.name] = i.value);
				}
				n[t[e].getAttribute("identifier")] = r;
			}
			return n;
		}
		function N(e) {
			let t = {
				id: e.getAttribute("id"),
				displayname: e.getAttribute("displayname")
			}, n = e.children, r = {};
			for (let e = 0; e < n.length; e++) {
				let t = n[e];
				if (t.nodeName === "i:in" || t.nodeName === "i:out") r[t.nodeName === "i:in" ? "inputs" : "outputs"] = M(t);
				else {
					let e = t.children, n = {
						op: t.nodeName.substring(2),
						identifier: t.getAttribute("identifier")
					};
					for (let t = 0; t < e.length; t++) n[e[t].nodeName.substring(2)] = M(e[t]);
					r[n.identifier] = n;
				}
			}
			return t.operations = r, t;
		}
		function P(e) {
			let t = { id: e.getAttribute("id") }, n = e.querySelectorAll("pbmetallic"), r = [];
			for (let e = 0; e < n.length; e++) {
				let t = n[e];
				r.push({
					name: t.getAttribute("name"),
					metallicness: parseFloat(t.getAttribute("metallicness")),
					roughness: parseFloat(t.getAttribute("roughness"))
				});
			}
			return t.data = r, t;
		}
		function F(e) {
			let t = {};
			return t.name = e.getAttribute("name"), t.displaycolor = e.getAttribute("displaycolor"), t.displaypropertiesid = e.getAttribute("displaypropertiesid"), t;
		}
		function I(e) {
			let t = {}, n = [], r = e.querySelectorAll("vertices vertex");
			for (let e = 0; e < r.length; e++) {
				let t = r[e], i = t.getAttribute("x"), a = t.getAttribute("y"), o = t.getAttribute("z");
				n.push(parseFloat(i), parseFloat(a), parseFloat(o));
			}
			t.vertices = new Float32Array(n);
			let i = [], a = [], o = e.querySelectorAll("triangles triangle");
			for (let e = 0; e < o.length; e++) {
				let t = o[e], n = t.getAttribute("v1"), r = t.getAttribute("v2"), s = t.getAttribute("v3"), c = t.getAttribute("p1"), l = t.getAttribute("p2"), u = t.getAttribute("p3"), d = t.getAttribute("pid"), f = {};
				f.v1 = parseInt(n, 10), f.v2 = parseInt(r, 10), f.v3 = parseInt(s, 10), a.push(f.v1, f.v2, f.v3), c && (f.p1 = parseInt(c, 10)), l && (f.p2 = parseInt(l, 10)), u && (f.p3 = parseInt(u, 10)), d && (f.pid = d), 0 < Object.keys(f).length && i.push(f);
			}
			t.triangleProperties = i, t.triangles = new Uint32Array(a);
			let s = e.getElementsByTagNameNS(E, "beamlattice")[0];
			return s !== void 0 && (t.beamlattice = L(s)), t;
		}
		function L(e) {
			let t = {
				radius: parseFloat(e.getAttribute("radius")),
				minLength: parseFloat(e.getAttribute("minlength")),
				cap: e.getAttribute("cap") || "sphere",
				ballMode: e.getAttributeNS(D, "ballmode") || "none",
				ballRadius: parseFloat(e.getAttributeNS(D, "ballradius")),
				beams: [],
				balls: []
			}, n = e.getAttribute("clippingmode") || e.getAttribute("clipping");
			n !== null && n !== "none" && console.warn("THREE.3MFLoader: Beam lattice clipping is not supported. The lattice is rendered unclipped.");
			let r = e.getElementsByTagNameNS(E, "beam");
			for (let e = 0; e < r.length; e++) {
				let n = r[e], i = {
					v1: parseInt(n.getAttribute("v1"), 10),
					v2: parseInt(n.getAttribute("v2"), 10)
				}, a = n.getAttribute("r1"), o = n.getAttribute("r2");
				a !== null && (i.r1 = parseFloat(a)), o !== null && (i.r2 = parseFloat(o)), t.beams.push(i);
			}
			let i = e.getElementsByTagNameNS(D, "ball");
			for (let e = 0; e < i.length; e++) {
				let n = i[e], r = { vindex: parseInt(n.getAttribute("vindex"), 10) }, a = n.getAttribute("r");
				a !== null && (r.r = parseFloat(a)), t.balls.push(r);
			}
			return t;
		}
		function R(e) {
			let t = [], n = e.querySelectorAll("component");
			for (let e = 0; e < n.length; e++) {
				let r = n[e], i = z(r);
				t.push(i);
			}
			return t;
		}
		function z(e) {
			let t = {};
			t.objectId = e.getAttribute("objectid");
			let n = e.getAttribute("transform");
			return n && (t.transform = B(n)), t;
		}
		function B(e) {
			let t = [];
			e.split(" ").forEach(function(e) {
				t.push(parseFloat(e));
			});
			let n = new p();
			return n.set(t[0], t[3], t[6], t[9], t[1], t[4], t[7], t[10], t[2], t[5], t[8], t[11], 0, 0, 0, 1), n;
		}
		function V(e) {
			let t = { type: e.getAttribute("type") }, n = e.getAttribute("id");
			n && (t.id = n);
			let r = e.getAttribute("pid");
			r && (t.pid = r);
			let i = e.getAttribute("pindex");
			i && (t.pindex = i);
			let a = e.getAttribute("thumbnail");
			a && (t.thumbnail = a);
			let o = e.getAttribute("partnumber");
			o && (t.partnumber = o);
			let s = e.getAttribute("name");
			s && (t.name = s);
			let c = e.querySelector("mesh");
			c && (t.mesh = I(c));
			let l = e.querySelector("components");
			return l && (t.components = R(l)), t;
		}
		function H(e) {
			let t = {};
			t.basematerials = {};
			let n = e.querySelectorAll("basematerials");
			for (let e = 0; e < n.length; e++) {
				let r = n[e], i = ee(r);
				t.basematerials[i.id] = i;
			}
			t.texture2d = {};
			let r = e.querySelectorAll("texture2d");
			for (let e = 0; e < r.length; e++) {
				let n = r[e], i = te(n);
				t.texture2d[i.id] = i;
			}
			t.colorgroup = {};
			let i = e.querySelectorAll("colorgroup");
			for (let e = 0; e < i.length; e++) {
				let n = i[e], r = re(n);
				t.colorgroup[r.id] = r;
			}
			let a = e.querySelectorAll("implicitfunction");
			a.length > 0 && (t.implicitfunction = {});
			for (let e = 0; e < a.length; e++) {
				let n = a[e], r = N(n);
				t.implicitfunction[r.id] = r;
			}
			t.pbmetallicdisplayproperties = {};
			let o = e.querySelectorAll("pbmetallicdisplayproperties");
			for (let e = 0; e < o.length; e++) {
				let n = o[e], r = P(n);
				t.pbmetallicdisplayproperties[r.id] = r;
			}
			t.texture2dgroup = {};
			let s = e.querySelectorAll("texture2dgroup");
			for (let e = 0; e < s.length; e++) {
				let n = s[e], r = ne(n);
				t.texture2dgroup[r.id] = r;
			}
			t.object = {};
			let c = e.querySelectorAll("object");
			for (let e = 0; e < c.length; e++) {
				let n = c[e], r = V(n);
				t.object[r.id] = r;
			}
			return t;
		}
		function U(e) {
			let t = [], n = e.querySelectorAll("item");
			for (let e = 0; e < n.length; e++) {
				let r = n[e], i = { objectId: r.getAttribute("objectid") }, a = r.getAttribute("transform");
				a && (i.transform = B(a)), t.push(i);
			}
			return t;
		}
		function W(e) {
			let t = { unit: e.getAttribute("unit") || "millimeter" }, n = e.querySelectorAll("metadata");
			n && (t.metadata = j(n));
			let r = e.querySelector("resources");
			r && (t.resources = H(r));
			let i = e.querySelector("build");
			return i && (t.build = U(i)), t;
		}
		function G(t, n, r, i) {
			let s = t.texid, c = r.resources.texture2d[s];
			if (c) {
				let t = i[c.path], n = c.contenttype, r = new Blob([t], { type: n }), s = URL.createObjectURL(r), l = O.load(s, function() {
					URL.revokeObjectURL(s);
				});
				switch (l.colorSpace = T, c.tilestyleu) {
					case "wrap":
						l.wrapS = o;
						break;
					case "mirror":
						l.wrapS = S;
						break;
					case "none":
					case "clamp":
						l.wrapS = u;
						break;
					default: l.wrapS = o;
				}
				switch (c.tilestylev) {
					case "wrap":
						l.wrapT = o;
						break;
					case "mirror":
						l.wrapT = S;
						break;
					case "none":
					case "clamp":
						l.wrapT = u;
						break;
					default: l.wrapT = o;
				}
				switch (c.filter) {
					case "auto":
						l.magFilter = e, l.minFilter = d;
						break;
					case "linear":
						l.magFilter = e, l.minFilter = e, l.generateMipmaps = !1;
						break;
					case "nearest":
						l.magFilter = a, l.minFilter = a, l.generateMipmaps = !1;
						break;
					default: l.magFilter = e, l.minFilter = d;
				}
				return l;
			}
			return null;
		}
		function K(e, n, r, i, a, o, s) {
			let c = s.pindex, u = {};
			for (let e = 0, t = n.length; e < t; e++) {
				let t = n[e], r = t.p1 === void 0 ? c : t.p1;
				u[r] === void 0 && (u[r] = []), u[r].push(t);
			}
			let d = Object.keys(u), f = [];
			for (let n = 0, c = d.length; n < c; n++) {
				let c = d[n], p = u[c], m = e.basematerials[c], h = X(m, i, a, o, s, Z), g = new l(), _ = [], y = r.vertices;
				for (let e = 0, t = p.length; e < t; e++) {
					let t = p[e];
					_.push(y[t.v1 * 3 + 0]), _.push(y[t.v1 * 3 + 1]), _.push(y[t.v1 * 3 + 2]), _.push(y[t.v2 * 3 + 0]), _.push(y[t.v2 * 3 + 1]), _.push(y[t.v2 * 3 + 2]), _.push(y[t.v3 * 3 + 0]), _.push(y[t.v3 * 3 + 1]), _.push(y[t.v3 * 3 + 2]);
				}
				g.setAttribute("position", new t(_, 3));
				let b = new v(g, h);
				f.push(b);
			}
			return f;
		}
		function ie(e, n, r, i, a, o, s) {
			let c = new l(), u = [], d = [], f = r.vertices, p = e.uvs;
			for (let e = 0, t = n.length; e < t; e++) {
				let t = n[e];
				u.push(f[t.v1 * 3 + 0]), u.push(f[t.v1 * 3 + 1]), u.push(f[t.v1 * 3 + 2]), u.push(f[t.v2 * 3 + 0]), u.push(f[t.v2 * 3 + 1]), u.push(f[t.v2 * 3 + 2]), u.push(f[t.v3 * 3 + 0]), u.push(f[t.v3 * 3 + 1]), u.push(f[t.v3 * 3 + 2]), d.push(p[t.p1 * 2 + 0]), d.push(p[t.p1 * 2 + 1]), d.push(p[t.p2 * 2 + 0]), d.push(p[t.p2 * 2 + 1]), d.push(p[t.p3 * 2 + 0]), d.push(p[t.p3 * 2 + 1]);
			}
			c.setAttribute("position", new t(u, 3)), c.setAttribute("uv", new t(d, 2));
			let m = X(e, i, a, o, s, G), h = new x({
				map: m,
				flatShading: !0
			});
			return new v(c, h);
		}
		function q(e, n, r, i) {
			let a = new l(), o = [], s = [], c = r.vertices, u = e.colors;
			for (let e = 0, t = n.length; e < t; e++) {
				let t = n[e], r = t.v1, a = t.v2, l = t.v3;
				o.push(c[r * 3 + 0]), o.push(c[r * 3 + 1]), o.push(c[r * 3 + 2]), o.push(c[a * 3 + 0]), o.push(c[a * 3 + 1]), o.push(c[a * 3 + 2]), o.push(c[l * 3 + 0]), o.push(c[l * 3 + 1]), o.push(c[l * 3 + 2]);
				let d = t.p1 === void 0 ? i.pindex : t.p1, f = t.p2 === void 0 ? d : t.p2, p = t.p3 === void 0 ? d : t.p3;
				s.push(u[d * 3 + 0]), s.push(u[d * 3 + 1]), s.push(u[d * 3 + 2]), s.push(u[f * 3 + 0]), s.push(u[f * 3 + 1]), s.push(u[f * 3 + 2]), s.push(u[p * 3 + 0]), s.push(u[p * 3 + 1]), s.push(u[p * 3 + 2]);
			}
			a.setAttribute("position", new t(o, 3)), a.setAttribute("color", new t(s, 3));
			let d = new x({
				vertexColors: !0,
				flatShading: !0
			});
			return new v(a, d);
		}
		function J(e) {
			let t = new l();
			t.setIndex(new y(e.triangles, 1)), t.setAttribute("position", new y(e.vertices, 3));
			let n = new x({
				name: m.DEFAULT_MATERIAL_NAME,
				color: 16777215,
				flatShading: !0
			});
			return new v(t, n);
		}
		function Y(e) {
			let t = e.beamlattice, n = e.vertices, i = [], a = new _(), o = new _(), c = new _(), l = new _(0, 1, 0), u = new r(), d = new p(), f = t.beams, h = t.cap !== "butt", g = /* @__PURE__ */ new Map();
			for (let e = 0; e < f.length; e++) {
				let r = f[e];
				a.fromArray(n, r.v1 * 3), o.fromArray(n, r.v2 * 3);
				let s = a.distanceTo(o);
				if (s < t.minLength) continue;
				let p = r.r1 === void 0 ? t.radius : r.r1, m = r.r2 === void 0 ? p : r.r2, _ = new b(m, p, s, 8, 1, h);
				c.subVectors(o, a).divideScalar(s), u.setFromUnitVectors(l, c), d.makeRotationFromQuaternion(u), d.setPosition(a.add(o).multiplyScalar(.5)), _.applyMatrix4(d), i.push(_), h && (g.set(r.v1, Math.max(p, g.get(r.v1) || 0)), g.set(r.v2, Math.max(m, g.get(r.v2) || 0))), t.ballMode === "all" && (g.set(r.v1, Math.max(t.ballRadius, g.get(r.v1) || 0)), g.set(r.v2, Math.max(t.ballRadius, g.get(r.v2) || 0)));
			}
			let y = t.balls;
			for (let e = 0; e < y.length; e++) {
				let n = y[e], r = n.r === void 0 ? t.ballRadius : n.r;
				g.set(n.vindex, Math.max(r, g.get(n.vindex) || 0));
			}
			for (let [e, t] of g) {
				let r = new s(t, 8, 6);
				a.fromArray(n, e * 3), r.translate(a.x, a.y, a.z), i.push(r);
			}
			let S = C(i), w = new x({
				name: m.DEFAULT_MATERIAL_NAME,
				color: 16777215
			});
			return new v(S, w);
		}
		function ae(e, t, n, r, i, a) {
			let o = Object.keys(e), s = [];
			for (let c = 0, l = o.length; c < l; c++) {
				let l = o[c], u = e[l];
				switch (oe(l, r)) {
					case "material":
						let e = r.resources.basematerials[l], o = K(e, u, t, n, r, i, a);
						for (let e = 0, t = o.length; e < t; e++) s.push(o[e]);
						break;
					case "texture":
						let c = r.resources.texture2dgroup[l];
						s.push(ie(c, u, t, n, r, i, a));
						break;
					case "vertexColors":
						let d = r.resources.colorgroup[l];
						s.push(q(d, u, t, a));
						break;
					case "default":
						s.push(J(t));
						break;
					default: console.error("THREE.3MFLoader: Unsupported resource type.");
				}
			}
			if (a.name) for (let e = 0; e < s.length; e++) s[e].name = a.name;
			return s;
		}
		function oe(e, t) {
			if (t.resources.texture2dgroup[e] !== void 0) return "texture";
			if (t.resources.basematerials[e] !== void 0) return "material";
			if (t.resources.colorgroup[e] !== void 0) return "vertexColors";
			if (e === "default") return "default";
		}
		function se(e, t) {
			let n = {}, r = e.triangleProperties, i = t.pid;
			for (let e = 0, t = r.length; e < t; e++) {
				let t = r[e], a = t.pid === void 0 ? i : t.pid;
				a === void 0 && (a = "default"), n[a] === void 0 && (n[a] = []), n[a].push(t);
			}
			return n;
		}
		function ce(e, t, r, i, a) {
			let o = new n(), s = ae(se(e, a), e, t, r, i, a);
			if (e.beamlattice !== void 0) {
				let t = Y(e);
				a.name && (t.name = a.name), s.push(t);
			}
			for (let e = 0, t = s.length; e < t; e++) o.add(s[e]);
			return o;
		}
		function le(e, t, n) {
			if (!e) return;
			let r = [], i = Object.keys(e);
			for (let e = 0; e < i.length; e++) {
				let t = i[e];
				for (let e = 0; e < g.availableExtensions.length; e++) {
					let n = g.availableExtensions[e];
					n.ns === t && r.push(n);
				}
			}
			for (let i = 0; i < r.length; i++) {
				let a = r[i];
				a.apply(n, e[a.ns], t);
			}
		}
		function X(e, t, n, r, i, a) {
			return e.build === void 0 && (e.build = a(e, t, n, r, i)), e.build;
		}
		function Z(e, t, n) {
			let r, i = e.displaypropertiesid, a = n.resources.pbmetallicdisplayproperties;
			if (i !== null && a[i] !== void 0) {
				let t = a[i].data[e.index];
				r = new c({
					flatShading: !0,
					roughness: t.roughness,
					metalness: t.metallicness
				});
			} else r = new x({ flatShading: !0 });
			r.name = e.name;
			let o = e.displaycolor, s = o.substring(0, 7);
			return r.color.setStyle(s, T), o.length === 9 && (r.opacity = parseInt(o.charAt(7) + o.charAt(8), 16) / 255), r;
		}
		function ue(e, t, r, i) {
			let a = new n();
			for (let n = 0; n < e.length; n++) {
				let o = e[n], s = t[o.objectId];
				s === void 0 && (Q(o.objectId, t, r, i), s = t[o.objectId]);
				let c = s.clone(), l = o.transform;
				l && c.applyMatrix4(l), a.add(c);
			}
			return a;
		}
		function Q(e, t, n, r) {
			let i = n.resources.object[e];
			if (i.mesh) {
				let e = i.mesh, a = n.extensions, o = n.xml;
				le(a, e, o), t[i.id] = X(e, t, n, r, i, ce);
			} else {
				let e = i.components;
				t[i.id] = X(e, t, n, r, i, ue);
			}
			i.name && (t[i.id].name = i.name), n.resources.implicitfunction && console.warn("THREE.ThreeMFLoader: Implicit Functions are implemented in data-only.", n.resources.implicitfunction);
		}
		function de(e) {
			let t = e.model, n = e.modelRels, r = {}, i = Object.keys(t), a = {};
			if (n) for (let t = 0, r = n.length; t < r; t++) {
				let r = n[t], i = r.target.substring(1);
				e.texture[i] && (a[r.target] = e.texture[i]);
			}
			for (let e = 0; e < i.length; e++) {
				let n = t[i[e]], o = Object.keys(n.resources.object);
				for (let e = 0; e < o.length; e++) {
					let t = o[e];
					Q(t, r, n, a);
				}
			}
			return r;
		}
		function fe(e) {
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (n.target.split(".").pop().toLowerCase() === "model") return n;
			}
		}
		function pe(e, t) {
			let r = new n(), i = fe(t.rels), a = t.model[i.target.substring(1)].build;
			for (let t = 0; t < a.length; t++) {
				let n = a[t], i = e[n.objectId].clone(), o = n.transform;
				o && i.applyMatrix4(o), r.add(i);
			}
			return r;
		}
		let $ = k(h);
		return pe(de($), $);
	}
	addExtension(e) {
		this.availableExtensions.push(e);
	}
};
//#endregion
export { O as ThreeMFLoader };
