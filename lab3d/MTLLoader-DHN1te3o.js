import { Kn as e, S as t, Tn as n, ar as r, at as i, f as a, it as o, jn as s, k as c, p as l, vt as u } from "./three.core-CDY7vLG-.js";
//#region node_modules/three/examples/jsm/loaders/MTLLoader.js
var d = class extends o {
	constructor(e) {
		super(e);
	}
	load(e, t, n, r) {
		let a = this, o = this.path === "" ? i.extractUrlBase(e) : this.path, s = new c(this.manager);
		s.setPath(this.path), s.setRequestHeader(this.requestHeader), s.setWithCredentials(this.withCredentials), s.load(e, function(n) {
			try {
				t(a.parse(n, o));
			} catch (t) {
				r ? r(t) : console.error(t), a.manager.itemError(e);
			}
		}, n, r);
	}
	setMaterialOptions(e) {
		return this.materialOptions = e, this;
	}
	parse(e, t) {
		let n = e.split("\n"), r = {}, i = /\s+/, a = {};
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			if (t = t.trim(), t.length === 0 || t.charAt(0) === "#") continue;
			let o = t.indexOf(" "), s = o >= 0 ? t.substring(0, o) : t;
			s = s.toLowerCase();
			let c = o >= 0 ? t.substring(o + 1) : "";
			if (c = c.trim(), s === "newmtl") r = { name: c }, a[c] = r;
			else if (s === "ka" || s === "kd" || s === "ks" || s === "ke") {
				let e = c.split(i, 3);
				r[s] = [
					parseFloat(e[0]),
					parseFloat(e[1]),
					parseFloat(e[2])
				];
			} else r[s] = c;
		}
		let o = new f(this.resourcePath || t, this.materialOptions);
		return o.setCrossOrigin(this.crossOrigin), o.setManager(this.manager), o.setMaterials(a), o;
	}
}, f = class {
	constructor(e = "", t = {}) {
		this.baseUrl = e, this.options = t, this.materialsInfo = {}, this.materials = {}, this.materialsArray = [], this.nameLookup = {}, this.crossOrigin = "anonymous", this.side = this.options.side === void 0 ? 0 : this.options.side, this.wrap = this.options.wrap === void 0 ? n : this.options.wrap;
	}
	setCrossOrigin(e) {
		return this.crossOrigin = e, this;
	}
	setManager(e) {
		this.manager = e;
	}
	setMaterials(e) {
		this.materialsInfo = this.convert(e), this.materials = {}, this.materialsArray = [], this.nameLookup = {};
	}
	convert(e) {
		if (!this.options) return e;
		let t = {};
		for (let n in e) {
			let r = e[n], i = {};
			t[n] = i;
			for (let e in r) {
				let t = !0, n = r[e], a = e.toLowerCase();
				switch (a) {
					case "kd":
					case "ka":
					case "ks": this.options && this.options.normalizeRGB && (n = [
						n[0] / 255,
						n[1] / 255,
						n[2] / 255
					]), this.options && this.options.ignoreZeroRGBs && n[0] === 0 && n[1] === 0 && n[2] === 0 && (t = !1);
				}
				t && (i[a] = n);
			}
		}
		return t;
	}
	preload() {
		for (let e in this.materialsInfo) this.create(e);
	}
	getIndex(e) {
		return this.nameLookup[e];
	}
	getAsArray() {
		let e = 0;
		for (let t in this.materialsInfo) this.materialsArray[e] = this.create(t), this.nameLookup[t] = e, e++;
		return this.materialsArray;
	}
	create(e) {
		return this.materials[e] === void 0 && this.createMaterial_(e), this.materials[e];
	}
	createMaterial_(e) {
		let t = this, n = this.materialsInfo[e], r = {
			name: e,
			side: this.side
		};
		function i(e, t) {
			return typeof t != "string" || t === "" ? "" : /^https?:\/\//i.test(t) ? t : e + t;
		}
		function o(e, n) {
			if (r[e]) return;
			let a = t.getTextureParams(n, r), o = t.loadTexture(i(t.baseUrl, a.url));
			o.repeat.copy(a.scale), o.offset.copy(a.offset), o.wrapS = t.wrap, o.wrapT = t.wrap, (e === "map" || e === "emissiveMap") && (o.colorSpace = s), r[e] = o;
		}
		for (let e in n) {
			let t = n[e], i;
			if (t !== "") switch (e.toLowerCase()) {
				case "kd":
					r.color = l.colorSpaceToWorking(new a().fromArray(t), s);
					break;
				case "ks":
					r.specular = l.colorSpaceToWorking(new a().fromArray(t), s);
					break;
				case "ke":
					r.emissive = l.colorSpaceToWorking(new a().fromArray(t), s);
					break;
				case "map_kd":
					o("map", t);
					break;
				case "map_ks":
					o("specularMap", t);
					break;
				case "map_ke":
					o("emissiveMap", t);
					break;
				case "norm":
					o("normalMap", t);
					break;
				case "map_bump":
				case "bump":
					o("bumpMap", t);
					break;
				case "disp":
					o("displacementMap", t);
					break;
				case "map_d":
					o("alphaMap", t), r.transparent = !0;
					break;
				case "ns":
					r.shininess = parseFloat(t);
					break;
				case "d":
					i = parseFloat(t), i < 1 && (r.opacity = i, r.transparent = !0);
					break;
				case "tr": i = parseFloat(t), this.options && this.options.invertTrProperty && (i = 1 - i), i > 0 && (r.opacity = 1 - i, r.transparent = !0);
			}
		}
		return this.materials[e] = new u(r), this.materials[e];
	}
	getTextureParams(e, t) {
		let n = {
			scale: new r(1, 1),
			offset: new r(0, 0)
		}, i = e.split(/\s+/), a;
		return a = i.indexOf("-bm"), a >= 0 && (t.bumpScale = parseFloat(i[a + 1]), i.splice(a, 2)), a = i.indexOf("-mm"), a >= 0 && (t.displacementBias = parseFloat(i[a + 1]), t.displacementScale = parseFloat(i[a + 2]), i.splice(a, 3)), a = i.indexOf("-s"), a >= 0 && (n.scale.set(parseFloat(i[a + 1]), parseFloat(i[a + 2])), i.splice(a, 4)), a = i.indexOf("-o"), a >= 0 && (n.offset.set(parseFloat(i[a + 1]), parseFloat(i[a + 2])), i.splice(a, 4)), n.url = i.join(" ").trim(), n;
	}
	loadTexture(n, r, i, a, o) {
		let s = this.manager === void 0 ? t : this.manager, c = s.getHandler(n);
		c === null && (c = new e(s)), c.setCrossOrigin && c.setCrossOrigin(this.crossOrigin);
		let l = c.load(n, i, a, o);
		return r !== void 0 && (l.mapping = r), l;
	}
};
//#endregion
export { d as MTLLoader };
