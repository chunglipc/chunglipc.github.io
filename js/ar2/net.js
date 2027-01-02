var jf=Object.create;var is=Object.defineProperty;var Yf=Object.getOwnPropertyDescriptor;var Zf=Object.getOwnPropertyNames;var Jf=Object.getPrototypeOf,Qf=Object.prototype.hasOwnProperty;var aa=(t=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(t,{get:(e,r)=>(typeof require<"u"?require:e)[r]}):t)(function(t){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+t+'" is not supported')});var em=(t,e)=>()=>{try{return e||t((e={exports:{}}).exports,e),e.exports}catch(r){throw e=0,r}},it=(t,e)=>{for(var r in e)is(t,r,{get:e[r],enumerable:!0})},tm=(t,e,r,o)=>{if(e&&typeof e=="object"||typeof e=="function")for(let n of Zf(e))!Qf.call(t,n)&&n!==r&&is(t,n,{get:()=>e[n],enumerable:!(o=Yf(e,n))||o.enumerable});return t};var rm=(t,e,r)=>(r=t!=null?jf(Jf(t)):{},tm(e||!t||!t.__esModule?is(r,"default",{value:t,enumerable:!0}):r,t));var ml=em((my,fl)=>{fl.exports=Q;var Be=null;try{Be=new WebAssembly.Instance(new WebAssembly.Module(new Uint8Array([0,97,115,109,1,0,0,0,1,13,2,96,0,1,127,96,4,127,127,127,127,1,127,3,7,6,0,1,1,1,1,1,6,6,1,127,1,65,0,11,7,50,6,3,109,117,108,0,1,5,100,105,118,95,115,0,2,5,100,105,118,95,117,0,3,5,114,101,109,95,115,0,4,5,114,101,109,95,117,0,5,8,103,101,116,95,104,105,103,104,0,0,10,191,1,6,4,0,35,0,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,126,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,127,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,128,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,129,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,130,34,4,66,32,135,167,36,0,32,4,167,11])),{}).exports}catch{}function Q(t,e,r){this.low=t|0,this.high=e|0,this.unsigned=!!r}Q.prototype.__isLong__;Object.defineProperty(Q.prototype,"__isLong__",{value:!0});function $e(t){return(t&&t.__isLong__)===!0}Q.isLong=$e;var ol={},nl={};function Ot(t,e){var r,o,n;return e?(t>>>=0,(n=0<=t&&t<256)&&(o=nl[t],o)?o:(r=ee(t,(t|0)<0?-1:0,!0),n&&(nl[t]=r),r)):(t|=0,(n=-128<=t&&t<128)&&(o=ol[t],o)?o:(r=ee(t,t<0?-1:0,!1),n&&(ol[t]=r),r))}Q.fromInt=Ot;function Me(t,e){if(isNaN(t))return e?Dt:Pe;if(e){if(t<0)return Dt;if(t>=ll)return pl}else{if(t<=-il)return Ce;if(t+1>=il)return cl}return t<0?Me(-t,e).neg():ee(t%dr|0,t/dr|0,e)}Q.fromNumber=Me;function ee(t,e,r){return new Q(t,e,r)}Q.fromBits=ee;var Wo=Math.pow;function Ss(t,e,r){if(t.length===0)throw Error("empty string");if(t==="NaN"||t==="Infinity"||t==="+Infinity"||t==="-Infinity")return Pe;if(typeof e=="number"?(r=e,e=!1):e=!!e,r=r||10,r<2||36<r)throw RangeError("radix");var o;if((o=t.indexOf("-"))>0)throw Error("interior hyphen");if(o===0)return Ss(t.substring(1),e,r).neg();for(var n=Me(Wo(r,8)),s=Pe,i=0;i<t.length;i+=8){var a=Math.min(8,t.length-i),l=parseInt(t.substring(i,i+a),r);if(a<8){var u=Me(Wo(r,a));s=s.mul(u).add(Me(l))}else s=s.mul(n),s=s.add(Me(l))}return s.unsigned=e,s}Q.fromString=Ss;function qe(t,e){return typeof t=="number"?Me(t,e):typeof t=="string"?Ss(t,e):ee(t.low,t.high,typeof e=="boolean"?e:t.unsigned)}Q.fromValue=qe;var sl=65536,Am=1<<24,dr=sl*sl,ll=dr*dr,il=ll/2,al=Ot(Am),Pe=Ot(0);Q.ZERO=Pe;var Dt=Ot(0,!0);Q.UZERO=Dt;var hr=Ot(1);Q.ONE=hr;var ul=Ot(1,!0);Q.UONE=ul;var Ts=Ot(-1);Q.NEG_ONE=Ts;var cl=ee(-1,2147483647,!1);Q.MAX_VALUE=cl;var pl=ee(-1,-1,!0);Q.MAX_UNSIGNED_VALUE=pl;var Ce=ee(0,-2147483648,!1);Q.MIN_VALUE=Ce;var k=Q.prototype;k.toInt=function(){return this.unsigned?this.low>>>0:this.low};k.toNumber=function(){return this.unsigned?(this.high>>>0)*dr+(this.low>>>0):this.high*dr+(this.low>>>0)};k.toString=function(e){if(e=e||10,e<2||36<e)throw RangeError("radix");if(this.isZero())return"0";if(this.isNegative())if(this.eq(Ce)){var r=Me(e),o=this.div(r),n=o.mul(r).sub(this);return o.toString(e)+n.toInt().toString(e)}else return"-"+this.neg().toString(e);for(var s=Me(Wo(e,6),this.unsigned),i=this,a="";;){var l=i.div(s),u=i.sub(l.mul(s)).toInt()>>>0,c=u.toString(e);if(i=l,i.isZero())return c+a;for(;c.length<6;)c="0"+c;a=""+c+a}};k.getHighBits=function(){return this.high};k.getHighBitsUnsigned=function(){return this.high>>>0};k.getLowBits=function(){return this.low};k.getLowBitsUnsigned=function(){return this.low>>>0};k.getNumBitsAbs=function(){if(this.isNegative())return this.eq(Ce)?64:this.neg().getNumBitsAbs();for(var e=this.high!=0?this.high:this.low,r=31;r>0&&(e&1<<r)==0;r--);return this.high!=0?r+33:r+1};k.isZero=function(){return this.high===0&&this.low===0};k.eqz=k.isZero;k.isNegative=function(){return!this.unsigned&&this.high<0};k.isPositive=function(){return this.unsigned||this.high>=0};k.isOdd=function(){return(this.low&1)===1};k.isEven=function(){return(this.low&1)===0};k.equals=function(e){return $e(e)||(e=qe(e)),this.unsigned!==e.unsigned&&this.high>>>31===1&&e.high>>>31===1?!1:this.high===e.high&&this.low===e.low};k.eq=k.equals;k.notEquals=function(e){return!this.eq(e)};k.neq=k.notEquals;k.ne=k.notEquals;k.lessThan=function(e){return this.comp(e)<0};k.lt=k.lessThan;k.lessThanOrEqual=function(e){return this.comp(e)<=0};k.lte=k.lessThanOrEqual;k.le=k.lessThanOrEqual;k.greaterThan=function(e){return this.comp(e)>0};k.gt=k.greaterThan;k.greaterThanOrEqual=function(e){return this.comp(e)>=0};k.gte=k.greaterThanOrEqual;k.ge=k.greaterThanOrEqual;k.compare=function(e){if($e(e)||(e=qe(e)),this.eq(e))return 0;var r=this.isNegative(),o=e.isNegative();return r&&!o?-1:!r&&o?1:this.unsigned?e.high>>>0>this.high>>>0||e.high===this.high&&e.low>>>0>this.low>>>0?-1:1:this.sub(e).isNegative()?-1:1};k.comp=k.compare;k.negate=function(){return!this.unsigned&&this.eq(Ce)?Ce:this.not().add(hr)};k.neg=k.negate;k.add=function(e){$e(e)||(e=qe(e));var r=this.high>>>16,o=this.high&65535,n=this.low>>>16,s=this.low&65535,i=e.high>>>16,a=e.high&65535,l=e.low>>>16,u=e.low&65535,c=0,p=0,f=0,m=0;return m+=s+u,f+=m>>>16,m&=65535,f+=n+l,p+=f>>>16,f&=65535,p+=o+a,c+=p>>>16,p&=65535,c+=r+i,c&=65535,ee(f<<16|m,c<<16|p,this.unsigned)};k.subtract=function(e){return $e(e)||(e=qe(e)),this.add(e.neg())};k.sub=k.subtract;k.multiply=function(e){if(this.isZero())return Pe;if($e(e)||(e=qe(e)),Be){var r=Be.mul(this.low,this.high,e.low,e.high);return ee(r,Be.get_high(),this.unsigned)}if(e.isZero())return Pe;if(this.eq(Ce))return e.isOdd()?Ce:Pe;if(e.eq(Ce))return this.isOdd()?Ce:Pe;if(this.isNegative())return e.isNegative()?this.neg().mul(e.neg()):this.neg().mul(e).neg();if(e.isNegative())return this.mul(e.neg()).neg();if(this.lt(al)&&e.lt(al))return Me(this.toNumber()*e.toNumber(),this.unsigned);var o=this.high>>>16,n=this.high&65535,s=this.low>>>16,i=this.low&65535,a=e.high>>>16,l=e.high&65535,u=e.low>>>16,c=e.low&65535,p=0,f=0,m=0,h=0;return h+=i*c,m+=h>>>16,h&=65535,m+=s*c,f+=m>>>16,m&=65535,m+=i*u,f+=m>>>16,m&=65535,f+=n*c,p+=f>>>16,f&=65535,f+=s*u,p+=f>>>16,f&=65535,f+=i*l,p+=f>>>16,f&=65535,p+=o*c+n*u+s*l+i*a,p&=65535,ee(m<<16|h,p<<16|f,this.unsigned)};k.mul=k.multiply;k.divide=function(e){if($e(e)||(e=qe(e)),e.isZero())throw Error("division by zero");if(Be){if(!this.unsigned&&this.high===-2147483648&&e.low===-1&&e.high===-1)return this;var r=(this.unsigned?Be.div_u:Be.div_s)(this.low,this.high,e.low,e.high);return ee(r,Be.get_high(),this.unsigned)}if(this.isZero())return this.unsigned?Dt:Pe;var o,n,s;if(this.unsigned){if(e.unsigned||(e=e.toUnsigned()),e.gt(this))return Dt;if(e.gt(this.shru(1)))return ul;s=Dt}else{if(this.eq(Ce)){if(e.eq(hr)||e.eq(Ts))return Ce;if(e.eq(Ce))return hr;var i=this.shr(1);return o=i.div(e).shl(1),o.eq(Pe)?e.isNegative()?hr:Ts:(n=this.sub(e.mul(o)),s=o.add(n.div(e)),s)}else if(e.eq(Ce))return this.unsigned?Dt:Pe;if(this.isNegative())return e.isNegative()?this.neg().div(e.neg()):this.neg().div(e).neg();if(e.isNegative())return this.div(e.neg()).neg();s=Pe}for(n=this;n.gte(e);){o=Math.max(1,Math.floor(n.toNumber()/e.toNumber()));for(var a=Math.ceil(Math.log(o)/Math.LN2),l=a<=48?1:Wo(2,a-48),u=Me(o),c=u.mul(e);c.isNegative()||c.gt(n);)o-=l,u=Me(o,this.unsigned),c=u.mul(e);u.isZero()&&(u=hr),s=s.add(u),n=n.sub(c)}return s};k.div=k.divide;k.modulo=function(e){if($e(e)||(e=qe(e)),Be){var r=(this.unsigned?Be.rem_u:Be.rem_s)(this.low,this.high,e.low,e.high);return ee(r,Be.get_high(),this.unsigned)}return this.sub(this.div(e).mul(e))};k.mod=k.modulo;k.rem=k.modulo;k.not=function(){return ee(~this.low,~this.high,this.unsigned)};k.and=function(e){return $e(e)||(e=qe(e)),ee(this.low&e.low,this.high&e.high,this.unsigned)};k.or=function(e){return $e(e)||(e=qe(e)),ee(this.low|e.low,this.high|e.high,this.unsigned)};k.xor=function(e){return $e(e)||(e=qe(e)),ee(this.low^e.low,this.high^e.high,this.unsigned)};k.shiftLeft=function(e){return $e(e)&&(e=e.toInt()),(e&=63)===0?this:e<32?ee(this.low<<e,this.high<<e|this.low>>>32-e,this.unsigned):ee(0,this.low<<e-32,this.unsigned)};k.shl=k.shiftLeft;k.shiftRight=function(e){return $e(e)&&(e=e.toInt()),(e&=63)===0?this:e<32?ee(this.low>>>e|this.high<<32-e,this.high>>e,this.unsigned):ee(this.high>>e-32,this.high>=0?0:-1,this.unsigned)};k.shr=k.shiftRight;k.shiftRightUnsigned=function(e){if($e(e)&&(e=e.toInt()),e&=63,e===0)return this;var r=this.high;if(e<32){var o=this.low;return ee(o>>>e|r<<32-e,r>>>e,this.unsigned)}else return e===32?ee(r,0,this.unsigned):ee(r>>>e-32,0,this.unsigned)};k.shru=k.shiftRightUnsigned;k.shr_u=k.shiftRightUnsigned;k.toSigned=function(){return this.unsigned?ee(this.low,this.high,!1):this};k.toUnsigned=function(){return this.unsigned?this:ee(this.low,this.high,!0)};k.toBytes=function(e){return e?this.toBytesLE():this.toBytesBE()};k.toBytesLE=function(){var e=this.high,r=this.low;return[r&255,r>>>8&255,r>>>16&255,r>>>24,e&255,e>>>8&255,e>>>16&255,e>>>24]};k.toBytesBE=function(){var e=this.high,r=this.low;return[e>>>24,e>>>16&255,e>>>8&255,e&255,r>>>24,r>>>16&255,r>>>8&255,r&255]};Q.fromBytes=function(e,r,o){return o?Q.fromBytesLE(e,r):Q.fromBytesBE(e,r)};Q.fromBytesLE=function(e,r){return new Q(e[0]|e[1]<<8|e[2]<<16|e[3]<<24,e[4]|e[5]<<8|e[6]<<16|e[7]<<24,r)};Q.fromBytesBE=function(e,r){return new Q(e[4]<<24|e[5]<<16|e[6]<<8|e[7],e[0]<<24|e[1]<<16|e[2]<<8|e[3],r)}});var Vr=class{constructor(e,r){this.backend=e,this.dataMover=r,this.data=new WeakMap,this.dataIdsCount=0}get(e){return this.data.has(e)||this.dataMover.moveData(this.backend,e),this.data.get(e)}set(e,r){this.dataIdsCount++,this.data.set(e,r)}has(e){return this.data.has(e)}delete(e){return this.dataIdsCount--,this.data.delete(e)}numDataIds(){return this.dataIdsCount}},Rt=class{refCount(e){return Ie("refCount")}incRef(e){return Ie("incRef")}timerAvailable(){return!0}time(e){return Ie("time")}read(e){return Ie("read")}readSync(e){return Ie("readSync")}readToGPU(e,r){return Ie("readToGPU")}numDataIds(){return Ie("numDataIds")}disposeData(e,r){return Ie("disposeData")}write(e,r,o){return Ie("write")}move(e,r,o,n,s){return Ie("move")}createTensorFromGPUData(e,r,o){return Ie("createTensorFromGPUData")}memory(){return Ie("memory")}floatPrecision(){return Ie("floatPrecision")}epsilon(){return this.floatPrecision()===32?1e-7:1e-4}dispose(){return Ie("dispose")}};function Ie(t){throw new Error(`'${t}' not yet implemented or not found in the registry. This kernel may not be supported by the tfjs backend you have chosen`)}function la(t){let e=t.length,r=0;for(;e>0;)r=Math.random()*e|0,e--,vo(t,e,r)}function om(t,e){if(t.length!==e.length)throw new Error(`Array sizes must match to be shuffled together First array length was ${t.length}Second array length was ${e.length}`);let r=t.length,o=0;for(;r>0;)o=Math.random()*r|0,r--,vo(t,r,o),vo(e,r,o)}function sr(t,e,r){return Math.max(t,Math.min(e,r))}function nm(t){return t%2===0?t:t+1}function vo(t,e,r){let o=t[e];t[e]=t[r],t[r]=o}function sm(t){let e=0;for(let r=0;r<t.length;r++)e+=t[r];return e}function im(t,e){let r=Math.random();return e*r+(1-r)*t}function am(t,e){let r=0;for(let o=0;o<t.length;o++){let n=Number(t[o])-Number(e[o]);r+=n*n}return r}function T(t,e){if(!t)throw new Error(typeof e=="string"?e:e())}function Io(t,e,r=""){T(ir(t,e),()=>r+` Shapes ${t} and ${e} must match`)}function zr(t){T(t!=null,()=>"The input to the tensor constructor must be a non-null value.")}function Y(t){if(t.length===0)return 1;let e=t[0];for(let r=1;r<t.length;r++)e*=t[r];return e}function lm(t){return t.length===0}function um(t,e){if(t===e)return!0;if(t==null||e==null||t.length!==e.length)return!1;for(let r=0;r<t.length;r++)if(t[r]!==null&&e[r]!==null&&t[r]!==e[r])return!1;return!0}function ir(t,e){if(t===e)return!0;if(t==null||e==null||t.length!==e.length)return!1;for(let r=0;r<t.length;r++)if(t[r]!==e[r])return!1;return!0}function qr(t){return t%1===0}function cm(t){if(Math.tanh!=null)return Math.tanh(t);if(t===1/0)return 1;if(t===-1/0)return-1;{let e=Math.exp(2*t);return(e-1)/(e+1)}}function pm(t){let e=Math.ceil(Math.sqrt(t));return[e,Math.ceil(t/e)]}function fm(t){let e=new Uint32Array(t);for(let r=0;r<t;++r)e[r]=r;return la(e),e}function Ft(t,e){return e<=t.length?t:t+" ".repeat(e-t.length)}function mm(t,e=n=>0,r,o){return new Promise((n,s)=>{let i=0,a=()=>{if(t()){n();return}i++;let l=e(i);if(r!=null&&i>=r){s();return}o!=null?o(a,l):setTimeout(a,l)};a()})}function hm(t,e){let r=1,o=-1;for(let s=0;s<t.length;++s)if(t[s]>=0)r*=t[s];else if(t[s]===-1){if(o!==-1)throw Error(`Shapes can only have 1 implicit size. Found -1 at dim ${o} and dim ${s}`);o=s}else if(t[s]<0)throw Error(`Shapes can not be < 0. Found ${t[s]} at dim ${s}`);if(o===-1){if(e>0&&e!==r)throw Error(`Size(${e}) must match the product of shape ${t}`);return t}if(r===0)throw Error(`Cannot infer the missing size in [${t}] when there are 0 elements`);if(e%r!==0)throw Error(`The implicit shape can't be a fractional number. Got ${e} / ${r}`);let n=t.slice();return n[o]=e/r,n}function ua(t,e){let r=e.length;return t=t==null?e.map((o,n)=>n):[].concat(t),T(t.every(o=>o>=-r&&o<r),()=>`All values in axis param must be in range [-${r}, ${r}) but got axis ${t}`),T(t.every(o=>qr(o)),()=>`All values in axis param must be integers but got axis ${t}`),t.map(o=>o<0?r+o:o)}function dm(t,e){let r=[],o=[],n=e!=null&&Array.isArray(e)&&e.length===0,s=e==null||n?null:ua(e,t).sort(),i=0;for(let a=0;a<t.length;++a){if(s!=null){if(s[i]===a&&t[a]!==1)throw new Error(`Can't squeeze axis ${a} since its dim '${t[a]}' is not 1`);(s[i]==null||s[i]>a)&&t[a]===1&&(r.push(t[a]),o.push(a)),s[i]<=a&&i++}t[a]!==1&&(r.push(t[a]),o.push(a))}return{newShape:r,keptDims:o}}function gm(t,e){return Co(t,e)}function Co(t,e){let r=null;if(t==null||t==="float32")r=new Float32Array(e);else if(t==="int32")r=new Int32Array(e);else if(t==="bool")r=new Uint8Array(e);else if(t==="string")r=new Array(e);else throw new Error(`Unknown data type ${t}`);return r}function as(t,e){for(let r=0;r<t.length;r++){let o=t[r];if(isNaN(o)||!isFinite(o))throw Error(`A tensor of type ${e} being uploaded contains ${o}.`)}}function ls(t){return t==="bool"||t==="complex64"||t==="float32"||t==="int32"||t==="string"}function xm(t,e){return!(e==="complex64"||e==="float32"&&t!=="complex64"||e==="int32"&&t!=="float32"&&t!=="complex64"||e==="bool"&&t==="bool")}function ar(t){if(t==="float32"||t==="int32")return 4;if(t==="complex64")return 8;if(t==="bool")return 1;throw new Error(`Unknown dtype ${t}`)}function us(t){if(t==null)return 0;let e=0;return t.forEach(r=>e+=r.length),e}function lr(t){return typeof t=="string"||t instanceof String}function ca(t){return typeof t=="boolean"}function pa(t){return typeof t=="number"}function gt(t){return Array.isArray(t)?gt(t[0]):t instanceof Float32Array?"float32":t instanceof Int32Array||t instanceof Uint8Array||t instanceof Uint8ClampedArray?"int32":pa(t)?"float32":lr(t)?"string":ca(t)?"bool":"float32"}function ur(t){return!!(t&&t.constructor&&t.call&&t.apply)}function cr(t,e){for(let r=e;r<t;++r)if(t%r===0)return r;return t}function Je(t){let e=t.length;if(e<2)return[];let r=new Array(e-1);r[e-2]=t[e-1];for(let o=e-3;o>=0;--o)r[o]=r[o+1]*t[o+1];return r}function fa(t,e,r,o=!1){let n=new Array;if(e.length===1){let s=e[0]*(o?2:1);for(let i=0;i<s;i++)n[i]=r[t+i]}else{let s=e[0],i=e.slice(1),a=i.reduce((l,u)=>l*u)*(o?2:1);for(let l=0;l<s;l++)n[l]=fa(t+l*a,i,r,o)}return n}function At(t,e,r=!1){if(t.length===0)return e[0];let o=t.reduce((n,s)=>n*s)*(r?2:1);if(o===0)return[];if(o!==e.length)throw new Error(`[${t}] does not match the input size ${e.length}${r?" for a complex tensor":""}.`);return fa(0,t,e,r)}function wm(t,e){if(Array.isArray(t))return t;if(e==="float32")return t instanceof Float32Array?t:new Float32Array(t);if(e==="int32")return t instanceof Int32Array?t:new Int32Array(t);if(e==="bool"||e==="string")return Uint8Array.from(new Int32Array(t));throw new Error(`Unknown dtype ${e}`)}function cs(t,e){let r=pr(t,e);for(let o=0;o<r.length;o++)r[o]=1;return r}function pr(t,e){if(e==null||e==="float32"||e==="complex64")return new Float32Array(t);if(e==="int32")return new Int32Array(t);if(e==="bool")return new Uint8Array(t);throw new Error(`Unknown data type ${e}`)}function ym(t,e){let r=t.reduce((o,n)=>o*n,1);if(e==null||e==="float32")return At(t,new Float32Array(r));if(e==="int32")return At(t,new Int32Array(r));if(e==="bool")return At(t,new Uint8Array(r));throw new Error(`Unknown data type ${e}`)}function ze(t){t.forEach(e=>{T(Number.isInteger(e)&&e>=0,()=>`Tensor must have a shape comprised of positive integers but got shape [${t}].`)})}function bm(t,e,r){if(e===0)return 0;if(e===1)return t[0];let o=t[t.length-1];for(let n=0;n<t.length-1;++n)o+=r[n]*t[n];return o}function Em(t,e,r){if(e===0)return[];if(e===1)return[t];let o=new Array(e);for(let n=0;n<o.length-1;++n)o[n]=Math.floor(t/r[n]),t-=o[n]*r[n];return o[o.length-1]=t,o}function _t(t){return t&&t.then&&typeof t.then=="function"}var ma="tfjsflags",Hr=class{constructor(e){this.global=e,this.flags={},this.flagRegistry={},this.urlFlags={},this.getQueryParams=Sm,this.populateURLFlags()}setPlatform(e,r){this.platform!=null&&(v().getBool("IS_TEST")||v().getBool("PROD")||console.warn(`Platform ${this.platformName} has already been set. Overwriting the platform with ${e}.`)),this.platformName=e,this.platform=r}registerFlag(e,r,o){if(this.flagRegistry[e]={evaluationFn:r,setHook:o},this.urlFlags[e]!=null){let n=this.urlFlags[e];v().getBool("IS_TEST")||v().getBool("PROD")||console.warn(`Setting feature override from URL ${e}: ${n}.`),this.set(e,n)}}async getAsync(e){return e in this.flags?this.flags[e]:(this.flags[e]=await this.evaluateFlag(e),this.flags[e])}get(e){if(e in this.flags)return this.flags[e];let r=this.evaluateFlag(e);if(_t(r))throw new Error(`Flag ${e} cannot be synchronously evaluated. Please use getAsync() instead.`);return this.flags[e]=r,this.flags[e]}getNumber(e){return this.get(e)}getBool(e){return this.get(e)}getString(e){return this.get(e)}getFlags(){return this.flags}get features(){return this.flags}set(e,r){if(this.flagRegistry[e]==null)throw new Error(`Cannot set flag ${e} as it has not been registered.`);this.flags[e]=r,this.flagRegistry[e].setHook!=null&&this.flagRegistry[e].setHook(r)}evaluateFlag(e){if(this.flagRegistry[e]==null)throw new Error(`Cannot evaluate flag '${e}': no evaluation function found.`);return this.flagRegistry[e].evaluationFn()}setFlags(e){this.flags=Object.assign({},e)}reset(){this.flags={},this.urlFlags={},this.populateURLFlags()}populateURLFlags(){if(typeof this.global>"u"||typeof this.global.location>"u"||typeof this.global.location.search>"u")return;let e=this.getQueryParams(this.global.location.search);ma in e&&e[ma].split(",").forEach(o=>{let[n,s]=o.split(":");this.urlFlags[n]=Im(n,s)})}};function Sm(t){let e={};return t.replace(/[?&]([^=?&]+)(?:=([^&]*))?/g,(r,...o)=>(vm(e,o[0],o[1]),o.join("="))),e}function vm(t,e,r){t[decodeURIComponent(e)]=decodeURIComponent(r||"")}function Im(t,e){let r=e.toLowerCase();return r==="true"||r==="false"?r==="true":`${+r}`===r?+r:e}function v(){return ps}var ps=null;function ha(t){ps=t}var fs;function ms(){if(fs==null){let t;if(typeof window<"u")t=window;else if(typeof global<"u")t=global;else if(typeof process<"u")t=process;else if(typeof self<"u")t=self;else throw new Error("Could not find a global object");fs=t}return fs}function Cm(){let t=ms();return t._tfGlobals==null&&(t._tfGlobals=new Map),t._tfGlobals}function Kr(t,e){let r=Cm();if(r.has(t))return r.get(t);{let o=e();return r.set(t,o),r.get(t)}}var da="BatchMatMul";var ga="Bincount",xa="BitwiseAnd";var Nt="Cast",wa="Ceil";var $o="Complex",ya="ComplexAbs",ba="Concat",Ea="Conv2D",Ta="Conv2DBackpropFilter",Sa="Conv2DBackpropInput";var va="CropAndResize";var Ia="DepthwiseConv2dNative",Ca="DepthwiseConv2dNativeBackpropFilter",$a="DepthwiseConv2dNativeBackpropInput";var Ro="RealDiv",Ra="Einsum";var Aa="Equal";var hs="ExpandDims",Fa="Expm1";var Ao="Fill",_a="FlipLeftRight",Na="Floor",Fo="FloorDiv";var _o="Greater",ka="GreaterEqual",kt="Identity";var ds="LeakyRelu",Da="Less",No="LessEqual";var ko="Maximum";var Do="Mean";var Oa="Minimum";var fr="Multiply";var gs="NotEqual",Ba="NonMaxSuppressionV3",Ma="NonMaxSuppressionV4",Pa="NonMaxSuppressionV5";var La="Pack";var xs="Prelu";var Ua="Range";var Ga="Relu",Oo="Reshape",Wa="ResizeNearestNeighbor";var Bo="ResizeBilinear";var Va="Relu6";var za="Round",qa="Rsqrt";var Ha="Select";var Xr="Slice";var mr="Sigmoid";var Mo="Sqrt";var Ka="SplitV";var Xa="SquaredDifference";var ja="StaticRegexReplace";var Po="Tile";var Ya="Transform",Za="Transpose";var Ja="ZerosLike",Qa="Step";var el="RotateWithOffset",ws="_FusedMatMul",jr="FusedConv2D",Yr="FusedDepthwiseConv2D";function at(...t){v().getBool("IS_TEST")||v().getBool("PROD")||console.warn(...t)}function $m(...t){v().getBool("IS_TEST")||v().getBool("PROD")||console.log(...t)}var Lo=Kr("kernelRegistry",()=>new Map),Rm=Kr("gradRegistry",()=>new Map);function ys(t,e){let r=rl(t,e);return Lo.get(r)}function bs(t){return Rm.get(t)}function Es(t){let e=Lo.entries(),r=[];for(;;){let{done:o,value:n}=e.next();if(o)break;let[s,i]=n,[a]=s.split("_");a===t&&r.push(i)}return r}function Uo(t){let{kernelName:e,backendName:r}=t,o=rl(e,r);Lo.has(o)&&at(`The kernel '${e}' for backend '${r}' is already registered`),Lo.set(o,t)}function rl(t,e){return`${e}_${t}`}var x={};it(x,{arraysEqual:()=>ir,arraysEqualWithNull:()=>um,assert:()=>T,assertNonNegativeIntegerDimensions:()=>ze,assertNonNull:()=>zr,assertShapesMatch:()=>Io,bytesFromStringArray:()=>us,bytesPerElement:()=>ar,checkConversionForErrors:()=>as,clamp:()=>sr,computeStrides:()=>Je,convertBackendValuesAndArrayBuffer:()=>wm,createScalarValue:()=>Om,createShuffledIndices:()=>fm,decodeString:()=>wr,distSquared:()=>am,encodeString:()=>xr,fetch:()=>Mm,fingerPrint64:()=>Dm,flatten:()=>wt,getArrayFromDType:()=>Co,getTypedArrayFromDType:()=>gm,hasEncodingLoss:()=>xm,hexToLong:()=>Zr,indexToLoc:()=>Em,inferDtype:()=>gt,inferFromImplicitShape:()=>hm,isBoolean:()=>ca,isFunction:()=>ur,isInt:()=>qr,isNumber:()=>pa,isPromise:()=>_t,isScalarShape:()=>lm,isString:()=>lr,isTypedArray:()=>fe,isValidDtype:()=>ls,locToIndex:()=>bm,makeOnesTypedArray:()=>cs,makeZerosNestedTypedArray:()=>ym,makeZerosTypedArray:()=>pr,nearestDivisor:()=>cr,nearestLargerEven:()=>nm,now:()=>Pt,parseAxisParam:()=>ua,randUniform:()=>im,repeatedTry:()=>mm,rightPad:()=>Ft,shuffle:()=>la,shuffleCombo:()=>om,sizeFromShape:()=>Y,sizeToSquarishShape:()=>pm,squeezeShape:()=>dm,sum:()=>sm,swap:()=>vo,tanh:()=>cm,toNestedArray:()=>At,toTypedArray:()=>gr});function Go(t){return t instanceof Float32Array||t instanceof Int32Array||t instanceof Uint8Array||t instanceof Uint8ClampedArray}var Is=rm(ml());var Mt=Is.default||Is;function Zr(t){return Mt.fromString(t,!0,16)}var dl=Zr("c3a5c85c97cb3127"),Bt=Zr("b492b66fbe98f273"),ge=Zr("9ae16a3b2f90404f");function vs(t){return t.xor(t.shru(47))}function gl(t,e,r){let o=t.slice(e,e+r);return Mt.fromBytes(Array.from(o),!0,!0)}function Z(t,e){return gl(t,e,8)}function hl(t,e){return gl(t,e,4)}function ae(t,e){return e===0?t:t.shru(e).or(t.shl(64-e))}function xt(t,e,r=Zr("9ddfea08eb382d69")){let o=t.xor(e).mul(r);o=o.xor(o.shru(47));let n=e.xor(o).mul(r);return n=n.xor(n.shru(47)),n=n.mul(r),n}function Fm(t,e,r,o,n,s){n=n.add(t),s=ae(s.add(n).add(o),21);let i=n;return n=n.add(e),n=n.add(r),s=s.add(ae(n,44)),[n.add(o),s.add(i)]}function Vo(t,e,r,o){return Fm(Z(t,e),Z(t,e+8),Z(t,e+16),Z(t,e+24),r,o)}function _m(t,e=t.length){if(e>=8){let r=ge.add(e*2),o=Z(t,0).add(ge),n=Z(t,e-8),s=ae(n,37).mul(r).add(o),i=ae(o,25).add(n).mul(r);return xt(s,i,r)}if(e>=4){let r=ge.add(e*2),o=hl(t,0);return xt(o.shl(3).add(e),hl(t,e-4),r)}if(e>0){let r=t[0],o=t[e>>1],n=t[e-1],s=r+(o<<8),i=e+(n<<2);return vs(ge.mul(s).xor(dl.mul(i))).mul(ge)}return ge}function Nm(t,e=t.length){let r=ge.add(e*2),o=Z(t,0).mul(Bt),n=Z(t,8),s=Z(t,e-8).mul(r),i=Z(t,e-16).mul(ge);return xt(ae(o.add(n),43).add(ae(s,30)).add(i),o.add(ae(n.add(ge),18)).add(s),r)}function km(t,e=t.length){let r=ge.add(e*2),o=Z(t,0).mul(ge),n=Z(t,8),s=Z(t,e-8).mul(r),i=Z(t,e-16).mul(ge),a=ae(o.add(n),43).add(ae(s,30)).add(i),l=xt(a,o.add(ae(n.add(ge),18)).add(s),r),u=Z(t,16).mul(r),c=Z(t,24),p=a.add(Z(t,e-32)).mul(r),f=l.add(Z(t,e-24)).mul(r);return xt(ae(u.add(c),43).add(ae(p,30)).add(f),u.add(ae(c.add(o),18)).add(p),r)}function Dm(t,e=t.length){let r=Mt.fromNumber(81,!0);if(e<=32)return e<=16?_m(t,e):Nm(t,e);if(e<=64)return km(t,e);let o=r,n=r.mul(Bt).add(113),s=vs(n.mul(ge).add(113)).mul(ge),i=[Mt.UZERO,Mt.UZERO],a=[Mt.UZERO,Mt.UZERO];o=o.mul(ge).add(Z(t,0));let l=0,u=(e-1>>6)*64,c=u+(e-1&63)-63;do o=ae(o.add(n).add(i[0]).add(Z(t,l+8)),37).mul(Bt),n=ae(n.add(i[1]).add(Z(t,l+48)),42).mul(Bt),o=o.xor(a[1]),n=n.add(i[0]).add(Z(t,l+40)),s=ae(s.add(a[0]),33).mul(Bt),i=Vo(t,l,i[1].mul(Bt),o.add(a[0])),a=Vo(t,l+32,s.add(a[1]),n.add(Z(t,l+16))),[s,o]=[o,s],l+=64;while(l!==u);let p=Bt.add(s.and(255).shl(1));return l=c,a[0]=a[0].add(e-1&63),i[0]=i[0].add(a[0]),a[0]=a[0].add(i[0]),o=ae(o.add(n).add(i[0]).add(Z(t,l+8)),37).mul(p),n=ae(n.add(i[1]).add(Z(t,l+48)),42).mul(p),o=o.xor(a[1].mul(9)),n=n.add(i[0].mul(9).add(Z(t,l+40))),s=ae(s.add(a[0]),33).mul(p),i=Vo(t,l,i[1].mul(p),o.add(a[0])),a=Vo(t,l+32,s.add(a[1]),n.add(Z(t,l+16))),[s,o]=[o,s],xt(xt(i[0],a[0],p).add(vs(n).mul(dl)).add(s),xt(i[1],a[1],p).add(o),p)}function Om(t,e){return e==="string"?xr(t):gr([t],e)}function Bm(t,e){return t instanceof Float32Array&&e==="float32"||t instanceof Int32Array&&e==="int32"||t instanceof Uint8Array&&e==="bool"}function gr(t,e){if(e==="string")throw new Error("Cannot convert a string[] to a TypedArray");if(Array.isArray(t)&&(t=wt(t)),v().getBool("DEBUG")&&as(t,e),Bm(t,e))return t;if(e==null||e==="float32"||e==="complex64")return new Float32Array(t);if(e==="int32")return new Int32Array(t);if(e==="bool"){let r=new Uint8Array(t.length);for(let o=0;o<r.length;++o)Math.round(t[o])!==0&&(r[o]=1);return r}else throw new Error(`Unknown data type ${e}`)}function Pt(){return v().platform.now()}function Mm(t,e){return v().platform.fetch(t,e)}function xr(t,e="utf-8"){return e=e||"utf-8",v().platform.encode(t,e)}function wr(t,e="utf-8"){return e=e||"utf-8",v().platform.decode(t,e)}function fe(t){return v().platform.isTypedArray!=null?v().platform.isTypedArray(t):Go(t)}function wt(t,e=[],r=!1){if(e==null&&(e=[]),typeof t=="boolean"||typeof t=="number"||typeof t=="string"||_t(t)||t==null||fe(t)&&r)e.push(t);else if(Array.isArray(t)||fe(t))for(let o=0;o<t.length;++o)wt(t[o],e,r);else{let o=-1;for(let n of Object.keys(t))/^([1-9]+[0-9]*|0)$/.test(n)&&(o=Math.max(o,Number(n)));for(let n=0;n<=o;n++)wt(t[n],e,r)}return e}var zo=class{constructor(e,r){this.backendTimer=e,this.logger=r,r==null&&(this.logger=new Cs)}profileKernel(e,r,o){let n,s=()=>{n=o()},i,a=Pt();if(this.backendTimer.timerAvailable())i=this.backendTimer.time(s);else{s();for(let u of n)u.dataSync();i=Promise.resolve({kernelMs:Pt()-a})}if(v().getBool("CHECK_COMPUTATION_FOR_ERRORS"))for(let u=0;u<n.length;u++){let c=n[u];c.data().then(p=>{Pm(p,c.dtype,e)})}return{kernelName:e,outputs:n,inputs:r,timeMs:i.then(u=>u.kernelMs),extraInfo:i.then(u=>u.getExtraProfileInfo!=null?u.getExtraProfileInfo():"")}}logKernelProfile(e){let{kernelName:r,outputs:o,timeMs:n,inputs:s,extraInfo:i}=e;o.forEach(a=>{Promise.all([a.data(),n,i]).then(l=>{this.logger.logKernelProfile(r,a,l[0],l[1],s,l[2])})})}};function Pm(t,e,r){if(e!=="float32")return!1;for(let o=0;o<t.length;o++){let n=t[o];if(isNaN(n)||!isFinite(n))return console.warn(`Found ${n} in the result of '${r}'`),!0}return!1}var Cs=class{logKernelProfile(e,r,o,n,s,i){let a=typeof n=="number"?Ft(`${n}ms`,9):n.error,l=Ft(e,25),u=r.rank,c=r.size,p=Ft(r.shape.toString(),14),f="";for(let m in s){let h=s[m];if(h!=null){let y=h.shape||r.shape,g=y.length;f+=`${m}: ${g}D ${g>0?y:""} `}}console.log(`%c${l}	%c${a}	%c${u}D ${p}	%c${c}	%c${f}	%c${i}`,"font-weight:bold","color:red","color:blue","color: orange","color: green","color: steelblue")}};function xl(t,e,r){let o={},n={};for(let l=0;l<e.length;l++)o[e[l].id]=!0;for(let l=0;l<t.length;l++){let u=t[l],c=u.inputs;for(let p in c){let f=c[p],m=!1;for(let h=0;h<e.length;h++)if(o[f.id]){u.outputs.forEach(y=>o[y.id]=!0),m=!0,n[u.id]=!0;break}if(m)break}}let s={};s[r.id]=!0;let i={};for(let l=t.length-1;l>=0;l--){let u=t[l],c=u.inputs;for(let p=0;p<u.outputs.length;p++)if(s[u.outputs[p].id]){for(let f in c)s[c[f].id]=!0,i[u.id]=!0;break}}let a=[];for(let l=0;l<t.length;l++){let u=t[l];if(n[u.id]&&i[u.id]){let c={};for(let f in u.inputs){let m=u.inputs[f];o[m.id]&&(c[f]=m)}let p=Object.assign({},u);p.inputs=c,p.outputs=u.outputs,a.push(p)}}return a}function wl(t,e,r,o){for(let n=e.length-1;n>=0;n--){let s=e[n],i=[];if(s.outputs.forEach(l=>{let u=t[l.id];u!=null?i.push(u):i.push(null)}),s.gradient==null)throw new Error(`Cannot compute gradient: gradient function not found for ${s.kernelName}.`);let a=s.gradient(i);for(let l in s.inputs){if(!(l in a))throw new Error(`Cannot backprop through input ${l}. Available gradients found: ${Object.keys(a)}.`);let u=r(()=>a[l]());if(u.dtype!=="float32")throw new Error(`Error in gradient for op ${s.kernelName}. The gradient of input ${l} must have 'float32' dtype, but has '${u.dtype}'`);let c=s.inputs[l];if(!ir(u.shape,c.shape))throw new Error(`Error in gradient for op ${s.kernelName}. The gradient of input '${l}' has shape '${u.shape}', which does not match the shape of the input '${c.shape}'`);if(t[c.id]==null)t[c.id]=u;else{let p=t[c.id];t[c.id]=o(p,u),p.dispose()}}}}var yl=20,Jr=3,$s=7;function bl(t,e,r,o){let n=Je(e),s=Lm(t,e,r,n),i=e.length,a=qo(t,e,r,n,s),l=["Tensor"];return o&&(l.push(`  dtype: ${r}`),l.push(`  rank: ${i}`),l.push(`  shape: [${e}]`),l.push("  values:")),l.push(a.map(u=>"    "+u).join(`
`)),l.join(`
`)}function Lm(t,e,r,o){let n=Y(e),s=o[o.length-1],i=new Array(s).fill(0),a=e.length,l=r==="complex64"?eo(t):t;if(a>1)for(let u=0;u<n/s;u++){let c=u*s;for(let p=0;p<s;p++)i[p]=Math.max(i[p],Qr(l[c+p],0,r).length)}return i}function Qr(t,e,r){let o;return Array.isArray(t)?o=`${parseFloat(t[0].toFixed($s))} + ${parseFloat(t[1].toFixed($s))}j`:lr(t)?o=`'${t}'`:r==="bool"?o=El(t):o=parseFloat(t.toFixed($s)).toString(),Ft(o,e)}function El(t){return t===0?"false":"true"}function qo(t,e,r,o,n,s=!0){let i=r==="complex64"?2:1,a=e[0],l=e.length;if(l===0){if(r==="complex64"){let y=eo(t);return[Qr(y[0],0,r)]}return r==="bool"?[El(t[0])]:[t[0].toString()]}if(l===1){if(a>yl){let g=Jr*i,d=Array.from(t.slice(0,g)),w=Array.from(t.slice((a-Jr)*i,a*i));return r==="complex64"&&(d=eo(d),w=eo(w)),["["+d.map((b,I)=>Qr(b,n[I],r)).join(", ")+", ..., "+w.map((b,I)=>Qr(b,n[a-Jr+I],r)).join(", ")+"]"]}return["["+(r==="complex64"?eo(t):Array.from(t)).map((g,d)=>Qr(g,n[d],r)).join(", ")+"]"]}let u=e.slice(1),c=o.slice(1),p=o[0]*i,f=[];if(a>yl){for(let y=0;y<Jr;y++){let g=y*p,d=g+p;f.push(...qo(t.slice(g,d),u,r,c,n,!1))}f.push("...");for(let y=a-Jr;y<a;y++){let g=y*p,d=g+p;f.push(...qo(t.slice(g,d),u,r,c,n,y===a-1))}}else for(let y=0;y<a;y++){let g=y*p,d=g+p;f.push(...qo(t.slice(g,d),u,r,c,n,y===a-1))}let m=l===2?",":"";f[0]="["+(a>0?f[0]+m:"");for(let y=1;y<f.length-1;y++)f[y]=" "+f[y]+m;let h=`,
`;for(let y=2;y<l;y++)h+=`
`;return f[f.length-1]=" "+f[f.length-1]+"]"+(s?"":h),f}function eo(t){let e=[];for(let r=0;r<t.length;r+=2)e.push([t[r],t[r+1]]);return e}var Qe=class{constructor(e,r,o){if(this.dtype=r,this.shape=e.slice(),this.size=Y(e),o!=null){let n=o.length;T(n===this.size,()=>`Length of values '${n}' does not match the size inferred by the shape '${this.size}'.`)}if(r==="complex64")throw new Error("complex64 dtype TensorBuffers are not supported. Please create a TensorBuffer for the real and imaginary parts separately and call tf.complex(real, imag).");this.values=o||Co(r,this.size),this.strides=Je(e)}set(e,...r){r.length===0&&(r=[0]),T(r.length===this.rank,()=>`The number of provided coordinates (${r.length}) must match the rank (${this.rank})`);let o=this.locToIndex(r);this.values[o]=e}get(...e){e.length===0&&(e=[0]);let r=0;for(let n of e){if(n<0||n>=this.shape[r]){let s=`Requested out of range element at ${e}.   Buffer shape=${this.shape}`;throw new Error(s)}r++}let o=e[e.length-1];for(let n=0;n<e.length-1;++n)o+=this.strides[n]*e[n];return this.values[o]}locToIndex(e){if(this.rank===0)return 0;if(this.rank===1)return e[0];let r=e[e.length-1];for(let o=0;o<e.length-1;++o)r+=this.strides[o]*e[o];return r}indexToLoc(e){if(this.rank===0)return[];if(this.rank===1)return[e];let r=new Array(this.shape.length);for(let o=0;o<r.length-1;++o)r[o]=Math.floor(e/this.strides[o]),e-=r[o]*this.strides[o];return r[r.length-1]=e,r}get rank(){return this.shape.length}toTensor(){return He().makeTensor(this.values,this.shape,this.dtype)}},He=null,yr=null,Um=null;function Tl(t){He=t}function Sl(t){yr=t}function vl(t){Um=t}var me=class{constructor(e,r,o,n){this.kept=!1,this.isDisposedInternal=!1,this.shape=e.slice(),this.dtype=r||"float32",this.size=Y(e),this.strides=Je(e),this.dataId=o,this.id=n,this.rankType=this.rank<5?this.rank.toString():"higher"}get rank(){return this.shape.length}async buffer(){let e=await this.data();return yr.buffer(this.shape,this.dtype,e)}bufferSync(){return yr.buffer(this.shape,this.dtype,this.dataSync())}async array(){let e=await this.data();return At(this.shape,e,this.dtype==="complex64")}arraySync(){return At(this.shape,this.dataSync(),this.dtype==="complex64")}async data(){this.throwIfDisposed();let e=He().read(this.dataId);if(this.dtype==="string"){let r=await e;try{return r.map(o=>wr(o))}catch{throw new Error("Failed to decode the string bytes into utf-8. To get the original bytes, call tensor.bytes().")}}return e}dataToGPU(e){return this.throwIfDisposed(),He().readToGPU(this.dataId,e)}dataSync(){this.throwIfDisposed();let e=He().readSync(this.dataId);if(this.dtype==="string")try{return e.map(r=>wr(r))}catch{throw new Error("Failed to decode the string bytes into utf-8. To get the original bytes, call tensor.bytes().")}return e}async bytes(){this.throwIfDisposed();let e=await He().read(this.dataId);return this.dtype==="string"?e:new Uint8Array(e.buffer)}dispose(){this.isDisposed||(this.kerasMask&&this.kerasMask.dispose(),He().disposeTensor(this),this.isDisposedInternal=!0)}get isDisposed(){return this.isDisposedInternal}throwIfDisposed(){if(this.isDisposed)throw new Error("Tensor is disposed.")}print(e=!1){return yr.print(this,e)}clone(){return this.throwIfDisposed(),yr.clone(this)}toString(e=!1){let r=this.dataSync();return bl(r,this.shape,this.dtype,e)}cast(e){return this.throwIfDisposed(),yr.cast(this,e)}variable(e=!0,r,o){return this.throwIfDisposed(),He().makeVariable(this,e,r,o)}};Object.defineProperty(me,Symbol.hasInstance,{value:t=>!!t&&t.data!=null&&t.dataSync!=null&&t.throwIfDisposed!=null});function Rs(){return Kr("Tensor",()=>me)}Rs();var lt=class extends me{constructor(e,r,o,n){super(e.shape,e.dtype,e.dataId,n),this.trainable=r,this.name=o}assign(e){if(e.dtype!==this.dtype)throw new Error(`dtype of the new value (${e.dtype}) and previous value (${this.dtype}) must match`);if(!ir(e.shape,this.shape))throw new Error(`shape of the new value (${e.shape}) and previous value (${this.shape}) must match`);He().disposeTensor(this),this.dataId=e.dataId,He().incRef(this,null)}dispose(){He().disposeVariable(this),this.isDisposedInternal=!0}};Object.defineProperty(lt,Symbol.hasInstance,{value:t=>t instanceof me&&t.assign!=null&&t.assign instanceof Function});var As;(function(t){t.R0="R0",t.R1="R1",t.R2="R2",t.R3="R3",t.R4="R4",t.R5="R5",t.R6="R6"})(As||(As={}));var Fs;(function(t){t.float32="float32",t.int32="int32",t.bool="int32",t.complex64="complex64"})(Fs||(Fs={}));var _s;(function(t){t.float32="float32",t.int32="int32",t.bool="bool",t.complex64="complex64"})(_s||(_s={}));var Ns;(function(t){t.float32="float32",t.int32="float32",t.bool="float32",t.complex64="complex64"})(Ns||(Ns={}));var ks;(function(t){t.float32="complex64",t.int32="complex64",t.bool="complex64",t.complex64="complex64"})(ks||(ks={}));var Gm={float32:Ns,int32:Fs,bool:_s,complex64:ks};function _e(t,e){if(t==="string"||e==="string"){if(t==="string"&&e==="string")return"string";throw new Error(`Can not upcast ${t} with ${e}`)}return Gm[t][e]}function Ds(t){return _e(t,"int32")}function Ho(t){return t!=null&&typeof t=="object"&&"texture"in t&&t.texture instanceof WebGLTexture}function Ko(t){return typeof GPUBuffer<"u"&&t!=null&&typeof t=="object"&&"buffer"in t&&t.buffer instanceof GPUBuffer}function J(t,e){if(t.dtype===e.dtype)return[t,e];let r=_e(t.dtype,e.dtype);return[t.cast(r),e.cast(r)]}function Xo(t){let e=[];return Il(t,e,new Set),e}function Il(t,e,r){if(t==null)return;if(t instanceof me){e.push(t);return}if(!Wm(t))return;let o=t;for(let n in o){let s=o[n];r.has(s)||(r.add(s),Il(s,e,r))}}function Wm(t){return Array.isArray(t)||typeof t=="object"}function Os(t){return t.kernelName!=null}var jo=class{constructor(){this.registeredVariables={},this.nextTapeNodeId=0,this.numBytes=0,this.numTensors=0,this.numStringTensors=0,this.numDataBuffers=0,this.gradientDepth=0,this.kernelDepth=0,this.scopeStack=[],this.numDataMovesStack=[],this.nextScopeId=0,this.tensorInfo=new WeakMap,this.profiling=!1,this.activeProfile={newBytes:0,newTensors:0,peakBytes:0,kernels:[],result:null,get kernelNames(){return Array.from(new Set(this.kernels.map(e=>e.name)))}}}dispose(){for(let e in this.registeredVariables)this.registeredVariables[e].dispose()}},to=class t{constructor(e){this.ENV=e,this.registry={},this.registryFactory={},this.pendingBackendInitId=0,this.state=new jo}async ready(){if(this.pendingBackendInit!=null)return this.pendingBackendInit.then(()=>{});if(this.backendInstance!=null)return;let e=this.getSortedBackends();for(let r=0;r<e.length;r++){let o=e[r];if(await this.initializeBackend(o).success){await this.setBackend(o);return}}throw new Error("Could not initialize any backends, all backend initializations failed.")}get backend(){if(this.pendingBackendInit!=null)throw new Error(`Backend '${this.backendName}' has not yet been initialized. Make sure to await tf.ready() or await tf.setBackend() before calling other methods`);if(this.backendInstance==null){let{name:e,asyncInit:r}=this.initializeBackendsAndReturnBest();if(r)throw new Error(`The highest priority backend '${e}' has not yet been initialized. Make sure to await tf.ready() or await tf.setBackend() before calling other methods`);this.setBackend(e)}return this.backendInstance}backendNames(){return Object.keys(this.registryFactory)}findBackend(e){if(!(e in this.registry))if(e in this.registryFactory){let{asyncInit:r}=this.initializeBackend(e);if(r)return null}else return null;return this.registry[e]}findBackendFactory(e){return e in this.registryFactory?this.registryFactory[e].factory:null}registerBackend(e,r,o=1){return e in this.registryFactory?(at(`${e} backend was already registered. Reusing existing backend factory.`),!1):(this.registryFactory[e]={factory:r,priority:o},!0)}async setBackend(e){if(this.registryFactory[e]==null)throw new Error(`Backend name '${e}' not found in registry`);if(this.backendName=e,this.registry[e]==null){this.backendInstance=null;let{success:r,asyncInit:o}=this.initializeBackend(e);if(!(o?await r:r))return!1}return this.backendInstance=this.registry[e],this.setupRegisteredKernels(),this.profiler=new zo(this.backendInstance),!0}setupRegisteredKernels(){Es(this.backendName).forEach(r=>{r.setupFunc!=null&&r.setupFunc(this.backendInstance)})}disposeRegisteredKernels(e){Es(e).forEach(o=>{o.disposeFunc!=null&&o.disposeFunc(this.registry[e])})}initializeBackend(e){let r=this.registryFactory[e];if(r==null)throw new Error(`Cannot initialize backend ${e}, no registration found.`);try{let o=r.factory();if(o&&!(o instanceof Rt)&&typeof o.then=="function"){let n=++this.pendingBackendInitId,s=o.then(i=>n<this.pendingBackendInitId?!1:(this.registry[e]=i,this.pendingBackendInit=null,!0)).catch(i=>(n<this.pendingBackendInitId||(this.pendingBackendInit=null,at(`Initialization of backend ${e} failed`),at(i.stack||i.message)),!1));return this.pendingBackendInit=s,{success:s,asyncInit:!0}}else return this.registry[e]=o,{success:!0,asyncInit:!1}}catch(o){return at(`Initialization of backend ${e} failed`),at(o.stack||o.message),{success:!1,asyncInit:!1}}}removeBackend(e){if(!(e in this.registryFactory))throw new Error(`${e} backend not found in registry`);this.backendName===e&&this.pendingBackendInit!=null&&this.pendingBackendInitId++,e in this.registry&&(this.disposeRegisteredKernels(e),this.registry[e].dispose(),delete this.registry[e]),delete this.registryFactory[e],this.backendName===e&&(this.pendingBackendInit=null,this.backendName=null,this.backendInstance=null)}getSortedBackends(){if(Object.keys(this.registryFactory).length===0)throw new Error("No backend found in registry.");return Object.keys(this.registryFactory).sort((e,r)=>this.registryFactory[r].priority-this.registryFactory[e].priority)}initializeBackendsAndReturnBest(){let e=this.getSortedBackends();for(let r=0;r<e.length;r++){let o=e[r],{success:n,asyncInit:s}=this.initializeBackend(o);if(s||n)return{name:o,asyncInit:s}}throw new Error("Could not initialize any backends, all backend initializations failed.")}moveData(e,r){let o=this.state.tensorInfo.get(r),n=o.backend,s=this.readSync(r),i=n.refCount(r);n.disposeData(r,!0),o.backend=e,e.move(r,s,o.shape,o.dtype,i),this.shouldCheckForMemLeaks()&&this.state.numDataMovesStack[this.state.numDataMovesStack.length-1]++}tidy(e,r){let o=null;if(r==null){if(typeof e!="function")throw new Error("Please provide a function to tidy()");r=e}else{if(typeof e!="string"&&!(e instanceof String))throw new Error("When calling with two arguments, the first argument to tidy() must be a string");if(typeof r!="function")throw new Error("When calling with two arguments, the 2nd argument to tidy() must be a function");o=e}let n;return this.scopedRun(()=>this.startScope(o),()=>this.endScope(n),()=>(n=r(),n instanceof Promise&&console.error("Cannot return a Promise inside of tidy."),n))}scopedRun(e,r,o){e();try{let n=o();return r(),n}catch(n){throw r(),n}}nextTensorId(){return t.nextTensorId++}nextVariableId(){return t.nextVariableId++}clone(e){let r=S.runKernel(kt,{x:e}),o={x:e},n=i=>({x:()=>{let a="float32",l={x:i},u={dtype:a};return S.runKernel(Nt,l,u)}}),s=[];return this.addTapeNode(this.state.activeScope.name,o,[r],n,s,{}),r}runKernel(e,r,o){if(this.backendName==null&&this.backend,!(ys(e,this.backendName)!=null))throw new Error(`Kernel '${e}' not registered for backend '${this.backendName}'`);return this.runKernelFunc({kernelName:e,inputs:r,attrs:o})}shouldCheckForMemLeaks(){return this.ENV.getBool("IS_TEST")}checkKernelForMemLeak(e,r,o){let n=this.backend.numDataIds(),s=0;o.forEach(l=>{s+=l.dtype==="complex64"?3:1});let i=this.state.numDataMovesStack[this.state.numDataMovesStack.length-1],a=n-r-s-i;if(a>0)throw new Error(`Backend '${this.backendName}' has an internal memory leak (${a} data ids) after running '${e}'`)}runKernelFunc(e){let r,o=[],n=this.isTapeOn(),s=this.state.numBytes,i=this.state.numTensors;this.shouldCheckForMemLeaks()&&this.state.numDataMovesStack.push(0);let a;this.backendName==null&&this.backend;let l,u=Os(e)?e.kernelName:this.state.activeScope!=null?this.state.activeScope.name:"";if(Os(e)){let{kernelName:h,inputs:y,attrs:g}=e;this.backendName==null&&this.backend;let d=ys(h,this.backendName);T(d!=null,()=>`Cannot find registered kernel '${h}' for backend '${this.backendName}'`),a=()=>{let w=this.backend.numDataIds();l=d.kernelFunc({inputs:y,attrs:g,backend:this.backend});let b=Array.isArray(l)?l:[l];this.shouldCheckForMemLeaks()&&this.checkKernelForMemLeak(h,w,b);let I=b.map(E=>E.rank!=null?E:this.makeTensorFromTensorInfo(E));if(n){let E=this.getTensorsForGradient(h,y,I);o=this.saveTensorsForBackwardMode(E)}return I}}else{let{forwardFunc:h}=e,y=g=>{n&&(o=g.map(d=>this.keep(this.clone(d))))};a=()=>{let g=this.backend.numDataIds();l=this.tidy(()=>h(this.backend,y));let d=Array.isArray(l)?l:[l];return this.shouldCheckForMemLeaks()&&this.checkKernelForMemLeak(u,g,d),d}}let{inputs:c,attrs:p}=e,f=Os(e)?null:e.backwardsFunc,m;return this.scopedRun(()=>this.state.kernelDepth++,()=>this.state.kernelDepth--,()=>{!this.ENV.getBool("DEBUG")&&!this.state.profiling?r=a():(m=this.profiler.profileKernel(u,c,()=>a()),this.ENV.getBool("DEBUG")&&this.profiler.logKernelProfile(m),r=m.outputs)}),n&&this.addTapeNode(u,c,r,f,o,p),this.state.profiling&&this.state.activeProfile.kernels.push({name:u,bytesAdded:this.state.numBytes-s,totalBytesSnapshot:this.state.numBytes,tensorsAdded:this.state.numTensors-i,totalTensorsSnapshot:this.state.numTensors,inputShapes:Object.keys(c).map(h=>c[h]!=null?c[h].shape:null),outputShapes:r.map(h=>h.shape),kernelTimeMs:m.timeMs,extraInfo:m.extraInfo}),Array.isArray(l)?r:r[0]}saveTensorsForBackwardMode(e){return e.map(o=>this.keep(this.clone(o)))}getTensorsForGradient(e,r,o){let n=bs(e);if(n!=null){let s=n.inputsToSave||[],i=n.outputsToSave||[],a;n.saveAllInputs?(T(Array.isArray(r),()=>"saveAllInputs is true, expected inputs to be an array."),a=Object.keys(r).map(u=>r[u])):a=s.map(u=>r[u]);let l=o.filter((u,c)=>i[c]);return a.concat(l)}return[]}makeTensor(e,r,o,n){if(e==null)throw new Error("Values passed to engine.makeTensor() are null");o=o||"float32",n=n||this.backend;let s=e;o==="string"&&lr(e[0])&&(s=e.map(l=>xr(l)));let i=n.write(s,r,o),a=new me(r,o,i,this.nextTensorId());if(this.trackTensor(a,n),o==="string"){let l=this.state.tensorInfo.get(i),u=us(s);this.state.numBytes+=u-l.bytes,l.bytes=u}return a}makeTensorFromDataId(e,r,o,n){o=o||"float32";let s={dataId:e,shape:r,dtype:o};return this.makeTensorFromTensorInfo(s,n)}makeTensorFromTensorInfo(e,r){let{dataId:o,shape:n,dtype:s}=e,i=new me(n,s,o,this.nextTensorId());return this.trackTensor(i,r),i}makeVariable(e,r=!0,o,n){o=o||this.nextVariableId().toString(),n!=null&&n!==e.dtype&&(e=e.cast(n));let s=new lt(e,r,o,this.nextTensorId());if(this.state.registeredVariables[s.name]!=null)throw new Error(`Variable with name ${s.name} was already registered`);return this.state.registeredVariables[s.name]=s,this.incRef(s,this.backend),s}trackTensor(e,r){this.state.numTensors++,e.dtype==="string"&&this.state.numStringTensors++;let o=0;e.dtype!=="complex64"&&e.dtype!=="string"&&(o=e.size*ar(e.dtype)),this.state.numBytes+=o,this.state.tensorInfo.has(e.dataId)||(this.state.numDataBuffers++,this.state.tensorInfo.set(e.dataId,{backend:r||this.backend,dtype:e.dtype,shape:e.shape,bytes:o})),e instanceof lt||this.track(e)}incRef(e,r){this.trackTensor(e,r),this.backend.incRef(e.dataId)}removeDataId(e,r){this.state.tensorInfo.has(e)&&this.state.tensorInfo.get(e).backend===r&&(this.state.tensorInfo.delete(e),this.state.numDataBuffers--)}disposeTensor(e){if(!this.state.tensorInfo.has(e.dataId))return;let r=this.state.tensorInfo.get(e.dataId);if(this.state.numTensors--,e.dtype==="string"&&(this.state.numStringTensors--,this.state.numBytes-=r.bytes),e.dtype!=="complex64"&&e.dtype!=="string"){let o=e.size*ar(e.dtype);this.state.numBytes-=o}r.backend.disposeData(e.dataId)&&this.removeDataId(e.dataId,r.backend)}disposeVariables(){for(let e in this.state.registeredVariables){let r=this.state.registeredVariables[e];this.disposeVariable(r)}}disposeVariable(e){this.disposeTensor(e),this.state.registeredVariables[e.name]!=null&&delete this.state.registeredVariables[e.name]}memory(){let e=this.backend.memory();return e.numTensors=this.state.numTensors,e.numDataBuffers=this.state.numDataBuffers,e.numBytes=this.state.numBytes,this.state.numStringTensors>0&&(e.unreliable=!0,e.reasons==null&&(e.reasons=[]),e.reasons.push("Memory usage by string tensors is approximate (2 bytes per character)")),e}async profile(e){this.state.profiling=!0;let r=this.state.numBytes,o=this.state.numTensors;this.state.activeProfile.kernels=[],this.state.activeProfile.result=await e(),this.state.profiling=!1,this.state.activeProfile.peakBytes=Math.max(...this.state.activeProfile.kernels.map(n=>n.totalBytesSnapshot)),this.state.activeProfile.newBytes=this.state.numBytes-r,this.state.activeProfile.newTensors=this.state.numTensors-o;for(let n of this.state.activeProfile.kernels)n.kernelTimeMs=await n.kernelTimeMs,n.extraInfo=await n.extraInfo;return this.state.activeProfile}isTapeOn(){return this.state.gradientDepth>0&&this.state.kernelDepth===0}addTapeNode(e,r,o,n,s,i){let a={id:this.state.nextTapeNodeId++,kernelName:e,inputs:r,outputs:o,saved:s},l=bs(e);l!=null&&(n=l.gradFunc),n!=null&&(a.gradient=u=>(u=u.map((c,p)=>{if(c==null){let f=o[p],m=pr(f.size,f.dtype);return this.makeTensor(m,f.shape,f.dtype)}return c}),n(u.length>1?u:u[0],s,i))),this.state.activeTape.push(a)}keep(e){return e.kept=!0,e}startTape(){this.state.gradientDepth===0&&(this.state.activeTape=[]),this.state.gradientDepth++}endTape(){this.state.gradientDepth--}startScope(e){let r={track:[],name:"unnamed scope",id:this.state.nextScopeId++};e&&(r.name=e),this.state.scopeStack.push(r),this.state.activeScope=r}endScope(e){let r=Xo(e),o=new Set(r.map(s=>s.id));for(let s=0;s<this.state.activeScope.track.length;s++){let i=this.state.activeScope.track[s];!i.kept&&!o.has(i.id)&&i.dispose()}let n=this.state.scopeStack.pop();this.state.activeScope=this.state.scopeStack.length===0?null:this.state.scopeStack[this.state.scopeStack.length-1],r.forEach(s=>{!s.kept&&s.scopeId===n.id&&this.track(s)})}gradients(e,r,o,n=!1){if(T(r.length>0,()=>"gradients() received an empty list of xs."),o!=null&&o.dtype!=="float32")throw new Error(`dy must have 'float32' dtype, but has '${o.dtype}'`);let s=this.scopedRun(()=>this.startTape(),()=>this.endTape(),()=>this.tidy("forward",e));T(s instanceof me,()=>"The result y returned by f() must be a tensor.");let i=xl(this.state.activeTape,r,s);if(!n&&i.length===0&&r.length>0)throw new Error("Cannot compute gradient of y=f(x) with respect to x. Make sure that the f you passed encloses all operations that lead from x to y.");return this.tidy("backward",()=>{let a={};a[s.id]=o??Vm(s.shape),wl(a,i,u=>this.tidy(u),zm);let l=r.map(u=>a[u.id]);return this.state.gradientDepth===0&&(this.state.activeTape.forEach(u=>{for(let c of u.saved)c.dispose()}),this.state.activeTape=null),{value:s,grads:l}})}customGrad(e){return T(ur(e),()=>"The f passed in customGrad(f) must be a function."),(...r)=>{T(r.every(a=>a instanceof me),()=>"The args passed in customGrad(f)(x1, x2,...) must all be tensors");let o,n={};r.forEach((a,l)=>{n[l]=a});let s=(a,l)=>(o=e(...r,l),T(o.value instanceof me,()=>"The function f passed in customGrad(f) must return an object where `obj.value` is a tensor"),T(ur(o.gradFunc),()=>"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function."),o.value),i=(a,l)=>{let u=o.gradFunc(a,l),c=Array.isArray(u)?u:[u];T(c.length===r.length,()=>"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function that returns the same number of tensors as inputs passed to f(...)."),T(c.every(f=>f instanceof me),()=>"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function that returns a list of only tensors.");let p={};return c.forEach((f,m)=>{p[m]=()=>f}),p};return this.runKernelFunc({forwardFunc:s,backwardsFunc:i,inputs:n})}}readSync(e){return this.state.tensorInfo.get(e).backend.readSync(e)}read(e){return this.state.tensorInfo.get(e).backend.read(e)}readToGPU(e,r){return this.state.tensorInfo.get(e).backend.readToGPU(e,r)}async time(e){let r=Pt(),o=await this.backend.time(e);return o.wallMs=Pt()-r,o}track(e){return this.state.activeScope!=null&&(e.scopeId=this.state.activeScope.id,this.state.activeScope.track.push(e)),e}get registeredVariables(){return this.state.registeredVariables}reset(){this.pendingBackendInitId++,this.state.dispose(),this.ENV.reset(),this.state=new jo;for(let e in this.registry)this.disposeRegisteredKernels(e),this.registry[e].dispose(),delete this.registry[e];this.backendName=null,this.backendInstance=null,this.pendingBackendInit=null}};to.nextTensorId=0;to.nextVariableId=0;function Vm(t){let e=cs(Y(t),"float32");return S.makeTensor(e,t,"float32")}function Bs(){let t=ms();if(t._tfengine==null){let e=new Hr(t);t._tfengine=new to(e)}return ha(t._tfengine.ENV),Tl(()=>t._tfengine),t._tfengine}var S=Bs();function zm(t,e){let r={a:t,b:e};return S.runKernel("Add",r)}var Er={};it(Er,{isBrowser:()=>Ps,isMobile:()=>Km,mockIsMobile:()=>Hm});function qm(){return typeof navigator<"u"&&navigator!=null}var Ms;function Hm(t){Ms=t}function Km(t){if(Ms!==void 0)return Ms;if(t||qm()){if(t||(t=navigator),t.product==="ReactNative")return!0;let e=t.userAgent||t.vendor||(typeof window<"u"?window.opera:"");if(!e){let r=t;return r.userAgentData&&r.userAgentData.mobile}return/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(e)||/1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(e.substr(0,4))}return!1}function Ps(){return typeof window<"u"&&window.document!=null||typeof WorkerGlobalScope<"u"}var ye=v();ye.registerFlag("DEBUG",()=>!1,t=>{t&&console.warn("Debugging mode is ON. The output of every math call will be downloaded to CPU and checked for NaNs. This significantly impacts performance.")});ye.registerFlag("IS_BROWSER",()=>Ps());ye.registerFlag("IS_NODE",()=>typeof process<"u"&&typeof process.versions<"u"&&typeof process.versions.node<"u");ye.registerFlag("IS_CHROME",()=>typeof navigator<"u"&&navigator!=null&&navigator.userAgent!=null&&/Chrome/.test(navigator.userAgent)&&/Google Inc/.test(navigator.vendor));ye.registerFlag("IS_SAFARI",()=>typeof navigator<"u"&&navigator!=null&&navigator.userAgent!=null&&/Safari/.test(navigator.userAgent)&&/Apple/.test(navigator.vendor));ye.registerFlag("PROD",()=>!1);ye.registerFlag("TENSORLIKE_CHECK_SHAPE_CONSISTENCY",()=>ye.getBool("DEBUG"));ye.registerFlag("DEPRECATION_WARNINGS_ENABLED",()=>!0);ye.registerFlag("IS_TEST",()=>!1);ye.registerFlag("CHECK_COMPUTATION_FOR_ERRORS",()=>ye.getBool("DEBUG"));ye.registerFlag("WRAP_TO_IMAGEBITMAP",()=>!1);ye.registerFlag("CANVAS2D_WILL_READ_FREQUENTLY_FOR_GPU",()=>!1);ye.registerFlag("USE_SETTIMEOUTCUSTOM",()=>!1);function Lt(t,e){let r=t;if(fe(t))return e==="string"?[]:[t.length];if(Ho(t)){let n=t.channels||"RGBA";return[t.height,t.width*n.length]}else if(Ko(t))return[t.buffer.size/(e==null?4:ar(e))];if(!Array.isArray(t))return[];let o=[];for(;Array.isArray(r)||fe(r)&&e!=="string";)o.push(r.length),r=r[0];return Array.isArray(t)&&v().getBool("TENSORLIKE_CHECK_SHAPE_CONSISTENCY")&&$l(t,o,[]),o}function $l(t,e,r){if(r=r||[],!Array.isArray(t)&&!fe(t)){T(e.length===0,()=>`Element arr[${r.join("][")}] is a primitive, but should be an array/TypedArray of ${e[0]} elements`);return}T(e.length>0,()=>`Element arr[${r.join("][")}] should be a primitive, but is an array of ${t.length} elements`),T(t.length===e[0],()=>`Element arr[${r.join("][")}] should have ${e[0]} elements, but has ${t.length} elements`);let o=e.slice(1);for(let n=0;n<t.length;++n)$l(t[n],o,r.concat(n))}function Cl(t,e,r,o){if(t!=="string_or_numeric"){if(t==null)throw new Error("Expected dtype cannot be null.");if(t!=="numeric"&&t!==e||t==="numeric"&&e==="string")throw new Error(`Argument '${r}' passed to '${o}' must be ${t} tensor, but got ${e} tensor`)}}function C(t,e,r,o="numeric"){if(t instanceof Rs())return Cl(o,t.dtype,e,r),t;let n=gt(t);if(n!=="string"&&["bool","int32","float32"].indexOf(o)>=0&&(n=o),Cl(o,n,e,r),t==null||!fe(t)&&!Array.isArray(t)&&typeof t!="number"&&typeof t!="boolean"&&typeof t!="string"){let l=t==null?"null":t.constructor.name;throw new Error(`Argument '${e}' passed to '${r}' must be a Tensor or TensorLike, but got '${l}'`)}let s=Lt(t,n);!fe(t)&&!Array.isArray(t)&&(t=[t]);let a=n!=="string"?gr(t,n):wt(t,[],!0);return S.makeTensor(a,s,n)}var Xm="__op";function A(t){let e=Object.keys(t);if(e.length!==1)throw new Error(`Please provide an object with a single key (operation name) mapping to a function. Got an object with ${e.length} keys.`);let r=e[0],o=t[r];r.endsWith("_")&&(r=r.substring(0,r.length-1)),r=r+Xm;let n=(...s)=>{S.startScope(r);try{let i=o(...s);return _t(i)&&console.error("Cannot return a Promise inside of tidy."),S.endScope(i),i}catch(i){throw S.endScope(null),i}};return Object.defineProperty(n,"name",{value:r,configurable:!0}),n}function jm(t,e){let r=C(t,"real","complex"),o=C(e,"imag","complex");Io(r.shape,o.shape,`real and imag shapes, ${r.shape} and ${o.shape}, must match in call to tf.complex().`);let n={real:r,imag:o};return S.runKernel($o,n)}var Rl=A({complex_:jm});function yt(t,e,r,o){if(o==null)o=gt(t);else if(o==="complex64")throw new Error("Cannot construct a complex64 tensor directly. Please use tf.complex(real, imag).");if(Ko(t)||Ho(t)){if(o!=="float32"&&o!=="int32")throw new Error(`Creating tensor from GPU data only supports 'float32'|'int32' dtype, while the dtype is ${o}.`);return S.backend.createTensorFromGPUData(t,e||r,o)}if(!fe(t)&&!Array.isArray(t)&&typeof t!="number"&&typeof t!="boolean"&&typeof t!="string")throw new Error("values passed to tensor(values) must be a number/boolean/string or an array of numbers/booleans/strings, or a TypedArray");if(e!=null){ze(e);let n=Y(e),s=Y(r);T(n===s,()=>`Based on the provided shape, [${e}], the tensor should have ${n} values but has ${s}`);for(let i=0;i<r.length;++i){let a=r[i],l=i===r.length-1?a!==Y(e.slice(i)):!0;T(r[i]===e[i]||!l,()=>`Error creating a new Tensor. Inferred shape (${r}) does not match the provided shape (${e}). `)}}return!fe(t)&&!Array.isArray(t)&&(t=[t]),e=e||r,t=o!=="string"?gr(t,o):wt(t,[],!0),S.makeTensor(t,e,o)}function Ut(t,e,r){let o=Lt(t,r);return yt(t,e,o,r)}var Re=class t{static join(e){return new t(e).slice()}constructor(e){if(this.shards=[],this.previousShardIndex=0,e==null||(e instanceof Array||(e=[e]),e=e.map(o=>fe(o)?o.buffer:o),e.length===0))return;this.bufferUniformSize=e[0].byteLength;let r=0;for(let o=0;o<e.length;o++){let n=e[o];o!==e.length-1&&n.byteLength!==this.bufferUniformSize&&(this.bufferUniformSize=void 0);let s=r+n.byteLength;this.shards.push({buffer:n,start:r,end:s}),r=s}this.shards.length===0&&(this.byteLength=0),this.byteLength=this.shards[this.shards.length-1].end}slice(e=0,r=this.byteLength){if(this.shards.length===0)return new ArrayBuffer(0);if(e=isNaN(Number(e))?0:e,r=isNaN(Number(r))?0:r,e=Math.max(0,e),r=Math.min(this.byteLength,r),r<=e)return new ArrayBuffer(0);let o=this.findShardForByte(e);if(o===-1)throw new Error(`Could not find start shard for byte ${e}`);let n=r-e,s=new ArrayBuffer(n),i=new Uint8Array(s),a=0;for(let l=o;l<this.shards.length;l++){let u=this.shards[l],p=e+a-u.start,f=a,h=Math.min(r,u.end)-u.start,y=new Uint8Array(u.buffer,p,h-p);if(i.set(y,f),a+=y.length,r<u.end)break}return s}findShardForByte(e){if(this.shards.length===0||e<0||e>=this.byteLength)return-1;if(this.bufferUniformSize!=null)return this.previousShardIndex=Math.floor(e/this.bufferUniformSize),this.previousShardIndex;function r(n){return e<n.start?-1:e>=n.end?1:0}if(r(this.shards[this.previousShardIndex])===0)return this.previousShardIndex;let o=Ym(this.shards,r);return o===-1?-1:(this.previousShardIndex=o,this.previousShardIndex)}};function Ym(t,e){let r=0,o=t.length;for(;r<=o;){let n=Math.floor((o-r)/2)+r,s=e(t[n]);if(s===0)return n;s<0?o=n:r=n+1}return-1}function Zm(t){v().getBool("DEPRECATION_WARNINGS_ENABLED")&&console.warn(t+" You can disable deprecation warnings with tf.disableDeprecationWarnings().")}vl(Zm);function Le(){return S}function Al(){return S.memory()}function V(t,e){return S.tidy(t,e)}function oe(t){Xo(t).forEach(r=>r.dispose())}function Fl(t){return S.keep(t)}function _l(t){return S.setBackend(t)}function Nl(){return S.ready()}function kl(t){S.removeBackend(t)}function Dl(t,e,r=1){return S.registerBackend(t,e,r)}function Yo(){return S.backend}var Ls=typeof Buffer<"u"&&(typeof Blob>"u"||typeof atob>"u"||typeof btoa>"u");function Ol(t){return Ls?Buffer.byteLength(t,"utf8"):new Blob([t]).size}function Bl(t){if(Ls)return Buffer.from(t).toString("base64");let e=new Uint8Array(t),r="";for(let o=0,n=e.length;o<n;o++)r+=String.fromCharCode(e[o]);return btoa(r)}function Ml(t){if(Ls){let o=Buffer.from(t,"base64");return o.buffer.slice(o.byteOffset,o.byteOffset+o.byteLength)}let e=atob(t),r=new Uint8Array(e.length);for(let o=0;o<e.length;++o)r.set([e.charCodeAt(o)],o);return r.buffer}function Zo(t,e){let r={modelTopology:t.modelTopology,format:t.format,generatedBy:t.generatedBy,convertedBy:t.convertedBy,weightsManifest:e};return t.signature!=null&&(r.signature=t.signature),t.userDefinedMetadata!=null&&(r.userDefinedMetadata=t.userDefinedMetadata),t.modelInitializer!=null&&(r.modelInitializer=t.modelInitializer),t.initializerSignature!=null&&(r.initializerSignature=t.initializerSignature),t.trainingConfig!=null&&(r.trainingConfig=t.trainingConfig),r}function Pl(t,e,r){let o={modelTopology:t.modelTopology,format:t.format,generatedBy:t.generatedBy,convertedBy:t.convertedBy};if(t.trainingConfig!=null&&(o.trainingConfig=t.trainingConfig),t.weightsManifest!=null){if(!e)throw new Error("modelJSON has weightsManifest but weightSpecs is null");if(!r)throw new Error("modelJSON has weightsManifest but weightData is null");o.weightSpecs=e,o.weightData=r}return t.signature!=null&&(o.signature=t.signature),t.userDefinedMetadata!=null&&(o.userDefinedMetadata=t.userDefinedMetadata),t.modelInitializer!=null&&(o.modelInitializer=t.modelInitializer),t.initializerSignature!=null&&(o.initializerSignature=t.initializerSignature),o}async function Jo(t,e){let r,o;return t.weightsManifest!=null&&([r,o]=await e(t.weightsManifest)),Pl(t,r,o)}function ut(t){if(t.modelTopology instanceof ArrayBuffer)throw new Error("Expected JSON model topology, received ArrayBuffer.");return{dateSaved:new Date,modelTopologyType:"JSON",modelTopologyBytes:t.modelTopology==null?0:Ol(JSON.stringify(t.modelTopology)),weightSpecsBytes:t.weightSpecs==null?0:Ol(JSON.stringify(t.weightSpecs)),weightDataBytes:t.weightData==null?0:new Re(t.weightData).byteLength}}function Qo(t){let e=[];for(let r of t)e.push(...r.weights);return e}var Ae=class t{constructor(){this.saveRouters=[],this.loadRouters=[]}static getInstance(){return t.instance==null&&(t.instance=new t),t.instance}static registerSaveRouter(e){t.getInstance().saveRouters.push(e)}static registerLoadRouter(e){t.getInstance().loadRouters.push(e)}static getSaveHandlers(e){return t.getHandlers(e,"save")}static getLoadHandlers(e,r){return t.getHandlers(e,"load",r)}static getHandlers(e,r,o){let n=[];return(r==="load"?t.getInstance().loadRouters:t.getInstance().saveRouters).forEach(i=>{let a=i(e,o);a!==null&&n.push(a)}),n}};var Us="tensorflowjs",Gs=1,Gt="models_store",bt="model_info_store";function Ll(){if(!v().getBool("IS_BROWSER"))throw new Error("Failed to obtain IndexedDB factory because the current environmentis not a web browser.");let t=typeof window>"u"?self:window,e=t.indexedDB||t.mozIndexedDB||t.webkitIndexedDB||t.msIndexedDB||t.shimIndexedDB;if(e==null)throw new Error("The current browser does not appear to support IndexedDB.");return e}function Ws(t){let e=t.result;e.createObjectStore(Gt,{keyPath:"modelPath"}),e.createObjectStore(bt,{keyPath:"modelPath"})}var et=class{constructor(e){if(this.indexedDB=Ll(),e==null||!e)throw new Error("For IndexedDB, modelPath must not be null, undefined or empty.");this.modelPath=e}async save(e){if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserLocalStorage.save() does not support saving model topology in binary formats yet.");return this.databaseAction(this.modelPath,e)}async load(){return this.databaseAction(this.modelPath)}databaseAction(e,r){return new Promise((o,n)=>{let s=this.indexedDB.open(Us,Gs);s.onupgradeneeded=()=>Ws(s),s.onsuccess=()=>{let i=s.result;if(r==null){let a=i.transaction(Gt,"readonly"),u=a.objectStore(Gt).get(this.modelPath);u.onsuccess=()=>{if(u.result==null)return i.close(),n(new Error(`Cannot find model with path '${this.modelPath}' in IndexedDB.`));o(u.result.modelArtifacts)},u.onerror=c=>(i.close(),n(u.error)),a.oncomplete=()=>i.close()}else{r.weightData=Re.join(r.weightData);let a=ut(r),l=i.transaction(bt,"readwrite"),u=l.objectStore(bt),c;try{c=u.put({modelPath:this.modelPath,modelArtifactsInfo:a})}catch(f){return n(f)}let p;c.onsuccess=()=>{p=i.transaction(Gt,"readwrite");let f=p.objectStore(Gt),m;try{m=f.put({modelPath:this.modelPath,modelArtifacts:r,modelArtifactsInfo:a})}catch(h){return n(h)}m.onsuccess=()=>o({modelArtifactsInfo:a}),m.onerror=h=>{u=l.objectStore(bt);let y=u.delete(this.modelPath);y.onsuccess=()=>(i.close(),n(m.error)),y.onerror=g=>(i.close(),n(m.error))}},c.onerror=f=>(i.close(),n(c.error)),l.oncomplete=()=>{p==null?i.close():p.oncomplete=()=>i.close()}}},s.onerror=i=>n(s.error)})}};et.URL_SCHEME="indexeddb://";var Ul=t=>v().getBool("IS_BROWSER")&&!Array.isArray(t)&&t.startsWith(et.URL_SCHEME)?Qm(t.slice(et.URL_SCHEME.length)):null;Ae.registerSaveRouter(Ul);Ae.registerLoadRouter(Ul);function Qm(t){return new et(t)}function eh(t){return t.startsWith(et.URL_SCHEME)?t.slice(et.URL_SCHEME.length):t}var en=class{constructor(){this.indexedDB=Ll()}async listModels(){return new Promise((e,r)=>{let o=this.indexedDB.open(Us,Gs);o.onupgradeneeded=()=>Ws(o),o.onsuccess=()=>{let n=o.result,s=n.transaction(bt,"readonly"),a=s.objectStore(bt).getAll();a.onsuccess=()=>{let l={};for(let u of a.result)l[u.modelPath]=u.modelArtifactsInfo;e(l)},a.onerror=l=>(n.close(),r(a.error)),s.oncomplete=()=>n.close()},o.onerror=n=>r(o.error)})}async removeModel(e){return e=eh(e),new Promise((r,o)=>{let n=this.indexedDB.open(Us,Gs);n.onupgradeneeded=()=>Ws(n),n.onsuccess=()=>{let s=n.result,i=s.transaction(bt,"readwrite"),a=i.objectStore(bt),l=a.get(e),u;l.onsuccess=()=>{if(l.result==null)return s.close(),o(new Error(`Cannot find model with path '${e}' in IndexedDB.`));{let c=a.delete(e),p=()=>{u=s.transaction(Gt,"readwrite");let m=u.objectStore(Gt).delete(e);m.onsuccess=()=>r(l.result.modelArtifactsInfo),m.onerror=h=>o(l.error)};c.onsuccess=p,c.onerror=f=>(p(),s.close(),o(l.error))}},l.onerror=c=>(s.close(),o(l.error)),i.oncomplete=()=>{u==null?s.close():u.oncomplete=()=>s.close()}},n.onerror=s=>o(n.error)})}};var ct="/",Tr="tensorflowjs_models",Gl="info",th="model_topology",rh="weight_specs",oh="weight_data",nh="model_metadata";function Wl(t){return{info:[Tr,t,Gl].join(ct),topology:[Tr,t,th].join(ct),weightSpecs:[Tr,t,rh].join(ct),weightData:[Tr,t,oh].join(ct),modelMetadata:[Tr,t,nh].join(ct)}}function Vl(t){for(let e of Object.values(t))window.localStorage.removeItem(e)}function sh(t){let e=t.split(ct);if(e.length<3)throw new Error(`Invalid key format: ${t}`);return e.slice(1,e.length-1).join(ct)}function ih(t){return t.startsWith(tt.URL_SCHEME)?t.slice(tt.URL_SCHEME.length):t}var tt=class{constructor(e){if(!v().getBool("IS_BROWSER")||typeof window>"u"||typeof window.localStorage>"u")throw new Error("The current environment does not support local storage.");if(this.LS=window.localStorage,e==null||!e)throw new Error("For local storage, modelPath must not be null, undefined or empty.");this.modelPath=e,this.keys=Wl(this.modelPath)}async save(e){if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserLocalStorage.save() does not support saving model topology in binary formats yet.");{let r=JSON.stringify(e.modelTopology),o=JSON.stringify(e.weightSpecs),n=ut(e),s=Re.join(e.weightData);try{this.LS.setItem(this.keys.info,JSON.stringify(n)),this.LS.setItem(this.keys.topology,r),this.LS.setItem(this.keys.weightSpecs,o),this.LS.setItem(this.keys.weightData,Bl(s));let i={format:e.format,generatedBy:e.generatedBy,convertedBy:e.convertedBy,signature:e.signature!=null?e.signature:void 0,userDefinedMetadata:e.userDefinedMetadata!=null?e.userDefinedMetadata:void 0,modelInitializer:e.modelInitializer!=null?e.modelInitializer:void 0,initializerSignature:e.initializerSignature!=null?e.initializerSignature:void 0,trainingConfig:e.trainingConfig!=null?e.trainingConfig:void 0};return this.LS.setItem(this.keys.modelMetadata,JSON.stringify(i)),{modelArtifactsInfo:n}}catch{throw Vl(this.keys),new Error(`Failed to save model '${this.modelPath}' to local storage: size quota being exceeded is a possible cause of this failure: modelTopologyBytes=${n.modelTopologyBytes}, weightSpecsBytes=${n.weightSpecsBytes}, weightDataBytes=${n.weightDataBytes}.`)}}}async load(){let e=JSON.parse(this.LS.getItem(this.keys.info));if(e==null)throw new Error(`In local storage, there is no model with name '${this.modelPath}'`);if(e.modelTopologyType!=="JSON")throw new Error("BrowserLocalStorage does not support loading non-JSON model topology yet.");let r={},o=JSON.parse(this.LS.getItem(this.keys.topology));if(o==null)throw new Error(`In local storage, the topology of model '${this.modelPath}' is missing.`);r.modelTopology=o;let n=JSON.parse(this.LS.getItem(this.keys.weightSpecs));if(n==null)throw new Error(`In local storage, the weight specs of model '${this.modelPath}' are missing.`);r.weightSpecs=n;let s=this.LS.getItem(this.keys.modelMetadata);if(s!=null){let a=JSON.parse(s);r.format=a.format,r.generatedBy=a.generatedBy,r.convertedBy=a.convertedBy,a.signature!=null&&(r.signature=a.signature),a.userDefinedMetadata!=null&&(r.userDefinedMetadata=a.userDefinedMetadata),a.modelInitializer!=null&&(r.modelInitializer=a.modelInitializer),a.initializerSignature!=null&&(r.initializerSignature=a.initializerSignature),a.trainingConfig!=null&&(r.trainingConfig=a.trainingConfig)}let i=this.LS.getItem(this.keys.weightData);if(i==null)throw new Error(`In local storage, the binary weight values of model '${this.modelPath}' are missing.`);return r.weightData=Ml(i),r}};tt.URL_SCHEME="localstorage://";var zl=t=>v().getBool("IS_BROWSER")&&!Array.isArray(t)&&t.startsWith(tt.URL_SCHEME)?ah(t.slice(tt.URL_SCHEME.length)):null;Ae.registerSaveRouter(zl);Ae.registerLoadRouter(zl);function ah(t){return new tt(t)}var tn=class{constructor(){T(v().getBool("IS_BROWSER"),()=>"Current environment is not a web browser"),T(typeof window>"u"||typeof window.localStorage<"u",()=>"Current browser does not appear to support localStorage"),this.LS=window.localStorage}async listModels(){let e={},r=Tr+ct,o=ct+Gl;for(let n=0;n<this.LS.length;++n){let s=this.LS.key(n);if(s.startsWith(r)&&s.endsWith(o)){let i=sh(s);e[i]=JSON.parse(this.LS.getItem(s))}}return e}async removeModel(e){e=ih(e);let r=Wl(e);if(this.LS.getItem(r.info)==null)throw new Error(`Cannot find model at path '${e}'`);let o=JSON.parse(this.LS.getItem(r.info));return Vl(r),o}};var ql="://",ro=class t{constructor(){this.managers={}}static getInstance(){return t.instance==null&&(t.instance=new t),t.instance}static registerManager(e,r){T(e!=null,()=>"scheme must not be undefined or null."),e.endsWith(ql)&&(e=e.slice(0,e.indexOf(ql))),T(e.length>0,()=>"scheme must not be an empty string.");let o=t.getInstance();T(o.managers[e]==null,()=>`A model store manager is already registered for scheme '${e}'.`),o.managers[e]=r}static getManager(e){let r=t.getInstance().managers[e];if(r==null)throw new Error(`Cannot find model manager for scheme '${e}'`);return r}static getSchemes(){return Object.keys(t.getInstance().managers)}};var Vs=class{constructor(){this.messageName="setTimeoutCustom",this.functionRefs=[],this.handledMessageCount=0,this.hasEventListener=!1}fetch(e,r){return fetch(e,r)}now(){return performance.now()}encode(e,r){if(r!=="utf-8"&&r!=="utf8")throw new Error(`Browser's encoder only supports utf-8, but got ${r}`);return this.textEncoder==null&&(this.textEncoder=new TextEncoder),this.textEncoder.encode(e)}decode(e,r){return new TextDecoder(r).decode(e)}setTimeoutCustom(e,r){if(typeof window>"u"||!v().getBool("USE_SETTIMEOUTCUSTOM")){setTimeout(e,r);return}this.functionRefs.push(e),setTimeout(()=>{window.postMessage({name:this.messageName,index:this.functionRefs.length-1},"*")},r),this.hasEventListener||(this.hasEventListener=!0,window.addEventListener("message",o=>{if(o.source===window&&o.data.name===this.messageName){o.stopPropagation();let n=this.functionRefs[o.data.index];n(),this.handledMessageCount++,this.handledMessageCount===this.functionRefs.length&&(this.functionRefs=[],this.handledMessageCount=0)}},!0))}isTypedArray(e){return Go(e)}};if(v().get("IS_BROWSER")){v().setPlatform("browser",new Vs);try{ro.registerManager(tt.URL_SCHEME,new tn)}catch{}try{ro.registerManager(et.URL_SCHEME,new en)}catch{}}var lh={importFetch:()=>aa("node-fetch")},zs;var qs=class{constructor(){this.util=aa("util"),this.textEncoder=new this.util.TextEncoder}fetch(e,r){return v().global.fetch!=null?v().global.fetch(e,r):(zs==null&&(zs=lh.importFetch()),zs(e,r))}now(){let e=process.hrtime();return e[0]*1e3+e[1]/1e6}encode(e,r){if(r!=="utf-8"&&r!=="utf8")throw new Error(`Node built-in encoder only supports utf-8, but got ${r}`);return this.textEncoder.encode(e)}decode(e,r){return e.length===0?"":new this.util.TextDecoder(r).decode(e)}isTypedArray(e){return this.util.types.isFloat32Array(e)||this.util.types.isInt32Array(e)||this.util.types.isUint8Array(e)||this.util.types.isUint8ClampedArray(e)}};v().get("IS_NODE")&&!v().get("IS_BROWSER")&&v().setPlatform("node",new qs);function X(t,e="float32",r){return e=e||"float32",ze(t),new Qe(t,e,r)}function uh(t,e){let r=C(t,"x","cast");if(!ls(e))throw new Error(`Failed to cast to unknown dtype ${e}`);if(e==="string"&&r.dtype!=="string"||e!=="string"&&r.dtype==="string")throw new Error("Only strings can be casted to strings");let o={x:r},n={dtype:e};return S.runKernel(Nt,o,n)}var Ne=A({cast_:uh});function ch(t){let r={x:C(t,"x","clone","string_or_numeric")};return S.runKernel(kt,r)}var rn=A({clone_:ch});function Hl(t,e=!1){console.log(t.toString(e))}Bs();var ph={buffer:X,cast:Ne,clone:rn,print:Hl};Sl(ph);function fh(t,e){let r=C(t,"a","add"),o=C(e,"b","add");[r,o]=J(r,o);let n={a:r,b:o};return S.runKernel("Add",n)}var L=A({add_:fh});function mh(t,e){let r=C(t,"a","floorDiv"),o=C(e,"b","floorDiv");[r,o]=J(r,o);let n={a:r,b:o};return S.runKernel(Fo,n)}var Kl=A({floorDiv_:mh});function hh(t,e){let r=C(t,"a","div"),o=C(e,"b","div");if([r,o]=J(r,o),r.dtype==="int32"&&o.dtype==="int32")return Kl(r,o);let n={a:r,b:o},s={};return S.runKernel(Ro,n,s)}var ne=A({div_:hh});function dh(t,e){let r=C(t,"a","mul"),o=C(e,"b","mul");[r,o]=J(r,o);let n={a:r,b:o};return S.runKernel(fr,n)}var P=A({mul_:dh});function gh(t){let e=C(t,"x","abs");if(e.dtype==="complex64"){let r={x:e};return S.runKernel(ya,r)}else{let r={x:e};return S.runKernel("Abs",r)}}var jl=A({abs_:gh});function xh(t,e,r,o,n="NHWC",s){let i=t[3],a=[...e,i],l=Zl(n);return Vt(t,a,r,s,o,null,null,l)}function wh(t,e,r,o,n,s,i="channelsLast"){let[a,l]=oo(e),u;if(i==="channelsLast")u=[a,l,t[3],t[3]];else if(i==="channelsFirst")u=[a,l,t[1],t[1]];else throw new Error(`Unknown dataFormat ${i}`);return Vt(t,u,r,o,n,s,!1,i)}function yh(t,e,r,o,n,s,i="NDHWC"){let[a,l,u]=Hs(e),c,p;if(i==="NDHWC")p="channelsLast",c=[a,l,u,t[4],t[4]];else if(i==="NCDHW")p="channelsFirst",c=[a,l,u,t[1],t[1]];else throw new Error(`Unknown dataFormat ${i}`);return Yl(t,c,r,o,n,!1,p,s)}function Vt(t,e,r,o,n,s,i=!1,a="channelsLast"){let[l,u,c,p]=[-1,-1,-1,-1];if(a==="channelsLast")[l,u,c,p]=t;else if(a==="channelsFirst")[l,p,u,c]=t;else throw new Error(`Unknown dataFormat ${a}`);let[f,m,,h]=e,[y,g]=oo(r),[d,w]=oo(o),b=Sr(f,d),I=Sr(m,w),{padInfo:E,outHeight:$,outWidth:R}=Th(n,u,c,y,g,b,I,s,a),_=i?h*p:h,N;return a==="channelsFirst"?N=[l,_,$,R]:a==="channelsLast"&&(N=[l,$,R,_]),{batchSize:l,dataFormat:a,inHeight:u,inWidth:c,inChannels:p,outHeight:$,outWidth:R,outChannels:_,padInfo:E,strideHeight:y,strideWidth:g,filterHeight:f,filterWidth:m,effectiveFilterHeight:b,effectiveFilterWidth:I,dilationHeight:d,dilationWidth:w,inShape:t,outShape:N,filterShape:e}}function Yl(t,e,r,o,n,s=!1,i="channelsLast",a){let[l,u,c,p,f]=[-1,-1,-1,-1,-1];if(i==="channelsLast")[l,u,c,p,f]=t;else if(i==="channelsFirst")[l,f,u,c,p]=t;else throw new Error(`Unknown dataFormat ${i}`);let[m,h,y,,g]=e,[d,w,b]=Hs(r),[I,E,$]=Hs(o),R=Sr(m,I),_=Sr(h,E),N=Sr(y,$),{padInfo:O,outDepth:B,outHeight:G,outWidth:H}=Sh(n,u,c,p,d,w,b,R,_,N,a),q=s?g*f:g,te;return i==="channelsFirst"?te=[l,q,B,G,H]:i==="channelsLast"&&(te=[l,B,G,H,q]),{batchSize:l,dataFormat:i,inDepth:u,inHeight:c,inWidth:p,inChannels:f,outDepth:B,outHeight:G,outWidth:H,outChannels:q,padInfo:O,strideDepth:d,strideHeight:w,strideWidth:b,filterDepth:m,filterHeight:h,filterWidth:y,effectiveFilterDepth:R,effectiveFilterHeight:_,effectiveFilterWidth:N,dilationDepth:I,dilationHeight:E,dilationWidth:$,inShape:t,outShape:te,filterShape:e}}function bh(t,e,r,o,n){o==null&&(o=Ks(t,e,r));let s=t[0],i=t[1],a=no((s-e+2*o)/r+1,n),l=no((i-e+2*o)/r+1,n);return[a,l]}function Eh(t,e,r,o,n,s){n==null&&(n=Ks(t,e[0],o[0]));let i=[0,0,0,r];for(let a=0;a<3;a++)t[a]+2*n>=e[a]&&(i[a]=no((t[a]-e[a]+2*n)/o[a]+1,s));return i}function Ks(t,e,r,o=1){let n=Sr(e,o);return Math.floor((t[0]*(r-1)-r+n)/2)}function oo(t){return typeof t=="number"?[t,t,t]:t.length===2?[t[0],t[1],1]:t}function Hs(t){return typeof t=="number"?[t,t,t]:t}function Sr(t,e){return e<=1?t:t+(t-1)*(e-1)}function Th(t,e,r,o,n,s,i,a,l){let u,c,p;if(typeof t=="number"){u={top:t,bottom:t,left:t,right:t,type:t===0?"VALID":"NUMBER"};let m=bh([e,r],s,o,t,a);c=m[0],p=m[1]}else if(t==="same"){c=Math.ceil(e/o),p=Math.ceil(r/n);let f=Math.max(0,(c-1)*o+s-e),m=Math.max(0,(p-1)*n+i-r),h=Math.floor(f/2),y=f-h,g=Math.floor(m/2),d=m-g;u={top:h,bottom:y,left:g,right:d,type:"SAME"}}else if(t==="valid")u={top:0,bottom:0,left:0,right:0,type:"VALID"},c=Math.ceil((e-s+1)/o),p=Math.ceil((r-i+1)/n);else if(typeof t=="object"){let f=l==="channelsLast"?t[1][0]:t[2][0],m=l==="channelsLast"?t[1][1]:t[2][1],h=l==="channelsLast"?t[2][0]:t[3][0],y=l==="channelsLast"?t[2][1]:t[3][1];u={top:f,bottom:m,left:h,right:y,type:f===0&&m===0&&h===0&&y===0?"VALID":"EXPLICIT"},c=no((e-s+f+m)/o+1,a),p=no((r-i+h+y)/n+1,a)}else throw Error(`Unknown padding parameter: ${t}`);return{padInfo:u,outHeight:c,outWidth:p}}function Sh(t,e,r,o,n,s,i,a,l,u,c){let p,f,m,h;if(t==="valid"&&(t=0),typeof t=="number"){p={top:t,bottom:t,left:t,right:t,front:t,back:t,type:t===0?"VALID":"NUMBER"};let g=Eh([e,r,o,1],[a,l,u],1,[n,s,i],t,c);f=g[0],m=g[1],h=g[2]}else if(t==="same"){f=Math.ceil(e/n),m=Math.ceil(r/s),h=Math.ceil(o/i);let y=(f-1)*n+a-e,g=(m-1)*s+l-r,d=(h-1)*i+u-o,w=Math.floor(y/2),b=y-w,I=Math.floor(g/2),E=g-I,$=Math.floor(d/2),R=d-$;p={top:I,bottom:E,left:$,right:R,front:w,back:b,type:"SAME"}}else throw Error(`Unknown padding parameter: ${t}`);return{padInfo:p,outDepth:f,outHeight:m,outWidth:h}}function no(t,e){if(!e)return Math.trunc(t);switch(e){case"round":return Math.round(t);case"ceil":return Math.ceil(t);case"floor":return Math.floor(t);default:throw new Error(`Unknown roundingMode ${e}`)}}function Wt(t){let[e,r,o]=oo(t);return e===1&&r===1&&o===1}function zt(t,e){return Wt(t)||Wt(e)}function on(t){return oo(t).every(e=>e>0)}function Zl(t){if(t==="NHWC")return"channelsLast";if(t==="NCHW")return"channelsFirst";throw new Error(`Unknown dataFormat ${t}`)}function ke(t,e,r){if(r!=null){if(typeof e=="string")throw Error(`Error in ${t}: pad must be an integer when using dimRoundingMode ${r} but got pad ${e}.`);if(typeof e=="number")T(qr(e),()=>`Error in ${t}: pad must be an integer when using dimRoundingMode ${r} but got pad ${e}.`);else if(typeof e=="object")e.forEach(o=>{o.forEach(n=>{T(qr(n),()=>`Error in ${t}: pad must be an integer when using dimRoundingMode ${r} but got pad ${n}.`)})});else throw Error(`Error in ${t}: Unknown padding parameter: ${e}`)}}function vh(t,e){let o={x:C(t,"x","reshape","string_or_numeric")},n={shape:e};return S.runKernel(Oo,o,n)}var U=A({reshape_:vh});function Ih(t,e,r=!1,o=!1){let n=C(t,"a","matMul"),s=C(e,"b","matMul");[n,s]=J(n,s);let i={a:n,b:s},a={transposeA:r,transposeB:o};return S.runKernel(da,i,a)}var rt=A({matMul_:Ih});function Ch(t){let r={x:C(t,"x","sigmoid","float32")};return S.runKernel(mr,r)}var so=A({sigmoid_:Ch});function $h(t,e,r){let o=C(t,"x","slice","string_or_numeric");if(o.rank===0)throw new Error("Slicing scalar is not possible");let n={x:o},s={begin:e,size:r};return S.runKernel(Xr,n,s)}var Xs=A({slice_:$h});function Rh(t,e,r){let o=C(t,"x","bincount"),n=C(e,"weights","bincount");T(o.dtype==="int32",()=>`Error in bincount: input dtype must be int32, but got ${o.dtype}`),T(r>=0,()=>`size must be non-negative, but got ${r}.`),T(n.size===o.size||n.size===0,()=>`Error in bincount: weights must have the same size as input or0-length, but got input shape: ${o.shape}, weights shape: ${n.shape}.`);let s={x:o,weights:n},i={size:r};return S.runKernel(ga,s,i)}var Jl=A({bincount_:Rh});function Ah(t,e){let r=C(t,"broadcastTo","x"),o=r.shape;if(ze(e),e.length<r.rank)throw new Error(`broadcastTo(): shape.length=${e.length} < input.rank=${r.rank}.`);if(e.length>r.rank){let u=r.shape.slice();for(;u.length<e.length;)u.unshift(1);r=U(r,u)}let n=r.shape,s=Array.from(e);for(let u=e.length-1;u>=0;u--)if(n[u]===e[u])s[u]=1;else if(r.shape[u]!==1)throw new Error(`broadcastTo(): [${o}] cannot be broadcast to [${e}].`);if(s.map((u,c)=>u>1?c:-1).filter(u=>u>=0).length===0)return rn(r);let a={x:r},l={reps:s};return S.runKernel(Po,a,l)}var qt=A({broadcastTo_:Ah});function nn(t,e,r){ze(t),r=r||gt(e);let o={shape:t,value:e,dtype:r};return S.runKernel(Ao,{},o)}function Fh(t,e,r,o,n="NHWC",s=[1,1],i){let a=C(t,"x","conv2d","float32"),l=C(e,"filter","conv2d","float32"),u=a,c=!1;a.rank===3&&(c=!0,u=U(a,[1,a.shape[0],a.shape[1],a.shape[2]])),T(u.rank===4,()=>`Error in conv2d: input must be rank 4, but got rank ${u.rank}.`),T(l.rank===4,()=>`Error in conv2d: filter must be rank 4, but got rank ${l.rank}.`),ke("conv2d",o,i);let p=n==="NHWC"?u.shape[3]:u.shape[1];T(p===l.shape[2],()=>`Error in conv2d: depth of input (${p}) must match input depth for filter ${l.shape[2]}.`),T(zt(r,s),()=>`Error in conv2D: Either strides or dilations must be 1. Got strides ${r} and dilations '${s}'`),T(on(s),()=>"Error in conv2D: Dilated rates should be larger than 0."),T(on(r),()=>"Error in conv2D: Strides should be larger than 0.");let f={x:u,filter:l},m={strides:r,pad:o,dataFormat:n,dilations:s,dimRoundingMode:i},h=S.runKernel(Ea,f,m);return c?U(h,[h.shape[1],h.shape[2],h.shape[3]]):h}var Ql=A({conv2d_:Fh});function _h(t,e,r,o,n,s="NHWC",i){T(t.length===e.rank,()=>`Length of inShape (${t.length}) and rank of dy (${e.rank}) must match`);let a=t,l=e,u=!1;e.rank===3&&(u=!0,l=U(e,[1,e.shape[0],e.shape[1],e.shape[2]]),a=[1,t[0],t[1],t[2]]),T(a.length===4,()=>`Error in conv2dDerInput: inShape must be length 4, but got length ${a.length}.`),T(l.rank===4,()=>`Error in conv2dDerInput: dy must be rank 4, but got rank ${l.rank}`),T(r.rank===4,()=>`Error in conv2dDerInput: filter must be rank 4, but got rank ${r.rank}`);let c=s==="NHWC"?a[3]:a[1],p=s==="NHWC"?l.shape[3]:l.shape[1];T(c===r.shape[2],()=>`Error in conv2dDerInput: depth of input (${c}) must match input depth for filter ${r.shape[2]}.`),T(p===r.shape[3],()=>`Error in conv2dDerInput: depth of output (${p}) must match output depth for filter ${r.shape[3]}.`),ke("conv2dDerInput",n,i);let f={dy:l,filter:r},m={strides:o,pad:n,dataFormat:s,dimRoundingMode:i,inputShape:a},h=S.runKernel(Sa,f,m);return u?U(h,[h.shape[1],h.shape[2],h.shape[3]]):h}var eu=A({conv2DBackpropInput_:_h});function Nh(t,e,r,o,n="NHWC",s=[1,1],i){let a=C(t,"x","depthwiseConv2d","float32"),l=C(e,"filter","depthwiseConv2d","float32"),u=a,c=!1;a.rank===3&&(c=!0,u=U(a,[1,a.shape[0],a.shape[1],a.shape[2]])),T(u.rank===4,()=>`Error in depthwiseConv2d: input must be rank 4, but got rank ${u.rank}.`),T(l.rank===4,()=>`Error in depthwiseConv2d: filter must be rank 4, but got rank ${l.rank}.`);let p=n==="NHWC"?u.shape[3]:u.shape[1];T(p===l.shape[2],()=>`Error in depthwiseConv2d: number of input channels (${p}) must match the inChannels dimension in filter ${l.shape[2]}.`),ke("depthwiseConv2d",o,i);let f={x:u,filter:l},m={strides:r,pad:o,dataFormat:n,dilations:s,dimRoundingMode:i},h=S.runKernel(Ia,f,m);return c?U(h,[h.shape[1],h.shape[2],h.shape[3]]):h}var tu=A({depthwiseConv2d_:Nh});var Et={};it(Et,{assertAndGetBroadcastShape:()=>le,getBroadcastDims:()=>ru,getReductionAxes:()=>sn});function ru(t,e){let r=t.length,o=[];for(let n=0;n<r;n++){let s=r-1-n,i=t[s]||1;(e[e.length-1-n]||1)>1&&i===1&&o.unshift(s)}return o}function sn(t,e){let r=[];for(let o=0;o<e.length;o++){let n=t[t.length-o-1],s=e.length-o-1,i=e[s];(n==null||n===1&&i>1)&&r.unshift(s)}return r}function le(t,e){let r=Math.max(t.length,e.length),o=new Array(r);for(let n=0;n<r;n++){let s=t[t.length-n-1];s==null&&(s=1);let i=e[e.length-n-1];if(i==null&&(i=1),s===1)o[r-n-1]=i;else if(i===1)o[r-n-1]=s;else if(s!==i){let a=`Operands could not be broadcast together with shapes ${t} and ${e}.`;throw Error(a)}else o[r-n-1]=s}return o}function kh(t,e,r){let o=C(e,"a","where"),n=C(r,"b","where"),s=C(t,"condition","where","bool"),i=le(le(s.shape,o.shape),n.shape),a=qt(s,i),l=qt(o,i),u=qt(n,i),c={condition:a,t:l,e:u};return S.runKernel(Ha,c)}var js=A({where_:kh});function Dh(t){let r={x:C(t,"x","zerosLike")};return S.runKernel(Ja,r)}var be=A({zerosLike_:Dh});function Oh(t,...e){let r=e.map((n,s)=>C(n,`tensors${s}`,"einsum")),o={equation:t};return S.runKernel(Ra,r,o)}var Ir=A({einsum_:Oh});function Bh(t){let r={x:C(t,"x","elu","float32")};return S.runKernel("Elu",r)}var ou=A({elu_:Bh});function Ys(t,e){for(let r=0;r<t.length;++r)if(t[t.length-r-1]!==e-1-r)return!1;return!0}function nu(t,e,r){let o=t.length+e.length,n=[],s=0,i=0;for(let a=0;a<o;a++)r.indexOf(a)===-1?n.push(t[s++]):n.push(e[i++]);return n}function Mh(t,e){let r=[],o=t.length;for(let s=0;s<o;s++)e.indexOf(s)===-1&&r.push(t[s]);let n=e.map(s=>t[s]);return[r,n]}function Ph(t,e){let r=e.map(o=>1);return nu(t,r,e)}function Lh(t,e,r){T(Ys(e,r),()=>`${t} supports only inner-most axes for now. Got axes ${e} and rank-${r} input.`)}function Uh(t,e){if(Ys(t,e))return null;let r=[];for(let o=0;o<e;++o)t.indexOf(o)===-1&&r.push(o);return t.forEach(o=>r.push(o)),r}function Gh(t){return t.map((e,r)=>[r,e]).sort((e,r)=>e[1]-r[1]).map(e=>e[0])}function Wh(t,e){let r=[];for(let o=e-t;o<e;++o)r.push(o);return r}function Vh(t,e){let r=C(t,"base","pow"),o=C(e,"exp","pow");[r,o]=J(r,o);let n={a:r,b:o};return S.runKernel("Pow",n)}var Zs=A({pow_:Vh});function he(t,e){if((fe(t)&&e!=="string"||Array.isArray(t))&&e!=="complex64")throw new Error("Error creating a new Scalar: value must be a primitive (number|boolean|string)");if(e==="string"&&fe(t)&&!(t instanceof Uint8Array))throw new Error("When making a scalar from encoded string, the value must be `Uint8Array`.");return yt(t,[],[],e)}function zh(t){let r={x:C(t,"x","sqrt","float32")};return S.runKernel(Mo,r)}var Ke=A({sqrt_:zh});function qh(t){let e=C(t,"x","square"),r={};return S.runKernel("Square",{x:e},r)}var Xe=A({square_:qh});function Hh(t,e=null,r=!1){let o=C(t,"x","sum");o.dtype==="bool"&&(o=Ne(o,"int32"));let n={x:o},s={axis:e,keepDims:r};return S.runKernel("Sum",n,s)}var pt=A({sum_:Hh});function Kh(t,e=0){let r=C(t,"x","expandDims","string_or_numeric");T(e<=r.rank,()=>"Axis must be <= rank of the tensor");let o={input:r},n={dim:e};return S.runKernel(hs,o,n)}var iu=A({expandDims_:Kh});function Xh(t,e){let r=C(t,"x","tile","string_or_numeric");T(r.rank===e.length,()=>`Error in transpose: rank of input ${r.rank} must match length of reps ${e}.`);let o={x:r},n={reps:e};return S.runKernel(Po,o,n)}var au=A({tile_:Xh});function jh(t,e){let r=C(t,"a","greater","string_or_numeric"),o=C(e,"b","greater","string_or_numeric");[r,o]=J(r,o),le(r.shape,o.shape);let n={a:r,b:o};return S.runKernel(_o,n)}var Js=A({greater_:jh});function Yh(t,e=.2){let o={x:C(t,"x","leakyRelu")},n={alpha:e};return S.runKernel(ds,o,n)}var lu=A({leakyRelu_:Yh});function Zh(t,e){let r=C(t,"a","lessEqual","string_or_numeric"),o=C(e,"b","lessEqual","string_or_numeric");[r,o]=J(r,o),le(r.shape,o.shape);let n={a:r,b:o};return S.runKernel(No,n)}var uu=A({lessEqual_:Zh});function cu(t,e){T(ur(t),()=>"The f passed in variableGrads(f) must be a function"),T(e==null||Array.isArray(e)&&e.every(u=>u instanceof lt),()=>"The varList passed in variableGrads(f, varList) must be an array of variables");let r=e!=null;if(!r){e=[];for(let u in S.registeredVariables)e.push(S.registeredVariables[u])}let o=r?e.filter(u=>!u.trainable):null,n=e.length;e=e.filter(u=>u.trainable),T(e.length>0,()=>`variableGrads() expects at least one of the input variables to be trainable, but none of the ${n} variables is trainable.`);let s=!0,{value:i,grads:a}=S.gradients(t,e,null,s);T(a.some(u=>u!=null),()=>"Cannot find a connection between any variable and the result of the loss function y=f(x). Please make sure the operations that use variables are inside the function f passed to minimize()."),T(i.rank===0,()=>`The f passed in variableGrads(f) must return a scalar, but it returned a rank-${i.rank} tensor`);let l={};return e.forEach((u,c)=>{a[c]!=null&&(l[u.name]=a[c])}),o?.forEach(u=>l[u.name]=null),{value:i,grads:l}}function ft(t){return S.customGrad(t)}function Jh(t,e){let r=C(t,"a","sub"),o=C(e,"b","sub");[r,o]=J(r,o);let n={a:r,b:o};return S.runKernel("Sub",n)}var Ee=A({sub_:Jh});function Qh(t,e){let r=C(t,"a","maximum"),o=C(e,"b","maximum");[r,o]=J(r,o),r.dtype==="bool"&&(r=Ne(r,"int32"),o=Ne(o,"int32")),le(r.shape,o.shape);let n={a:r,b:o};return S.runKernel(ko,n)}var pu=A({maximum_:Qh});function ed(t,e=null,r=!1){let n={x:C(t,"x","mean")},s={axis:e,keepDims:r};return S.runKernel(Do,n,s)}var Qs=A({mean_:ed});function Ht(t,e="float32"){if(ze(t),e==="complex64"){let o=Ht(t,"float32"),n=Ht(t,"float32");return Rl(o,n)}let r=pr(Y(t),e);return S.makeTensor(r,t,e)}function td(t,e){let r=C(t,"x","prelu"),o=C(e,"alpha","prelu"),n={x:r,alpha:o};return S.runKernel(xs,n)}var fu=A({prelu_:td});function ei(t,e,r=1,o="float32"){if(r===0)throw new Error("Cannot have a step of zero");let n={start:t,stop:e,step:r,dtype:o};return S.runKernel(Ua,{},n)}function rd(t){let r={x:C(t,"x","relu")};return S.runKernel(Ga,r)}var mu=A({relu_:rd});function od(t){let r={x:C(t,"x","relu6")};return S.runKernel(Va,r)}var hu=A({relu6_:od});function nd(t){let r={x:C(t,"x","round")};return S.runKernel(za,r)}var du=A({round_:nd});function sd(t,e,r=0){let n={x:C(t,"x","split")},s={numOrSizeSplits:e,axis:r};return S.runKernel(Ka,n,s)}var gu=A({split_:sd});function id(t,e=0){let o={x:C(t,"x","step")},n={alpha:e};return S.runKernel(Qa,o,n)}var xu=A({step_:id});function ce(t,e){zr(t);let r=Lt(t,e);if(r.length!==1)throw new Error("tensor1d() requires values to be a flat/TypedArray");return yt(t,null,r,e)}function ti(t,e,r){if(zr(t),e!=null&&e.length!==4)throw new Error("tensor4d() requires shape to have four numbers");let o=Lt(t,r);if(o.length!==4&&o.length!==1)throw new Error("tensor4d() requires values to be number[][][][] or flat/TypedArray");if(o.length===1&&e==null)throw new Error("tensor4d() requires shape to be provided when `values` are a flat array");return yt(t,e,o,r)}function wu(t,e,r){let o=e.rank>1?e.shape[e.rank-1]:1,n=e.rank>1?e.rank-1:1,s=`Must have updates.shape = indices.shape[:batchDim] + shape[sliceDim:], got updates.shape: ${r.shape}, indices.shape: ${e.shape}, shape: ${t}, sliceDim: ${o}, and batchDim: ${n}.`;if(r.rank<n)throw new Error(s+` update.rank < ${n}. `);if(t.length<o+(r.rank-n))throw new Error(s+` Output shape length < ${o+(r.rank-n)}`);if(r.rank!==n+t.length-o)throw new Error(s+` update.rank != ${n+t.length-o}`);for(let i=0;i<n;++i)if(r.shape[i]!==e.shape[i])throw new Error(s+` updates.shape[${i}] (${r.shape[i]}) != indices.shape[${i}] (${e.shape[i]}).`);for(let i=0;i<r.rank-n;++i)if(r.shape[i+n]!==t[i+o])throw new Error(s+` updates.shape[${i+n}] (${r.shape[i+n]}) != shape[${i+n}] (${t[i+n]})`)}function ad(t,e,r){if(e.rank<1)throw new Error(`tf.scatterND() expects the indices to be rank 1 or higher, but the rank was ${e.rank}.`);if(t.rank<1)throw new Error(`tf.scatterND() expects the updates to be rank 1 or higher, but the rank was ${t.rank}.`);if(e.dtype!=="int32")throw new Error(`The dtype of 'indices' should be int32, but got dtype: ${e.dtype}`);if(r.length<1)throw new Error(`Output rank must be greater or equal to 1, but got shape: ${r}`);if(r.length===0){if(e.size===0)throw new Error(`Indices specified for empty output. indices shape: ${e.shape}`);if(t.size===0)throw new Error(`Updates specified for empty output. updates shape: ${t.shape}`)}wu(r,e,t)}function ld(t,e,r){let o=e.shape.length,n=o>1?e.shape[o-1]:1,s=r.length,i=1;for(let p=n;p<s;++p)i*=r[p];let a=n<1?1:n,l=Y(e.shape)/a,u=[...Je(r.slice(0,n)),1],c=Y(r);return{sliceRank:n,numUpdates:l,sliceSize:i,strides:u,outputSize:c}}function yu(t,e){let r=[];for(let s=0;s<e.length;s++)e[s]&&r.push(s);let o=X(t,"int32"),n=X([r.length,t.length],"int32");for(let s=0;s<r.length;s++){let i=o.indexToLoc(r[s]),a=s*t.length;n.values.set(i,a)}return n.toTensor()}var io={};it(io,{conv2d:()=>Eu,depthwiseConv2d:()=>vu,matMul:()=>Iu});function ud(t,e,r,o,n,s="NHWC",i){let a=t;t.rank===3&&(a=U(t,[1,t.shape[0],t.shape[1],t.shape[2]]));let l=e;l.rank===3&&(l=U(e,[1,e.shape[0],e.shape[1],e.shape[2]])),T(a.rank===4,()=>`Error in conv2dDerFilter: input must be rank 4, but got shape ${a.shape}.`),T(l.rank===4,()=>`Error in conv2dDerFilter: dy must be rank 4, but got shape ${l.shape}.`),T(r.length===4,()=>`Error in conv2dDerFilter: filterShape must be length 4, but got ${r}.`);let u=s==="NHWC"?a.shape[3]:a.shape[1],c=s==="NHWC"?l.shape[3]:l.shape[1];T(u===r[2],()=>`Error in conv2dDerFilter: depth of input ${u}) must match input depth in filter (${r[2]}.`),T(c===r[3],()=>`Error in conv2dDerFilter: depth of dy (${c}) must match output depth for filter (${r[3]}).`),ke("conv2dDerFilter",n,i);let p={x:a,dy:l},f={strides:o,pad:n,dataFormat:s,dimRoundingMode:i,filterShape:r};return S.runKernel(Ta,p,f)}var bu=A({conv2DBackpropFilter_:ud});function Kt(t,e,r){if(r==null||r==="linear")return t;if(r==="relu")return P(t,xu(e));throw new Error(`Cannot compute gradient for fused activation ${r}.`)}function Xt(t,e){let r=e,o=sn(t.shape,e.shape);return o.length>0&&(r=pt(r,o)),U(r,t.shape)}function jt(t,e,r,o){if(e==="linear")return t;if(e==="relu")return mu(t);if(e==="elu")return ou(t);if(e==="relu6")return hu(t);if(e==="prelu")return fu(t,r);if(e==="leakyrelu")return lu(t,o);if(e==="sigmoid")return so(t);throw new Error(`Unknown fused activation ${e}.`)}var Yt=(t,e)=>!(t>0)||e==="linear";function cd({x:t,filter:e,strides:r,pad:o,dataFormat:n="NHWC",dilations:s=[1,1],dimRoundingMode:i,bias:a,activation:l="linear",preluActivationWeights:u,leakyreluAlpha:c}){if(l=l||"linear",Yt(S.state.gradientDepth,l)===!1){T(n==="NHWC",()=>`Error in fused conv2d: got dataFormat of ${n} but only NHWC is currently supported for the case of gradient depth is 0 and the activation is not linear.`);let $=Ql(t,e,r,o,n,s,i);return a!=null&&($=L($,a)),jt($,l,u,c)}let p=C(t,"x","conv2d","float32"),f=C(e,"filter","conv2d","float32"),m=p,h=!1;p.rank===3&&(h=!0,m=U(p,[1,p.shape[0],p.shape[1],p.shape[2]])),T(m.rank===4,()=>`Error in fused conv2d: input must be rank 4, but got rank ${m.rank}.`),T(f.rank===4,()=>`Error in fused conv2d: filter must be rank 4, but got rank ${f.rank}.`),ke("fused conv2d",o,i);let y=n==="NHWC"?m.shape[3]:m.shape[1];T(f.shape[2]===y,()=>`Error in conv2d: depth of input (${y}) must match input depth for filter ${f.shape[2]}.`),T(zt(r,s),()=>`Error in conv2D: Either strides or dilations must be 1. Got strides ${r} and dilations '${s}'`);let g=Vt(m.shape,f.shape,r,s,o,i),d;a!=null&&(d=C(a,"bias","fused conv2d"),[d]=J(d,p),n==="NHWC"?le(g.outShape,d.shape):(T(d.shape.length<=1,()=>`Error in fused conv2d: only supports scalar or 1-D Tensor bias for NCHW format but got the bias of rank-${d.shape.length}.`),T(d.shape.length===0||d.shape[0]===g.outChannels||d.shape[0]===1,()=>`Error in fused conv2d: bias shape (${d.shape}) is not compatible with the number of output channels (${g.outChannels})`)));let w;if(u!=null){let $=u.shape;if(T($.length<=1||$.length===3,()=>`Error in fused conv2d: only supports scalar, 1-D Tensor or 3-D Tensor PReLU activation weights but got a tensor of rank-${$.length}.`),$.length===1)T($[0]===1||$[0]===g.outChannels,()=>`Error in fused conv2d: PReLU activation weights (${$}) is not compatible with the number of output channels (${g.outChannels}).`);else if($.length===3)try{le($,g.outShape)}catch{let _=`Error in fused conv2d: PReLU activation weights (${$}) is not compatible with the output shape of the conv2d (${g.outShape}).`;throw Error(_)}w=C(u,"prelu weights","fused conv2d")}let b=($,R)=>{T(n==="NHWC",()=>`Error in gradient of fused conv2D: got dataFormat of ${n} but only NHWC is currently supported.`);let[_,N,O,B]=R,G=Kt($,O,l);T(Wt(s),()=>`Error in gradient of fused conv2D: dilation rates greater than 1 are not yet supported in gradients. Got dilations '${s}'`);let H=eu(N.shape,G,_,r,o),q=bu(N,G,_.shape,r,o),te=[H,q];if(B!=null){let Ve=Xt(B,G);te.push(Ve)}return te},I={x:m,filter:f,bias:d,preluActivationWeights:w},E={strides:r,pad:o,dataFormat:n,dilations:s,dimRoundingMode:i,activation:l,leakyreluAlpha:c};return a==null?ft((R,_,N)=>{let O=S.runKernel(jr,I,E);return N([_,R,O]),h&&(O=U(O,[O.shape[1],O.shape[2],O.shape[3]])),{value:O,gradFunc:b}})(m,f):ft((R,_,N,O)=>{let B=S.runKernel(jr,I,E);return O([_,R,B,N]),h&&(B=U(B,[B.shape[1],B.shape[2],B.shape[3]])),{value:B,gradFunc:b}})(m,f,d)}var Eu=A({fusedConv2d_:cd});function pd(t,e,r,o,n,s=[1,1],i){let a=t;t.rank===3&&(a=U(t,[1,t.shape[0],t.shape[1],t.shape[2]]));let l=e;l.rank===3&&(l=U(e,[1,e.shape[0],e.shape[1],e.shape[2]]));let u={x:a,dy:l},c={strides:o,pad:n,dimRoundingMode:i,dilations:s,filterShape:r};return S.runKernel(Ca,u,c)}var Tu=A({depthwiseConv2dNativeBackpropFilter_:pd});function fd(t,e,r,o,n,s=[1,1],i){let a=e,l=!1;e.rank===3&&(l=!0,a=U(e,[1,e.shape[0],e.shape[1],e.shape[2]]));let u={dy:a,filter:r},c={strides:o,pad:n,dimRoundingMode:i,dilations:s,inputShape:t},p=S.runKernel($a,u,c);return l?U(p,[p.shape[1],p.shape[2],p.shape[3]]):p}var Su=A({depthwiseConv2dNativeBackpropInput_:fd});function md({x:t,filter:e,strides:r,pad:o,dataFormat:n="NHWC",dilations:s=[1,1],dimRoundingMode:i,bias:a,activation:l="linear",preluActivationWeights:u,leakyreluAlpha:c}){if(Yt(S.state.gradientDepth,l)===!1){let E=tu(t,e,r,o,n,s,i);return a!=null&&(E=L(E,a)),jt(E,l,u,c)}let p=C(t,"x","depthwiseConv2d","float32"),f=C(e,"filter","depthwiseConv2d","float32"),m=p,h=!1;p.rank===3&&(h=!0,m=U(p,[1,p.shape[0],p.shape[1],p.shape[2]])),T(m.rank===4,()=>`Error in fused depthwiseConv2d: input must be rank 4, but got rank ${m.rank}.`),T(f.rank===4,()=>`Error in fused depthwiseConv2d: filter must be rank 4, but got rank ${f.rank}.`),T(m.shape[3]===f.shape[2],()=>`Error in fused depthwiseConv2d: number of input channels (${m.shape[3]}) must match the inChannels dimension in filter ${f.shape[2]}.`),s==null&&(s=[1,1]),T(zt(r,s),()=>`Error in fused depthwiseConv2d: Either strides or dilations must be 1. Got strides ${r} and dilations '${s}'`),ke("fused depthwiseConv2d",o,i);let y=Vt(m.shape,f.shape,r,s,o,i,!0),g;a!=null&&(g=C(a,"bias","fused conv2d"),[g]=J(g,p),le(y.outShape,g.shape));let d;u!=null&&(d=C(u,"prelu weights","fused depthwiseConv2d"));let w=(E,$)=>{T(Wt(s),()=>`Error in gradient of fused depthwiseConv2d: dilation rates greater than 1 are not yet supported. Got dilations '${s}'`);let[R,_,N,O]=$,B=Kt(E,N,l),G=Su(_.shape,B,R,r,o,s,i),H=Tu(_,B,R.shape,r,o,s,i);if(O!=null){let q=Xt(g,B);return[G,H,q]}return[G,H]},b={x:m,filter:f,bias:g,preluActivationWeights:d},I={strides:r,pad:o,dataFormat:n,dilations:s,dimRoundingMode:i,activation:l,leakyreluAlpha:c};return a==null?ft(($,R,_)=>{let N=S.runKernel(Yr,b,I);return _([R,$,N]),h&&(N=U(N,[N.shape[1],N.shape[2],N.shape[3]])),{value:N,gradFunc:w}})(m,f):ft(($,R,_,N)=>{let O=S.runKernel(Yr,b,I);return N([R,$,O,_]),h&&(O=U(O,[O.shape[1],O.shape[2],O.shape[3]])),{value:O,gradFunc:w}})(m,f,g)}var vu=A({fusedDepthwiseConv2d_:md});function hd({a:t,b:e,transposeA:r=!1,transposeB:o=!1,bias:n,activation:s="linear",preluActivationWeights:i,leakyreluAlpha:a=.2}){if(Yt(S.state.gradientDepth,s)===!1){let B=rt(t,e,r,o);return n!=null&&(B=L(B,n)),jt(B,s,i,a)}let l=C(t,"a","fused matMul"),u=C(e,"b","fused matMul");[l,u]=J(l,u);let c=r?l.shape[l.rank-2]:l.shape[l.rank-1],p=o?u.shape[u.rank-1]:u.shape[u.rank-2],f=r?l.shape[l.rank-1]:l.shape[l.rank-2],m=o?u.shape[u.rank-2]:u.shape[u.rank-1],h=l.shape.slice(0,-2),y=u.shape.slice(0,-2),g=Y(h),d=Y(y);T(c===p,()=>`Error in fused matMul: inner shapes (${c}) and (${p}) of Tensors with shapes ${l.shape} and ${u.shape} and transposeA=${r} and transposeB=${o} must match.`);let b=le(l.shape.slice(0,-2),u.shape.slice(0,-2)).concat([f,m]),I=r?U(l,[g,c,f]):U(l,[g,f,c]),E=o?U(u,[d,m,p]):U(u,[d,p,m]),$;n!=null&&($=C(n,"bias","fused matMul"),[$]=J($,l),le(b,$.shape));let R;i!=null&&(R=C(i,"prelu weights","fused matMul"));let _=(B,G)=>{let[H,q,te,Ve]=G,de=Kt(U(B,te.shape),te,s),ie,we;if(!r&&!o?(ie=rt(de,q,!1,!0),we=rt(H,de,!0,!1)):!r&&o?(ie=rt(de,q,!1,!1),we=rt(de,H,!0,!1)):r&&!o?(ie=rt(q,de,!1,!0),we=rt(H,de,!1,!1)):(ie=rt(q,de,!0,!0),we=rt(de,H,!0,!0)),n!=null){let dt=Xt(Ve,de);return[ie,we,dt]}else return[ie,we]},N={a:I,b:E,bias:$,preluActivationWeights:R},O={transposeA:r,transposeB:o,activation:s,leakyreluAlpha:a};return n==null?ft((G,H,q)=>{let te=S.runKernel(ws,N,O);return q([G,H,te]),{value:U(te,b),gradFunc:_}})(I,E):ft((G,H,q,te)=>{let Ve=S.runKernel(ws,N,O);return te([G,H,Ve,q]),{value:U(Ve,b),gradFunc:_}})(I,E,$)}var Iu=A({fusedMatMul_:hd});function dd(t,e,r,o,n="bilinear",s=0){let i=C(t,"image","cropAndResize"),a=C(e,"boxes","cropAndResize","float32"),l=C(r,"boxInd","cropAndResize","int32"),u=a.shape[0];T(i.rank===4,()=>`Error in cropAndResize: image must be rank 4,but got rank ${i.rank}.`),T(a.rank===2&&a.shape[1]===4,()=>`Error in cropAndResize: boxes must be have size [${u},4] but had shape ${a.shape}.`),T(l.rank===1&&l.shape[0]===u,()=>`Error in cropAndResize: boxInd must be have size [${u}] but had shape ${a.shape}.`),T(o.length===2,()=>`Error in cropAndResize: cropSize must be of length 2, but got length ${o.length}.`),T(o[0]>=1&&o[1]>=1,()=>`cropSize must be atleast [1,1], but was ${o}`),T(n==="bilinear"||n==="nearest",()=>`method must be bilinear or nearest, but was ${n}`);let c={image:i,boxes:a,boxInd:l},p={method:n,extrapolationValue:s,cropSize:o};return S.runKernel(va,c,p)}var Cu=A({cropAndResize_:dd});function gd(t){let e=C(t,"image","flipLeftRight","float32");T(e.rank===4,()=>`Error in flipLeftRight: image must be rank 4,but got rank ${e.rank}.`);let r={image:e};return S.runKernel(_a,r,{})}var $u=A({flipLeftRight_:gd});function xd(t){let e=C(t,"image","grayscaleToRGB"),r=e.rank-1,o=e.shape[r];T(e.rank>=2,()=>`Error in grayscaleToRGB: images must be at least rank 2, but got rank ${e.rank}.`),T(o===1,()=>`Error in grayscaleToRGB: last dimension of a grayscale image should be size 1, but got size ${o}.`);let n=new Array(e.rank);return n.fill(1,0,r),n[r]=3,au(e,n)}var Ru=A({grayscaleToRGB_:xd});function wd(t){let e=C(t,"image","RGBToGrayscale"),r=e.rank-1,o=e.shape[r];T(e.rank>=2,()=>`Error in RGBToGrayscale: images must be at least rank 2, but got rank ${e.rank}.`),T(o===3,()=>`Error in RGBToGrayscale: last dimension of an RGB image should be size 3, but got size ${o}.`);let n=e.dtype,s=Ne(e,"float32"),i=ce([.2989,.587,.114]),a;switch(e.rank){case 2:a=Ir("ij,j->i",s,i);break;case 3:a=Ir("ijk,k->ij",s,i);break;case 4:a=Ir("ijkl,l->ijk",s,i);break;case 5:a=Ir("ijklm,m->ijkl",s,i);break;case 6:a=Ir("ijklmn,n->ijklm",s,i);break;default:throw new Error("Not a valid tensor rank.")}return a=iu(a,-1),Ne(a,n)}var Au=A({rgbToGrayscale_:wd});function yd(t,e,r=0,o=.5){let n=C(t,"image","rotateWithOffset","float32");T(n.rank===4,()=>`Error in rotateWithOffset: image must be rank 4,but got rank ${n.rank}.`);let s={image:n},i={radians:e,fillValue:r,center:o};return S.runKernel(el,s,i)}var Fu=A({rotateWithOffset_:yd});function Ue(t,e,r,o,n,s){o==null&&(o=.5),n==null&&(n=Number.NEGATIVE_INFINITY),s==null&&(s=0);let i=t.shape[0];return r=Math.min(r,i),T(0<=o&&o<=1,()=>`iouThreshold must be in [0, 1], but was '${o}'`),T(t.rank===2,()=>`boxes must be a 2D tensor, but was of rank '${t.rank}'`),T(t.shape[1]===4,()=>`boxes must have 4 columns, but 2nd dimension was ${t.shape[1]}`),T(e.rank===1,()=>"scores must be a 1D tensor"),T(e.shape[0]===i,()=>`scores has incompatible shape with boxes. Expected ${i}, but was ${e.shape[0]}`),T(0<=s&&s<=1,()=>`softNmsSigma must be in [0, 1], but was '${s}'`),{maxOutputSize:r,iouThreshold:o,scoreThreshold:n,softNmsSigma:s}}function bd(t,e,r,o=.5,n=Number.NEGATIVE_INFINITY){let s=C(t,"boxes","nonMaxSuppression","float32"),i=C(e,"scores","nonMaxSuppression","float32"),a=Ue(s,i,r,o,n);r=a.maxOutputSize,o=a.iouThreshold,n=a.scoreThreshold;let l={maxOutputSize:r,iouThreshold:o,scoreThreshold:n};return S.runKernel(Ba,{boxes:s,scores:i},l)}var _u=A({nonMaxSuppression_:bd});function Nu(t,e,r){let o=Ed(t,e,r),n=o<0?-(o+1):o;t.splice(n,0,e)}function Ed(t,e,r){return Sd(t,e,r||Td)}function Td(t,e){return t>e?1:t<e?-1:0}function Sd(t,e,r){let o=0,n=t.length,s=0,i=!1;for(;o<n;){s=o+(n-o>>>1);let a=r(e,t[s]);a>0?o=s+1:(n=s,i=!a)}return i?o:-o-1}function ln(t,e,r,o,n){return ri(t,e,r,o,n,0)}function un(t,e,r,o,n,s){return ri(t,e,r,o,n,0,!1,s,!0)}function cn(t,e,r,o,n,s){return ri(t,e,r,o,n,s,!0)}function ri(t,e,r,o,n,s,i=!1,a=!1,l=!1){let u=[];for(let g=0;g<e.length;g++)e[g]>n&&u.push({score:e[g],boxIndex:g,suppressBeginIndex:0});u.sort(ku);let c=s>0?-.5/s:0,p=[],f=[];for(;p.length<r&&u.length>0;){let g=u.pop(),{score:d,boxIndex:w,suppressBeginIndex:b}=g;if(d<n)break;let I=!1;for(let E=p.length-1;E>=b;--E){let $=vd(t,w,p[E]);if($>=o){I=!0;break}if(g.score=g.score*Id(o,c,$),g.score<=n)break}g.suppressBeginIndex=p.length,I||(g.score===d?(p.push(w),f.push(g.score)):g.score>n&&Nu(u,g,ku))}let m=p.length,h=r-m;a&&h>0&&(p.push(...new Array(h).fill(0)),f.push(...new Array(h).fill(0)));let y={selectedIndices:p};return i&&(y.selectedScores=f),l&&(y.validOutputs=m),y}function vd(t,e,r){let o=t.subarray(e*4,e*4+4),n=t.subarray(r*4,r*4+4),s=Math.min(o[0],o[2]),i=Math.min(o[1],o[3]),a=Math.max(o[0],o[2]),l=Math.max(o[1],o[3]),u=Math.min(n[0],n[2]),c=Math.min(n[1],n[3]),p=Math.max(n[0],n[2]),f=Math.max(n[1],n[3]),m=(a-s)*(l-i),h=(p-u)*(f-c);if(m<=0||h<=0)return 0;let y=Math.max(s,u),g=Math.max(i,c),d=Math.min(a,p),w=Math.min(l,f),b=Math.max(d-y,0)*Math.max(w-g,0);return b/(m+h-b)}function Id(t,e,r){let o=Math.exp(e*r*r);return r<=t?o:0}function ku(t,e){return t.score-e.score||t.score===e.score&&e.boxIndex-t.boxIndex}async function Cd(t,e,r,o=.5,n=Number.NEGATIVE_INFINITY){let s=C(t,"boxes","nonMaxSuppressionAsync"),i=C(e,"scores","nonMaxSuppressionAsync"),a=Ue(s,i,r,o,n);r=a.maxOutputSize,o=a.iouThreshold,n=a.scoreThreshold;let l=await Promise.all([s.data(),i.data()]),u=l[0],c=l[1],{selectedIndices:p}=ln(u,c,r,o,n);return s!==t&&s.dispose(),i!==e&&i.dispose(),ce(p,"int32")}var Du=Cd;function $d(t,e,r,o=.5,n=Number.NEGATIVE_INFINITY,s=0){let i=C(t,"boxes","nonMaxSuppression"),a=C(e,"scores","nonMaxSuppression"),l=Ue(i,a,r,o,n,s);r=l.maxOutputSize,o=l.iouThreshold,n=l.scoreThreshold,s=l.softNmsSigma;let u={boxes:i,scores:a},c={maxOutputSize:r,iouThreshold:o,scoreThreshold:n,softNmsSigma:s},p=S.runKernel(Pa,u,c);return{selectedIndices:p[0],selectedScores:p[1]}}var Ou=A({nonMaxSuppressionWithScore_:$d});async function Rd(t,e,r,o=.5,n=Number.NEGATIVE_INFINITY,s=0){let i=C(t,"boxes","nonMaxSuppressionAsync"),a=C(e,"scores","nonMaxSuppressionAsync"),l=Ue(i,a,r,o,n,s);r=l.maxOutputSize,o=l.iouThreshold,n=l.scoreThreshold,s=l.softNmsSigma;let u=await Promise.all([i.data(),a.data()]),c=u[0],p=u[1],{selectedIndices:f,selectedScores:m}=cn(c,p,r,o,n,s);return i!==t&&i.dispose(),a!==e&&a.dispose(),{selectedIndices:ce(f,"int32"),selectedScores:ce(m)}}var Bu=Rd;function Ad(t,e,r,o=.5,n=Number.NEGATIVE_INFINITY,s=!1){let i=C(t,"boxes","nonMaxSuppression"),a=C(e,"scores","nonMaxSuppression"),l=Ue(i,a,r,o,n,null),u=l.maxOutputSize,c=l.iouThreshold,p=l.scoreThreshold,f={boxes:i,scores:a},m={maxOutputSize:u,iouThreshold:c,scoreThreshold:p,padToMaxOutputSize:s},h=S.runKernel(Ma,f,m);return{selectedIndices:h[0],validOutputs:h[1]}}var Mu=A({nonMaxSuppressionPadded_:Ad});async function Fd(t,e,r,o=.5,n=Number.NEGATIVE_INFINITY,s=!1){let i=C(t,"boxes","nonMaxSuppressionAsync"),a=C(e,"scores","nonMaxSuppressionAsync"),l=Ue(i,a,r,o,n,null),u=l.maxOutputSize,c=l.iouThreshold,p=l.scoreThreshold,[f,m]=await Promise.all([i.data(),a.data()]),{selectedIndices:h,validOutputs:y}=un(f,m,u,c,p,s);return i!==t&&i.dispose(),a!==e&&a.dispose(),{selectedIndices:ce(h,"int32"),validOutputs:he(y,"int32")}}var Pu=Fd;function _d(t,e,r=!1,o=!1){let n=C(t,"images","resizeBilinear");T(n.rank===3||n.rank===4,()=>`Error in resizeBilinear: x must be rank 3 or 4, but got rank ${n.rank}.`),T(e.length===2,()=>`Error in resizeBilinear: new shape must 2D, but got shape ${e}.`),T(o===!1||r===!1,()=>"Error in resizeBilinear: If halfPixelCenters is true, alignCorners must be false.");let s=n,i=!1;n.rank===3&&(i=!0,s=U(n,[1,n.shape[0],n.shape[1],n.shape[2]]));let[]=e,a={images:s},l={alignCorners:r,halfPixelCenters:o,size:e},u=S.runKernel(Bo,a,l);return i?U(u,[u.shape[1],u.shape[2],u.shape[3]]):u}var Lu=A({resizeBilinear_:_d});function Nd(t,e,r=!1,o=!1){let n=C(t,"images","resizeNearestNeighbor");T(n.rank===3||n.rank===4,()=>`Error in resizeNearestNeighbor: x must be rank 3 or 4, but got rank ${n.rank}.`),T(e.length===2,()=>`Error in resizeNearestNeighbor: new shape must 2D, but got shape ${e}.`),T(n.dtype==="float32"||n.dtype==="int32",()=>"`images` must have `int32` or `float32` as dtype"),T(o===!1||r===!1,()=>"Error in resizeNearestNeighbor: If halfPixelCenters is true, alignCorners must be false.");let s=n,i=!1;n.rank===3&&(i=!0,s=U(n,[1,n.shape[0],n.shape[1],n.shape[2]]));let[]=e,a={images:s},l={alignCorners:r,halfPixelCenters:o,size:e},u=S.runKernel(Wa,a,l);return i?U(u,[u.shape[1],u.shape[2],u.shape[3]]):u}var Uu=A({resizeNearestNeighbor_:Nd});function kd(t,e="binary",r=!1,o=.5){let n=C(t,"image","threshold"),s=.2989,i=.587,a=.114,l=n.shape[0]*n.shape[1],u=P(ce([o]),255),c,p,f,m;if(T(n.rank===3,()=>`Error in threshold: image must be rank 3,but got rank ${n.rank}.`),T(n.shape[2]===3||n.shape[2]===1,()=>`Error in threshold: image color channel must be equal to 3 or 1but got ${n.shape[2]}.`),T(n.dtype==="int32"||n.dtype==="float32",()=>`Error in dtype: image dtype must be int32 or float32,but got dtype ${n.dtype}.`),T(e==="otsu"||e==="binary",()=>`Method must be binary or otsu, but was ${e}`),n.shape[2]===3){[c,p,f]=gu(n,[1,1,1],-1);let g=P(c,s),d=P(p,i),w=P(f,a);m=L(L(g,d),w)}else m=t;if(e==="otsu"){let g=Jl(Ne(du(m),"int32"),Ut([]),256);u=Dd(g,l)}let h=r?uu(m,u):Js(m,u);return Ne(P(h,255),"int32")}function Dd(t,e){let r=ce([-1]),o=ce([0]),n=ce([0]),s,i,a,l,u,c;for(let p=0;p<t.size-1;p++){s=Xs(t,0,p+1),i=Xs(t,p+1),u=ne(pt(s),e),c=ne(pt(i),e);let f=pt(P(s,ei(0,s.size)));a=ne(f,pt(s));let m=nn(i.shape,s.size),h=L(ei(0,i.size),m),y=P(i,h);l=ne(pt(y),pt(i));let g=Ee(a,l),d=Ee(a,l),w=P(u,c);n=P(P(w,g),d);let b=Js(n,o);o=js(b,n,o),r=js(b,ce([p]),r)}return r}var Gu=A({threshold_:kd});function Od(t,e,r="nearest",o="constant",n=0,s){let i=C(t,"image","transform","float32"),a=C(e,"transforms","transform","float32");T(i.rank===4,()=>`Error in transform: image must be rank 4,but got rank ${i.rank}.`),T(a.rank===2&&(a.shape[0]===i.shape[0]||a.shape[0]===1)&&a.shape[1]===8,()=>"Error in transform: Input transform should be batch x 8 or 1 x 8"),T(s==null||s.length===2,()=>`Error in transform: outputShape must be [height, width] or null, but got ${s}.`);let l={image:i,transforms:a},u={interpolation:r,fillMode:o,fillValue:n,outputShape:s};return S.runKernel(Ya,l,u)}var Wu=A({transform_:Od});var Vu={flipLeftRight:$u,grayscaleToRGB:Ru,resizeNearestNeighbor:Uu,resizeBilinear:Lu,rgbToGrayscale:Au,rotateWithOffset:Fu,cropAndResize:Cu,nonMaxSuppression:_u,nonMaxSuppressionAsync:Du,nonMaxSuppressionWithScore:Ou,nonMaxSuppressionWithScoreAsync:Bu,nonMaxSuppressionPadded:Mu,nonMaxSuppressionPaddedAsync:Pu,threshold:Gu,transform:Wu};var Bd=new Map,Md=new Map,pn=class{getClassName(){return this.constructor.className}static fromConfig(e,r){return new e(r)}},oi=class t{constructor(){this.classNameMap={}}static getMap(){return t.instance==null&&(t.instance=new t),t.instance}static register(e){t.getMap().classNameMap[e.className]=[e,e.fromConfig]}};function zu(t,e,r){T(t.className!=null,()=>"Class being registered does not have the static className property defined."),T(typeof t.className=="string",()=>"className is required to be a string, but got type "+typeof t.className),T(t.className.length>0,()=>"Class being registered has an empty-string as its className, which is disallowed."),typeof e>"u"&&(e="Custom"),typeof r>"u"&&(r=t.className);let o=r,n=e+">"+o;return oi.register(t),Bd.set(n,t),Md.set(t,n),t}var Te=class extends pn{minimize(e,r=!1,o){let{value:n,grads:s}=this.computeGradients(e,o);if(o!=null){let i=o.map(a=>({name:a.name,tensor:s[a.name]}));this.applyGradients(i)}else this.applyGradients(s);return oe(s),r?n:(n.dispose(),null)}get iterations(){return this.iterations_==null&&(this.iterations_=0),this.iterations_}incrementIterations(){this.iterations_=this.iterations+1}computeGradients(e,r){return cu(e,r)}dispose(){this.iterations_!=null&&oe(this.iterations_)}async saveIterations(){return this.iterations_==null&&(this.iterations_=0),{name:"iter",tensor:he(this.iterations_,"int32")}}async getWeights(){throw new Error("getWeights() is not implemented for this optimizer yet.")}async setWeights(e){throw new Error(`setWeights() is not implemented for this optimizer class ${this.getClassName()}`)}async extractIterations(e){return this.iterations_=(await e[0].tensor.data())[0],e.slice(1)}};Object.defineProperty(Te,Symbol.hasInstance,{value:t=>t.minimize!=null&&t.computeGradients!=null&&t.applyGradients!=null});var fn=class extends Te{static get className(){return"Adadelta"}constructor(e,r,o=null){super(),this.learningRate=e,this.rho=r,this.epsilon=o,this.accumulatedGrads=[],this.accumulatedUpdates=[],o==null&&(this.epsilon=S.backend.epsilon())}applyGradients(e){(Array.isArray(e)?e.map(o=>o.name):Object.keys(e)).forEach((o,n)=>{let s=S.registeredVariables[o],i=!1;this.accumulatedGrads[n]==null&&(this.accumulatedGrads[n]={originalName:`${o}/accum_grad`,variable:V(()=>be(s).variable(i))}),this.accumulatedUpdates[n]==null&&(this.accumulatedUpdates[n]={originalName:`${o}/accum_var`,variable:V(()=>be(s).variable(i))});let a=Array.isArray(e)?e[n].tensor:e[o];if(a==null)return;let l=this.accumulatedGrads[n].variable,u=this.accumulatedUpdates[n].variable;V(()=>{let c=L(P(l,this.rho),P(Xe(a),1-this.rho)),p=P(ne(Ke(L(u,this.epsilon)),Ke(L(l,this.epsilon))),a),f=L(P(u,this.rho),P(Xe(p),1-this.rho));l.assign(c),u.assign(f);let m=L(P(p,-this.learningRate),s);s.assign(m)})}),this.incrementIterations()}dispose(){this.accumulatedUpdates!=null&&(oe(this.accumulatedGrads.map(e=>e.variable)),oe(this.accumulatedUpdates.map(e=>e.variable)))}async getWeights(){let e=[...this.accumulatedGrads,...this.accumulatedUpdates];return[await this.saveIterations()].concat(e.map(r=>({name:r.originalName,tensor:r.variable})))}async setWeights(e){e=await this.extractIterations(e);let r=e.length/2,o=!1;this.accumulatedGrads=e.slice(0,r).map(n=>({originalName:n.name,variable:n.tensor.variable(o)})),this.accumulatedUpdates=e.slice(r,r*2).map(n=>({originalName:n.name,variable:n.tensor.variable(o)}))}getConfig(){return{learningRate:this.learningRate,rho:this.rho,epsilon:this.epsilon}}static fromConfig(e,r){return new e(r.learningRate,r.rho,r.epsilon)}};var mn=class extends Te{static get className(){return"Adagrad"}constructor(e,r=.1){super(),this.learningRate=e,this.initialAccumulatorValue=r,this.accumulatedGrads=[]}applyGradients(e){(Array.isArray(e)?e.map(o=>o.name):Object.keys(e)).forEach((o,n)=>{let s=S.registeredVariables[o];this.accumulatedGrads[n]==null&&(this.accumulatedGrads[n]={originalName:`${o}/accumulator`,variable:V(()=>nn(s.shape,this.initialAccumulatorValue).variable(!1))});let i=Array.isArray(e)?e[n].tensor:e[o];if(i==null)return;let a=this.accumulatedGrads[n].variable;V(()=>{let l=L(a,Xe(i));a.assign(l);let u=L(P(ne(i,Ke(L(l,S.backend.epsilon()))),-this.learningRate),s);s.assign(u)})}),this.incrementIterations()}dispose(){this.accumulatedGrads!=null&&oe(this.accumulatedGrads.map(e=>e.variable))}async getWeights(){return[await this.saveIterations()].concat(this.accumulatedGrads.map(e=>({name:e.originalName,tensor:e.variable})))}async setWeights(e){e=await this.extractIterations(e);let r=!1;this.accumulatedGrads=e.map(o=>({originalName:o.name,variable:o.tensor.variable(r)}))}getConfig(){return{learningRate:this.learningRate,initialAccumulatorValue:this.initialAccumulatorValue}}static fromConfig(e,r){return new e(r.learningRate,r.initialAccumulatorValue)}};var hn=class extends Te{static get className(){return"Adam"}constructor(e,r,o,n=null){super(),this.learningRate=e,this.beta1=r,this.beta2=o,this.epsilon=n,this.accumulatedFirstMoment=[],this.accumulatedSecondMoment=[],V(()=>{this.accBeta1=he(r).variable(),this.accBeta2=he(o).variable()}),n==null&&(this.epsilon=S.backend.epsilon())}applyGradients(e){let r=Array.isArray(e)?e.map(o=>o.name):Object.keys(e);V(()=>{let o=Ee(1,this.accBeta1),n=Ee(1,this.accBeta2);r.forEach((s,i)=>{let a=S.registeredVariables[s],l=!1;this.accumulatedFirstMoment[i]==null&&(this.accumulatedFirstMoment[i]={originalName:`${s}/m`,variable:V(()=>be(a).variable(l))}),this.accumulatedSecondMoment[i]==null&&(this.accumulatedSecondMoment[i]={originalName:`${s}/v`,variable:V(()=>be(a).variable(l))});let u=Array.isArray(e)?e[i].tensor:e[s];if(u==null)return;let c=this.accumulatedFirstMoment[i].variable,p=this.accumulatedSecondMoment[i].variable,f=L(P(c,this.beta1),P(u,1-this.beta1)),m=L(P(p,this.beta2),P(Xe(u),1-this.beta2)),h=ne(f,o),y=ne(m,n);c.assign(f),p.assign(m);let g=L(P(ne(h,L(Ke(y),this.epsilon)),-this.learningRate),a);a.assign(g)}),this.accBeta1.assign(P(this.accBeta1,this.beta1)),this.accBeta2.assign(P(this.accBeta2,this.beta2))}),this.incrementIterations()}dispose(){this.accBeta1.dispose(),this.accBeta2.dispose(),this.accumulatedFirstMoment!=null&&oe(this.accumulatedFirstMoment.map(e=>e.variable)),this.accumulatedSecondMoment!=null&&oe(this.accumulatedSecondMoment.map(e=>e.variable))}async getWeights(){let e=[...this.accumulatedFirstMoment,...this.accumulatedSecondMoment];return[await this.saveIterations()].concat(e.map(r=>({name:r.originalName,tensor:r.variable})))}async setWeights(e){e=await this.extractIterations(e),V(()=>{this.accBeta1.assign(Zs(this.beta1,this.iterations_+1)),this.accBeta2.assign(Zs(this.beta2,this.iterations_+1))});let r=e.length/2,o=!1;this.accumulatedFirstMoment=e.slice(0,r).map(n=>({originalName:n.name,variable:n.tensor.variable(o)})),this.accumulatedSecondMoment=e.slice(r,r*2).map(n=>({originalName:n.name,variable:n.tensor.variable(o)}))}getConfig(){return{learningRate:this.learningRate,beta1:this.beta1,beta2:this.beta2,epsilon:this.epsilon}}static fromConfig(e,r){return new e(r.learningRate,r.beta1,r.beta2,r.epsilon)}};var dn=class extends Te{static get className(){return"Adamax"}constructor(e,r,o,n=null,s=0){super(),this.learningRate=e,this.beta1=r,this.beta2=o,this.epsilon=n,this.decay=s,this.accumulatedFirstMoment=[],this.accumulatedWeightedInfNorm=[],V(()=>{this.iteration=he(0).variable(),this.accBeta1=he(r).variable()}),n==null&&(this.epsilon=S.backend.epsilon())}applyGradients(e){let r=Array.isArray(e)?e.map(o=>o.name):Object.keys(e);V(()=>{let o=Ee(1,this.accBeta1),n=ne(-this.learningRate,L(P(this.iteration,this.decay),1));r.forEach((s,i)=>{let a=S.registeredVariables[s],l=!1;this.accumulatedFirstMoment[i]==null&&(this.accumulatedFirstMoment[i]={originalName:`${s}/m`,variable:be(a).variable(l)}),this.accumulatedWeightedInfNorm[i]==null&&(this.accumulatedWeightedInfNorm[i]={originalName:`${s}/v`,variable:be(a).variable(l)});let u=Array.isArray(e)?e[i].tensor:e[s];if(u==null)return;let c=this.accumulatedFirstMoment[i].variable,p=this.accumulatedWeightedInfNorm[i].variable,f=L(P(c,this.beta1),P(u,1-this.beta1)),m=P(p,this.beta2),h=jl(u),y=pu(m,h);c.assign(f),p.assign(y);let g=L(P(ne(n,o),ne(f,L(y,this.epsilon))),a);a.assign(g)}),this.iteration.assign(L(this.iteration,1)),this.accBeta1.assign(P(this.accBeta1,this.beta1))}),this.incrementIterations()}dispose(){this.accBeta1.dispose(),this.iteration.dispose(),this.accumulatedFirstMoment!=null&&oe(this.accumulatedFirstMoment.map(e=>e.variable)),this.accumulatedWeightedInfNorm!=null&&oe(this.accumulatedWeightedInfNorm.map(e=>e.variable))}async getWeights(){throw new Error("getWeights() is not implemented for Adamax yet.")}async setWeights(e){throw new Error("setWeights() is not implemented for Adamax yet.")}getConfig(){return{learningRate:this.learningRate,beta1:this.beta1,beta2:this.beta2,epsilon:this.epsilon,decay:this.decay}}static fromConfig(e,r){return new e(r.learningRate,r.beta1,r.beta2,r.epsilon,r.decay)}};var Cr=class extends Te{static get className(){return"SGD"}constructor(e){super(),this.learningRate=e,this.setLearningRate(e)}applyGradients(e){(Array.isArray(e)?e.map(o=>o.name):Object.keys(e)).forEach((o,n)=>{let s=Array.isArray(e)?e[n].tensor:e[o];if(s==null)return;let i=S.registeredVariables[o];V(()=>{let a=L(P(this.c,s),i);i.assign(a)})}),this.incrementIterations()}setLearningRate(e){this.learningRate=e,this.c!=null&&this.c.dispose(),this.c=Fl(he(-e))}dispose(){this.c.dispose()}async getWeights(){return[await this.saveIterations()]}async setWeights(e){if(e=await this.extractIterations(e),e.length!==0)throw new Error("SGD optimizer does not have settable weights.")}getConfig(){return{learningRate:this.learningRate}}static fromConfig(e,r){return new e(r.learningRate)}};var gn=class extends Cr{static get className(){return"Momentum"}constructor(e,r,o=!1){super(e),this.learningRate=e,this.momentum=r,this.useNesterov=o,this.accumulations=[],this.m=he(this.momentum)}applyGradients(e){(Array.isArray(e)?e.map(o=>o.name):Object.keys(e)).forEach((o,n)=>{let s=S.registeredVariables[o];this.accumulations[n]==null&&(this.accumulations[n]={originalName:`${o}/momentum`,variable:V(()=>be(s).variable(!1))});let i=this.accumulations[n].variable,a=Array.isArray(e)?e[n].tensor:e[o];a!=null&&V(()=>{let l,u=L(P(this.m,i),a);this.useNesterov?l=L(P(this.c,L(a,P(u,this.m))),s):l=L(P(this.c,u),s),i.assign(u),s.assign(l)})}),this.incrementIterations()}dispose(){this.m.dispose(),this.accumulations!=null&&oe(this.accumulations.map(e=>e.variable))}setMomentum(e){this.momentum=e}async getWeights(){return[await this.saveIterations()].concat(this.accumulations.map(e=>({name:e.originalName,tensor:e.variable})))}async setWeights(e){e=await this.extractIterations(e);let r=!1;this.accumulations=e.map(o=>({originalName:o.name,variable:o.tensor.variable(r)}))}getConfig(){return{learningRate:this.learningRate,momentum:this.momentum,useNesterov:this.useNesterov}}static fromConfig(e,r){return new e(r.learningRate,r.momentum,r.useNesterov)}};var xn=class extends Te{static get className(){return"RMSProp"}constructor(e,r=.9,o=0,n=null,s=!1){if(super(),this.learningRate=e,this.decay=r,this.momentum=o,this.epsilon=n,this.accumulatedMeanSquares=[],this.accumulatedMoments=[],this.accumulatedMeanGrads=[],this.centered=s,n==null&&(this.epsilon=S.backend.epsilon()),e==null)throw new Error("learningRate for RMSPropOptimizer must be defined.")}applyGradients(e){(Array.isArray(e)?e.map(o=>o.name):Object.keys(e)).forEach((o,n)=>{let s=S.registeredVariables[o],i=!1;this.accumulatedMeanSquares[n]==null&&(this.accumulatedMeanSquares[n]={originalName:`${o}/rms`,variable:V(()=>be(s).variable(i))}),this.accumulatedMoments[n]==null&&(this.accumulatedMoments[n]={originalName:`${o}/momentum`,variable:V(()=>be(s).variable(i))}),this.accumulatedMeanGrads[n]==null&&this.centered&&(this.accumulatedMeanGrads[n]={originalName:`${o}/mg`,variable:V(()=>be(s).variable(i))});let a=Array.isArray(e)?e[n].tensor:e[o];if(a==null)return;let l=this.accumulatedMeanSquares[n].variable,u=this.accumulatedMoments[n].variable;V(()=>{let c=L(P(l,this.decay),P(Xe(a),1-this.decay));if(this.centered){let p=this.accumulatedMeanGrads[n].variable,f=L(P(p,this.decay),P(a,1-this.decay)),m=ne(P(a,this.learningRate),Ke(Ee(c,L(Xe(f),this.epsilon)))),h=L(P(u,this.momentum),m);l.assign(c),p.assign(f),u.assign(h);let y=Ee(s,h);s.assign(y)}else{let p=L(P(l,this.decay),P(Xe(a),1-this.decay)),f=L(P(u,this.momentum),ne(P(a,this.learningRate),Ke(L(p,this.epsilon))));l.assign(p),u.assign(f);let m=Ee(s,f);s.assign(m)}})}),this.incrementIterations()}dispose(){this.accumulatedMeanSquares!=null&&oe(this.accumulatedMeanSquares.map(e=>e.variable)),this.accumulatedMeanGrads!=null&&this.centered&&oe(this.accumulatedMeanGrads.map(e=>e.variable)),this.accumulatedMoments!=null&&oe(this.accumulatedMoments.map(e=>e.variable))}async getWeights(){let e=[...this.accumulatedMeanSquares,...this.accumulatedMoments];return this.centered&&e.push(...this.accumulatedMeanGrads),[await this.saveIterations()].concat(e.map(r=>({name:r.originalName,tensor:r.variable})))}async setWeights(e){e=await this.extractIterations(e);let r=this.centered?e.length/3:e.length/2,o=!1;this.accumulatedMeanSquares=e.slice(0,r).map(n=>({originalName:n.name,variable:n.tensor.variable(o)})),this.accumulatedMoments=e.slice(r,r*2).map(n=>({originalName:n.name,variable:n.tensor.variable(o)})),this.centered&&(this.accumulatedMeanGrads=e.slice(r*2,r*3).map(n=>({originalName:n.name,variable:n.tensor.variable(o)})))}getConfig(){return{learningRate:this.learningRate,decay:this.decay,momentum:this.momentum,epsilon:this.epsilon,centered:this.centered}}static fromConfig(e,r){return new e(r.learningRate,r.decay,r.momentum,r.epsilon,r.centered)}};var Pd=[fn,mn,hn,dn,gn,xn,Cr];function qu(){for(let t of Pd)zu(t)}var Ld="model",Ud=".json",Gd=".weights.bin";function Hu(t){return new Promise(e=>setTimeout(e)).then(t)}var $r=class t{constructor(e){if(!v().getBool("IS_BROWSER"))throw new Error("browserDownloads() cannot proceed because the current environment is not a browser.");e.startsWith(t.URL_SCHEME)&&(e=e.slice(t.URL_SCHEME.length)),(e==null||e.length===0)&&(e=Ld),this.modelJsonFileName=e+Ud,this.weightDataFileName=e+Gd}async save(e){if(typeof document>"u")throw new Error("Browser downloads are not supported in this environment since `document` is not present");let r=Re.join(e.weightData),o=window.URL.createObjectURL(new Blob([r],{type:"application/octet-stream"}));if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserDownloads.save() does not support saving model topology in binary formats yet.");{let n=[{paths:["./"+this.weightDataFileName],weights:e.weightSpecs}],s=Zo(e,n),i=window.URL.createObjectURL(new Blob([JSON.stringify(s)],{type:"application/json"})),a=this.modelJsonAnchor==null?document.createElement("a"):this.modelJsonAnchor;if(a.download=this.modelJsonFileName,a.href=i,await Hu(()=>a.dispatchEvent(new MouseEvent("click"))),e.weightData!=null){let l=this.weightDataAnchor==null?document.createElement("a"):this.weightDataAnchor;l.download=this.weightDataFileName,l.href=o,await Hu(()=>l.dispatchEvent(new MouseEvent("click")))}return{modelArtifactsInfo:ut(e)}}}};$r.URL_SCHEME="downloads://";var Wd=t=>v().getBool("IS_BROWSER")&&!Array.isArray(t)&&t.startsWith($r.URL_SCHEME)?Vd(t.slice($r.URL_SCHEME.length)):null;Ae.registerSaveRouter(Wd);function Vd(t="model"){return new $r(t)}function ni(t,e,r,o){i(t),r=r??0,o=o??1,a(r,o);let n=0,s=l=>(l.then(u=>{let c=r+ ++n/t.length*(o-r);return e(c),u}),l);function i(l){T(l!=null&&Array.isArray(l)&&l.length>0,()=>"promises must be a none empty array")}function a(l,u){T(l>=0&&l<=1,()=>`Progress fraction must be in range [0, 1], but got startFraction ${l}`),T(u>=0&&u<=1,()=>`Progress fraction must be in range [0, 1], but got endFraction ${u}`),T(u>=l,()=>`startFraction must be no more than endFraction, but got startFraction ${l} and endFraction ${u}`)}return Promise.all(t.map(s))}async function Ku(t,e){e==null&&(e={});let r=e.fetchFunc==null?v().platform.fetch:e.fetchFunc,o=t.map(p=>r(p,e.requestInit,{isBinary:!0})),a=(e.onProgress==null?await Promise.all(o):await ni(o,e.onProgress,0,.5)).map(p=>p.arrayBuffer());return e.onProgress==null?await Promise.all(a):await ni(a,e.onProgress,.5,1)}function Xu(t,e){var r;let o=e.fetchFunc==null?v().platform.fetch:e.fetchFunc,n=0,s;return(r=e.onProgress)===null||r===void 0||r.call(e,0),new ReadableStream({pull:async i=>{for(var a;n<t.length;){s||(s=(await o(t[n],e.requestInit,{isBinary:!0})).body.getReader());let{done:l,value:u}=await s.read();if(l){n++,s=void 0,(a=e.onProgress)===null||a===void 0||a.call(e,n/t.length);continue}i.enqueue(u);return}i.close()}})}var qd="application/octet-stream",Hd="application/json",ao=class{constructor(e,r){if(this.DEFAULT_METHOD="POST",r==null&&(r={}),this.weightPathPrefix=r.weightPathPrefix,this.weightUrlConverter=r.weightUrlConverter,r.fetchFunc!=null?(T(typeof r.fetchFunc=="function",()=>"Must pass a function that matches the signature of `fetch` (see https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)"),this.fetch=r.fetchFunc):this.fetch=v().platform.fetch,T(e!=null&&e.length>0,()=>"URL path for http must not be null, undefined or empty."),Array.isArray(e)&&T(e.length===2,()=>`URL paths for http must have a length of 2, (actual length is ${e.length}).`),this.path=e,r.requestInit!=null&&r.requestInit.body!=null)throw new Error("requestInit is expected to have no pre-existing body, but has one.");this.requestInit=r.requestInit||{},this.loadOptions=r}async save(e){if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserHTTPRequest.save() does not support saving model topology in binary formats yet.");let r=Object.assign({method:this.DEFAULT_METHOD},this.requestInit);r.body=new FormData;let o=[{paths:["./model.weights.bin"],weights:e.weightSpecs}],n=Zo(e,o);if(r.body.append("model.json",new Blob([JSON.stringify(n)],{type:Hd}),"model.json"),e.weightData!=null){let i=Re.join(e.weightData);r.body.append("model.weights.bin",new Blob([i],{type:qd}),"model.weights.bin")}let s=await this.fetch(this.path,r);if(s.ok)return{modelArtifactsInfo:ut(e),responses:[s]};throw new Error(`BrowserHTTPRequest.save() failed due to HTTP response status ${s.status}.`)}async loadModelJSON(){let e=await this.fetch(this.path,this.requestInit);if(!e.ok)throw new Error(`Request to ${this.path} failed with status code ${e.status}. Please verify this URL points to the model JSON of the model to load.`);let r;try{r=await e.json()}catch{let i=`Failed to parse model JSON of response from ${this.path}.`;throw this.path.endsWith(".pb")?i+=" Your path contains a .pb file extension. Support for .pb models have been removed in TensorFlow.js 1.0 in favor of .json models. You can re-convert your Python TensorFlow model using the TensorFlow.js 1.0 conversion scripts or you can convert your.pb models with the 'pb2json'NPM script in the tensorflow/tfjs-converter repository.":i+=" Please make sure the server is serving valid JSON for this request.",new Error(i)}let o=r.modelTopology,n=r.weightsManifest;if(o==null&&n==null)throw new Error(`The JSON from HTTP path ${this.path} contains neither model topology or manifest for weights.`);return r}async load(){if(this.loadOptions.streamWeights)return this.loadStream();let e=await this.loadModelJSON();return Jo(e,r=>this.loadWeights(r))}async loadStream(){let e=await this.loadModelJSON(),r=await this.getWeightUrls(e.weightsManifest),o=Qo(e.weightsManifest),n=()=>Xu(r,this.loadOptions);return Object.assign(Object.assign({},e),{weightSpecs:o,getWeightStream:n})}async getWeightUrls(e){let r=Array.isArray(this.path)?this.path[1]:this.path,[o,n]=Kd(r),s=this.weightPathPrefix||o,i=[],a=[];for(let l of e)for(let u of l.paths)this.weightUrlConverter!=null?a.push(this.weightUrlConverter(u)):i.push(s+u+n);return this.weightUrlConverter&&i.push(...await Promise.all(a)),i}async loadWeights(e){let r=await this.getWeightUrls(e),o=Qo(e),n=await Ku(r,this.loadOptions);return[o,n]}};ao.URL_SCHEME_REGEX=/^https?:\/\//;function Kd(t){let e=t.lastIndexOf("/"),r=t.lastIndexOf("?"),o=t.substring(0,e),n=r>e?t.substring(r):"";return[o+"/",n]}function si(t){return t.match(ao.URL_SCHEME_REGEX)!=null}var ju=(t,e)=>{if(typeof fetch>"u"&&(e==null||e.fetchFunc==null))return null;{let r=!0;if(Array.isArray(t)?r=t.every(o=>si(o)):r=si(t),r)return Yu(t,e)}return null};Ae.registerSaveRouter(ju);Ae.registerLoadRouter(ju);function Yu(t,e){return new ao(t,e)}function jd(t,e){let r=t.shape.length,o=e.shape.length;if(r<1)throw new Error(`tf.gatherND() expects the input to be rank 1 or higher, but the rank was ${r}.`);if(o<1)throw new Error(`tf.gatherND() expects the indices to be rank 1 or higher, but the rank was ${o}.`);if(e.dtype!=="int32")throw new Error(`tf.gatherND() expects the indices to be int32 type, but the dtype was ${e.dtype}.`);if(e.shape[o-1]>r)throw new Error(`index innermost dimension length must be <= tensor rank; saw: ${e.shape[o-1]} vs. ${r}`);if(Y(t.shape)===0)throw new Error(`Requested more than 0 entries, but input is empty. Input shape: ${t.shape}.`);let n=e.shape,s=n[n.length-1],i=1;for(let p=0;p<n.length-1;++p)i*=n[p];let a=t.shape,l=n.slice();l.pop();let u=1;for(let p=s;p<r;++p)u*=a[p],l.push(a[p]);let c=[...Je(t.shape).map(p=>p/u),1].slice(0,s);return[l,i,u,c]}var Ge={};it(Ge,{assertParamsValid:()=>Zd,computeFlatOffset:()=>rg,computeOutShape:()=>Qd,getNormalizedAxes:()=>eg,isSliceContinous:()=>tg,maskToAxes:()=>Jd,parseSliceParams:()=>og,sliceInfo:()=>ng,startForAxis:()=>nc,startIndicesWithElidedDims:()=>tc,stopForAxis:()=>sc,stopIndicesWithElidedDims:()=>rc,stridesForAxis:()=>oc,stridesWithElidedDims:()=>Ju});var ii=-2,Yd=-1;function Zd(t,e,r){let o=t.shape.length;T(o===e.length,()=>`Error in slice${o}D: Length of begin ${e} must match the rank of the array (${o}).`),T(o===r.length,()=>`Error in slice${o}D: Length of size ${r} must match the rank of the array (${o}).`);for(let n=0;n<o;++n)T(e[n]+r[n]<=t.shape[n],()=>`Error in slice${o}D: begin[${n}] + size[${n}] (${e[n]+r[n]}) would overflow input.shape[${n}] (${t.shape[n]})`)}function Jd(t){let e=[],r=0;for(;t>0;)t&1&&e.push(r),t/=2,r++;return e}function Qd(t,e,r){let o=[];for(let n=0;n<t.length;n++)o[n]=Math.ceil((e[n]-t[n])/r[n]);return o}function Ju(t,e,r,o){let n=[...t];for(let s=n.length;s<o.length;s++)n.push(1);for(let s=0;s<r;s++)s===0?n[e]=1:(n.splice(e,0,1),n.pop());return n}function Qu(t,e,r){return r<=t?r:r-(e-1)}function ec(t,e){let r=[];for(let o=0;o<t;o++)r.push(e+o);return r}function eg(t,e,r,o,n,s,i,a,l){let u=t.length,c=new Array(u),p=new Array(u),f=new Array(u);if(e.length&&r>0){let m=e[0],h=r+1;c=tc(i,m,h,o,t),p=rc(a,m,h,n,t),f=Ju(s,m,h,t)}else for(let m=0;m<u;m++)c[m]=nc(i,o,s,t,m,l),p[m]=sc(a,n,s,t,m,l),f[m]=oc(s,m,l);return{begin:c,end:p,strides:f}}function tc(t,e,r,o,n){let s=[...n],i=ec(r,e);for(let a=0;a<s.length;a++)if(i.indexOf(a)>-1)s[a]=0;else{let l=Qu(e,r,a),u=o[l];t&1<<l&&(u=0),s[a]=u}return s}function rc(t,e,r,o,n){let s=[...n],i=ec(r,e);for(let a=0;a<s.length;a++)if(i.indexOf(a)>-1)s[a]=Number.MAX_SAFE_INTEGER;else{let l=Qu(e,r,a),u=o[l];t&1<<l&&(u=Number.MAX_SAFE_INTEGER),s[a]=u}for(let a=0;a<s.length;a++){let l=n[a];s[a]<0&&(s[a]+=l),s[a]=sr(0,s[a],n[a])}return s}function oc(t,e,r){let o=t[e];return(r&1<<e||o==null)&&(o=1),o}function nc(t,e,r,o,n,s){let i=e[n],a=r[n]||1;(t&1<<n||s&1<<n||i==null)&&(a>0?i=Number.MIN_SAFE_INTEGER:i=Number.MAX_SAFE_INTEGER);let l=o[n];return i<0&&(i+=l),i=sr(0,i,l-1),i}function sc(t,e,r,o,n,s){let i=e[n],a=r[n]||1;(t&1<<n||s&1<<n||i==null)&&(a>0?i=Number.MAX_SAFE_INTEGER:i=Number.MIN_SAFE_INTEGER);let l=o[n];return i<0&&(i+=l),a>0?i=sr(0,i,l):i=sr(-1,i,l-1),i}function tg(t,e,r){let o=r.length;for(let n=0;n<r.length;n++)if(r[n]>1){o=n;break}for(let n=o+1;n<r.length;n++)if(e[n]>0||r[n]!==t[n])return!1;return!0}function rg(t,e){let r=t.length>0?t[t.length-1]:1;for(let o=0;o<t.length-1;o++)r+=t[o]*e[o];return r}function og(t,e,r){let o,n=t.shape.length;typeof e=="number"?o=[e,...new Array(n-1).fill(0)]:e.length<n?o=e.concat(new Array(n-e.length).fill(0)):o=e.slice(),o.forEach(i=>{T(i!==-1,()=>"slice() does not support negative begin indexing.")});let s;return r==null?s=new Array(n).fill(-1):typeof r=="number"?s=[r,...new Array(n-1).fill(-1)]:r.length<n?s=r.concat(new Array(n-r.length).fill(-1)):s=r,s=s.map((i,a)=>i>=0?i:(T(i===-1,()=>`Negative size values should be exactly -1 but got ${i} for the slice() size at index ${a}.`),t.shape[a]-o[a])),[o,s]}function ng(t,e,r,o,n,s,i,a,l){let u;if(o==null?(u=new Array(e.length),u.fill(1)):u=o,i!=null&&(i&i-1)!==0)throw new Error("Multiple ellipses in slice is not allowed.");let c=!1,p={dims:u.length,numAddAxisAfterEllipsis:0,begin:e.slice(),end:r.slice(),strides:u.slice(),beginMask:n,endMask:s,ellipsisMask:i,newAxisMask:a,shrinkAxisMask:l};for(let b=0;b<p.dims;b++)c&&(1<<b&a)!==0&&p.numAddAxisAfterEllipsis++,1<<b&i&&(c=!0);c||(p.ellipsisMask|=1<<p.dims,p.dims++);let f={dims:t.length,beginMask:0,endMask:0,beginValid:!1,endValid:!1};sg(p,f);let m=!0,h=!0,y=!0,g=[],d=[];for(let b=0;b<t.length;++b){if(f.strides[b]===0)throw Error(`strides[${b}] must be non-zero`);let I=!!(f.shrinkAxisMask&1<<b),E=t[b];if(E===-1){g.push(I?1:-1);continue}let $=[f.beginMask&1<<b,f.endMask&1<<b],R=[f.strides[b]>0?0:-1,f.strides[b]>0?E:E-1];if(I&&f.strides[b]<=0)throw Error("only stride 1 allowed on non-range indexing.");y=y&&f.strides[b]===1;let _=!!(f.beginMask&1<<b&&f.endMask&1<<b);if(f.beginValid&&f.endValid){if(I){let G=f.begin[b]<0?E+f.begin[b]:f.begin[b];if(f.begin[b]=G,f.end[b]=f.begin[b]+1,G<0||G>=E)throw Error(`slice index ${f.begin[b]} of dimension ${b} out of bounds.`)}else f.begin[b]=Zu(f.begin[b],0,f.strides[b],E,$,R),f.end[b]=Zu(f.end[b],1,f.strides[b],E,$,R);let B=f.strides[b]===1&&f.begin[b]===0&&f.end[b]===E;m=m&&B,h=h&&(b===0&&f.strides[b]===1||B)}else m=m&&f.strides[b]===1&&_,h=h&&(b===0&&f.strides[b]===1||_);let N,O=!1;if(f.beginValid&&f.endValid?(N=f.end[b]-f.begin[b],O=!0):I?(N=1,O=!0):_&&E>=0&&(f.strides[b]<0?N=-E:N=E,O=!0),O){let B;N===0||N<0!=f.strides[b]<0?B=0:B=Math.trunc(N/f.strides[b])+(N%f.strides[b]!==0?1:0),g.push(B)}else g.push(-1)}for(let b=0;b<f.finalShapeGatherIndices.length;++b){let I=f.finalShapeGatherIndices[b];I>=0?d.push(g[I]):I===ii&&d.push(1)}return{finalShapeSparse:d.filter((b,I)=>f.finalShapeGatherIndices[I]!==ii),finalShape:d,isIdentity:m,sliceDim0:h,isSimpleSlice:y,begin:f.begin,end:f.end,strides:f.strides}}function sg(t,e){e.beginMask=0,e.endMask=0,e.shrinkAxisMask=0;let r=0;e.beginValid=t.begin!=null,e.endValid=t.end!=null,e.begin=new Array(e.dims),e.end=new Array(e.dims),e.strides=new Array(e.dims),e.finalShapeGatherIndices=[],e.finalShapeGatherIndicesSparse=[],e.inputShapeGatherIndicesSparse=new Array(e.dims);for(let o=0;o<t.dims;o++)if(1<<o&t.ellipsisMask){let n=Math.min(e.dims-(t.dims-o)+1+t.numAddAxisAfterEllipsis,e.dims);for(;r<n;r++)e.begin[r]=0,e.end[r]=0,e.strides[r]=1,e.beginMask|=1<<r,e.endMask|=1<<r,e.finalShapeGatherIndices.push(r),e.finalShapeGatherIndicesSparse.push(-1),e.inputShapeGatherIndicesSparse[r]=o}else if(1<<o&t.newAxisMask)e.finalShapeGatherIndices.push(ii),e.finalShapeGatherIndicesSparse.push(-1);else{if(r===e.begin.length)throw Error(`Index out of range using input dim ${r}; input has only ${e.dims} dims, ${e.begin.length}.`);t.begin!=null&&(e.begin[r]=t.begin[o]),t.end!=null&&(e.end[r]=t.end[o]),e.strides[r]=t.strides[o],t.beginMask&1<<o&&(e.beginMask|=1<<r),t.endMask&1<<o&&(e.endMask|=1<<r),t.shrinkAxisMask&1<<o?(e.finalShapeGatherIndices.push(Yd),e.finalShapeGatherIndicesSparse.push(-1),e.shrinkAxisMask|=1<<r):(e.finalShapeGatherIndices.push(r),e.finalShapeGatherIndicesSparse.push(o)),e.inputShapeGatherIndicesSparse[r]=o,r++}}function Zu(t,e,r,o,n,s){if(n[e])return r>0?s[e]:s[e+1&1];{let i=t<0?o+t:t;return i<s[0]?s[0]:i>s[1]?s[1]:i}}var ig=typeof requestAnimationFrame<"u"?requestAnimationFrame:typeof setImmediate<"u"?setImmediate:t=>t();function ai(){return new Promise(t=>ig(()=>t()))}var F={};it(F,{ERF_A1:()=>Sg,ERF_A2:()=>vg,ERF_A3:()=>Ig,ERF_A4:()=>Cg,ERF_A5:()=>$g,ERF_P:()=>Tg,PARALLELIZE_THRESHOLD:()=>wn,RowPartitionType:()=>ot,SELU_SCALE:()=>Eg,SELU_SCALEALPHA:()=>bg,applyActivation:()=>jt,assertAndGetBroadcastShape:()=>le,assertAxesAreInnerMostDims:()=>Lh,assertParamsConsistent:()=>ag,assignToTypedArray:()=>kg,axesAreInnerMostDims:()=>Ys,calculateShapes:()=>ld,checkEinsumDimSizes:()=>Lg,checkPadOnDimRoundingMode:()=>ke,combineLocations:()=>nu,combineRaggedTensorToTensorShapes:()=>ug,complexWithEvenIndex:()=>Fg,complexWithOddIndex:()=>_g,computeConv2DInfo:()=>Vt,computeConv3DInfo:()=>Yl,computeDefaultPad:()=>Ks,computeDilation2DInfo:()=>xh,computeOptimalWindowSize:()=>mg,computeOutAndReduceShapes:()=>Mh,computeOutShape:()=>lg,computePool2DInfo:()=>wh,computePool3DInfo:()=>yh,convertConv2DDataFormat:()=>Zl,decodeEinsumEquation:()=>Mg,eitherStridesOrDilationsAreOne:()=>zt,expandShapeToKeepDim:()=>Ph,exponent:()=>Og,exponents:()=>Dg,fromStringArrayToUint8:()=>ix,fromUint8ToStringArray:()=>sx,getAxesPermutation:()=>Uh,getBroadcastDims:()=>ru,getComplexWithIndex:()=>Ng,getEinsumComputePath:()=>Ug,getEinsumPermutation:()=>Pg,getFusedBiasGradient:()=>Xt,getFusedDyActivation:()=>Kt,getImageCenter:()=>hg,getInnerMostAxes:()=>Wh,getPermuted:()=>gg,getRaggedRank:()=>pg,getReductionAxes:()=>sn,getReshaped:()=>dg,getReshapedPermuted:()=>xg,getRowPartitionTypesHelper:()=>cg,getSliceBeginCoords:()=>wg,getSliceSize:()=>yg,getSparseFillEmptyRowsIndicesDenseShapeMismatch:()=>zg,getSparseFillEmptyRowsNegativeIndexErrorMessage:()=>qg,getSparseFillEmptyRowsOutOfRangeIndexErrorMessage:()=>Hg,getSparseReshapeEmptyTensorZeroOutputDimErrorMessage:()=>jg,getSparseReshapeInputOutputMismatchErrorMessage:()=>Zg,getSparseReshapeInputOutputMultipleErrorMessage:()=>Yg,getSparseReshapeMultipleNegativeOneOutputDimErrorMessage:()=>Kg,getSparseReshapeNegativeOutputDimErrorMessage:()=>Xg,getSparseSegmentReductionIndicesOutOfRangeErrorMessage:()=>tx,getSparseSegmentReductionNegativeSegmentIdsErrorMessage:()=>Jg,getSparseSegmentReductionNonIncreasingSegmentIdsErrorMessage:()=>Qg,getSparseSegmentReductionSegmentIdOutOfRangeErrorMessage:()=>ex,getUndoAxesPermutation:()=>Gh,isIdentityPermutation:()=>Gg,log:()=>$m,mergeRealAndImagArrays:()=>Rg,prepareAndValidate:()=>jd,prepareSplitSize:()=>Vg,segment_util:()=>ui,shouldFuse:()=>Yt,slice_util:()=>Ge,splitRealAndImagArrays:()=>Ag,stridesOrDilationsArePositive:()=>on,tupleValuesAreOne:()=>Wt,upcastType:()=>_e,validateDefaultValueShape:()=>fg,validateInput:()=>ad,validateUpdateShape:()=>wu,warn:()=>at});function ag(t,e){let r=t[0].length;t.forEach((n,s)=>{T(n.length===r,()=>`Error in concat${r}D: rank of tensors[${s}] must be the same as the rank of the rest (${r})`)}),T(e>=0&&e<r,()=>`Error in concat${r}D: axis must be between 0 and ${r-1}.`);let o=t[0];t.forEach((n,s)=>{for(let i=0;i<r;i++)T(i===e||n[i]===o[i],()=>`Error in concat${r}D: Shape of tensors[${s}] (${n}) does not match the shape of the rest (${o}) along the non-concatenated axis ${s}.`)})}function lg(t,e){let r=t[0].slice();for(let o=1;o<t.length;o++)r[e]+=t[o][e];return r}var ot;(function(t){t[t.FIRST_DIM_SIZE=0]="FIRST_DIM_SIZE",t[t.VALUE_ROWIDS=1]="VALUE_ROWIDS",t[t.ROW_LENGTHS=2]="ROW_LENGTHS",t[t.ROW_SPLITS=3]="ROW_SPLITS",t[t.ROW_LIMITS=4]="ROW_LIMITS",t[t.ROW_STARTS=5]="ROW_STARTS"})(ot||(ot={}));function ug(t,e,r){let o=new Array;if(r==null&&e==null)return o;if(e==null)for(;o.length<t+r.length;)o.push(-1);else o=e.slice();if(r==null)return o;if(t+r.length!==o.length)throw new Error(`rt input.shape and shape=${e} are incompatible: rt input.rank = ${t+r.length}, but shape.rank = ${o.length}`);for(let n=1;n<r.length;++n){let s=r[n],i=o[o.length-r.length+n],a=o[i];if(s>=0)if(a>=0){if(a!==s)throw new Error(`rt input.shape and shape=${e} are incompatible: rt input.shape[${n+t}] = ${s} but shape[${n+t}] = ${a}`)}else o[i]=s}return o}function cg(t){let e={FIRST_DIM_SIZE:ot.FIRST_DIM_SIZE,VALUE_ROWIDS:ot.VALUE_ROWIDS,ROW_LENGTHS:ot.ROW_LENGTHS,ROW_SPLITS:ot.ROW_SPLITS,ROW_LIMITS:ot.ROW_LIMITS,ROW_STARTS:ot.ROW_STARTS},r=[];for(let o of t)if(o in e)r.push(e[o]);else break;return r}function pg(t){return t.length===0?0:t[0]===ot.FIRST_DIM_SIZE?t.length-1:t.length}function fg(t,e){if(t==null||e==null)return;let r=t.length,o=e.length;if(r>=o)throw new Error(`defaultValue.shape=${t} and ragged tensor flatValues.shape=${e}, are incompatible: defaultValue.rank = ${r} must be less than ragged tensor input flatValues.rank = ${o})`);for(let n=0;n<Math.min(r,o-1);++n){let s=t[n],i=e[n+1];if(s>=0&&i>=0&&s!==1&&s!==i)throw new Error(`defaultValue.shape=${t}, and ragged tensor input flatValues.shape=${e} are incompatible: defaultValue.shape[${n-t.length}] = ${s} but ragged tensor input.flatValues.shape[${n-t.length}] = ${i}`)}}var wn=30;function mg(t){return t<=wn?t:cr(t,Math.floor(Math.sqrt(t)))}function hg(t,e,r){let o=r*(typeof t=="number"?t:t[0]),n=e*(typeof t=="number"?t:t[1]);return[o,n]}function dg(t,e,r,o=!0){let n=[];if(o)n=n.concat(e.slice(0)),n.push(t[0]/r),n=n.concat(t.slice(1));else{n=n.concat(t[0]);let s=e.length;for(let i=0;i<s;++i)n=n.concat([t[i+1]/e[i],e[i]]);n=n.concat(t.slice(s+1))}return n}function gg(t,e,r=!0){let o=[];if(r){o.push(e);for(let n=e+1;n<t;++n)n<=2*e?(o.push(n),o.push(n-(e+1))):o.push(n)}else{let n=[],s=[];for(let i=1;i<t;++i)i>=e*2+1||i%2===1?s.push(i):n.push(i);o.push(...n),o.push(0),o.push(...s)}return o}function xg(t,e,r,o=!0){let n=[];o?n.push(t[0]/r):n.push(t[0]*r);for(let s=1;s<t.length;++s)s<=e.length?o?n.push(e[s-1]*t[s]):n.push(t[s]/e[s-1]):n.push(t[s]);return n}function wg(t,e){let r=[0];for(let o=0;o<e;++o)r.push(t[o][0]);return r}function yg(t,e,r){let o=t.slice(0,1);for(let n=0;n<r;++n)o.push(t[n+1]-e[n][0]-e[n][1]);return o}var bg=1.7580993408473768,Eg=1.0507009873554805;var Tg=.3275911,Sg=.254829592,vg=-.284496736,Ig=1.421413741,Cg=-1.453152027,$g=1.061405429;function Rg(t,e){if(t.length!==e.length)throw new Error(`Cannot merge real and imag arrays of different lengths. real:${t.length}, imag: ${e.length}.`);let r=new Float32Array(t.length*2);for(let o=0;o<r.length;o+=2)r[o]=t[o/2],r[o+1]=e[o/2];return r}function Ag(t){let e=new Float32Array(t.length/2),r=new Float32Array(t.length/2);for(let o=0;o<t.length;o+=2)e[o/2]=t[o],r[o/2]=t[o+1];return{real:e,imag:r}}function Fg(t){let e=Math.ceil(t.length/4),r=new Float32Array(e),o=new Float32Array(e);for(let n=0;n<t.length;n+=4)r[Math.floor(n/4)]=t[n],o[Math.floor(n/4)]=t[n+1];return{real:r,imag:o}}function _g(t){let e=Math.floor(t.length/4),r=new Float32Array(e),o=new Float32Array(e);for(let n=2;n<t.length;n+=4)r[Math.floor(n/4)]=t[n],o[Math.floor(n/4)]=t[n+1];return{real:r,imag:o}}function Ng(t,e){let r=t[e*2],o=t[e*2+1];return{real:r,imag:o}}function kg(t,e,r,o){t[o*2]=e,t[o*2+1]=r}function Dg(t,e){let r=new Float32Array(t/2),o=new Float32Array(t/2);for(let n=0;n<Math.ceil(t/2);n++){let s=(e?2:-2)*Math.PI*(n/t);r[n]=Math.cos(s),o[n]=Math.sin(s)}return{real:r,imag:o}}function Og(t,e,r){let o=(r?2:-2)*Math.PI*(t/e),n=Math.cos(o),s=Math.sin(o);return{real:n,imag:s}}var li="->",Bg=/->/g,ic=",",ac="...";function Mg(t,e){t=t.replace(/\s/g,"");let r=(t.length-t.replace(Bg,"").length)/li.length;if(r<1)throw new Error("Equations without an arrow are not supported.");if(r>1)throw new Error(`Equation must contain exactly one arrow ("${li}").`);let[o,n]=t.split(li);T(o.indexOf(ac)===-1,()=>`The ellipsis notation ("${ac}") is not supported yet.`);let s=o.split(ic),i=s.length;if(e!==i)throw new Error(`Expected ${i} input tensors, received ${e}`);if(i>2)throw new Error("Support for more than 2 input tensors is not implemented yet.");let a=[];for(let f=0;f<n.length;++f){let m=n[f];if(!s.some(h=>h.indexOf(m)!==-1))throw new Error(`Output subscripts contain the label ${m} not present in the input subscripts.`);a.indexOf(m)===-1&&a.push(m)}for(let f=0;f<o.length;++f){let m=o[f];a.indexOf(m)===-1&&m!==ic&&a.push(m)}let l=new Array(s.length);for(let f=0;f<i;++f){if(new Set(s[f].split("")).size!==s[f].length)throw new Error(`Found duplicate axes in input component ${s[f]}. Support for duplicate axes in input is not implemented yet.`);l[f]=[];for(let m=0;m<s[f].length;++m)l[f].push(a.indexOf(s[f][m]))}let u=a.length,c=n.length,p=[];for(let f=c;f<u;++f)p.push(f);return{allDims:a,summedDims:p,idDims:l}}function Pg(t,e){let r=new Array(t);r.fill(-1);for(let n=0;n<e.length;++n)r[e[n]]=n;let o=[];for(let n=0;n<t;++n)r[n]===-1&&o.push(n);return r=r.filter(n=>n!==-1),{permutationIndices:r,expandDims:o}}function Lg(t,e,r){let o=new Array(t);for(let n=0;n<r.length;++n){let s=r[n].shape;for(let i=0;i<e[n].length;++i)o[e[n][i]]===void 0?o[e[n][i]]=s[i]:T(o[e[n][i]]===s[i],()=>`Expected dimension ${o[e[n][i]]} at axis ${i} of input shaped ${JSON.stringify(s)}, but got dimension ${s[i]}`)}}function Ug(t,e){let r=t,o=[],n=0;t.length===0&&r.push(-1),n=t.length+1;for(let i=0;i<n;++i)o.push([]);let s=[];for(let i=0;i<r.length;++i){let a=r[i],l=Wg(e,a);for(let u of l)s.indexOf(u)===-1&&(o[i].push(u),s.push(u))}return{path:r,steps:o}}function Gg(t){return t.every((e,r)=>e===r)}function Wg(t,e){let r=[];for(let o=0;o<t.length;++o)(t[o].length===0||t[o].indexOf(e)!==-1||e===-1)&&r.push(o);return r}function Vg(t,e,r=0){let o=[];if(typeof e=="number")T(t.shape[r]%e===0,()=>"Number of splits must evenly divide the axis."),o=new Array(e).fill(t.shape[r]/e);else{let n=e.reduce((i,a)=>(a===-1&&(i+=1),i),0);T(n<=1,()=>"There should be only one negative value in split array.");let s=e.indexOf(-1);if(s!==-1){let i=e.reduce((a,l)=>l>0?a+l:a);e[s]=t.shape[r]-i}T(t.shape[r]===e.reduce((i,a)=>i+a),()=>"The sum of sizes must match the size of the axis dimension."),o=e}return o}function zg(t){return`Received SparseTensor with denseShape[0] = 0 but
  indices.shape[0] = ${t}`}function qg(t,e){return`indices(${t}, 0) is invalid: ${e} < 0`}function Hg(t,e,r){return`indices(${t}, 0) is invalid: ${e} >= ${r}`}function Kg(t,e){return`only one output dimension may be -1, not both ${t} and ${e}`}function Xg(t,e){return`size ${t} must be non-negative, not ${e}`}function jg(){return"reshape cannot infer the missing input size for an empty tensor unless all specified input sizes are non-zero"}function Yg(t,e){let r=Y(t),o=Y(e);return`Input to reshape is a SparseTensor with ${r}
  dense values, but the requested shape requires a multiple of ${o}. inputShape=${t} outputShape= ${e}`}function Zg(t,e){let r=Y(t),o=Y(e);return`Input to reshape is a tensor with ${r} dense values, but the requested shape has ${o}. inputShape=${t} outputShape=${e}`}function Jg(){return"segment ids must be >= 0"}function Qg(){return"segment ids are not increasing"}function ex(t,e){return`Segment id ${t} out of range [0, ${e}), possibly because segmentIds input is not sorted.`}function tx(t,e,r){return`Bad: indices[${t}] == ${e} out of range [0, ${r})`}var ui={};it(ui,{collectGatherOpShapeInfo:()=>nx,computeOutShape:()=>ox,segOpComputeOptimalWindowSize:()=>rx});function rx(t,e){let r=!1,o;for(t<=wn?(o=t,r=!0):o=cr(t,Math.floor(Math.sqrt(t)));!r;)o>e||o===t?r=!0:o=cr(t,o+1);return o}function ox(t,e,r){let o=[],n=t.length;for(let s=0;s<n;s++)s!==e?o.push(t[s]):o.push(r);return o}function nx(t,e,r,o){let n=e.shape.length,s=t.shape.length;if(o!==0&&(o<-n||o>n))throw new Error(`Expect batchDims in the range of [-${n}, ${n}], but got ${o}`);if(o<0&&(o+=n),o>s)throw new Error(`batchDims (${o}) must be less than rank(x) (
    ${s}).`);if(r<o)throw new Error(`batchDims (${o}) must be less than or equal to axis (${r}).`);for(let p=0;p<o;++p)if(t.shape[p]!==e.shape[p])throw new Error(`x.shape[${p}]: ${t.shape[p]} should be equal to indices.shape[${p}]: ${e.shape[p]}.`);let i=t.shape[r],a=[],l=1,u=1,c=1;for(let p=0;p<o;++p)a.push(t.shape[p]),l*=t.shape[p];for(let p=o;p<r;p++)a.push(t.shape[p]),u*=t.shape[p];for(let p=o;p<n;p++)a.push(e.shape[p]);for(let p=r+1;p<s;p++)a.push(t.shape[p]),c*=t.shape[p];return{batchSize:l,sliceSize:c,outerSize:u,dimSize:i,outputShape:a}}function sx(t){try{return t.map(e=>wr(e))}catch(e){throw new Error(`Failed to decode encoded string bytes into utf-8, error: ${e}`)}}function ix(t){return t.map(e=>xr(e))}var yn={};it(yn,{nonMaxSuppressionV3Impl:()=>ln,nonMaxSuppressionV4Impl:()=>un,nonMaxSuppressionV5Impl:()=>cn,whereImpl:()=>yu});qu();var Zt={},bn={alpha:!1,antialias:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1,depth:!1,stencil:!1,failIfMajorPerformanceCaveat:!0};function uc(t,e){Zt[t]=e}function Fe(t,e){if(!(t in Zt)||e!=null){let o=lx(t,e);if(o!==null)Zt[t]=o;else return console.log("Could not get context for WebGL version",t),null}let r=Zt[t];return r==null||r.isContextLost()?(delete Zt[t],Fe(t)):(r.disable(r.DEPTH_TEST),r.disable(r.STENCIL_TEST),r.disable(r.BLEND),r.disable(r.DITHER),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SAMPLE_COVERAGE),r.enable(r.SCISSOR_TEST),r.enable(r.CULL_FACE),r.cullFace(r.BACK),Zt[t])}function ax(t){if(!v().getBool("IS_SAFARI")&&typeof OffscreenCanvas<"u"&&t===2)return new OffscreenCanvas(300,150);if(typeof document<"u")return document.createElement("canvas");throw new Error("Cannot create a canvas in this context")}function lx(t,e){if(t!==1&&t!==2)throw new Error("Cannot get WebGL rendering context, WebGL is disabled.");let r=e??ax(t);return r.addEventListener("webglcontextlost",o=>{o.preventDefault(),delete Zt[t]},!1),v().getBool("SOFTWARE_WEBGL_ENABLED")&&(bn.failIfMajorPerformanceCaveat=!1),t===1?r.getContext("webgl",bn)||r.getContext("experimental-webgl",bn):r.getContext("webgl2",bn)}var Tt;(function(t){t[t.DENSE=0]="DENSE",t[t.SHARED_BATCH=1]="SHARED_BATCH"})(Tt||(Tt={}));var xe;(function(t){t[t.RENDER=0]="RENDER",t[t.UPLOAD=1]="UPLOAD",t[t.PIXELS=2]="PIXELS",t[t.DOWNLOAD=3]="DOWNLOAD"})(xe||(xe={}));var ue;(function(t){t[t.UNPACKED_FLOAT16=0]="UNPACKED_FLOAT16",t[t.UNPACKED_FLOAT32=1]="UNPACKED_FLOAT32",t[t.PACKED_4X1_UNSIGNED_BYTE=2]="PACKED_4X1_UNSIGNED_BYTE",t[t.PACKED_2X2_FLOAT32=3]="PACKED_2X2_FLOAT32",t[t.PACKED_2X2_FLOAT16=4]="PACKED_2X2_FLOAT16"})(ue||(ue={}));function Jt(t,e){return[e,t]}function cc(t,e){return t*e}function lo(t){let e=x.sizeFromShape(t),r=Math.ceil(e/4);return x.sizeToSquarishShape(r)}function nt(t,e){return[Math.max(1,Math.ceil(e/2)),Math.max(1,Math.ceil(t/2))]}function pc(t,e){let[r,o]=nt(t,e);return r*o*4}function uo(t,e){let r=t,o,n,s,i,a,l,u,c,p,f;return v().getNumber("WEBGL_VERSION")===2?(o=r.R32F,n=r.R16F,s=r.RGBA16F,i=r.RGBA32F,a=r.RED,u=4,c=1,p=r.HALF_FLOAT,f=r.FLOAT,l=r.RGBA8):(o=t.RGBA,n=t.RGBA,s=t.RGBA,i=r.RGBA,a=t.RGBA,u=4,c=4,p=e!=null?e.HALF_FLOAT_OES:null,f=t.FLOAT,l=t.RGBA),{internalFormatFloat:o,internalFormatHalfFloat:n,internalFormatPackedHalfFloat:s,internalFormatPackedFloat:i,textureFormatFloat:a,downloadTextureFormat:l,downloadUnpackNumChannels:u,defaultNumChannels:c,textureTypeHalfFloat:p,textureTypeFloat:f}}function D(t,e){let r=e();return v().getBool("DEBUG")&&ux(t),r}function ux(t){let e=t.getError();if(e!==t.NO_ERROR)throw new Error("WebGL Error: "+fx(t,e))}var cx=596e-10,px=65504;function fc(t){return!!(v().getBool("WEBGL_RENDER_FLOAT32_ENABLED")||t===0||cx<Math.abs(t)&&Math.abs(t)<px)}function fx(t,e){switch(e){case t.NO_ERROR:return"NO_ERROR";case t.INVALID_ENUM:return"INVALID_ENUM";case t.INVALID_VALUE:return"INVALID_VALUE";case t.INVALID_OPERATION:return"INVALID_OPERATION";case t.INVALID_FRAMEBUFFER_OPERATION:return"INVALID_FRAMEBUFFER_OPERATION";case t.OUT_OF_MEMORY:return"OUT_OF_MEMORY";case t.CONTEXT_LOST_WEBGL:return"CONTEXT_LOST_WEBGL";default:return`Unknown error code ${e}`}}function co(t,e){return mt(t,()=>t.getExtension(e),'Extension "'+e+'" not supported on this browser.')}function mc(t,e){let r=mt(t,()=>t.createShader(t.VERTEX_SHADER),"Unable to create vertex WebGLShader.");if(D(t,()=>t.shaderSource(r,e)),D(t,()=>t.compileShader(r)),t.getShaderParameter(r,t.COMPILE_STATUS)===!1)throw console.log(t.getShaderInfoLog(r)),new Error("Failed to compile vertex shader.");return r}function hc(t,e){let r=mt(t,()=>t.createShader(t.FRAGMENT_SHADER),"Unable to create fragment WebGLShader.");if(D(t,()=>t.shaderSource(r,e)),D(t,()=>t.compileShader(r)),v().get("ENGINE_COMPILE_ONLY"))return r;if(t.getShaderParameter(r,t.COMPILE_STATUS)===!1)throw hi(e,t.getShaderInfoLog(r)),new Error("Failed to compile fragment shader.");return r}var mx=/ERROR: [0-9]+:([0-9]+):/g;function hi(t,e){let r=mx.exec(e);if(r==null){console.log(`Couldn't parse line number in error: ${e}`),console.log(t);return}let o=+r[1],n=t.split(`
`),s=n.length.toString().length+2,i=n.map((p,f)=>x.rightPad((f+1).toString(),s)+p),a=0;for(let p=0;p<i.length;p++)a=Math.max(i[p].length,a);let l=i.slice(0,o-1),u=i.slice(o-1,o),c=i.slice(o);console.log(l.join(`
`)),console.log(e.split(`
`)[0]),console.log(`%c ${x.rightPad(u[0],a)}`,"border:1px solid red; background-color:#e3d2d2; color:#a61717"),console.log(c.join(`
`))}function dc(t){return mt(t,()=>t.createProgram(),"Unable to create WebGLProgram.")}function gc(t,e){if(D(t,()=>t.linkProgram(e)),!v().get("ENGINE_COMPILE_ONLY")&&t.getProgramParameter(e,t.LINK_STATUS)===!1)throw console.log(t.getProgramInfoLog(e)),new Error("Failed to link vertex and fragment shaders.")}function Tn(t,e){if(D(t,()=>t.validateProgram(e)),t.getProgramParameter(e,t.VALIDATE_STATUS)===!1)throw console.log(t.getProgramInfoLog(e)),new Error("Shader program validation failed.")}function xc(t,e){let r=mt(t,()=>t.createBuffer(),"Unable to create WebGLBuffer");return D(t,()=>t.bindBuffer(t.ARRAY_BUFFER,r)),D(t,()=>t.bufferData(t.ARRAY_BUFFER,e,t.STATIC_DRAW)),r}function wc(t,e){let r=mt(t,()=>t.createBuffer(),"Unable to create WebGLBuffer");return D(t,()=>t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,r)),D(t,()=>t.bufferData(t.ELEMENT_ARRAY_BUFFER,e,t.STATIC_DRAW)),r}function yc(t){return mt(t,()=>t.createTexture(),"Unable to create WebGLTexture.")}function bc(t,e){let r=v().getNumber("WEBGL_MAX_TEXTURE_SIZE");if(t<=0||e<=0){let o=`[${t}x${e}]`;throw new Error("Requested texture size "+o+" is invalid.")}if(t>r||e>r){let o=`[${t}x${e}]`,n=`[${r}x${r}]`;throw new Error("Requested texture size "+o+" greater than WebGL maximum on this browser / GPU "+n+".")}}function Ec(t){return mt(t,()=>t.createFramebuffer(),"Unable to create WebGLFramebuffer.")}function di(t,e,r,o,n,s,i){let a=t.getAttribLocation(e,r);return a===-1?!1:(D(t,()=>t.bindBuffer(t.ARRAY_BUFFER,o)),D(t,()=>t.vertexAttribPointer(a,n,t.FLOAT,!1,s,i)),D(t,()=>t.enableVertexAttribArray(a)),!0)}function hx(t,e,r){gx(t,r),D(t,()=>t.activeTexture(t.TEXTURE0+r)),D(t,()=>t.bindTexture(t.TEXTURE_2D,e))}function Tc(t,e,r){return mt(t,()=>t.getUniformLocation(e,r),'uniform "'+r+'" not present in program.')}function Sc(t,e,r){return t.getUniformLocation(e,r)}function vc(t,e,r,o){D(t,()=>hx(t,e,o)),D(t,()=>t.uniform1i(r,o))}function Sn(t,e,r){D(t,()=>t.bindFramebuffer(t.FRAMEBUFFER,r)),D(t,()=>t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,e,0))}function gi(t,e){D(t,()=>t.bindFramebuffer(t.FRAMEBUFFER,e)),D(t,()=>t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,null,0))}function po(t){let e=t.checkFramebufferStatus(t.FRAMEBUFFER);if(e!==t.FRAMEBUFFER_COMPLETE)throw new Error("Error binding framebuffer: "+dx(t,e))}function dx(t,e){switch(e){case t.FRAMEBUFFER_INCOMPLETE_ATTACHMENT:return"FRAMEBUFFER_INCOMPLETE_ATTACHMENT";case t.FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT:return"FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT";case t.FRAMEBUFFER_INCOMPLETE_DIMENSIONS:return"FRAMEBUFFER_INCOMPLETE_DIMENSIONS";case t.FRAMEBUFFER_UNSUPPORTED:return"FRAMEBUFFER_UNSUPPORTED";default:return`unknown error ${e}`}}function mt(t,e,r){let o=D(t,()=>e());if(o==null)throw new Error(r);return o}function gx(t,e){let r=t.MAX_COMBINED_TEXTURE_IMAGE_UNITS-1,o=e+t.TEXTURE0;if(o<t.TEXTURE0||o>r){let n=`[gl.TEXTURE0, gl.TEXTURE${r}]`;throw new Error(`textureUnit must be in ${n}.`)}}function St(t,e=2){return x.sizeFromShape(t.slice(0,t.length-e))}function vt(t){if(t.length===0)throw Error("Cannot get rows and columns of an empty shape array.");return[t.length>1?t[t.length-2]:1,t[t.length-1]]}function fo(t){let e=[1,1,1];return t.length===0||t.length===1&&t[0]===1||(e=[St(t),...vt(t)]),e}function Ic(t,e=!1){let r=v().getNumber("WEBGL_MAX_TEXTURE_SIZE"),o=v().getNumber("WEBGL_MAX_SIZE_FOR_NARROW_TEXTURE");o===1/0&&v().getBool("WEBGL_AUTO_SQUARIFY_NARROW_TEXTURE_SHAPE")&&(o=r/2),e&&(r=r*2,o=o*2,t=t.map((a,l)=>l>=t.length-2?x.nearestLargerEven(t[l]):t[l]),t.length===1&&(t=[2,t[0]])),t.length!==2&&(t=x.squeezeShape(t).newShape);let n=x.sizeFromShape(t),s=null;t.length<=1&&n<=r?s=[1,n]:t.length===2&&t[0]<=r&&t[1]<=r?s=t:t.length===3&&t[0]*t[1]<=r&&t[2]<=r?s=[t[0]*t[1],t[2]]:t.length===3&&t[0]<=r&&t[1]*t[2]<=r?s=[t[0],t[1]*t[2]]:t.length===4&&t[0]*t[1]*t[2]<=r&&t[3]<=r?s=[t[0]*t[1]*t[2],t[3]]:t.length===4&&t[0]<=r&&t[1]*t[2]*t[3]<=r&&(s=[t[0],t[1]*t[2]*t[3]]);let i=s!=null&&Math.max(...s)>o&&Math.min(...s)<=(e?2:1)&&Math.min(...s)>0;if(s==null||i)if(e){let a=St(t),l=2,u=2;t.length&&([l,u]=vt(t)),n=a*(l/2)*(u/2),s=x.sizeToSquarishShape(n).map(c=>c*2)}else s=x.sizeToSquarishShape(n);return s}function En(t){return t%2===0}function Qt(t,e){if(t=t.slice(-2),e=e.slice(-2),x.arraysEqual(t,e)||!t.length||!e.length||t[0]===0||t[1]===0||e[0]===0||e[1]===0)return!0;if(t.length!==e.length){let r=t[t.length-1],o=e[e.length-1];if(r===o||En(r)&&En(o)&&(t[0]===1||e[0]===1))return!0}return t[1]===e[1]&&En(t[0])&&En(e[0])}var pi,fi;function Cc(t){if(pi==null){let e=Fe(t);pi=e.getParameter(e.MAX_TEXTURE_SIZE)}return pi}function $c(t){if(fi==null){let e=Fe(t);fi=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS)}return Math.min(16,fi)}function Rc(t){if(t===0)return 0;let e,r=Fe(t);return De(r,"EXT_disjoint_timer_query_webgl2")&&t===2?e=2:De(r,"EXT_disjoint_timer_query")?e=1:e=0,e}function De(t,e){return t.getExtension(e)!=null}function xi(t){try{if(Fe(t)!=null)return!0}catch(e){return console.log("Error when getting WebGL context: ",e),!1}return!1}function Ac(t){if(t===0)return!1;let e=Fe(t);if(t===1){if(!De(e,"OES_texture_float"))return!1}else if(!De(e,"EXT_color_buffer_float"))return!1;return mi(e)}function Fc(t){if(t===0)return!1;let e=Fe(t);if(t===1){if(!De(e,"OES_texture_float")||!De(e,"WEBGL_color_buffer_float"))return!1}else{if(De(e,"EXT_color_buffer_float"))return mi(e);let o="EXT_color_buffer_half_float";if(De(e,o)){let n=e.getExtension(o);return xx(e,n)}return!1}return mi(e)}function mi(t){let e=uo(t),r=t.createTexture();t.bindTexture(t.TEXTURE_2D,r),t.texImage2D(t.TEXTURE_2D,0,e.internalFormatFloat,1,1,0,e.textureFormatFloat,e.textureTypeFloat,null);let s=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,s),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,r,0);let i=t.checkFramebufferStatus(t.FRAMEBUFFER)===t.FRAMEBUFFER_COMPLETE;return t.bindTexture(t.TEXTURE_2D,null),t.bindFramebuffer(t.FRAMEBUFFER,null),t.deleteTexture(r),t.deleteFramebuffer(s),i}function xx(t,e){let r=uo(t,e),o=t.createTexture();t.bindTexture(t.TEXTURE_2D,o),t.texImage2D(t.TEXTURE_2D,0,r.internalFormatHalfFloat,1,1,0,r.textureFormatFloat,r.textureTypeHalfFloat,null);let i=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,i),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,o,0);let a=t.checkFramebufferStatus(t.FRAMEBUFFER)===t.FRAMEBUFFER_COMPLETE;return t.bindTexture(t.TEXTURE_2D,null),t.bindFramebuffer(t.FRAMEBUFFER,null),t.deleteTexture(o),t.deleteFramebuffer(i),a}function _c(t){return t!==2?!1:Fe(t).fenceSync!=null}var M=v();M.registerFlag("HAS_WEBGL",()=>M.getNumber("WEBGL_VERSION")>0);M.registerFlag("WEBGL_VERSION",()=>xi(2)?2:xi(1)?1:0);M.registerFlag("WEBGL_CHECK_NUMERICAL_PROBLEMS",()=>!1);M.registerFlag("WEBGL_BUFFER_SUPPORTED",()=>M.get("WEBGL_VERSION")===2);M.registerFlag("WEBGL_CPU_FORWARD",()=>!0);M.registerFlag("WEBGL_FORCE_F16_TEXTURES",()=>!1);M.registerFlag("WEBGL_PACK",()=>M.getBool("HAS_WEBGL"));M.registerFlag("WEBGL_PACK_NORMALIZATION",()=>M.getBool("WEBGL_PACK"));M.registerFlag("WEBGL_PACK_CLIP",()=>M.getBool("WEBGL_PACK"));M.registerFlag("WEBGL_PACK_DEPTHWISECONV",()=>M.getBool("WEBGL_PACK"));M.registerFlag("WEBGL_PACK_BINARY_OPERATIONS",()=>M.getBool("WEBGL_PACK"));M.registerFlag("WEBGL_PACK_UNARY_OPERATIONS",()=>M.getBool("WEBGL_PACK"));M.registerFlag("WEBGL_PACK_ARRAY_OPERATIONS",()=>M.getBool("WEBGL_PACK"));M.registerFlag("WEBGL_PACK_IMAGE_OPERATIONS",()=>M.getBool("WEBGL_PACK"));M.registerFlag("WEBGL_PACK_REDUCE",()=>M.getBool("WEBGL_PACK"));M.registerFlag("WEBGL_LAZILY_UNPACK",()=>M.getBool("WEBGL_PACK"));M.registerFlag("WEBGL_CONV_IM2COL",()=>M.getBool("WEBGL_PACK"));M.registerFlag("WEBGL_PACK_CONV2DTRANSPOSE",()=>M.getBool("WEBGL_PACK"));M.registerFlag("WEBGL_MAX_TEXTURE_SIZE",()=>Cc(M.getNumber("WEBGL_VERSION")));M.registerFlag("WEBGL_MAX_TEXTURES_IN_SHADER",()=>$c(M.getNumber("WEBGL_VERSION")));M.registerFlag("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION",()=>{let t=M.getNumber("WEBGL_VERSION");return t===0?0:Rc(t)});M.registerFlag("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE",()=>M.getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")>0&&!Er.isMobile());M.registerFlag("WEBGL_RENDER_FLOAT32_CAPABLE",()=>Ac(M.getNumber("WEBGL_VERSION")));M.registerFlag("WEBGL_RENDER_FLOAT32_ENABLED",()=>M.getBool("WEBGL_FORCE_F16_TEXTURES")?!1:M.getBool("WEBGL_RENDER_FLOAT32_CAPABLE"));M.registerFlag("WEBGL_DOWNLOAD_FLOAT_ENABLED",()=>Fc(M.getNumber("WEBGL_VERSION")));M.registerFlag("WEBGL_FENCE_API_ENABLED",()=>_c(M.getNumber("WEBGL_VERSION")));M.registerFlag("WEBGL_SIZE_UPLOAD_UNIFORM",()=>M.getBool("WEBGL_RENDER_FLOAT32_ENABLED")?4:0);M.registerFlag("WEBGL_DELETE_TEXTURE_THRESHOLD",()=>-1,t=>{if(typeof t!="number")throw new Error(`WEBGL_DELETE_TEXTURE_THRESHOLD must be a number but got ${t}.`);if(t<0&&t!==-1)throw new Error(`WEBGL_DELETE_TEXTURE_THRESHOLD must be -1 (indicating never delete) or at least 0, but got ${t}.`)});M.registerFlag("WEBGL_FLUSH_THRESHOLD",()=>Er.isMobile()?1:-1,t=>{if(typeof t!="number")throw new Error(`WEBGL_FLUSH_THRESHOLD must be a number but got ${t}.`);if(t<0&&t!==-1)throw new Error(`WEBGL_FLUSH_THRESHOLD must be -1 (indicating never manual flush) or at least 0, but got ${t}.`)});M.registerFlag("CPU_HANDOFF_SIZE_THRESHOLD",()=>128);M.registerFlag("WEBGL_USE_SHAPES_UNIFORMS",()=>!1);M.registerFlag("TOPK_LAST_DIM_CPU_HANDOFF_SIZE_THRESHOLD",()=>1e5);M.registerFlag("TOPK_K_CPU_HANDOFF_THRESHOLD",()=>128);M.registerFlag("WEBGL_EXP_CONV",()=>!1);M.registerFlag("SOFTWARE_WEBGL_ENABLED",()=>M.getBool("IS_TEST"));M.registerFlag("WEBGL_MAX_SIZE_FOR_NARROW_TEXTURE",()=>1/0);M.registerFlag("WEBGL_AUTO_SQUARIFY_NARROW_TEXTURE_SHAPE",()=>!1);M.registerFlag("WEBGL2_ISNAN_CUSTOM",()=>!1);M.registerFlag("ENGINE_COMPILE_ONLY",()=>!1);function re(){let t,e,r,o,n,s,i,a,l,u;return v().getNumber("WEBGL_VERSION")===2?(t="#version 300 es",e="in",r="out",o="in",n="texture",s="outputColor",i="out vec4 outputColor;",a=v().getBool("WEBGL2_ISNAN_CUSTOM")?`
      bool isnan_custom(float val) {
        uint floatToUint = floatBitsToUint(val);
        return (floatToUint & 0x7fffffffu) > 0x7f800000u;
      }

      bvec4 isnan_custom(vec4 val) {
        return bvec4(isnan_custom(val.x),
          isnan_custom(val.y), isnan_custom(val.z), isnan_custom(val.w));
      }

      #define isnan(value) isnan_custom(value)
    `:"",l="",u=`
      #define round(value) newRound(value)
      int newRound(float value) {
        return int(floor(value + 0.5));
      }

      ivec4 newRound(vec4 value) {
        return ivec4(floor(value + vec4(0.5)));
      }
    `):(t="",e="attribute",r="varying",o="varying",n="texture2D",s="gl_FragColor",i="",a=`
      #define isnan(value) isnan_custom(value)
      bool isnan_custom(float val) {
        return (val > 0. || val < 1. || val == 0.) ? false : true;
      }
      bvec4 isnan_custom(vec4 val) {
        return bvec4(isnan(val.x), isnan(val.y), isnan(val.z), isnan(val.w));
      }
    `,l=`
      uniform float INFINITY;

      bool isinf(float val) {
        return abs(val) == INFINITY;
      }
      bvec4 isinf(vec4 val) {
        return equal(abs(val), vec4(INFINITY));
      }
    `,u=`
      int round(float value) {
        return int(floor(value + 0.5));
      }

      ivec4 round(vec4 value) {
        return ivec4(floor(value + vec4(0.5)));
      }
    `),{version:t,attribute:e,varyingVs:r,varyingFs:o,texture2D:n,output:s,defineOutput:i,defineSpecialNaN:a,defineSpecialInf:l,defineRound:u}}function je(t,e,r="index"){let o=x.computeStrides(e);return o.map((n,s)=>{let i=`int ${t[s]} = ${r} / ${n}`,a=s===o.length-1?`int ${t[s+1]} = ${r} - ${t[s]} * ${n}`:`index -= ${t[s]} * ${n}`;return`${i}; ${a};`}).join("")}function er(t,e,r="index"){let o=x.computeStrides(e);return o.map((n,s)=>{let i=`int ${t[s]} = ${r} / outShapeStrides[${s}]`,a=s===o.length-1?`int ${t[s+1]} = ${r} - ${t[s]} * outShapeStrides[${s}]`:`index -= ${t[s]} * outShapeStrides[${s}]`;return`${i}; ${a};`}).join("")}function wx(t,e){let r=t.length,o=t.map(s=>`${e}[${s}]`),n=new Array(r-1);n[r-2]=o[r-1];for(let s=r-3;s>=0;--s)n[s]=`(${n[s+1]} * ${o[s+1]})`;return n}function Nc(t,e,r="index"){let o=t.map((s,i)=>i),n=wx(o,e);return n.map((s,i)=>{let a=`int ${t[i]} = ${r} / ${n[i]}`,l=i===n.length-1?`int ${t[i+1]} = ${r} - ${t[i]} * ${n[i]}`:`index -= ${t[i]} * ${n[i]}`;return`${a}; ${l};`}).join("")}function Rr(t){let e=x.computeStrides(t).map(r=>r.toString());return`
  int getFlatIndex(ivec3 coords) {
    return coords.x * ${e[0]} + coords.y * ${e[1]} + coords.z;
  }
`}function Ar(){return`
  int getFlatIndex(ivec3 coords) {
    return coords.x * outShapeStrides[0] + coords.y * outShapeStrides[1] + coords.z;
  }
`}var In=`
  const float FLOAT_MAX = 1.70141184e38;
  const float FLOAT_MIN = 1.17549435e-38;

  lowp vec4 encode_float(highp float v) {
    if (isnan(v)) {
      return vec4(255, 255, 255, 255);
    }

    highp float av = abs(v);

    if(av < FLOAT_MIN) {
      return vec4(0.0, 0.0, 0.0, 0.0);
    } else if(v > FLOAT_MAX) {
      return vec4(0.0, 0.0, 128.0, 127.0) / 255.0;
    } else if(v < -FLOAT_MAX) {
      return vec4(0.0, 0.0,  128.0, 255.0) / 255.0;
    }

    highp vec4 c = vec4(0,0,0,0);

    highp float e = floor(log2(av));
    highp float m = exp2(fract(log2(av))) - 1.0;

    c[2] = floor(128.0 * m);
    m -= c[2] / 128.0;
    c[1] = floor(32768.0 * m);
    m -= c[1] / 32768.0;
    c[0] = floor(8388608.0 * m);

    highp float ebias = e + 127.0;
    c[3] = floor(ebias / 2.0);
    ebias -= c[3] * 2.0;
    c[2] += floor(ebias) * 128.0;

    c[3] += 128.0 * step(0.0, -v);

    return c / 255.0;
  }
`;var{getBroadcastDims:kc}=F;function Dc(t,e,r){let o=[];if(t.forEach(m=>{let h=x.sizeFromShape(m.shapeInfo.logicalShape);if(m.shapeInfo.isUniform?o.push(`uniform float ${m.name}${h>1?`[${h}]`:""};`):(o.push(`uniform sampler2D ${m.name};`),o.push(`uniform int offset${m.name};`)),r.enableShapeUniforms){let{uniformShape:y}=Cn(r.packedInputs,m.shapeInfo.logicalShape,m.shapeInfo.texShape);switch(y.length){case 1:o.push(`uniform int ${m.name}Shape;`);break;case 2:o.push(`uniform ivec2 ${m.name}Shape;`);break;case 3:o.push(`uniform ivec3 ${m.name}Shape;`);break;case 4:o.push(`uniform ivec4 ${m.name}Shape;`);break;default:break}o.push(`uniform ivec2 ${m.name}TexShape;`)}}),r.enableShapeUniforms){switch(e.logicalShape.length){case 1:o.push("uniform int outShape;");break;case 2:o.push("uniform ivec2 outShape;"),o.push("uniform int outShapeStrides;");break;case 3:o.push("uniform ivec3 outShape;"),o.push("uniform ivec2 outShapeStrides;");break;case 4:o.push("uniform ivec4 outShape;"),o.push("uniform ivec3 outShapeStrides;");break;default:break}o.push("uniform ivec2 outTexShape;")}r.customUniforms&&r.customUniforms.forEach(m=>{o.push(`uniform ${m.type} ${m.name}${m.arrayIndex?`[${m.arrayIndex}]`:""};`)});let n=o.join(`
`),s=t.map(m=>yx(m,e,r.packedInputs,r.enableShapeUniforms)).join(`
`),i=e.texShape,a=re(),l=Tx(a),u,c,p=Ix(a);return e.isPacked?(u=bx(e.logicalShape,i,r.enableShapeUniforms),c=vx(a)):(u=Ex(e.logicalShape,i,r.enableShapeUniforms),c=Sx(a)),r.packedInputs&&(p+=Ax),[p,l,c,n,u,s,r.userCode].join(`
`)}function _r(t,e=!1){let r=t.shapeInfo.logicalShape;switch(r.length){case 0:return Gx(t,e);case 1:return Vx(t,e);case 2:return qx(t,e);case 3:return Kx(t,e);case 4:return jx(t,e);case 5:return Yx(t);case 6:return Zx(t);default:throw new Error(`${r.length}-D input sampling is not yet supported`)}}function Oc(t,e){switch(t.shapeInfo.logicalShape.length){case 0:return Ux(t);case 1:return Wx(t,e);case 2:return zx(t,e);case 3:return Hx(t,e);default:return Xx(t,e)}}function yx(t,e,r=!1,o){let n="";r?n+=Oc(t,o):n+=_r(t,o);let s=t.shapeInfo.logicalShape,i=e.logicalShape;return s.length<=i.length&&(r?n+=Jx(t,e):n+=Qx(t,e)),n}function bx(t,e,r){switch(t.length){case 0:return Bc();case 1:return Fx(t,e,r);case 2:return Px(t,e,r);case 3:return Nx(t,e,r);default:return Dx(t,e,r)}}function Ex(t,e,r){switch(t.length){case 0:return Bc();case 1:return _x(t,e,r);case 2:return Lx(t,e,r);case 3:return kx(t,e,r);case 4:return Ox(t,e,r);case 5:return Bx(t,e);case 6:return Mx(t,e);default:throw new Error(`${t.length}-D output sampling is not yet supported`)}}function Tx(t){return`
    float sampleTexture(sampler2D textureSampler, vec2 uv) {
      return ${t.texture2D}(textureSampler, uv).r;
    }
  `}function Sx(t){return`
    void setOutput(float val) {
      ${t.output} = vec4(val, 0, 0, 0);
    }
  `}function vx(t){return`
    void setOutput(vec4 val) {
      ${t.output} = val;
    }
  `}function Ix(t){return`${t.version}
    precision highp float;
    precision highp int;
    precision highp sampler2D;
    ${t.varyingFs} vec2 resultUV;
    ${t.defineOutput}
    const vec2 halfCR = vec2(0.5, 0.5);

    struct ivec5
    {
      int x;
      int y;
      int z;
      int w;
      int u;
    };

    struct ivec6
    {
      int x;
      int y;
      int z;
      int w;
      int u;
      int v;
    };

    uniform float NAN;
    ${t.defineSpecialNaN}
    ${t.defineSpecialInf}
    ${t.defineRound}

    int imod(int x, int y) {
      return x - y * (x / y);
    }

    int idiv(int a, int b, float sign) {
      int res = a / b;
      int mod = imod(a, b);
      if (sign < 0. && mod != 0) {
        res -= 1;
      }
      return res;
    }

    //Based on the work of Dave Hoskins
    //https://www.shadertoy.com/view/4djSRW
    #define HASHSCALE1 443.8975
    float random(float seed){
      vec2 p = resultUV * seed;
      vec3 p3  = fract(vec3(p.xyx) * HASHSCALE1);
      p3 += dot(p3, p3.yzx + 19.19);
      return fract((p3.x + p3.y) * p3.z);
    }

    ${Cx}
    ${$x}
    ${Rx}
  `}var Cx=`
vec2 uvFromFlat(int texNumR, int texNumC, int index) {
  int texR = index / texNumC;
  int texC = index - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
vec2 packedUVfrom1D(int texNumR, int texNumC, int index) {
  int texelIndex = index / 2;
  int texR = texelIndex / texNumC;
  int texC = texelIndex - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,$x=`
vec2 packedUVfrom2D(int texelsInLogicalRow, int texNumR,
  int texNumC, int row, int col) {
  int texelIndex = (row / 2) * texelsInLogicalRow + (col / 2);
  int texR = texelIndex / texNumC;
  int texC = texelIndex - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,Rx=`
vec2 packedUVfrom3D(int texNumR, int texNumC,
    int texelsInBatch, int texelsInLogicalRow, int b,
    int row, int col) {
  int index = b * texelsInBatch + (row / 2) * texelsInLogicalRow + (col / 2);
  int texR = index / texNumC;
  int texC = index - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,Ax=`
  float getChannel(vec4 frag, vec2 innerDims) {
    vec2 modCoord = mod(innerDims, 2.);
    return modCoord.x == 0. ?
      (modCoord.y == 0. ? frag.r : frag.g) :
      (modCoord.y == 0. ? frag.b : frag.a);
  }
  float getChannel(vec4 frag, int dim) {
    float modCoord = mod(float(dim), 2.);
    return modCoord == 0. ? frag.r : frag.g;
  }
`;function Bc(){return`
    int getOutputCoords() {
      return 0;
    }
  `}function Fx(t,e,r){let o=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)];return o[0]===1?r?`
      int getOutputCoords() {
        return 2 * int(resultUV.x * ceil(float(outTexShape[1]) / 2.0));
      }
    `:`
      int getOutputCoords() {
        return 2 * int(resultUV.x * ${o[1]}.0);
      }
    `:o[1]===1?r?`
      int getOutputCoords() {
        return 2 * int(resultUV.y * ceil(float(outTexShape[0]) / 2.0));
      }
    `:`
      int getOutputCoords() {
        return 2 * int(resultUV.y * ${o[0]}.0);
      }
    `:r?`
    int getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      return 2 * (resTexRC.x * packedTexShape[1] + resTexRC.y);
    }
  `:`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${o[0]}, ${o[1]}));
      return 2 * (resTexRC.x * ${o[1]} + resTexRC.y);
    }
  `}function _x(t,e,r){return e[0]===1?r?`
      int getOutputCoords() {
        return int(resultUV.x * float(outTexShape[1]));
      }
    `:`
      int getOutputCoords() {
        return int(resultUV.x * ${e[1]}.0);
      }
    `:e[1]===1?r?`
      int getOutputCoords() {
        return int(resultUV.y * float(outTexShape[0]));
      }
    `:`
      int getOutputCoords() {
        return int(resultUV.y * ${e[0]}.0);
      }
    `:r?`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(outTexShape[0], outTexShape[1]));
      return resTexRC.x * outTexShape[1] + resTexRC.y;
    }
  `:`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${e[0]}, ${e[1]}));
      return resTexRC.x * ${e[1]} + resTexRC.y;
    }
  `}function Nx(t,e,r){if(r)return`
    ivec3 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      int texelsInLogicalRow = int(ceil(float(outShape[2]) / 2.0));
      int texelsInBatch = texelsInLogicalRow * int(ceil(float(outShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;

      int b = index / texelsInBatch;
      index -= b * texelsInBatch;

      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec3(b, r, c);
    }
  `;let o=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)],n=Math.ceil(t[2]/2),s=n*Math.ceil(t[1]/2);return`
    ivec3 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${o[0]}, ${o[1]}));
      int index = resTexRC.x * ${o[1]} + resTexRC.y;

      int b = index / ${s};
      index -= b * ${s};

      int r = 2 * (index / ${n});
      int c = imod(index, ${n}) * 2;

      return ivec3(b, r, c);
    }
  `}function kx(t,e,r){if(r)return`
  ivec3 getOutputCoords() {
    ivec2 resTexRC = ivec2(resultUV.yx *
                           vec2(outTexShape[0], outTexShape[1]));
    int index = resTexRC.x * outTexShape[1] + resTexRC.y;
    ${er(["r","c","d"],t)}
    return ivec3(r, c, d);
  }
`;let o=je(["r","c","d"],t);return`
    ivec3 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;
      ${o}
      return ivec3(r, c, d);
    }
  `}function Dx(t,e,r){if(r)return`
    ivec4 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;

      int texelsInLogicalRow = int(ceil(float(outShape[3]) / 2.0));
      int texelsInBatch = texelsInLogicalRow * int(ceil(float(outShape[2]) / 2.0));
      int texelsInBatchN = texelsInBatch * outShape[1];

      int b2 = index / texelsInBatchN;
      index -= b2 * texelsInBatchN;

      int b = index / texelsInBatch;
      index -= b * texelsInBatch;

      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec4(b2, b, r, c);
    }
  `;let o=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)],n=Math.ceil(t[t.length-1]/2),s=n*Math.ceil(t[t.length-2]/2),i=s,a="",l="b, r, c";for(let u=2;u<t.length-1;u++)i*=t[t.length-u-1],a=`
      int b${u} = index / ${i};
      index -= b${u} * ${i};
    `+a,l=`b${u}, `+l;return`
    ivec${t.length} getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${o[0]}, ${o[1]}));
      int index = resTexRC.x * ${o[1]} + resTexRC.y;

      ${a}

      int b = index / ${s};
      index -= b * ${s};

      int r = 2 * (index / ${n});
      int c = imod(index, ${n}) * 2;

      return ivec${t.length}(${l});
    }
  `}function Ox(t,e,r){if(r)return`
    ivec4 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(outTexShape[0], outTexShape[1]));
      int index = resTexRC.x * outTexShape[1] + resTexRC.y;
      ${er(["r","c","d","d2"],t)}
      return ivec4(r, c, d, d2);
    }
  `;let o=je(["r","c","d","d2"],t);return`
    ivec4 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;
      ${o}
      return ivec4(r, c, d, d2);
    }
  `}function Bx(t,e){let r=je(["r","c","d","d2","d3"],t);return`
    ivec5 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx * vec2(${e[0]},
                             ${e[1]}));

      int index = resTexRC.x * ${e[1]} + resTexRC.y;

      ${r}

      ivec5 outShape = ivec5(r, c, d, d2, d3);
      return outShape;
    }
  `}function Mx(t,e){let r=je(["r","c","d","d2","d3","d4"],t);return`
    ivec6 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;

      ${r}

      ivec6 result = ivec6(r, c, d, d2, d3, d4);
      return result;
    }
  `}function Px(t,e,r){let o=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)];if(x.arraysEqual(t,e))return r?`
      ivec2 getOutputCoords() {
        ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
        return 2 * ivec2(resultUV.yx * vec2(packedTexShape[0], packedTexShape[1]));
      }
    `:`
      ivec2 getOutputCoords() {
        return 2 * ivec2(resultUV.yx * vec2(${o[0]}, ${o[1]}));
      }
    `;let n=Math.ceil(t[1]/2);return r?`
    ivec2 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      int texelsInLogicalRow = int(ceil(float(outShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));

      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;
      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec2(r, c);
    }
  `:`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${o[0]}, ${o[1]}));

      int index = resTexRC.x * ${o[1]} + resTexRC.y;
      int r = 2 * (index / ${n});
      int c = imod(index, ${n}) * 2;

      return ivec2(r, c);
    }
  `}function Lx(t,e,r){return x.arraysEqual(t,e)?r?`
      ivec2 getOutputCoords() {
        return ivec2(resultUV.yx * vec2(outTexShape[0], outTexShape[1]));
      }
    `:`
      ivec2 getOutputCoords() {
        return ivec2(resultUV.yx * vec2(${e[0]}, ${e[1]}));
      }
    `:t[1]===1?r?`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(outTexShape[0], outTexShape[1]));
        int index = resTexRC.x * outTexShape[1] + resTexRC.y;
        return ivec2(index, 0);
      }
    `:`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(${e[0]}, ${e[1]}));
        int index = resTexRC.x * ${e[1]} + resTexRC.y;
        return ivec2(index, 0);
      }
    `:t[0]===1?r?`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(outTexShape[0], outTexShape[1]));
        int index = resTexRC.x * outTexShape[1] + resTexRC.y;
        return ivec2(0, index);
      }
    `:`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(${e[0]}, ${e[1]}));
        int index = resTexRC.x * ${e[1]} + resTexRC.y;
        return ivec2(0, index);
      }
    `:r?`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(outTexShape[0], outTexShape[1]));
      int index = resTexRC.x * outTexShape[1] + resTexRC.y;
      int r = index / outShape[1];
      int c = index - r * outShape[1];
      return ivec2(r, c);
    }
  `:`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;
      int r = index / ${t[1]};
      int c = index - r * ${t[1]};
      return ivec2(r, c);
    }
  `}function tr(t){return`offset${t}`}function Ux(t){let e=t.name,r="get"+e.charAt(0).toUpperCase()+e.slice(1),o=re();return`
    vec4 ${r}() {
      return ${o.texture2D}(${e}, halfCR);
    }
  `}function Gx(t,e){let r=t.name,o="get"+r.charAt(0).toUpperCase()+r.slice(1);if(t.shapeInfo.isUniform)return`float ${o}() {return ${r};}`;let[n,s]=t.shapeInfo.texShape;if(n===1&&s===1)return`
      float ${o}() {
        return sampleTexture(${r}, halfCR);
      }
    `;let i=tr(r);if(e)return`
    float ${o}() {
      vec2 uv = uvFromFlat(${r}TexShape[0], ${r}TexShape[1], ${i});
      return sampleTexture(${r}, uv);
    }
  `;let[a,l]=t.shapeInfo.texShape;return`
    float ${o}() {
      vec2 uv = uvFromFlat(${a}, ${l}, ${i});
      return sampleTexture(${r}, uv);
    }
  `}function Wx(t,e){let r=t.name,o="get"+r.charAt(0).toUpperCase()+r.slice(1),n=t.shapeInfo.texShape,s=re();if(e)return`
    vec4 ${o}(int index) {
      ivec2 packedTexShape = ivec2(ceil(float(${r}TexShape[0]) / 2.0), ceil(float(${r}TexShape[1]) / 2.0));
      vec2 uv = packedUVfrom1D(
        packedTexShape[0], packedTexShape[1], index);
      return ${s.texture2D}(${r}, uv);
    }
  `;let i=[Math.ceil(n[0]/2),Math.ceil(n[1]/2)];return`
    vec4 ${o}(int index) {
      vec2 uv = packedUVfrom1D(
        ${i[0]}, ${i[1]}, index);
      return ${s.texture2D}(${r}, uv);
    }
  `}function Vx(t,e){let r=t.name,o="get"+r.charAt(0).toUpperCase()+r.slice(1);if(t.shapeInfo.isUniform)return`
      float ${o}(int index) {
        ${Nr(t)}
      }
    `;let n=t.shapeInfo.texShape,s=n[0],i=n[1];if(i===1&&s===1)return`
      float ${o}(int index) {
        return sampleTexture(${r}, halfCR);
      }
    `;let a=tr(r);return i===1?e?`
      float ${o}(int index) {
        vec2 uv = vec2(0.5, (float(index + ${a}) + 0.5) / float(${r}TexShape[0]));
        return sampleTexture(${r}, uv);
      }
    `:`
      float ${o}(int index) {
        vec2 uv = vec2(0.5, (float(index + ${a}) + 0.5) / ${s}.0);
        return sampleTexture(${r}, uv);
      }
    `:s===1?e?`
      float ${o}(int index) {
        vec2 uv = vec2((float(index + ${a}) + 0.5) / float(${r}TexShape[1]), 0.5);
        return sampleTexture(${r}, uv);
      }
    `:`
      float ${o}(int index) {
        vec2 uv = vec2((float(index + ${a}) + 0.5) / ${i}.0, 0.5);
        return sampleTexture(${r}, uv);
      }
    `:e?`
    float ${o}(int index) {
      vec2 uv = uvFromFlat(${r}TexShape[0], ${r}TexShape[1], index + ${a});
      return sampleTexture(${r}, uv);
    }
  `:`
    float ${o}(int index) {
      vec2 uv = uvFromFlat(${s}, ${i}, index + ${a});
      return sampleTexture(${r}, uv);
    }
  `}function zx(t,e){let r=t.shapeInfo.logicalShape,o=t.name,n="get"+o.charAt(0).toUpperCase()+o.slice(1),s=t.shapeInfo.texShape,i=s[0],a=s[1],l=re();if(s!=null&&x.arraysEqual(r,s))return e?`
      vec4 ${n}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${o}TexShape[1], ${o}TexShape[0]);

        return ${l.texture2D}(${o}, uv);
      }
    `:`
      vec4 ${n}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${a}.0, ${i}.0);

        return ${l.texture2D}(${o}, uv);
      }
    `;if(e)return`
    vec4 ${n}(int row, int col) {
      ivec2 packedTexShape = ivec2(ceil(float(${o}TexShape[0]) / 2.0), ceil(float(${o}TexShape[1]) / 2.0));
      int valuesPerRow = int(ceil(float(${o}Shape[1]) / 2.0));
      vec2 uv = packedUVfrom2D(valuesPerRow, packedTexShape[0], packedTexShape[1], row, col);
      return ${l.texture2D}(${o}, uv);
    }
  `;let u=[Math.ceil(s[0]/2),Math.ceil(s[1]/2)],c=Math.ceil(r[1]/2);return`
    vec4 ${n}(int row, int col) {
      vec2 uv = packedUVfrom2D(${c}, ${u[0]}, ${u[1]}, row, col);
      return ${l.texture2D}(${o}, uv);
    }
  `}function qx(t,e){let r=t.shapeInfo.logicalShape,o=t.name,n="get"+o.charAt(0).toUpperCase()+o.slice(1),s=t.shapeInfo.texShape;if(s!=null&&x.arraysEqual(r,s)){if(e)return`
      float ${n}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${o}TexShape[1], ${o}TexShape[0]);
        return sampleTexture(${o}, uv);
      }
    `;let f=s[0],m=s[1];return`
    float ${n}(int row, int col) {
      vec2 uv = (vec2(col, row) + halfCR) / vec2(${m}.0, ${f}.0);
      return sampleTexture(${o}, uv);
    }
  `}let{newShape:i,keptDims:a}=x.squeezeShape(r),l=i;if(l.length<r.length){let f=kr(t,l),m=["row","col"];return`
      ${_r(f,e)}
      float ${n}(int row, int col) {
        return ${n}(${Dr(m,a)});
      }
    `}if(t.shapeInfo.isUniform)return`
      float ${n}(int row, int col) {
        int index = round(dot(vec2(row, col), vec2(${r[1]}, 1)));
        ${Nr(t)}
      }
    `;let u=s[0],c=s[1],p=tr(o);return c===1?e?`
      float ${n}(int row, int col) {
        float index = dot(vec3(row, col, ${p}), vec3(${o}Shape[1], 1, 1));
        vec2 uv = vec2(0.5, (index + 0.5) / float(${o}TexShape[0]));
        return sampleTexture(${o}, uv);
      }
    `:`
    float ${n}(int row, int col) {
      float index = dot(vec3(row, col, ${p}), vec3(${r[1]}, 1, 1));
      vec2 uv = vec2(0.5, (index + 0.5) / ${u}.0);
      return sampleTexture(${o}, uv);
    }
  `:u===1?e?`
      float ${n}(int row, int col) {
        float index = dot(vec3(row, col, ${p}), vec3(${o}Shape[1], 1, 1));
        vec2 uv = vec2((index + 0.5) / float(${o}TexShape[1]), 0.5);
        return sampleTexture(${o}, uv);
      }
    `:`
    float ${n}(int row, int col) {
      float index = dot(vec3(row, col, ${p}), vec3(${r[1]}, 1, 1));
      vec2 uv = vec2((index + 0.5) / ${c}.0, 0.5);
      return sampleTexture(${o}, uv);
    }
  `:e?`
      float ${n}(int row, int col) {
        // Explicitly use integer operations as dot() only works on floats.
        int index = row * ${o}Shape[1] + col + ${p};
        vec2 uv = uvFromFlat(${o}TexShape[0], ${o}TexShape[1], index);
        return sampleTexture(${o}, uv);
      }
    `:`
  float ${n}(int row, int col) {
    // Explicitly use integer operations as dot() only works on floats.
    int index = row * ${r[1]} + col + ${p};
    vec2 uv = uvFromFlat(${u}, ${c}, index);
    return sampleTexture(${o}, uv);
  }
`}function Hx(t,e){let r=t.shapeInfo.logicalShape,o=t.name,n="get"+o.charAt(0).toUpperCase()+o.slice(1),s=t.shapeInfo.texShape,i=[Math.ceil(s[0]/2),Math.ceil(s[1]/2)];if(r[0]===1){let f=r.slice(1),m=[1,2],h=kr(t,f),y=["b","row","col"];return`
        ${Oc(h,e)}
        vec4 ${n}(int b, int row, int col) {
          return ${n}(${Dr(y,m)});
        }
      `}let a=re();if(e)return`
    vec4 ${n}(int b, int row, int col) {
      ivec2 packedTexShape = ivec2(ceil(float(${o}TexShape[0]) / 2.0), ceil(float(${o}TexShape[1]) / 2.0));
      int valuesPerRow = int(ceil(float(${o}Shape[2]) / 2.0));
      int texelsInBatch = valuesPerRow * int(ceil(float(${o}Shape[1]) / 2.0));
      vec2 uv = packedUVfrom3D(
        packedTexShape[0], packedTexShape[1], texelsInBatch, valuesPerRow, b, row, col);
      return ${a.texture2D}(${o}, uv);
    }
  `;let l=i[0],u=i[1],c=Math.ceil(r[2]/2),p=c*Math.ceil(r[1]/2);return`
    vec4 ${n}(int b, int row, int col) {
      vec2 uv = packedUVfrom3D(
        ${l}, ${u}, ${p}, ${c}, b, row, col);
      return ${a.texture2D}(${o}, uv);
    }
  `}function Kx(t,e){let r=t.shapeInfo.logicalShape,o=t.name,n="get"+o.charAt(0).toUpperCase()+o.slice(1),s=r[1]*r[2],i=r[2],{newShape:a,keptDims:l}=x.squeezeShape(r),u=a;if(u.length<r.length){let y=kr(t,u),g=["row","col","depth"];return`
        ${_r(y,e)}
        float ${n}(int row, int col, int depth) {
          return ${n}(${Dr(g,l)});
        }
      `}if(t.shapeInfo.isUniform)return`
      float ${n}(int row, int col, int depth) {
        int index = round(dot(vec3(row, col, depth),
                          vec3(${s}, ${i}, 1)));
        ${Nr(t)}
      }
    `;let c=t.shapeInfo.texShape,p=c[0],f=c[1],m=t.shapeInfo.flatOffset;if(f===s&&m==null)return e?`
      float ${n}(int row, int col, int depth) {
        int stride1 = ${o}Shape[2];
        float texR = float(row);
        float texC = dot(vec2(col, depth), vec2(stride1, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${o}TexShape[1], ${o}TexShape[0]);
        return sampleTexture(${o}, uv);
      }
    `:`
        float ${n}(int row, int col, int depth) {
          float texR = float(row);
          float texC = dot(vec2(col, depth), vec2(${i}, 1));
          vec2 uv = (vec2(texC, texR) + halfCR) /
                     vec2(${f}.0, ${p}.0);
          return sampleTexture(${o}, uv);
        }
      `;if(f===i&&m==null)return e?`
      float ${n}(int row, int col, int depth) {
        float texR = dot(vec2(row, col), vec2(${o}Shape[1], 1));
        float texC = float(depth);
        vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${o}TexShape[1], ${o}TexShape[0]);
        return sampleTexture(${o}, uv);
      }
    `:`
    float ${n}(int row, int col, int depth) {
      float texR = dot(vec2(row, col), vec2(${r[1]}, 1));
      float texC = float(depth);
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${f}.0, ${p}.0);
      return sampleTexture(${o}, uv);
    }
  `;let h=tr(o);return e?`
    float ${n}(int row, int col, int depth) {
      // Explicitly use integer operations as dot() only works on floats.
      int stride0 = ${o}Shape[1] * ${o}Shape[2];
      int stride1 = ${o}Shape[2];
      int index = row * stride0 + col * stride1 + depth + ${h};
      vec2 uv = uvFromFlat(${o}TexShape[0], ${o}TexShape[1], index);
      return sampleTexture(${o}, uv);
    }
    `:`
      float ${n}(int row, int col, int depth) {
        // Explicitly use integer operations as dot() only works on floats.
        int index = row * ${s} + col * ${i} + depth + ${h};
        vec2 uv = uvFromFlat(${p}, ${f}, index);
        return sampleTexture(${o}, uv);
      }
  `}function Xx(t,e){let r=t.name,o="get"+r.charAt(0).toUpperCase()+r.slice(1),n=re();if(e)return`
    vec4 ${o}(int b2, int b, int row, int col) {
      int valuesPerRow = int(ceil(float(${r}Shape[3]) / 2.0));
      int texelsInBatch = valuesPerRow * int(ceil(float(${r}Shape[2]) / 2.0));
      int index = b * texelsInBatch + (row / 2) * valuesPerRow + (col / 2);
      texelsInBatch *= ${r}Shape[1];
      index = b2 * texelsInBatch + index;
      ivec2 packedTexShape = ivec2(ceil(float(${r}TexShape[0]) / 2.0), ceil(float(${r}TexShape[1]) / 2.0));
      int texR = index / packedTexShape[1];
      int texC = index - texR * packedTexShape[1];
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(packedTexShape[1], packedTexShape[0]); return ${n.texture2D}(${r}, uv);
    }
  `;let s=t.shapeInfo.logicalShape,i=s.length,a=t.shapeInfo.texShape,l=[Math.ceil(a[0]/2),Math.ceil(a[1]/2)],u=l[0],c=l[1],p=Math.ceil(s[i-1]/2),f=p*Math.ceil(s[i-2]/2),m="int b, int row, int col",h=`b * ${f} + (row / 2) * ${p} + (col / 2)`;for(let y=2;y<i-1;y++)m=`int b${y}, `+m,f*=s[i-y-1],h=`b${y} * ${f} + `+h;return`
    vec4 ${o}(${m}) {
      int index = ${h};
      int texR = index / ${c};
      int texC = index - texR * ${c};
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${c}, ${u});
      return ${n.texture2D}(${r}, uv);
    }
  `}function jx(t,e){let r=t.shapeInfo.logicalShape,o=t.name,n="get"+o.charAt(0).toUpperCase()+o.slice(1),s=r[3],i=r[2]*s,a=r[1]*i,{newShape:l,keptDims:u}=x.squeezeShape(r);if(l.length<r.length){let w=kr(t,l),b=["row","col","depth","depth2"];return`
      ${_r(w,e)}
      float ${n}(int row, int col, int depth, int depth2) {
        return ${n}(${Dr(b,u)});
      }
    `}if(t.shapeInfo.isUniform)return`
      float ${n}(int row, int col, int depth, int depth2) {
        int index = round(dot(vec4(row, col, depth, depth2),
                          vec4(${a}, ${i}, ${s}, 1)));
        ${Nr(t)}
      }
    `;let c=t.shapeInfo.flatOffset,p=t.shapeInfo.texShape,f=p[0],m=p[1],h=`int stride2 = ${o}Shape[3];`,y=`int stride1 = ${o}Shape[2] * stride2;`,g=`int stride0 = ${o}Shape[1] * stride1;`;if(m===a&&c==null)return e?`
      float ${n}(int row, int col, int depth, int depth2) {
        ${h}
        ${y}
        float texR = float(row);
        float texC =
            dot(vec3(col, depth, depth2),
                vec3(stride1, stride2, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${o}TexShape[1], ${o}TexShape[0]);
        return sampleTexture(${o}, uv);
      }
    `:`
      float ${n}(int row, int col, int depth, int depth2) {
        float texR = float(row);
        float texC =
            dot(vec3(col, depth, depth2),
                vec3(${i}, ${s}, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${m}.0, ${f}.0);
        return sampleTexture(${o}, uv);
      }
    `;if(m===s&&c==null)return e?`
      float ${n}(int row, int col, int depth, int depth2) {
        float texR = dot(vec3(row, col, depth),
                         vec3(${o}Shape[1] * ${o}Shape[2], ${o}Shape[2], 1));
        float texC = float(depth2);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${o}TexShape[1], ${o}TexShape[0]);
        return sampleTexture(${o}, uv);
      }
    `:`
      float ${n}(int row, int col, int depth, int depth2) {
        float texR = dot(vec3(row, col, depth),
                         vec3(${r[1]*r[2]}, ${r[2]}, 1));
        float texC = float(depth2);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${m}.0, ${f}.0);
        return sampleTexture(${o}, uv);
      }
    `;let d=tr(o);return e?`
    float ${n}(int row, int col, int depth, int depth2) {
      // Explicitly use integer operations as dot() only works on floats.
      ${h}
      ${y}
      ${g}
      int index = row * stride0 + col * stride1 +
          depth * stride2 + depth2;
      vec2 uv = uvFromFlat(${o}TexShape[0], ${o}TexShape[1], index + ${d});
      return sampleTexture(${o}, uv);
    }
  `:`
    float ${n}(int row, int col, int depth, int depth2) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${a} + col * ${i} +
          depth * ${s} + depth2;
      vec2 uv = uvFromFlat(${f}, ${m}, index + ${d});
      return sampleTexture(${o}, uv);
    }
  `}function Yx(t){let e=t.shapeInfo.logicalShape,r=t.name,o="get"+r.charAt(0).toUpperCase()+r.slice(1),n=e[4],s=e[3]*n,i=e[2]*s,a=e[1]*i,{newShape:l,keptDims:u}=x.squeezeShape(e);if(l.length<e.length){let y=kr(t,l),g=["row","col","depth","depth2","depth3"];return`
      ${_r(y)}
      float ${o}(int row, int col, int depth, int depth2, int depth3) {
        return ${o}(${Dr(g,u)});
      }
    `}if(t.shapeInfo.isUniform)return`
      float ${o}(int row, int col, int depth, int depth2, int depth3) {
        float index = dot(
          vec4(row, col, depth, depth2),
          vec4(${a}, ${i}, ${s}, ${n})) +
          depth3;
        ${Nr(t)}
      }
    `;let c=t.shapeInfo.flatOffset,p=t.shapeInfo.texShape,f=p[0],m=p[1];if(m===a&&c==null)return`
      float ${o}(int row, int col, int depth, int depth2, int depth3) {
        int texR = row;
        float texC = dot(vec4(col, depth, depth2, depth3),
                         vec4(${i}, ${s}, ${n}, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${m}.0, ${f}.0);
        return sampleTexture(${r}, uv);
      }
    `;if(m===n&&c==null)return`
      float ${o}(int row, int col, int depth, int depth2, int depth3) {
        float texR = dot(
          vec4(row, col, depth, depth2),
          vec4(${e[1]*e[2]*e[3]},
               ${e[2]*e[3]}, ${e[3]}, 1));
        int texC = depth3;
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${m}.0, ${f}.0);
        return sampleTexture(${r}, uv);
      }
    `;let h=tr(r);return`
    float ${o}(int row, int col, int depth, int depth2, int depth3) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${a} + col * ${i} + depth * ${s} +
          depth2 * ${n} + depth3 + ${h};
      vec2 uv = uvFromFlat(${f}, ${m}, index);
      return sampleTexture(${r}, uv);
    }
  `}function Zx(t){let e=t.shapeInfo.logicalShape,r=t.name,o="get"+r.charAt(0).toUpperCase()+r.slice(1),{newShape:n,keptDims:s}=x.squeezeShape(e);if(n.length<e.length){let g=kr(t,n),d=["row","col","depth","depth2","depth3","depth4"];return`
      ${_r(g)}
      float ${o}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        return ${o}(${Dr(d,s)});
      }
    `}let i=e[5],a=e[4]*i,l=e[3]*a,u=e[2]*l,c=e[1]*u;if(t.shapeInfo.isUniform)return`
      float ${o}(int row, int col, int depth,
                  int depth2, int depth3, int depth4) {
        int index = round(dot(
          vec4(row, col, depth, depth2),
          vec4(${c}, ${u}, ${l}, ${a})) +
          dot(
            vec2(depth3, depth4),
            vec2(${i}, 1)));
        ${Nr(t)}
      }
    `;let p=t.shapeInfo.flatOffset,f=t.shapeInfo.texShape,m=f[0],h=f[1];if(h===c&&p==null)return`
      float ${o}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        int texR = row;
        float texC = dot(vec4(col, depth, depth2, depth3),
          vec4(${u}, ${l}, ${a}, ${i})) +
               float(depth4);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${h}.0, ${m}.0);
        return sampleTexture(${r}, uv);
      }
    `;if(h===i&&p==null)return`
      float ${o}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        float texR = dot(vec4(row, col, depth, depth2),
          vec4(${e[1]*e[2]*e[3]*e[4]},
               ${e[2]*e[3]*e[4]},
               ${e[3]*e[4]},
               ${e[4]})) + float(depth3);
        int texC = depth4;
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${h}.0, ${m}.0);
        return sampleTexture(${r}, uv);
      }
    `;let y=tr(r);return`
    float ${o}(int row, int col, int depth,
                  int depth2, int depth3, int depth4) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${c} + col * ${u} + depth * ${l} +
          depth2 * ${a} + depth3 * ${i} + depth4 + ${y};
      vec2 uv = uvFromFlat(${m}, ${h}, index);
      return sampleTexture(${r}, uv);
    }
  `}function Nr(t){let e=t.name,r=x.sizeFromShape(t.shapeInfo.logicalShape);return r<2?`return ${e};`:`
    for (int i = 0; i < ${r}; i++) {
      if (i == index) {
        return ${e}[i];
      }
    }
  `}function Jx(t,e){let r=t.name,o=r.charAt(0).toUpperCase()+r.slice(1),n="get"+o+"AtOutCoords",s=t.shapeInfo.logicalShape.length,i=e.logicalShape.length,a=kc(t.shapeInfo.logicalShape,e.logicalShape),l=pe(i),u=i-s,c,p=["x","y","z","w","u","v"];s===0?c="":i<2&&a.length>=1?c="coords = 0;":c=a.map(w=>`coords.${p[w+u]} = 0;`).join(`
`);let f="";i<2&&s>0?f="coords":f=t.shapeInfo.logicalShape.map((w,b)=>`coords.${p[b+u]}`).join(", ");let m="return outputValue;",y=x.sizeFromShape(t.shapeInfo.logicalShape)===1,d=x.sizeFromShape(e.logicalShape)===1;if(s===1&&!y&&!d)m=`
      return vec4(outputValue.xy, outputValue.xy);
    `;else if(y&&!d)i===1?m=`
        return vec4(outputValue.x, outputValue.x, 0., 0.);
      `:m=`
        return vec4(outputValue.x);
      `;else if(a.length){let w=s-2,b=s-1;a.indexOf(w)>-1&&a.indexOf(b)>-1?m="return vec4(outputValue.x);":a.indexOf(w)>-1?m="return vec4(outputValue.x, outputValue.y, outputValue.x, outputValue.y);":a.indexOf(b)>-1&&(m="return vec4(outputValue.xx, outputValue.zz);")}return`
    vec4 ${n}() {
      ${l} coords = getOutputCoords();
      ${c}
      vec4 outputValue = get${o}(${f});
      ${m}
    }
  `}function Qx(t,e){let r=t.name,o=r.charAt(0).toUpperCase()+r.slice(1),n="get"+o+"AtOutCoords",s=e.texShape,i=t.shapeInfo.texShape,a=t.shapeInfo.logicalShape.length,l=e.logicalShape.length;if(!t.shapeInfo.isUniform&&a===l&&t.shapeInfo.flatOffset==null&&x.arraysEqual(i,s))return`
      float ${n}() {
        return sampleTexture(${r}, resultUV);
      }
    `;let u=pe(l),c=kc(t.shapeInfo.logicalShape,e.logicalShape),p=l-a,f,m=["x","y","z","w","u","v"];a===0?f="":l<2&&c.length>=1?f="coords = 0;":f=c.map(y=>`coords.${m[y+p]} = 0;`).join(`
`);let h="";return l<2&&a>0?h="coords":h=t.shapeInfo.logicalShape.map((y,g)=>`coords.${m[g+p]}`).join(", "),`
    float ${n}() {
      ${u} coords = getOutputCoords();
      ${f}
      return get${o}(${h});
    }
  `}function pe(t){if(t<=1)return"int";if(t===2)return"ivec2";if(t===3)return"ivec3";if(t===4)return"ivec4";if(t===5)return"ivec5";if(t===6)return"ivec6";throw Error(`GPU for rank ${t} is not yet supported`)}function Cn(t,e,r){let{newShape:o,keptDims:n}=x.squeezeShape(e),s=e.length,i=t&&s===3&&e[0]===1,a=i?e.slice(1):o,l=!t&&s>1&&!x.arraysEqual(e,r)&&o.length<s||i;return{useSqueezeShape:l,uniformShape:l?a:e,keptDims:n}}function kr(t,e){let r=JSON.parse(JSON.stringify(t));return r.shapeInfo.logicalShape=e,r}function Dr(t,e){return e.map(r=>t[r]).join(", ")}function Pc(t,e,r,o){let n=r.map((c,p)=>{let f={logicalShape:c.shape,texShape:c.isUniform?null:c.texData.texShape,isUniform:c.isUniform,isPacked:c.isUniform?!1:c.texData.isPacked,flatOffset:null};return c.texData!=null&&c.texData.slice!=null&&c.texData.slice.flatOffset>0&&(f.flatOffset=c.texData.slice.flatOffset),{name:e.variableNames[p],shapeInfo:f}}),s=n.map(c=>c.shapeInfo),i={logicalShape:o.shape,texShape:o.texData.texShape,isUniform:!1,isPacked:o.texData.isPacked,flatOffset:null},a=Dc(n,i,e),l=hc(t.gl,a),u=t.createProgram(l);return v().get("ENGINE_COMPILE_ONLY")?{program:e,fragmentShader:l,source:a,webGLProgram:u,inShapeInfos:s,outShapeInfo:i,variablesLocations:null,customUniformLocations:null,infLoc:null,nanLoc:null,outShapeLocation:null,outShapeStridesLocation:null,outTexShapeLocation:null}:(t.buildVao(u),Object.assign({program:e,fragmentShader:l,source:a,webGLProgram:u,inShapeInfos:s,outShapeInfo:i},wi(t,e,u)))}function wi(t,e,r){let o=[],n=[],s,i,a,l=null,u=null;u=t.getUniformLocation(r,"NAN",!1),v().getNumber("WEBGL_VERSION")===1&&(l=t.getUniformLocation(r,"INFINITY",!1));let c=!1;for(let p of e.variableNames){let f={name:p,uniform:t.getUniformLocation(r,p,c),offset:t.getUniformLocation(r,`offset${p}`,c)};e.enableShapeUniforms&&(f.shape=t.getUniformLocation(r,`${p}Shape`,c),f.texShape=t.getUniformLocation(r,`${p}TexShape`,c)),o.push(f)}if(e.enableShapeUniforms&&(s=t.getUniformLocation(r,"outShape",c),a=t.getUniformLocation(r,"outShapeStrides",c),i=t.getUniformLocation(r,"outTexShape",c)),e.customUniforms)for(let p of e.customUniforms)n.push(t.getUniformLocation(r,p.name,c));return{variablesLocations:o,customUniformLocations:n,infLoc:l,nanLoc:u,outShapeLocation:s,outShapeStridesLocation:a,outTexShapeLocation:i}}function Mc(t,e){if(t.length!==e.length)throw Error(`Binary was compiled with ${t.length} inputs, but was executed with ${e.length} inputs`);t.forEach((r,o)=>{let n=r.logicalShape,s=e[o],i=s.shape;if(!x.arraysEqual(n,i))throw Error(`Binary was compiled with different shapes than the current args. Shapes ${n} and ${i} must match`);if(r.isUniform&&s.isUniform)return;let a=r.texShape,l=s.isUniform?null:s.texData.texShape;if(!x.arraysEqual(a,l))throw Error(`Binary was compiled with different texture shapes than the current args. Shape ${a} and ${l} must match`)})}function Lc(t,e,r,o,n){e.program.enableShapeUniforms||(Mc(e.inShapeInfos,r),Mc([e.outShapeInfo],[o]));let s=o.texData.texture,i=o.texData.texShape;o.texData.isPacked?t.setOutputPackedMatrixTexture(s.texture,i[0],i[1]):t.setOutputMatrixTexture(s.texture,i[0],i[1]),t.setProgram(e.webGLProgram),t.bindVertexArray(e.webGLProgram.vao),v().getNumber("WEBGL_VERSION")===1&&e.infLoc!==null&&t.gl.uniform1f(e.infLoc,1/0),e.nanLoc!==null&&t.gl.uniform1f(e.nanLoc,NaN);for(let l=0;l<r.length;++l){let u=r[l],{uniform:c,offset:p,shape:f,texShape:m}=e.variablesLocations[l];if(f){let{uniformShape:h}=Cn(e.program.packedInputs,u.shape,u.texData.texShape);switch(h.length){case 1:t.gl.uniform1iv(f,new Int32Array(h));break;case 2:t.gl.uniform2iv(f,new Int32Array(h));break;case 3:t.gl.uniform3iv(f,new Int32Array(h));break;case 4:t.gl.uniform4iv(f,new Int32Array(h));break;default:break}}if(m&&t.gl.uniform2i(m,u.texData.texShape[0],u.texData.texShape[1]),c!=null){if(u.isUniform){if(x.sizeFromShape(u.shape)<2)t.gl.uniform1f(c,u.uniformValues[0]);else{let h=u.uniformValues;h instanceof Float32Array||(h=new Float32Array(h)),t.gl.uniform1fv(c,h)}continue}u.texData.slice!=null&&p!=null&&t.gl.uniform1i(p,u.texData.slice.flatOffset),t.setInputMatrixTexture(u.texData.texture.texture,c,l)}}let a=e.outShapeLocation;if(a)switch(o.shape.length){case 1:t.gl.uniform1iv(a,new Int32Array(o.shape));break;case 2:t.gl.uniform2iv(a,new Int32Array(o.shape));break;case 3:t.gl.uniform3iv(a,new Int32Array(o.shape));break;case 4:t.gl.uniform4iv(a,new Int32Array(o.shape));break;default:break}if(e.outShapeStridesLocation){let l=x.computeStrides(o.shape);switch(o.shape.length){case 2:t.gl.uniform1iv(e.outShapeStridesLocation,new Int32Array(l));break;case 3:t.gl.uniform2iv(e.outShapeStridesLocation,new Int32Array(l));break;case 4:t.gl.uniform3iv(e.outShapeStridesLocation,new Int32Array(l));break;default:break}}if(e.outTexShapeLocation&&t.gl.uniform2i(e.outTexShapeLocation,o.texData.texShape[0],o.texData.texShape[1]),e.program.customUniforms&&n)for(let l=0;l<e.program.customUniforms.length;++l){let u=e.program.customUniforms[l],c=e.customUniformLocations[l],p=n[l];if(u.type==="float")t.gl.uniform1fv(c,p);else if(u.type==="vec2")t.gl.uniform2fv(c,p);else if(u.type==="vec3")t.gl.uniform3fv(c,p);else if(u.type==="vec4")t.gl.uniform4fv(c,p);else if(u.type==="int")t.gl.uniform1iv(c,p);else if(u.type==="ivec2")t.gl.uniform2iv(c,p);else if(u.type==="ivec3")t.gl.uniform3iv(c,p);else if(u.type==="ivec4")t.gl.uniform4iv(c,p);else throw Error(`uniform type ${u.type} is not supported yet.`)}t.executeProgram()}function Uc(t,e,r){let o="";e.concat(r).forEach(i=>{let a=i.texData!=null&&i.texData.slice!=null&&i.texData.slice.flatOffset>0;if(t.enableShapeUniforms&&!i.isUniform){let l=i.texData.texShape,{useSqueezeShape:u,uniformShape:c,keptDims:p}=Cn(t.packedInputs,i.shape,l),f="",m="",h="";if(c.length===1&&t.packedInputs){let E=[Math.ceil(l[0]/2),Math.ceil(l[1]/2)];f=`${E[0]>1}_${E[1]>1}`}else if(c.length===2&&!t.packedInputs)m=`${c[0]>1}_${c[1]>1}`;else if(c.length>2&&!t.packedInputs){let E=x.computeStrides(c);h=`${E[0]===l[1]}_${E[E.length-1]===l[1]}`}let y=i.shape.length,g=c.length===2&&x.arraysEqual(i.shape,l),d=x.sizeFromShape(i.shape)===1,w=F.getBroadcastDims(i.shape,r.shape),b=!t.packedInputs&&y===r.shape.length&&x.arraysEqual(l,r.texData.texShape),I=t.packedInputs||c.length>2?"":`${l[0]>1}_${l[1]>1}`;o+=`${y}_${b}_${u?p:""}_${c.length}_${d}_${w}_${g}_${f}_${m}_${h}_${I}_${a}`}else{let l=i.isUniform?"uniform":i.texData.texShape;o+=`${i.shape}_${l}_${a}`}});let n=t.userCode,s=t.constructor.name;return s+="_"+o+"_"+n+`${v().getNumber("WEBGL_VERSION")}`,s}function z(t){return v().getBool("WEBGL_USE_SHAPES_UNIFORMS")&&t<=4}var $n=class{constructor(e){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.outPackingScheme=Tt.DENSE,this.customUniforms=[{name:"texShape",type:"ivec2"}];let r=re();this.outputShape=e,this.enableShapeUniforms=z(this.outputShape.length),this.userCode=`
      ivec3 outCoordsFromFlatIndex(int index) {
        ${this.enableShapeUniforms?er(["r","c","d"],e):je(["r","c","d"],e)}
        return ivec3(r, c, d);
      }

      void main() {
        ivec2 resTexRC = ivec2(resultUV.yx * vec2(texShape[0], texShape[1]));
        int index = 4 * (resTexRC.x * texShape[1] + resTexRC.y);

        vec4 result = vec4(0.);

        for (int i=0; i<4; i++) {
          int flatIndex = index + i;
          ivec3 rc = outCoordsFromFlatIndex(flatIndex);
          result[i] = getA(rc.x, rc.y, rc.z);
        }

        ${r.output} = result;
      }
    `}};var Rn=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outPackingScheme=Tt.DENSE,this.customUniforms=[{name:"texShape",type:"ivec2"}];let r=re();this.outputShape=e,this.enableShapeUniforms=z(this.outputShape.length),this.userCode=`
      ivec3 outCoordsFromFlatIndex(int index) {
        ${this.enableShapeUniforms?er(["r","c","d"],e):je(["r","c","d"],e)}
        return ivec3(r, c, d);
      }

      void main() {
        ivec2 resTexRC = ivec2(resultUV.yx * vec2(texShape[0], texShape[1]));
        int index = 4 * (resTexRC.x * texShape[1] + resTexRC.y);

        vec4 result = vec4(0.);

        for (int i=0; i<4; i++) {
          int flatIndex = index + i;
          ivec3 rc = outCoordsFromFlatIndex(flatIndex);
          result[i] = getChannel(getA(rc.x, rc.y, rc.z), vec2(rc.y, rc.z));
        }

        ${r.output} = result;
      }
    `}};var An=class{constructor(e){this.variableNames=["A"],this.outTexUsage=xe.DOWNLOAD;let r=re();this.outputShape=e,this.userCode=`
      ${In}

      void main() {
        float x = getAAtOutCoords();
        ${r.output} = encode_float(x);
      }
    `}};var Fn=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!1,this.outTexUsage=xe.DOWNLOAD;let r=re();this.outputShape=e,this.userCode=`
      ${In}

      void main() {
        ivec3 coords = getOutputCoords();
        float x = getChannel(getAAtOutCoords(), vec2(coords.y, coords.z));
        ${r.output} = encode_float(x);
      }
    `}};var rw={R:0,G:1,B:2,A:3},mo=class{constructor(e,r=!1,o="RGBA"){this.variableNames=["A"],this.customUniforms=[{name:"texShape",type:"ivec2"}];let n=re();this.outputShape=e,this.enableShapeUniforms=z(this.outputShape.length);let s="result";r&&(s="floor(result * 255. + 0.5)");let i="";for(let a=0;a<o.length;a++){let l=o[a];i+=`
          if(offset == ${a}) {
            result = values[${rw[l]}];
          }`}this.userCode=`
      ${this.enableShapeUniforms?Ar():Rr(e)}

      void main() {
        ivec3 coords = getOutputCoords();
        int flatIndex = getFlatIndex(coords);
        float result = 0.;
        int offset = imod(flatIndex, ${o.length});

        flatIndex = idiv(flatIndex, ${o.length}, 1.);

        int r = flatIndex / texShape[1];
        if (r < texShape[0]) {
          int c = imod(flatIndex, texShape[1]);
          vec2 uv = (vec2(c, r) + halfCR) / vec2(texShape[1], texShape[0]);
          vec4 values = ${n.texture2D}(A, uv);
          ${i}
        }
        ${n.output} = vec4(${s}, 0., 0., 0.);
      }
    `}};var _n=class{constructor(e,r=!1){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.customUniforms=[{name:"texShape",type:"ivec2"}];let o=re();this.outputShape=e,this.enableShapeUniforms=z(this.outputShape.length);let n="",s="result";r&&(s="floor(result * 255. + 0.5)");for(let i=0;i<=1;i++)for(let a=0;a<=1;a++){let l=i*2+a;n+=`
          localCoords = coords;
          if(localCoords[2] + ${a} < ${this.enableShapeUniforms?"outShape[2]":`${e[2]}`}) {
          localCoords[2] += ${a};
          if (localCoords[1] + ${i} < ${this.enableShapeUniforms?"outShape[1]":`${e[1]}`}) {
            localCoords[1] += ${i};

            flatIndex = getFlatIndex(localCoords);
            offset = imod(flatIndex, 4);

            flatIndex = idiv(flatIndex, 4, 1.);

            int r = flatIndex / texShape[1];
            int c = imod(flatIndex, texShape[1]);
            vec2 uv = (vec2(c, r) + halfCR) / vec2(texShape[1], texShape[0]);
            values = ${o.texture2D}(A, uv);

            if (offset == 0) {
              result[${l}] = values[0];
            } else if (offset == 1) {
              result[${l}] = values[1];
            } else if (offset == 2) {
              result[${l}] = values[2];
            } else {
              result[${l}] = values[3];
            }
          }
        }
        `}this.userCode=`
        ${this.enableShapeUniforms?Ar():Rr(e)}

        void main() {
          ivec3 coords = getOutputCoords();

          vec4 result = vec4(0.);
          int flatIndex, r, c, offset;
          ivec3 localCoords;
          vec2 uv;
          vec4 values;

          ${n}

          ${o.output} = ${s};
        }
    `}};function Gc(t){let e=re(),r=`${e.version}
    precision highp float;
    ${e.attribute} vec3 clipSpacePos;
    ${e.attribute} vec2 uv;
    ${e.varyingVs} vec2 resultUV;

    void main() {
      gl_Position = vec4(clipSpacePos, 1);
      resultUV = uv;
    }`;return mc(t,r)}function Wc(t){let e=new Float32Array([-1,1,0,0,1,-1,-1,0,0,0,1,1,0,1,1,1,-1,0,1,0]);return xc(t,e)}function Vc(t){let e=new Uint16Array([0,1,2,2,1,3]);return wc(t,e)}function ho(t,e,r,o,n,s){bc(e,r);let i=yc(t),a=t.TEXTURE_2D;return D(t,()=>t.bindTexture(a,i)),D(t,()=>t.texParameteri(a,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE)),D(t,()=>t.texParameteri(a,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE)),D(t,()=>t.texParameteri(a,t.TEXTURE_MIN_FILTER,t.NEAREST)),D(t,()=>t.texParameteri(a,t.TEXTURE_MAG_FILTER,t.NEAREST)),v().getNumber("WEBGL_VERSION")===1?D(t,()=>t.texImage2D(a,0,o,e,r,0,n,s,null)):D(t,()=>t.texStorage2D(a,1,o,e,r)),D(t,()=>t.bindTexture(t.TEXTURE_2D,null)),{texture:i,texShape:[r,e]}}function yi(t){return t.internalFormatFloat}function zc(t,e,r,o){let[n,s]=Jt(e,r);return ho(t,n,s,yi(o),o.textureFormatFloat,t.FLOAT)}function bi(t){return t.internalFormatHalfFloat}function qc(t,e,r,o){let[n,s]=Jt(e,r);return ho(t,n,s,bi(o),o.textureFormatFloat,o.textureTypeHalfFloat)}function Ei(t){return t.downloadTextureFormat}function Hc(t,e,r,o){let[n,s]=Jt(e,r);return ho(t,n,s,Ei(o),t.RGBA,t.UNSIGNED_BYTE)}function Ti(t){return t.internalFormatPackedFloat}function Kc(t,e,r,o){let[n,s]=nt(e,r);return ho(t,n,s,Ti(o),t.RGBA,t.FLOAT)}function Si(t){return t.internalFormatPackedHalfFloat}function Xc(t,e,r,o){let[n,s]=nt(e,r);return ho(t,n,s,Si(o),t.RGBA,o.textureTypeHalfFloat)}function jc(t,e,r){return D(t,()=>t.bindBuffer(t.ARRAY_BUFFER,r)),di(t,e,"clipSpacePos",r,3,20,0)&&di(t,e,"uv",r,2,20,12)}function Yc(t,e,r,o,n,s){D(t,()=>t.bindTexture(t.TEXTURE_2D,e));let i,a,l;n instanceof Uint8Array?(i=new Uint8Array(r*o*4),a=t.UNSIGNED_BYTE,l=t.RGBA):(i=new Float32Array(r*o*4),a=t.FLOAT,l=s.internalFormatPackedFloat),i.set(n),v().getNumber("WEBGL_VERSION")===2?D(t,()=>t.texSubImage2D(t.TEXTURE_2D,0,0,0,r,o,t.RGBA,a,i)):D(t,()=>t.texImage2D(t.TEXTURE_2D,0,l,r,o,0,t.RGBA,a,i)),D(t,()=>t.bindTexture(t.TEXTURE_2D,null))}function Zc(t,e,r){D(t,()=>t.bindTexture(t.TEXTURE_2D,e)),r.data instanceof Uint8Array?v().getNumber("WEBGL_VERSION")===2?D(t,()=>t.texSubImage2D(t.TEXTURE_2D,0,0,0,r.width,r.height,t.RGBA,t.UNSIGNED_BYTE,r.data)):D(t,()=>t.texImage2D(t.TEXTURE_2D,0,t.RGBA,r.width,r.height,0,t.RGBA,t.UNSIGNED_BYTE,r.data)):v().getNumber("WEBGL_VERSION")===2?D(t,()=>t.texSubImage2D(t.TEXTURE_2D,0,0,0,t.RGBA,t.UNSIGNED_BYTE,r)):D(t,()=>t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,r)),D(t,()=>t.bindTexture(t.TEXTURE_2D,null))}function Jc(t,e,r,o){let n=t.createBuffer();D(t,()=>t.bindBuffer(t.PIXEL_PACK_BUFFER,n));let a=4*4*e*r;return D(t,()=>t.bufferData(t.PIXEL_PACK_BUFFER,a,t.STREAM_READ)),D(t,()=>t.readPixels(0,0,r,e,t.RGBA,t.FLOAT,0)),D(t,()=>t.bindBuffer(t.PIXEL_PACK_BUFFER,null)),n}function Qc(t,e,r){let o=t,n=new Float32Array(r);return o.bindBuffer(o.PIXEL_PACK_BUFFER,e),o.getBufferSubData(o.PIXEL_PACK_BUFFER,0,n),o.bindBuffer(o.PIXEL_PACK_BUFFER,null),n}function ep(t,e,r,o){let[n,s]=Jt(e,r),i=4,a=new Uint8Array(cc(e*r,i));return D(t,()=>t.readPixels(0,0,n,s,o.downloadTextureFormat,t.UNSIGNED_BYTE,a)),new Float32Array(a.buffer)}function tp(t,e,r,o,n,s,i,a){let l=t,u=new Float32Array(pc(s,i));return l.bindBuffer(l.PIXEL_PACK_BUFFER,e),l.getBufferSubData(l.PIXEL_PACK_BUFFER,0,u),l.bindBuffer(l.PIXEL_PACK_BUFFER,null),u}function rp(t,e,r){let o=new Float32Array(e*r*4);return D(t,()=>t.readPixels(0,0,r,e,t.RGBA,t.FLOAT,o)),o}var Or=class{constructor(e){this.outputTexture=null,this.program=null,this.disposed=!1,this.itemsToPoll=[];let r=v().getNumber("WEBGL_VERSION");if(e!=null?(this.gl=e,uc(r,e)):this.gl=Fe(r),e=this.gl,v().getNumber("WEBGL_VERSION")===2){let s=e;this.createVertexArray=()=>D(s,()=>s.createVertexArray()),this.bindVertexArray=i=>D(s,()=>s.bindVertexArray(i)),this.deleteVertexArray=i=>D(s,()=>s.deleteVertexArray(i)),this.getVertexArray=()=>D(s,()=>s.getParameter(s.VERTEX_ARRAY_BINDING))}else if(e!=null){let s=e.getExtension("OES_vertex_array_object");if(s==null)throw new Error("All WebGL1 implementations are expected to offer OES_vertex_array_object.");this.createVertexArray=()=>D(e,()=>s.createVertexArrayOES()),this.bindVertexArray=i=>D(e,()=>s.bindVertexArrayOES(i)),this.deleteVertexArray=i=>D(e,()=>s.deleteVertexArrayOES(i)),this.getVertexArray=()=>D(e,()=>e.getParameter(s.VERTEX_ARRAY_BINDING_OES))}let o="WEBGL_color_buffer_float",n="EXT_color_buffer_half_float";if(this.parallelCompilationExtension=this.gl.getExtension("KHR_parallel_shader_compile"),v().getNumber("WEBGL_VERSION")===1){let s="OES_texture_float",i="OES_texture_half_float";if(this.textureFloatExtension=co(this.gl,s),De(this.gl,i))this.textureHalfFloatExtension=co(this.gl,i);else if(v().get("WEBGL_FORCE_F16_TEXTURES"))throw new Error("GL context does not support half float textures, yet the environment flag WEBGL_FORCE_F16_TEXTURES is set to true.");if(this.colorBufferFloatExtension=this.gl.getExtension(o),De(this.gl,n))this.colorBufferHalfFloatExtension=co(this.gl,n);else if(v().get("WEBGL_FORCE_F16_TEXTURES"))throw new Error("GL context does not support color renderable half floats, yet the environment flag WEBGL_FORCE_F16_TEXTURES is set to true.")}else if(o="EXT_color_buffer_float",De(this.gl,o))this.colorBufferFloatExtension=this.gl.getExtension(o);else if(De(this.gl,n))this.colorBufferHalfFloatExtension=this.gl.getExtension(n);else throw new Error("GL context does not support color renderable floats");this.vertexBuffer=Wc(this.gl),this.indexBuffer=Vc(this.gl),this.framebuffer=Ec(this.gl),this.textureConfig=uo(this.gl,this.textureHalfFloatExtension)}get debug(){return v().getBool("DEBUG")}dispose(){if(this.disposed)return;this.program!=null&&console.warn("Disposing a GPGPUContext that still has a bound WebGLProgram. This is probably a resource leak, delete the program with GPGPUContext.deleteProgram before disposing."),this.outputTexture!=null&&console.warn("Disposing a GPGPUContext that still has a bound output matrix texture.  This is probably a resource leak, delete the output matrix texture with GPGPUContext.deleteMatrixTexture before disposing.");let e=this.gl;D(e,()=>e.finish()),D(e,()=>e.bindFramebuffer(e.FRAMEBUFFER,null)),D(e,()=>e.deleteFramebuffer(this.framebuffer)),D(e,()=>e.bindBuffer(e.ARRAY_BUFFER,null)),D(e,()=>e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,null)),D(e,()=>e.deleteBuffer(this.indexBuffer)),this.disposed=!0}createFloat32MatrixTexture(e,r){return this.throwIfDisposed(),zc(this.gl,e,r,this.textureConfig)}createFloat16MatrixTexture(e,r){return this.throwIfDisposed(),qc(this.gl,e,r,this.textureConfig)}createUnsignedBytesMatrixTexture(e,r){return this.throwIfDisposed(),Hc(this.gl,e,r,this.textureConfig)}uploadPixelDataToTexture(e,r){this.throwIfDisposed(),Zc(this.gl,e,r)}uploadDenseMatrixToTexture(e,r,o,n){this.throwIfDisposed(),Yc(this.gl,e,r,o,n,this.textureConfig)}createFloat16PackedMatrixTexture(e,r){return this.throwIfDisposed(),Xc(this.gl,e,r,this.textureConfig)}createPackedMatrixTexture(e,r){return this.throwIfDisposed(),Kc(this.gl,e,r,this.textureConfig)}deleteMatrixTexture(e){this.throwIfDisposed(),this.outputTexture===e&&(gi(this.gl,this.framebuffer),this.outputTexture=null),D(this.gl,()=>this.gl.deleteTexture(e))}downloadByteEncodedFloatMatrixFromOutputTexture(e,r,o){return this.downloadMatrixDriver(e,()=>ep(this.gl,r,o,this.textureConfig))}downloadPackedMatrixFromBuffer(e,r,o,n,s,i){return tp(this.gl,e,r,o,n,s,i,this.textureConfig)}downloadFloat32MatrixFromBuffer(e,r){return Qc(this.gl,e,r)}createBufferFromTexture(e,r,o){this.bindTextureToFrameBuffer(e);let n=Jc(this.gl,r,o,this.textureConfig);return this.unbindTextureToFrameBuffer(),n}createAndWaitForFence(){let e=this.createFence(this.gl);return this.pollFence(e)}createFence(e){let r,o;if(v().getBool("WEBGL_FENCE_API_ENABLED")){let n=e,s=n.fenceSync(n.SYNC_GPU_COMMANDS_COMPLETE,0);e.flush(),o=()=>{let i=n.clientWaitSync(s,0,0);return i===n.ALREADY_SIGNALED||i===n.CONDITION_SATISFIED},r=s}else v().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")>0?(r=this.beginQuery(),this.endQuery(),o=()=>this.isQueryAvailable(r,v().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))):o=()=>!0;return{query:r,isFencePassed:o}}downloadMatrixFromPackedTexture(e,r,o){return this.downloadMatrixDriver(e,()=>rp(this.gl,r,o))}createProgram(e){this.throwIfDisposed();let r=this.gl;this.vertexShader==null&&(this.vertexShader=Gc(r));let o=dc(r);D(r,()=>r.attachShader(o,this.vertexShader)),D(r,()=>r.attachShader(o,e)),gc(r,o);let n=Object.assign(o,{vao:this.createVertexArray()});return this.debug&&Tn(r,n),n}buildVao(e){this.setProgram(e),this.bindVertexArray(e.vao);let r=this.gl;D(r,()=>r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,this.indexBuffer)),jc(r,e,this.vertexBuffer)}deleteProgram(e){this.throwIfDisposed(),e===this.program&&(this.program=null),e!=null&&(D(this.gl,()=>this.gl.deleteProgram(e)),this.deleteVertexArray(e.vao))}setProgram(e){this.throwIfDisposed(),this.program=e,this.program!=null&&this.debug&&Tn(this.gl,this.program),D(this.gl,()=>this.gl.useProgram(e))}getUniformLocation(e,r,o=!0){return this.throwIfDisposed(),o?Tc(this.gl,e,r):Sc(this.gl,e,r)}getAttributeLocation(e,r){return this.throwIfDisposed(),D(this.gl,()=>this.gl.getAttribLocation(e,r))}getUniformLocationNoThrow(e,r){return this.throwIfDisposed(),this.gl.getUniformLocation(e,r)}setInputMatrixTexture(e,r,o){this.throwIfDisposed(),this.throwIfNoProgram(),vc(this.gl,e,r,o)}setOutputMatrixTexture(e,r,o){this.setOutputMatrixTextureDriver(e,o,r)}setOutputPackedMatrixTexture(e,r,o){this.throwIfDisposed();let[n,s]=nt(r,o);this.setOutputMatrixTextureDriver(e,n,s)}setOutputMatrixWriteRegion(e,r,o,n){this.setOutputMatrixWriteRegionDriver(o,e,n,r)}setOutputPackedMatrixWriteRegion(e,r,o,n){throw new Error("setOutputPackedMatrixWriteRegion not implemented.")}debugValidate(){this.program!=null&&Tn(this.gl,this.program),po(this.gl)}executeProgram(){this.throwIfDisposed(),this.throwIfNoProgram();let e=this.gl;if(this.debug){let r=this.getVertexArray();console.assert(r===this.program.vao,"VAO changed between setProgram and executeProgram!"),this.debugValidate()}D(e,()=>e.drawElements(e.TRIANGLES,6,e.UNSIGNED_SHORT,0))}blockUntilAllProgramsCompleted(){this.throwIfDisposed(),D(this.gl,()=>this.gl.finish())}getQueryTimerExtension(){return this.disjointQueryTimerExtension==null&&(this.disjointQueryTimerExtension=co(this.gl,v().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2?"EXT_disjoint_timer_query_webgl2":"EXT_disjoint_timer_query")),this.disjointQueryTimerExtension}getQueryTimerExtensionWebGL2(){return this.getQueryTimerExtension()}getQueryTimerExtensionWebGL1(){return this.getQueryTimerExtension()}beginQuery(){if(v().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2){let o=this.gl,n=this.getQueryTimerExtensionWebGL2(),s=o.createQuery();return o.beginQuery(n.TIME_ELAPSED_EXT,s),s}let e=this.getQueryTimerExtensionWebGL1(),r=e.createQueryEXT();return e.beginQueryEXT(e.TIME_ELAPSED_EXT,r),r}endQuery(){if(v().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2){let r=this.gl,o=this.getQueryTimerExtensionWebGL2();r.endQuery(o.TIME_ELAPSED_EXT);return}let e=this.getQueryTimerExtensionWebGL1();e.endQueryEXT(e.TIME_ELAPSED_EXT)}async waitForQueryAndGetTime(e){return await x.repeatedTry(()=>this.disposed||this.isQueryAvailable(e,v().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))),this.getQueryTime(e,v().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))}getQueryTime(e,r){if(r===0)return null;if(r===2){let o=this.gl;return o.getQueryParameter(e,o.QUERY_RESULT)/1e6}else{let o=this.getQueryTimerExtensionWebGL1();return o.getQueryObjectEXT(e,o.QUERY_RESULT_EXT)/1e6}}isQueryAvailable(e,r){if(r===0)return!0;if(r===2){let o=this.gl,n=this.getQueryTimerExtensionWebGL2(),s=o.getQueryParameter(e,o.QUERY_RESULT_AVAILABLE);return this.disjoint==null&&(this.disjoint=this.gl.getParameter(n.GPU_DISJOINT_EXT)),s&&!this.disjoint}else{let o=this.getQueryTimerExtensionWebGL1(),n=o.getQueryObjectEXT(e,o.QUERY_RESULT_AVAILABLE_EXT);return this.disjoint==null&&(this.disjoint=this.gl.getParameter(o.GPU_DISJOINT_EXT)),n&&!this.disjoint}}pollFence(e){return new Promise(r=>{this.addItemToPoll(()=>e.isFencePassed(),()=>r())})}pollItems(){let e=nw(this.itemsToPoll.map(r=>r.isDoneFn));for(let r=0;r<=e;++r){let{resolveFn:o}=this.itemsToPoll[r];o()}this.itemsToPoll=this.itemsToPoll.slice(e+1)}addItemToPoll(e,r){if(this.itemsToPoll.push({isDoneFn:e,resolveFn:r}),this.itemsToPoll.length>1)return;let o;"setTimeoutCustom"in v().platform&&(o=v().platform.setTimeoutCustom.bind(v().platform)),x.repeatedTry(()=>(this.pollItems(),this.itemsToPoll.length===0),()=>0,null,o)}bindTextureToFrameBuffer(e){this.throwIfDisposed(),Sn(this.gl,e,this.framebuffer),this.debug&&po(this.gl)}unbindTextureToFrameBuffer(){this.outputTexture!=null?(Sn(this.gl,this.outputTexture,this.framebuffer),this.debug&&po(this.gl)):gi(this.gl,this.framebuffer)}downloadMatrixDriver(e,r){this.bindTextureToFrameBuffer(e);let o=r();return this.unbindTextureToFrameBuffer(),o}setOutputMatrixTextureDriver(e,r,o){this.throwIfDisposed();let n=this.gl;Sn(n,e,this.framebuffer),this.debug&&po(n),this.outputTexture=e,D(n,()=>n.viewport(0,0,r,o)),D(n,()=>n.scissor(0,0,r,o))}setOutputMatrixWriteRegionDriver(e,r,o,n){this.throwIfDisposed(),D(this.gl,()=>this.gl.scissor(e,r,o,n))}throwIfDisposed(){if(this.disposed)throw new Error("Attempted to use disposed GPGPUContext.")}throwIfNoProgram(){if(this.program==null)throw new Error("No GPU program is currently set.")}};function nw(t){let e=0;for(;e<t.length&&t[e]();++e);return e-1}var Xi={};it(Xi,{addImpl:()=>Ci,bincountImpl:()=>sp,bincountReduceImpl:()=>ip,bitwiseAndImpl:()=>$i,castImpl:()=>Ii,ceilImpl:()=>Ri,concatImpl:()=>ap,equalImpl:()=>Ai,expImpl:()=>Fi,expm1Impl:()=>_i,floorDivImpl:()=>ki,floorImpl:()=>Ni,gatherNdImpl:()=>lp,gatherV2Impl:()=>up,greaterEqualImpl:()=>Oi,greaterImpl:()=>Di,lessEqualImpl:()=>Mi,lessImpl:()=>Bi,linSpaceImpl:()=>cp,logImpl:()=>Pi,maxImpl:()=>pp,maximumImpl:()=>Li,minimumImpl:()=>Ui,multiplyImpl:()=>xo,negImpl:()=>fp,notEqualImpl:()=>Gi,prodImpl:()=>hp,raggedGatherImpl:()=>gp,raggedRangeImpl:()=>wp,raggedTensorToTensorImpl:()=>Ep,rangeImpl:()=>Tp,rsqrtImpl:()=>Vi,scatterImpl:()=>Sp,sigmoidImpl:()=>vp,simpleAbsImpl:()=>op,sliceImpl:()=>Ip,sparseFillEmptyRowsImpl:()=>Cp,sparseReshapeImpl:()=>$p,sparseSegmentReductionImpl:()=>Rp,sqrtImpl:()=>Ap,squaredDifferenceImpl:()=>zi,staticRegexReplaceImpl:()=>qi,stridedSliceImpl:()=>Fp,stringNGramsImpl:()=>_p,stringSplitImpl:()=>Np,stringToHashBucketFastImpl:()=>kp,subImpl:()=>Ki,tileImpl:()=>Dp,topKImpl:()=>Bp,transposeImpl:()=>mp,uniqueImpl:()=>Mp});function Nn(t,e){Array.isArray(t)||(t=[t]),t.forEach(r=>{r!=null&&x.assert(r.dtype!=="complex64",()=>`${e} does not support complex64 tensors in the CPU backend.`)})}function op(t){let e=new Float32Array(t.length);for(let r=0;r<t.length;++r)e[r]=Math.abs(t[r]);return e}function K(t){return(e,r,o,n,s)=>{let i=F.assertAndGetBroadcastShape(e,r),a=i.length,l=x.computeStrides(i),u=x.sizeFromShape(i),c=x.getTypedArrayFromDType(s,u),p=e.length,f=r.length,m=x.computeStrides(e),h=x.computeStrides(r),y=F.getBroadcastDims(e,i),g=F.getBroadcastDims(r,i);if(y.length+g.length===0)for(let d=0;d<c.length;++d)c[d]=t(o[d%o.length],n[d%n.length]);else for(let d=0;d<c.length;++d){let w=x.indexToLoc(d,a,l),b=w.slice(-p);y.forEach(R=>b[R]=0);let I=x.locToIndex(b,p,m),E=w.slice(-f);g.forEach(R=>E[R]=0);let $=x.locToIndex(E,f,h);c[d]=t(o[I],n[$])}return[c,i]}}function Br(t){let{inputs:e,backend:r}=t,{real:o,imag:n}=e,s=r.data.get(o.dataId).values,i=r.data.get(n.dataId).values,a=r.makeTensorInfo(o.shape,"complex64"),l=r.data.get(a.dataId);return l.complexTensorInfos={real:r.makeTensorInfo(o.shape,"float32",s),imag:r.makeTensorInfo(n.shape,"float32",i)},a}function kn(t,e,r="float32"){if(r==="complex64"){let n=kn(t,e,"float32"),s=kn(t,e,"float32");return Br({inputs:{real:n,imag:s},backend:t})}let o=x.makeZerosTypedArray(x.sizeFromShape(e),r);return t.makeTensorInfo(e,r,o)}function vi(t){let{inputs:e,backend:r}=t,{x:o}=e;return r.incRef(o.dataId),{dataId:o.dataId,shape:o.shape,dtype:o.dtype}}function np(t){let{inputs:e,backend:r}=t,{input:o}=e,n=r.data.get(o.dataId).complexTensorInfos.real,s=r.data.get(n.dataId).values;return r.makeTensorInfo(n.shape,n.dtype,s)}function Ii(t,e,r,o){if(o==="int32"){let n=Int32Array.from(t);return[e,"int32",n]}if(o==="bool"){let n=x.toTypedArray([0],r),[s,i]=K((a,l)=>a!==l?1:0)(e,[],t,n,"bool");return[i,"bool",s]}throw new Error(`Error in Cast: failed to cast ${r} to ${o}`)}function go(t){let{inputs:e,backend:r,attrs:o}=t,{x:n}=e,{dtype:s}=o;if(s==="complex64"){if(n.dtype==="complex64")return vi({inputs:{x:n},backend:r});let c=kn(r,n.shape,n.dtype),p=go({inputs:{x:n},backend:r,attrs:{dtype:"float32"}}),f=Br({inputs:{real:p,imag:c},backend:r});return r.disposeIntermediateTensorInfo(c),r.disposeIntermediateTensorInfo(p),f}if(n.dtype==="complex64"){let c=np({inputs:{input:n},backend:r}),p=go({inputs:{x:c},backend:r,attrs:{dtype:s}});return r.disposeIntermediateTensorInfo(c),p}if(!x.hasEncodingLoss(n.dtype,s)){let c=vi({inputs:{x:n},backend:r});return{dataId:c.dataId,shape:c.shape,dtype:s}}let i=r.data.get(n.dataId).values,[a,l,u]=Ii(i,n.shape,n.dtype,s);return r.makeTensorInfo(a,l,u)}function j(t,e,r,o){return r==null?({inputs:n,backend:s})=>{let{a:i,b:a}=n,l=s;Nn([i,a],t);let u=l.data.get(i.dataId).values,c=l.data.get(a.dataId).values,p=i.dtype==="string"?F.fromUint8ToStringArray(u):u,f=i.dtype==="string"?F.fromUint8ToStringArray(c):c,m=o||i.dtype,[h,y]=e(i.shape,a.shape,p,f,m);return l.makeTensorInfo(y,m,h)}:({inputs:n,backend:s})=>{let{a:i,b:a}=n,l=s;if(i.dtype==="complex64"||a.dtype==="complex64"){let u=go({inputs:{x:i},backend:l,attrs:{dtype:"complex64"}}),c=l.data.get(u.dataId),p=c.complexTensorInfos.real,f=c.complexTensorInfos.imag,m=l.data.get(p.dataId).values,h=l.data.get(f.dataId).values,y=go({inputs:{x:a},backend:l,attrs:{dtype:"complex64"}}),g=l.data.get(y.dataId),d=g.complexTensorInfos.real,w=g.complexTensorInfos.imag,b=l.data.get(d.dataId).values,I=l.data.get(w.dataId).values,[E,$,R]=r(i.shape,a.shape,m,h,b,I),_=l.makeTensorInfo(R,"float32",E),N=l.makeTensorInfo(R,"float32",$),O=Br({inputs:{real:_,imag:N},backend:l});return l.disposeIntermediateTensorInfo(u),l.disposeIntermediateTensorInfo(y),l.disposeIntermediateTensorInfo(_),l.disposeIntermediateTensorInfo(N),O}else{let u=l.data.get(i.dataId).values,c=l.data.get(a.dataId).values,p=o||i.dtype,[f,m]=e(i.shape,a.shape,u,c,p);return l.makeTensorInfo(m,p,f)}}}function Mr(t){return(e,r,o,n,s,i)=>{let a=F.assertAndGetBroadcastShape(e,r),l=x.sizeFromShape(a),u=a.length,c=x.computeStrides(a),p=x.getTypedArrayFromDType("float32",l),f=x.getTypedArrayFromDType("float32",l),m=F.getBroadcastDims(e,a),h=F.getBroadcastDims(r,a),y=F.mergeRealAndImagArrays(o,n),g=F.mergeRealAndImagArrays(s,i),d=e.length,w=x.computeStrides(e),b=r.length,I=x.computeStrides(r);if(m.length+h.length===0)for(let E=0;E<p.length;E++){let $=E%y.length,R=E%g.length,_=t(y[$*2],y[$*2+1],g[R*2],g[R*2+1]);p[E]=_.real,f[E]=_.imag}else for(let E=0;E<p.length;E++){let $=x.indexToLoc(E,u,c),R=$.slice(-d);m.forEach(G=>R[G]=0);let _=x.locToIndex(R,d,w),N=$.slice(-b);h.forEach(G=>N[G]=0);let O=x.locToIndex(N,b,I),B=t(y[_*2],y[_*2+1],g[O*2],g[O*2+1]);p[E]=B.real,f[E]=B.imag}return[p,f,a]}}var Ci=K(((t,e)=>t+e)),iw=Mr(((t,e,r,o)=>({real:t+r,imag:e+o}))),C_=j("Add",Ci,iw);function sp(t,e,r,o,n){let s=x.sizeFromShape(o),i=x.makeZerosTypedArray(n,r);for(let a=0;a<t.length;a++){let l=t[a];if(l<0)throw new Error("Input x must be non-negative!");l>=n||(s>0?i[l]+=e[a]:i[l]+=1)}return i}function ip(t,e,r,o=!1){let n=t.shape[0],s=t.shape[1],i=X([n,r],e.dtype);for(let a=0;a<n;a++)for(let l=0;l<s;l++){let u=t.get(a,l);if(u<0)throw new Error("Input x must be non-negative!");u>=r||(o?i.set(1,a,u):e.size>0?i.set(i.get(a,u)+e.get(a,l),a,u):i.set(i.get(a,u)+1,a,u))}return i}var $i=K(((t,e)=>t&e)),k_=j(xa,$i);function se(t){return(e,r,o)=>{let n=x.getArrayFromDType(r,e.length);for(let s=0;s<e.length;++s)n[s]=t(e[s],o);return n}}function Dn(t,e,r){let o=se(e);return Se(t,o,r)}function Se(t,e,r){return({inputs:o,attrs:n,backend:s})=>{let{x:i}=o;Nn(i,t);let a=s,l=a.data.get(i.dataId).values,u;if(i.dtype==="string"){if(!Array.isArray(l))throw new Error("String tensor's value was not an instance of Array");u=F.fromUint8ToStringArray(l)}else u=l;let c=r||i.dtype,p=e(u,c,n);return a.makeTensorInfo(i.shape,c,p)}}var Ri=se(t=>Math.ceil(t)),z_=Se(wa,Ri);function ap(t,e,r,o){let n=x.getArrayFromDType(r,x.sizeFromShape(e));if(o&&r!=="string"){let s=0;t.forEach(i=>{let a=x.sizeFromShape(i.shape);n.set(i.vals,s),s+=a})}else{let s=0;t.forEach(i=>{let a=r==="string"?F.fromUint8ToStringArray(i.vals):i.vals,l=0;for(let u=0;u<i.shape[0];++u){let c=u*e[1]+s;for(let p=0;p<i.shape[1];++p)n[c+p]=a[l++]}s+=i.shape[1]})}return n}var Ai=K((t,e)=>t===e?1:0),Z_=j(Aa,Ai,null,"bool");var Fi=se(t=>Math.exp(t)),rN=Se("Exp",Fi,"float32");var _i=se(t=>Math.expm1(t)),aN=Se(Fa,_i);var Ni=se(t=>Math.floor(t)),fN=Se(Na,Ni);var ki=K((t,e)=>Math.floor(t/e)),xN=j(Fo,ki,null,"int32");function lp(t,e,r,o,n,s,i,a,l){let u=X([o,s],r);for(let c=0;c<o;c++){let p=[],f=0;for(let m=0;m<n;m++){let h=t[c*n+m];f+=h*i[m],p.push(h)}if(f<0||f>=l/s)throw new Error(`Invalid indices: ${p} does not index into ${a}`);for(let m=0;m<s;m++)u.values[c*s+m]=e.get(...e.indexToLoc(f*s+m))}return u}function up(t,e,r){let o=X(r,t.dtype);for(let n=0;n<o.size;++n){let i=o.indexToLoc(n).slice(),a=i[0],l=i[2],u=e.locToIndex([a,l]);i[2]=e.values[u];let c=t.locToIndex(i);0<=c&&c<t.values.length&&(o.values[n]=t.values[c])}return o}var Di=K((t,e)=>t>e?1:0),CN=j(_o,Di,null,"bool");var Oi=K((t,e)=>t>=e?1:0),_N=j(ka,Oi,null,"bool");var Bi=K((t,e)=>t<e?1:0),BN=j(Da,Bi,null,"bool");var Mi=K((t,e)=>t<=e?1:0),GN=j(No,Mi,null,"bool");function cp(t,e,r){let o=(e-t)/(r-1),n=x.makeZerosTypedArray(r,"float32");n[0]=t;for(let s=1;s<n.length;s++)n[s]=n[s-1]+o;return n}var Pi=se(t=>Math.log(t)),XN=Se("Log",Pi);function pp(t,e,r,o){let n=x.getTypedArrayFromDType(o,x.sizeFromShape(r));for(let s=0;s<n.length;++s){let i=s*e,a=t[i];for(let l=0;l<e;++l){let u=t[i+l];(Number.isNaN(u)||u>a)&&(a=u)}n[s]=a}return n}var Li=K(((t,e)=>Math.max(t,e))),tk=j(ko,Li);var Ui=K(((t,e)=>Math.min(t,e))),ik=j(Oa,Ui);var xo=K(((t,e)=>t*e)),uw=Mr(((t,e,r,o)=>({real:t*r-e*o,imag:t*o+e*r}))),pk=j(fr,xo,uw);function fp(t,e,r){let o=x.createScalarValue(-1,r);return xo([],e,o,t,r)}var Gi=K(((t,e)=>t!==e?1:0)),bk=j(gs,Gi,null,"bool");function mp(t,e,r,o,n){let s=e.length,i=x.sizeFromShape(e),a=x.computeStrides(e),l=x.computeStrides(n),u=x.getTypedArrayFromDType(r,x.sizeFromShape(n));for(let c=0;c<i;++c){let p=x.indexToLoc(c,s,a),f=new Array(p.length);for(let h=0;h<f.length;h++)f[h]=p[o[h]];let m=x.locToIndex(f,s,l);u[m]=t[c]}return u}function hp(t,e,r,o){let[n,s]=F.computeOutAndReduceShapes(t,o),i=_e(e,"int32"),a=x.makeZerosTypedArray(x.sizeFromShape(n),i),l=x.sizeFromShape(s);for(let u=0;u<a.length;++u){let c=u*l,p=1;for(let f=0;f<l;++f)p*=r[c+f];a[u]=p}return{outVals:a,outShape:n,outDtype:i}}function cw(t,e,r){t.forEach((o,n)=>{if(o<0||o>=r){let s=x.indexToLoc(n,e.length,x.computeStrides(e)).join(",");throw new Error(`indices[${s}] = ${o} is not in [0, ${r})`)}})}function pw(t,e){for(let r=0;r<t.length;++r){let o=t[r],n=r===t.length-1?e:t[r+1].length;if(o.length===0)throw new Error("Ragged splits may not be empty");if(o[0]<0)throw new Error("Ragged splits must be non-negative");if(o[o.length-1]>n)throw new Error("Ragged splits must not point past values");for(let s=1;s<o.length;++s)if(o[s-1]>o[s])throw new Error("Ragged splits must be sorted in ascending order")}}function fw(t,e,r,o){let n=[],s=0,i=e.length-1+r.length,a=new Array(i).fill(null).map(()=>[0]);pw(r,o);let l=1;for(let u=0;u<e.length-1;++u){l*=e[u];let c=e[u+1];for(let p=1;p<l+1;++p)a[u].push(p*c)}for(let u=0;u<t.length;++u){let c=t[u],p=t[u]+1;for(let f=0;f<r.length;++f){let m=r[f],h=f+e.length-1;if(h>=0){let y=a[h],g=y[y.length-1]-m[c];for(let d=c;d<p;++d)a[h].push(m[d+1]+g)}c=m[c],p=m[p]}p!==c&&(n.push([c,p]),s+=p-c)}return{outSplits:a,valueSlices:n,numValues:s}}function mw(t){let e=[];for(let r=0;r<t.length;++r){let o=t[r].length,n=x.getArrayFromDType("int32",o);e.push(n),t[r].forEach((s,i)=>n[i]=s)}return e}function dp(t,e){let r=t.slice(0,e);for(;r.length<e;)r.push(1);for(let o=e;o<t.length;o++)r[e-1]*=t[o];return r}function hw(t,e,r,o,n,s){let i=dp(e,2)[1],a=dp(s,2)[1],l=0;for(let u of r)for(let c=u[0];c<u[1];++c){for(let p=0;p<o;++p)n[l*a+p]=t[c*i+p];++l}}function dw(t,e,r,o,n){let s=e.slice();s[0]=n;let i=x.getArrayFromDType(r,x.sizeFromShape(s)),a=t.length,l=a===0?0:a/e[0];return hw(t,e,o,l,i,s),[i,s]}function gp(t,e,r,o,n,s,i,a){if(t.length===0)throw new Error("paramsNestedSplits must be non empty");if(e[0].length===0)throw new Error("Split tensors must not be scalars");let l=e[0][0]-1;if(cw(s,i,l),o.length===0)throw new Error("params.rank must be nonzero");let u=o[0],{outSplits:c,valueSlices:p,numValues:f}=fw(s,i,t,u),m=mw(c),h=dw(r,o,n,p,f);return[m,h[0],h[1]]}var xp=2147483647;function wp(t,e,r,o,n,s,i){if(e.length>1)throw new Error("starts must be a scalar or vector");if(n.length>1)throw new Error("limits must be a scalar or vector");if(i.length>1)throw new Error("deltas must be a scalar or vector");let a=e.length===0,l=n.length===0,u=i.length===0,c=[];a||c.push(e[0]),l||c.push(n[0]),u||c.push(i[0]);for(let g=1;g<c.length;++g)if(c[g]!==c[g-1])throw new Error("starts, limits, and deltas must have the same shape");let p=c.length===0?1:c[0],f=x.getArrayFromDType("int32",p+1);f[0]=0;for(let g=0;g<p;++g){let d=a?t[0]:t[g],w=l?o[0]:o[g],b=u?s[0]:s[g];if(b===0)throw new Error("Requires delta != 0");let I;if(b>0&&w<d||b<0&&w>d)I=0;else if(I=Math.ceil(Math.abs((w-d)/b)),I>xp)throw new Error(`Requires ((limit - start) / delta) <= ${xp}`);f[g+1]=f[g]+I}let m=f[p],h=x.getArrayFromDType(r,m),y=0;for(let g=0;g<p;++g){let d=f[g+1]-f[g],w=a?t[0]:t[g],b=u?s[0]:s[g];for(let I=0;I<d;++I)h[y++]=w,w+=b}return[f,h]}var We=F.RowPartitionType,Wi=class t{constructor(e,r,o,n,s,i,a,l,u,c){this.shape=e,this.shapeShape=r,this.values=o,this.valuesShape=n,this.valuesDType=s,this.defaultValue=i,this.defaultValueShape=a,this.rowPartitionValues=l,this.rowPartitionValuesShapes=u,this.rowPartitionTypes=F.getRowPartitionTypesHelper(c),this.raggedRank=F.getRaggedRank(this.rowPartitionTypes)}getRowPartitionTypeByDimension(e){return this.rowPartitionTypes[0]===We.FIRST_DIM_SIZE?this.rowPartitionTypes[e+1]:this.rowPartitionTypes[e]}getRowPartitionTensor(e){return this.rowPartitionTypes[0]===We.FIRST_DIM_SIZE?this.rowPartitionValues[e+1]:this.rowPartitionValues[e]}getMaxWidth(e){let r=this.getRowPartitionTensor(e-1);switch(this.getRowPartitionTypeByDimension(e-1)){case We.VALUE_ROWIDS:return t.getMaxWidthValueRowID(r);case We.ROW_SPLITS:return t.getMaxWidthRowSplit(r);default:throw new Error(`Cannot handle partition type ${We[this.getRowPartitionTypeByDimension(e-1)]}`)}}static getMaxWidthRowSplit(e){let r=e.length;if(r===0||r===1)return 0;let o=0;for(let n=0;n<r-1;++n){let s=e[n+1]-e[n];s>o&&(o=s)}return o}static getMaxWidthValueRowID(e){let r=e.length;if(r===0)return 0;let o=0,n=e[0],s=0;for(let i=1;i<r;++i){let a=e[i];a!==n&&(n=a,s=Math.max(i-o,s),o=i)}return Math.max(r-o,s)}tensorShapeFromTensor(e,r,o=!0){if(r.length===0){if(e[0]===-1)return[];throw new Error("The only valid scalar shape tensor is the fully unknown shape specified as -1.")}return bp(e,o)}calculateOutputSize(e){let r=this.valuesShape,o=this.defaultValueShape;F.validateDefaultValueShape(o,r);let n=this.tensorShapeFromTensor(this.shape,this.shapeShape),i=F.combineRaggedTensorToTensorShapes(this.raggedRank,n,r);i[0]<0&&(i[0]=e);for(let a=1;a<=this.raggedRank;++a)i[a]<0&&(i[a]=this.getMaxWidth(a));return i}calculateFirstParentOutputIndex(e,r,o){let n=Math.min(e,o),s=[],i=0;for(let a=0;a<n;++a,i+=r)s.push(i);for(let a=n;a<e;++a)s.push(-1);return x.assert(s.length===e,()=>"Final length of result must be equal to firstDimension."),s}calculateOutputIndexRowSplit(e,r,o,n){let s=e.length,i=[];for(let a=0;a<s-1;++a){let l=e[a+1]-e[a],u=Math.min(n,l),c=r[a];c===-1&&(u=0);for(let p=0;p<u;++p)i.push(c),c+=o;for(let p=0;p<l-u;++p)i.push(-1)}if(s>0&&i.length!==e[s-1])throw new Error("Invalid row split size.");return i}calculateOutputIndexValueRowID(e,r,o,n){let s=e.length,i=[];if(s===0)return[];let a=0,l=e[0];if(l>=r.length)throw new Error(`Got currentValueRowId=${l}, which is not less than ${r.length}`);let u=r[l];i.push(u);for(let c=1;c<s;++c){let p=e[c];if(p===l)u>=0&&(++a,a<n?u+=o:u=-1);else{if(a=0,l=p,p>=r.length)throw new Error(`Got nextValueRowId=${p} which is not less than ${r.length}`);u=r[p]}i.push(u)}if(i.length!==e.length)throw new Error("Invalid row ids.");return i}calculateOutputIndex(e,r,o,n){let s=this.getRowPartitionTensor(e),i=this.getRowPartitionTypeByDimension(e);switch(i){case We.VALUE_ROWIDS:return this.calculateOutputIndexValueRowID(s,r,o,n);case We.ROW_SPLITS:if(s.length-1>r.length)throw new Error(`Row partition size is greater than output size: ${s.length-1} > ${r.length}`);return this.calculateOutputIndexRowSplit(s,r,o,n);default:throw new Error(`Unsupported partition type: ${We[i]}`)}}getFirstDimensionSize(){let e=this.rowPartitionValues[0];if(this.rowPartitionTypes.length===0)throw new Error("No row_partition_types given.");let r=this.rowPartitionTypes[0];switch(r){case We.FIRST_DIM_SIZE:return e[0];case We.VALUE_ROWIDS:throw new Error("Cannot handle VALUE_ROWIDS in first dimension.");case We.ROW_SPLITS:return this.rowPartitionValuesShapes[0][0]-1;default:throw new Error(`Cannot handle type ${We[r]}`)}}compute(){if(this.rowPartitionValues[0].length<=0)throw new Error("Invalid first partition input. Tensor requires at least one element.");let r=this.getFirstDimensionSize(),o=this.calculateOutputSize(r),n=new Array(this.raggedRank+1);n[n.length-1]=1;for(let l=n.length-2;l>=0;--l)n[l]=n[l+1]*o[l+1];let s=bp(o,!1),i=x.getArrayFromDType(this.valuesDType,x.sizeFromShape(s));if(n[0]*o[0]>0){let l=this.calculateFirstParentOutputIndex(r,n[0],o[0]);for(let u=1;u<=this.raggedRank;++u)l=this.calculateOutputIndex(u-1,l,n[u],o[u]);this.setOutput(this.raggedRank,l,i,s)}return[s,i]}setOutput(e,r,o,n){if(o.length===0)return;let s=this.values,i=o,a=n.slice();a=a.slice(e+1);let l=x.sizeFromShape(a),u=r.length,c=this.defaultValue;if(c.length!==l&&c.length!==1){let h=this.defaultValueShape;V(()=>{let y=U(c,h);c=qt(y,a).dataSync()})}let p=0,f=0,m=0;for(let h=0;h<=u;++h){let y=h<u?r[h]:-1;if(y===m){++m;continue}if(f<m){let g=s.subarray(p*l),d=i.subarray(f*l),w=(m-f)*l;yp(d,g,w)}if(h>=u){let g=o.length;y=Math.floor(g/l)}if(y>m)if(this.defaultValue.length===1)i.subarray(m*l,y*l).fill(this.defaultValue[0]),m=y;else for(;y>m;){let g=i.slice(m*l);yp(g,c,l),++m}y<0?(p=h+1,f=m):(p=h,f=m,m=f+1)}}};function yp(t,e,r){for(let o=0;o<r;o++)t[o]=e[o]}function bp(t,e){let r=[];for(let o of t){if(o<0){if(!e)throw new Error(`Dimension ${o} must be >= 0`);if(o<-1)throw new Error(`Dimension ${o} must be >= -1`);o=-1}r.push(o)}return r}function Ep(t,e,r,o,n,s,i,a,l,u){return new Wi(t,e,r,o,n,s,i,a,l,u).compute()}function Tp(t,e,r,o){let n=t===e,s=t<e&&r<0,i=e<t&&r>1;if(n||s||i)return x.makeZerosTypedArray(0,o);let a=Math.abs(Math.ceil((e-t)/r)),l=x.makeZerosTypedArray(a,o);e<t&&r===1&&(r=-1),l[0]=t;for(let u=1;u<l.length;u++)l[u]=l[u-1]+r;return l}var Vi=se(t=>1/Math.sqrt(t)),Pk=Se(qa,Vi);function Sp(t,e,r,o,n,s,i,a,l,u){let c=[o/n,n],p=t.values,f=e.values;if(o===0)return X(r,e.dtype);let m=l instanceof Qe?l:X(c,e.dtype);typeof l=="string"||typeof l=="number"?m.values.fill(l):typeof l=="boolean"&&m.values.fill(+l);for(let h=0;h<s;h++){let y=[],g=0;for(let d=0;d<i;d++){let w=p[h*i+d];y.push(w),g+=w*a[d]}if(g<0||g>=o/n)throw new Error(`Invalid indices: ${y} does not index into ${r}`);for(let d=0;d<n;d++)u?m.values[g*n+d]+=f[h*n+d]:m.values[g*n+d]=e.rank===0?f[0]:f[h*n+d]}return m}var vp=se(t=>1/(1+Math.exp(-t))),qk=Dn(mr,t=>1/(1+Math.exp(-t)));function Ip(t,e,r,o,n){let s=Ge.isSliceContinous(o,e,r),i=x.sizeFromShape(r),a=x.computeStrides(o);if(s){let p=Ge.computeFlatOffset(e,a);return n==="string"?t.slice(p,p+i):t.subarray(p,p+i)}let l=n==="string"?F.fromUint8ToStringArray(t):t,u=X(o,n,l),c=X(r,n);for(let p=0;p<c.size;++p){let f=c.indexToLoc(p),m=f.map((h,y)=>h+e[y]);c.set(u.get(...m),...f)}return n==="string"?F.fromStringArrayToUint8(c.values):c.values}function Cp(t,e,r,o,n,s,i){let a=e[0],l=s[0],u=new Array(l),c=new Array(a),p=e[1];if(l===0){if(a!==0)throw new Error(F.getSparseFillEmptyRowsIndicesDenseShapeMismatch(a));let g=x.getArrayFromDType(r,0),d=x.getArrayFromDType(n,0);return[g,[0,p],d,u,c]}let f=!0,m=0,h=new Array(l).fill(0);for(let g=0;g<a;++g){let d=t[g*p];if(d<0)throw new Error(F.getSparseFillEmptyRowsNegativeIndexErrorMessage(g,d));if(d>=l)throw new Error(F.getSparseFillEmptyRowsOutOfRangeIndexErrorMessage(g,d,l));++h[d],f=f&&d>=m,m=d}let y=!0;for(let g=0;g<l;++g){let d=h[g]===0;u[g]=d,y=y&&!d,h[g]=Math.max(h[g],1),g>0&&(h[g]+=h[g-1])}if(y&&f){let g=t,d=o;for(let w=0;w<a;++w)c[w]=w;return[g,[a,p],d,u,c]}else{let g=h[l-1],d=x.getArrayFromDType(r,g*p),w=x.getArrayFromDType(n,g),b=new Array(l).fill(0);for(let I=0;I<a;++I){let E=t[I*p],$=b[E],R=(E===0?0:h[E-1])+$;b[E]++;for(let _=0;_<p;++_)d[R*p+_]=t[I*p+_];w[R]=o[I],c[I]=R}for(let I=0;I<l;++I)if(b[I]===0){let $=I===0?0:h[I-1];d[$*p+0]=I;for(let R=1;R<p;++R)d[$*p+R]=0;w[$]=i}return[d,[g,p],w,u,c]}}function $p(t,e,r,o,n){let s=x.sizeFromShape(o),i=e[0],a=n.length,l=[],u=1,c=-1;for(let g=0;g<a;++g){let d=n[g];if(d===-1){if(c!==-1)throw new Error(F.getSparseReshapeMultipleNegativeOneOutputDimErrorMessage(c,g));c=g,l.push(1)}else{if(d<0)throw new Error(F.getSparseReshapeNegativeOutputDimErrorMessage(g,d));u*=d,l.push(d)}}if(c!==-1){if(u<=0)throw new Error(F.getSparseReshapeEmptyTensorZeroOutputDimErrorMessage());let g=Math.trunc(s/u);if(u*g!==s)throw new Error(F.getSparseReshapeInputOutputMultipleErrorMessage(o,l));l[c]=g}if(x.sizeFromShape(l)!==s)throw new Error(F.getSparseReshapeInputOutputMismatchErrorMessage(o,l));let f=o.length,m=[];if(f>0){m[f-1]=1;for(let g=f-2;g>=0;--g)m[g]=m[g+1]*o[g+1]}let h=[];if(a>0){h[a-1]=1;for(let g=a-2;g>=0;--g)h[g]=h[g+1]*l[g+1]}let y=x.getArrayFromDType(r,i*a);for(let g=0;g<i;++g){let d=0;for(let w=0;w<f;++w)d+=t[g*f+w]*m[w];for(let w=0;w<a;++w)y[g*a+w]=Math.trunc(d/h[w]),d%=h[w]}return[y,[i,a],l]}function Rp(t,e,r,o,n,s=!1,i=0){let a=o.length,l=[e[0],t.length/e[0]],u=l[1],p=a>0?n[a-1]+1:0;if(p<0)throw new Error(F.getSparseSegmentReductionNegativeSegmentIdsErrorMessage());let f=e.slice();f[0]=p;let m=f.reduce((b,I)=>b*I,1),h=x.getArrayFromDType(r,m);if(a===0)return p>0&&h.fill(i),[h,f];if(p<=0)throw new Error(F.getSparseSegmentReductionNegativeSegmentIdsErrorMessage());let y=0,g=1,d=0,w=n[y];for(;;){let b=0;if(g<a){if(b=n[g],w===b){++g;continue}if(w>=b)throw new Error(F.getSparseSegmentReductionNonIncreasingSegmentIdsErrorMessage())}if(w<0||w>=p)throw new Error(F.getSparseSegmentReductionSegmentIdOutOfRangeErrorMessage(w,p));w>d&&h.fill(i,d*u,w*u);for(let I=y;I<g;++I){let E=o[I];if(E<0||E>=l[0])throw new Error(F.getSparseSegmentReductionIndicesOutOfRangeErrorMessage(I,o[I],l[0]));for(let $=0;$<u;$++)h[w*u+$]+=t[E*u+$]}if(s)for(let I=0;I<u;I++)h[w*u+I]/=g-y;if(y=g,++g,d=w+1,w=b,g>a)break}return d<p&&h.fill(i,d*u,p*u),[h,f]}var Ap=se(t=>Math.sqrt(t)),nD=Dn(Mo,t=>Math.sqrt(t));var zi=K(((t,e)=>{let r=t-e;return r*r})),uD=j(Xa,zi);var qi=se((t,e)=>{let{pattern:r,replaceGlobal:o,rewrite:n}=e;return t.replace(new RegExp(r,o?"g":""),n)}),hD=Se(ja,qi);function Fp(t,e,r,o){let n=X(t,e.dtype);for(let s=0;s<n.size;s++){let i=n.indexToLoc(s),a=new Array(i.length);for(let l=0;l<a.length;l++)a[l]=i[l]*r[l]+o[l];n.set(e.get(...a),...i)}return n}var Hi=class{constructor(e,r,o,n,s,i){this.separator=x.encodeString(e),this.nGramWidths=r,this.leftPad=x.encodeString(o),this.rightPad=x.encodeString(n),this.padWidth=s,this.preserveShort=i}getPadWidth(e){return Math.min(this.padWidth<0?e-1:this.padWidth,e-1)}getNumNGrams(e,r){let o=this.getPadWidth(r);return Math.max(0,e+2*o-r+1)}createNGrams(e,r,o,n,s,i){for(let a=0;a<s;++a){let l=this.getPadWidth(i),u=Math.max(0,l-a),c=Math.max(0,l-(s-(a+1))),p=i-(u+c),f=r+(u>0?0:a-l),m=0;m+=u*this.leftPad.length;for(let w=0;w<p;++w)m+=e[f+w].length;m+=c*this.rightPad.length;let h=u+c+p-1;m+=h*this.separator.length,o[n+a]=new Uint8Array(m);let y=o[n+a],g=0,d=w=>w.forEach(b=>y[g++]=b);for(let w=0;w<u;++w)d(this.leftPad),d(this.separator);for(let w=0;w<p-1;++w)d(e[f+w]),d(this.separator);if(p>0){d(e[f+p-1]);for(let w=0;w<c;++w)d(this.separator),d(this.rightPad)}else{for(let w=0;w<c-1;++w)d(this.rightPad),d(this.separator);d(this.rightPad)}}}compute(e,r){let o=e.length,n=r.length;if(n>0){let l=r[0];if(l!==0)throw new Error(`First split value must be 0, got ${l}`);for(let u=1;u<n;++u){let c=r[u]>=l;if(c=c&&r[u]<=o,!c)throw new Error(`Invalid split value ${r[u]}, must be in [${l}, ${o}]`);l=r[u]}if(l!==o)throw new Error(`Last split value must be data size. Expected ${o}, got ${l}`)}let s=n-1,i=x.getArrayFromDType("int32",n);if(o===0||n===0){let l=new Array(o);for(let u=0;u<=s;++u)i[u]=0;return[l,i]}i[0]=0;for(let l=1;l<=s;++l){let u=r[l]-r[l-1],c=0;this.nGramWidths.forEach(p=>{c+=this.getNumNGrams(u,p)}),this.preserveShort&&u>0&&c===0&&(c=1),i[l]=i[l-1]+c}let a=new Array(i[s]);for(let l=0;l<s;++l){let u=r[l],c=i[l];if(this.nGramWidths.forEach(p=>{let f=r[l+1]-r[l],m=this.getNumNGrams(f,p);this.createNGrams(e,u,a,c,m,p),c+=m}),this.preserveShort&&c===i[l]){let p=r[l+1]-r[l];if(p===0)continue;let f=p+2*this.padWidth;this.createNGrams(e,u,a,c,1,f)}}return[a,i]}};function _p(t,e,r,o,n,s,i,a){return new Hi(r,o,n,s,i,a).compute(t,e)}function gw(t,e,r,o){if(!t.length)return;if(e.length===0){for(let s=0;s<t.length;++s)o.push(t.subarray(s,s+1));return}if(e.length===1){let s=e[0],i=t.indexOf(s);for(;i!==-1;){let a=t.subarray(0,i);(!r||a.length!==0)&&o.push(a),t=t.subarray(i+1),i=t.indexOf(s)}(!r||t.length!==0)&&o.push(t);return}let n=0;for(let s=0;s<t.length+1;s++)if(s===t.length||e.indexOf(t[s])!==-1){let i=t.subarray(n,s);(!r||i.length!==0)&&o.push(i),n=s+1}}function Np(t,e,r){let o=t.length,n=[],s=0,i=0,a=new Array(o);for(let f=0;f<o;++f){let m=n.length;gw(t[f],e,r,n);let h=n.length-m;a[f]=h,s+=h,i=Math.max(i,h)}let l=x.getArrayFromDType("int32",s*2),u=new Array(s),c=[o,i],p=0;for(let f=0;f<o;++f)for(let m=0;m<a[f];++m)l[p*2]=f,l[p*2+1]=m,u[p]=n[p],++p;return[l,u,c]}function kp(t,e){let r=x.getArrayFromDType("int32",t.length);for(let o=0;o<t.length;++o)r[o]=x.fingerPrint64(t[o]).modulo(e).getLowBitsUnsigned();return r}var Ki=K(((t,e)=>t-e)),xw=Mr(((t,e,r,o)=>({real:t-r,imag:e-o}))),$D=j("Sub",Ki,xw);function Dp(t,e){let r=new Array(t.rank);for(let n=0;n<r.length;n++)r[n]=t.shape[n]*e[n];let o=X(r,t.dtype);for(let n=0;n<o.values.length;++n){let s=o.indexToLoc(n),i=new Array(t.rank);for(let l=0;l<i.length;l++)i[l]=s[l]%t.shape[l];let a=t.locToIndex(i);o.values[n]=t.values[a]}return o}var wo=(t,e)=>{let r=e.value-t.value;return r===0?t.index-e.index:r};function Op(t,e,r=0,o=t.length-1){for(;o>r;){if(o-r>600){let a=o-r+1,l=e-r+1,u=Math.log(a),c=.5*Math.exp(2*u/3),p=.5*Math.sqrt(u*c*(a-c)/a)*Math.sign(l-a/2),f=Math.max(r,Math.floor(e-l*c/a+p)),m=Math.min(o,Math.floor(e+(a-l)*c/a+p));Op(t,e,f,m)}let n=t[e],s=r,i=o;for(x.swap(t,r,e),wo(t[o],n)>0&&x.swap(t,r,o);s<i;){for(x.swap(t,s,i),s++,i--;wo(t[s],n)<0;)s=s+1;for(;wo(t[i],n)>0;)i=i-1}wo(t[r],n)===0?x.swap(t,r,i):(i=i+1,x.swap(t,i,o)),i<=e&&(r=i+1),e<=i&&(o=i-1)}}function Bp(t,e,r,o,n){let s=e[e.length-1],[i,a]=[t.length/s,s],l=x.getTypedArrayFromDType(r,i*o),u=x.getTypedArrayFromDType("int32",i*o);for(let p=0;p<i;p++){let f=p*a,m=t.subarray(f,f+a),h=new Array(m.length);m.forEach((w,b)=>h[b]={value:w,index:b}),o<h.length&&(Op(h,o),h=h.slice(0,o)),n&&h.sort(wo);let y=p*o,g=l.subarray(y,y+o),d=u.subarray(y,y+o);for(let w=0;w<o;w++)g[w]=h[w].value,d[w]=h[w].index}let c=e.slice();return c[c.length-1]=o,[X(c,r,l),X(c,"int32",u)]}function Mp(t,e,r,o){let n=x.parseAxisParam(e,r)[0],s=[1,r[0],1];for(let h=0;h<n;h++)s[0]*=r[h];s[1]=r[n];for(let h=n+1;h<r.length;h++)s[2]*=r[h];let i=new Map,a=new Int32Array(r[n]),l=new Qe(s,o,t),u=[],c=s[0]===1&&s[2]===1;for(let h=0;h<r[n];h++){let y;if(c)y=t[h].toString();else{let d=[];for(let w=0;w<s[0];w++)for(let b=0;b<s[2];b++)d.push(l.get(w,h,b));y=d.join(",")}let g=i.get(y);if(g!=null)a[h]=g;else{let d=i.size;i.set(y,d),a[h]=d,u.push(h)}}let p=s.slice();p[1]=i.size;let f=new Qe(p,o);u.forEach((h,y)=>{for(let g=0;g<s[0];g++)for(let d=0;d<s[2];d++)f.set(l.get(g,h,d),g,y,d)});let m=r.slice();return m[n]=p[1],{outputValues:f.values,outputShape:m,indices:a}}var{addImpl:Pp,bincountImpl:_O,bincountReduceImpl:NO,bitwiseAndImpl:kO,castImpl:Lp,ceilImpl:DO,concatImpl:Up,equalImpl:OO,expImpl:BO,expm1Impl:MO,floorImpl:PO,gatherNdImpl:LO,gatherV2Impl:UO,greaterImpl:GO,greaterEqualImpl:WO,lessImpl:VO,lessEqualImpl:zO,linSpaceImpl:qO,logImpl:HO,maxImpl:Gp,maximumImpl:KO,minimumImpl:XO,multiplyImpl:Wp,negImpl:jO,notEqualImpl:Vp,prodImpl:YO,raggedGatherImpl:ZO,raggedRangeImpl:JO,raggedTensorToTensorImpl:QO,rangeImpl:eB,rsqrtImpl:tB,scatterImpl:rB,sigmoidImpl:zp,simpleAbsImpl:qp,sliceImpl:Hp,sparseFillEmptyRowsImpl:oB,sparseReshapeImpl:nB,sparseSegmentReductionImpl:sB,sqrtImpl:iB,staticRegexReplaceImpl:aB,stridedSliceImpl:lB,stringNGramsImpl:uB,stringSplitImpl:cB,stringToHashBucketFastImpl:pB,subImpl:Kp,tileImpl:fB,topKImpl:mB,transposeImpl:rr,uniqueImpl:hB}=Xi;function ji(t,e){return["x","y","z","w","u","v"].slice(0,e).map(r=>`${t}.${r}`)}function Ye(t,e){return e===1?[t]:ji(t,e)}function Xp(t,e){if(t===1)return"rc";let r="";for(let o=0;o<t;o++)r+=e[o],o<t-1&&(r+=",");return r}var On=class{constructor(e){if(this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.outputShape=e,this.rank=e.length,this.enableShapeUniforms=z(this.outputShape.length),this.rank===0)this.userCode=`
        void main() {
          setOutput(vec4(getA(), 0., 0., 0.));
        }
      `;else{let r=Ye("rc",this.rank),o=pe(this.rank),n=this.getOutOfBoundsCondition(r),s=this.getSetup(r),i=this.getOutput(r);this.userCode=`
        void main() {
          ${o} rc = getOutputCoords();

          if(${n}) {
            setOutput(vec4(0));
          } else {
            ${s}

            setOutput(vec4(${i}));
          }
        }
      `}}getSourceCoordsArr(e){let r=[];for(let o=0;o<=1;o++)for(let n=0;n<=1;n++){let s=`${o===0?"r":"rp1"}, ${n===0?"c":"cp1"}`;for(let i=2;i<this.rank;i++)s=`${e[e.length-1-i]},`+s;r.push(s)}return r}getOutOfBoundsCondition(e){if(this.rank===1)return`rc > ${this.enableShapeUniforms?"outShape":this.outputShape[0]}`;let r="";for(let o=this.rank-2;o<this.rank;o++)r+=`${e[o]} >= ${this.enableShapeUniforms?`outShape[${o}]`:this.outputShape[o]}`,o<this.rank-1&&(r+="||");return r}getSetup(e){if(this.rank===1)return"";let r=e.slice(-2),o=this.enableShapeUniforms?`outShape[${this.rank} - 1]`:this.outputShape[this.rank-1],n=this.enableShapeUniforms?`outShape[${this.rank} - 2]`:this.outputShape[this.rank-2];return`
      int r = ${r[0]};
      int c = ${r[1]};
      int rp1 = r + 1;
      int cp1 = c + 1;

      bool cEdge = cp1 >= ${o};
      bool rEdge = rp1 >= ${n};
    `}getOutput(e){let r=this.getSourceCoordsArr(e);return this.rank===1?`getA(rc), (rc + 1 >= ${this.enableShapeUniforms?"outShape":this.outputShape[0]} ? 0. : getA(rc + 1)), 0, 0`:`getA(${r[0]}),
            cEdge ? 0. : getA(${r[1]}),
            rEdge ? 0. : getA(${r[2]}),
            rEdge || cEdge ? 0. : getA(${r[3]})`}};var Pr=class{constructor(e,r){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"inputShape",type:"ivec3"}],this.outputShape=e,this.enableShapeUniforms=z(this.outputShape.length);let o="";for(let n=0;n<4;n++){let s="thisRC = rc;";n%2===1&&(s+="thisRC.z += 1;"),n>1&&(s+="thisRC.y += 1;"),o+=`
        ${s}
        ${n>0?"if(thisRC.y < rows && thisRC.z < cols){":""}
          int flatIndex = getFlatIndex(thisRC);

          ivec3 inputRC = inputCoordsFromReshapedOutCoords(flatIndex);
          vec2 inputRCInnerDims = vec2(float(inputRC.y),float(inputRC.z));

          result[${n}] =
            getChannel(getA(inputRC.x, inputRC.y, inputRC.z), inputRCInnerDims);
        ${n>0?"}":""}
      `}this.userCode=`
      ${ww(r,this.enableShapeUniforms)}
      ${this.enableShapeUniforms?Ar():Rr(e)}

      void main() {
        ivec3 rc = getOutputCoords();

        vec4 result = vec4(0.);

        ivec3 thisRC;
        int rows = ${this.enableShapeUniforms?"outShape[1]":e[1]};
        int cols = ${this.enableShapeUniforms?"outShape[2]":e[2]};

        ${o}

        setOutput(result);
      }
    `}};function ww(t,e){return`
    ivec3 inputCoordsFromReshapedOutCoords(int index) {
      ${e?Nc(["r","c","d"],"inputShape"):je(["r","c","d"],t)}
      return ivec3(r, c, d);
    }
  `}var Bn=class{constructor(e){this.gpgpu=e,this.numUsedTextures=0,this.numFreeTextures=0,this._numBytesAllocated=0,this._numBytesFree=0,this.freeTextures={},this.usedTextures={},this.logEnabled=!1}acquireTexture(e,r,o){let n=Yp(r,o),s=Zp(e,n,o);s in this.freeTextures||(this.freeTextures[s]=[]),s in this.usedTextures||(this.usedTextures[s]=[]);let i=jp(e,n,this.gpgpu.gl,this.gpgpu.textureConfig,o);if(this.freeTextures[s].length>0){this.numFreeTextures--,this.numUsedTextures++,this._numBytesFree-=i,this.log();let l=this.freeTextures[s].pop();return this.usedTextures[s].push(l),l}let a;return n===ue.PACKED_2X2_FLOAT32?a=this.gpgpu.createPackedMatrixTexture(e[0],e[1]):n===ue.PACKED_2X2_FLOAT16?a=this.gpgpu.createFloat16PackedMatrixTexture(e[0],e[1]):n===ue.UNPACKED_FLOAT32?a=this.gpgpu.createFloat32MatrixTexture(e[0],e[1]):n===ue.UNPACKED_FLOAT16?a=this.gpgpu.createFloat16MatrixTexture(e[0],e[1]):n===ue.PACKED_4X1_UNSIGNED_BYTE&&(a=this.gpgpu.createUnsignedBytesMatrixTexture(e[0],e[1])),this.usedTextures[s].push(a),this.numUsedTextures++,this._numBytesAllocated+=i,this.log(),a}releaseTexture(e,r,o,n){if(this.freeTextures==null)return;let s=Yp(o,n),i=Zp(r,s,n);i in this.freeTextures||(this.freeTextures[i]=[]);let a=jp(r,s,this.gpgpu.gl,this.gpgpu.textureConfig,n),l=v().getNumber("WEBGL_DELETE_TEXTURE_THRESHOLD");l!==-1&&this._numBytesAllocated>l?(this.gpgpu.deleteMatrixTexture(e.texture),this._numBytesAllocated-=a):(this.freeTextures[i].push(e),this.numFreeTextures++,this._numBytesFree+=a),this.numUsedTextures--;let u=this.usedTextures[i],c=u&&u.indexOf(e);if(c==null||c<0)throw new Error("Cannot release a texture that was never provided by this texture manager");u[c]=u[u.length-1],u.pop(),this.log()}log(){if(!this.logEnabled)return;let e=this.numFreeTextures+this.numUsedTextures;console.log("Free/Used",`${this.numFreeTextures} / ${this.numUsedTextures}`,`(${e})`);let r=this._numBytesFree/this._numBytesAllocated;console.log(`Bytes allocated: ${this._numBytesAllocated}`),console.log(`Bytes unused: ${this._numBytesFree} (${Math.round(100*r)}%)`)}get numBytesAllocated(){return this._numBytesAllocated}get numBytesFree(){return this._numBytesFree}getNumUsedTextures(){return this.numUsedTextures}getNumFreeTextures(){return this.numFreeTextures}dispose(){if(this.freeTextures!=null){for(let e in this.freeTextures)this.freeTextures[e].forEach(r=>{this.gpgpu.deleteMatrixTexture(r.texture)});for(let e in this.usedTextures)this.usedTextures[e].forEach(r=>{this.gpgpu.deleteMatrixTexture(r.texture)});this.freeTextures=null,this.usedTextures=null,this.numUsedTextures=0,this.numFreeTextures=0,this._numBytesAllocated=0,this._numBytesFree=0}}};function yw(t,e){let r=t;if(e===r.R32F)return 4;if(e===r.R16F)return 2;if(e===r.RGBA32F)return 16;if(e===t.RGBA)return 16;if(e===r.RGBA16F)return 8;if(e===r.RGBA8)return 4;throw new Error(`Unknown internal format ${e}`)}function jp(t,e,r,o,n){let s=bw(e,o),i;if(n){let[l,u]=nt(t[0],t[1]);i=l*u}else{let[l,u]=Jt(t[0],t[1]);i=l*u}let a=yw(r,s);return i*a}function bw(t,e){switch(t){case ue.PACKED_2X2_FLOAT32:return Ti(e);case ue.PACKED_2X2_FLOAT16:return Si(e);case ue.UNPACKED_FLOAT32:return yi(e);case ue.UNPACKED_FLOAT16:return bi(e);case ue.PACKED_4X1_UNSIGNED_BYTE:return Ei(e);default:throw new Error(`Unknown physical texture type ${t}`)}}function Ew(t){return v().getBool("WEBGL_RENDER_FLOAT32_ENABLED")?t?ue.PACKED_2X2_FLOAT32:ue.UNPACKED_FLOAT32:t?ue.PACKED_2X2_FLOAT16:ue.UNPACKED_FLOAT16}function Yp(t,e){if(t===xe.UPLOAD)return ue.PACKED_2X2_FLOAT32;if(t===xe.RENDER||t==null)return Ew(e);if(t===xe.DOWNLOAD||t===xe.PIXELS)return ue.PACKED_4X1_UNSIGNED_BYTE;throw new Error(`Unknown logical texture type ${t}`)}function Zp(t,e,r){return`${t[0]}_${t[1]}_${e}_${r}`}var Oe=class{constructor(e,r){this.variableNames=["A"],this.outputShape=e,this.enableShapeUniforms=z(this.outputShape.length),this.userCode=`
      float unaryOperation(float x) {
        ${r}
      }

      void main() {
        float x = getAAtOutCoords();
        float y = unaryOperation(x);

        setOutput(y);
      }
    `}},Jp="if (isnan(x)) return x;",Qp="return x;",Yi="return abs(x);";var ef="return (x >= 0.0) ? x : (exp(x) - 1.0);",tf=Jp+`
  return (x < 0.0) ? 0.0 : x;
`,rf=Jp+`
  return (x < 0.0) ? 0.0 : min(6.0, x);
`,st="return x;",of="return 1.0 / (1.0 + exp(-1.0 * x));";var sf="return x;",af=`
  vec4 result;

  result.r = (x.r >= 0.0) ? x.r : (exp(x.r) - 1.0);
  result.g = (x.g >= 0.0) ? x.g : (exp(x.g) - 1.0);
  result.b = (x.b >= 0.0) ? x.b : (exp(x.b) - 1.0);
  result.a = (x.a >= 0.0) ? x.a : (exp(x.a) - 1.0);

  return result;
`,lf=`
  vec4 result = x * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,uf=`
  vec4 result = min(x, vec4(6.)) * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,cf="return 1.0 / (1.0 + exp(-1.0 * x));",Ze=class{constructor(e,r){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e,this.enableShapeUniforms=z(this.outputShape.length),this.userCode=`
      vec4 unaryOperation(vec4 x) {
        ${r}
      }

      void main() {
        vec4 x = getAAtOutCoords();
        vec4 y = unaryOperation(x);

        setOutput(y);
      }
    `}};var Mn=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!1,this.outputShape=e,this.enableShapeUniforms=z(this.outputShape.length);let r=e.length,o=Ye("rc",r),n=pe(r),s=Xp(r,o),i=o.slice(-2),a=r<=1?"rc":`vec2(${i.join(",")})`;this.userCode=`
      void main() {
        ${n} rc = getOutputCoords();
        vec4 packedInput = getA(${s});

        setOutput(getChannel(packedInput, ${a}));
      }
    `}};var Sw=yn.whereImpl,vw=1e-7,Iw=1e-4,Pn={};function Cw(t){return t in Pn||(Pn[t]={}),Pn[t]}var $w=v().getNumber("CPU_HANDOFF_SIZE_THRESHOLD"),Rw=600;function Aw(){return v().global.screen==null?1024:v().global.screen.height*v().global.screen.width*window.devicePixelRatio*Rw/1024/1024}var yo=class t extends Rt{nextDataId(){return t.nextDataId++}constructor(e){if(super(),this.pendingRead=new WeakMap,this.pendingDisposal=new WeakSet,this.dataRefCount=new WeakMap,this.numBytesInGPU=0,this.uploadWaitMs=0,this.downloadWaitMs=0,this.lastGlFlushTime=0,this.warnedAboutMemory=!1,this.pendingDeletes=0,this.disposed=!1,!v().getBool("HAS_WEBGL"))throw new Error("WebGL is not supported on this device");let r;if(e!=null){if(e instanceof Or)r=e;else{let o=Fe(v().getNumber("WEBGL_VERSION"),e);r=new Or(o)}this.binaryCache={},this.gpgpuCreatedLocally=!1}else{let o=Fe(v().getNumber("WEBGL_VERSION"));r=new Or(o),this.binaryCache=Cw(v().getNumber("WEBGL_VERSION")),this.gpgpuCreatedLocally=!0}this.gpgpu=r,this.canvas=this.gpgpu.gl.canvas,this.textureManager=new Bn(this.gpgpu),this.numMBBeforeWarning=Aw(),this.texData=new Vr(this,Le())}numDataIds(){return this.texData.numDataIds()-this.pendingDeletes}writeTexture(e,r,o,n,s,i){let a=this.makeTensorInfo(r,o),l=this.texData.get(a.dataId);l.isPacked=!1,l.texture={texture:e,texShape:[n,s]},l.texShape=[n,s];let u=fo(r),c=new mo(u,!1,i),p=this.runWebGLProgram(c,[a],o,[[n,s]]);return p.shape=r,l.texture=null,this.disposeIntermediateTensorInfo(a),p.dataId}write(e,r,o){if((v().getBool("WEBGL_CHECK_NUMERICAL_PROBLEMS")||v().getBool("DEBUG"))&&this.checkNumericalProblems(e),o==="complex64"&&e!=null)throw new Error("Cannot write to a complex64 dtype. Please use tf.complex(real, imag).");let n={id:this.nextDataId()};return this.texData.set(n,{shape:r,dtype:o,values:e,usage:xe.UPLOAD,refCount:1}),n}refCount(e){return this.texData.has(e)?this.texData.get(e).refCount:0}incRef(e){let r=this.texData.get(e);r.refCount++}decRef(e){if(this.texData.has(e)){let r=this.texData.get(e);r.refCount--}}move(e,r,o,n,s){if(v().getBool("DEBUG")&&this.checkNumericalProblems(r),n==="complex64")throw new Error("Cannot write to a complex64 dtype. Please use tf.complex(real, imag).");this.texData.set(e,{shape:o,dtype:n,values:r,usage:xe.UPLOAD,refCount:s})}disposeIntermediateTensorInfo(e){this.disposeData(e.dataId)}readSync(e){let r=this.texData.get(e),{values:o,dtype:n,complexTensorInfos:s,slice:i,shape:a,isPacked:l}=r;if(i!=null){let f;l?f=new Ze(a,st):f=new Oe(a,st);let m=this.runWebGLProgram(f,[{dataId:e,shape:a,dtype:n}],n),h=this.readSync(m.dataId);return this.disposeIntermediateTensorInfo(m),h}if(o!=null)return this.convertAndCacheOnCPU(e);if(n==="string")return o;let u=this.activeTimers!=null,c;u&&(c=x.now());let p;if(n==="complex64"){let f=this.readSync(s.real.dataId),m=this.readSync(s.imag.dataId);p=F.mergeRealAndImagArrays(f,m)}else p=this.getValuesFromTexture(e);return u&&(this.downloadWaitMs+=x.now()-c),this.convertAndCacheOnCPU(e,p)}async read(e){if(this.pendingRead.has(e)){let h=this.pendingRead.get(e);return new Promise(y=>h.push(y))}let r=this.texData.get(e),{values:o,shape:n,slice:s,dtype:i,complexTensorInfos:a,isPacked:l}=r;if(s!=null){let h;l?h=new Ze(n,st):h=new Oe(n,st);let y=this.runWebGLProgram(h,[{dataId:e,shape:n,dtype:i}],i),g=this.read(y.dataId);return this.disposeIntermediateTensorInfo(y),g}if(o!=null)return this.convertAndCacheOnCPU(e);if(v().getBool("DEBUG")&&!v().getBool("WEBGL_DOWNLOAD_FLOAT_ENABLED")&&v().getNumber("WEBGL_VERSION")===2)throw new Error("tensor.data() with WEBGL_DOWNLOAD_FLOAT_ENABLED=false and WEBGL_VERSION=2 not yet supported.");let u=null,c;if(i!=="complex64"&&v().get("WEBGL_BUFFER_SUPPORTED")){c=this.decode(e);let h=this.texData.get(c.dataId);u=this.gpgpu.createBufferFromTexture(h.texture.texture,...lo(n))}this.pendingRead.set(e,[]),i!=="complex64"&&await this.gpgpu.createAndWaitForFence();let p;if(i==="complex64"){let h=await Promise.all([this.read(a.real.dataId),this.read(a.imag.dataId)]),y=h[0],g=h[1];p=F.mergeRealAndImagArrays(y,g)}else if(u==null)p=this.getValuesFromTexture(e);else{let h=x.sizeFromShape(n);p=this.gpgpu.downloadFloat32MatrixFromBuffer(u,h)}if(c!=null&&this.disposeIntermediateTensorInfo(c),u!=null){let h=this.gpgpu.gl;D(h,()=>h.deleteBuffer(u))}let f=this.convertAndCacheOnCPU(e,p),m=this.pendingRead.get(e);return this.pendingRead.delete(e),m.forEach(h=>h(f)),this.pendingDisposal.has(e)&&(this.pendingDisposal.delete(e),this.disposeData(e)&&Le().removeDataId(e,this),this.pendingDeletes--),f}readToGPU(e,r={}){let o=this.texData.get(e),{values:n,shape:s,slice:i,dtype:a,isPacked:l,texture:u}=o;if(a==="complex64")throw new Error("Does not support reading texture for complex64 dtype.");if(i!=null){let m;l?m=new Ze(s,st):m=new Oe(s,st);let h=this.runWebGLProgram(m,[{dataId:e,shape:s,dtype:a}],a),y=this.readToGPU(h,r);return this.disposeIntermediateTensorInfo(h),y}if(u==null)throw n!=null?new Error("Data is not on GPU but on CPU."):new Error("There is no data on GPU or CPU.");let c=this.decode(e,r.customTexShape),p=Le().makeTensorFromTensorInfo(c),f=this.texData.get(c.dataId);return Object.assign({tensorRef:p},f.texture)}bufferSync(e){let r=this.readSync(e.dataId);if(e.dtype==="string")try{let o=r.map(n=>x.decodeString(n));return X(e.shape,e.dtype,o)}catch{throw new Error("Failed to decode encoded string bytes into utf-8")}return X(e.shape,e.dtype,r)}checkNumericalProblems(e){if(e!=null)for(let r=0;r<e.length;r++){let o=e[r];if(!fc(o))throw v().getBool("WEBGL_RENDER_FLOAT32_CAPABLE")?Error(`The value ${o} cannot be represented with your current settings. Consider enabling float32 rendering: 'tf.env().set('WEBGL_RENDER_FLOAT32_ENABLED', true);'`):Error(`The value ${o} cannot be represented on this device.`)}}getValuesFromTexture(e){let{shape:r,dtype:o,isPacked:n}=this.texData.get(e),s=x.sizeFromShape(r);if(v().getBool("WEBGL_DOWNLOAD_FLOAT_ENABLED")){let f=this.decode(e),m=this.texData.get(f.dataId),h=this.gpgpu.downloadMatrixFromPackedTexture(m.texture.texture,...lo(r)).subarray(0,s);return this.disposeIntermediateTensorInfo(f),h}let i=v().getBool("WEBGL_PACK")&&n===!0,a=i?fo(r):r,l=i?new Fn(a):new An(a),u=this.runWebGLProgram(l,[{shape:a,dtype:o,dataId:e}],"float32"),c=this.texData.get(u.dataId),p=this.gpgpu.downloadByteEncodedFloatMatrixFromOutputTexture(c.texture.texture,c.texShape[0],c.texShape[1]).subarray(0,s);return this.disposeIntermediateTensorInfo(u),p}timerAvailable(){return v().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0}time(e){let r=this.activeTimers,o=[],n=!1;this.programTimersStack==null?(this.programTimersStack=o,n=!0):this.activeTimers.push(o),this.activeTimers=o,e();let s=x.flatten(this.activeTimers.map(l=>l.query)).filter(l=>l!=null),i=x.flatten(this.activeTimers.map(l=>l.name)).filter(l=>l!=null);this.activeTimers=r,n&&(this.programTimersStack=null);let a={uploadWaitMs:this.uploadWaitMs,downloadWaitMs:this.downloadWaitMs,kernelMs:null,wallMs:null};return(async()=>{if(v().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0){let l=await Promise.all(s);a.kernelMs=x.sum(l),a.getExtraProfileInfo=()=>l.map((u,c)=>({name:i[c],ms:u})).map(u=>`${u.name}: ${u.ms}`).join(", ")}else a.kernelMs={error:"WebGL query timers are not supported in this environment."};return this.uploadWaitMs=0,this.downloadWaitMs=0,a})()}memory(){return{unreliable:!1,numBytesInGPU:this.numBytesInGPU,numBytesInGPUAllocated:this.textureManager.numBytesAllocated,numBytesInGPUFree:this.textureManager.numBytesFree}}startTimer(){return v().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?this.gpgpu.beginQuery():{startMs:x.now(),endMs:null}}endTimer(e){return v().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?(this.gpgpu.endQuery(),e):(e.endMs=x.now(),e)}async getQueryTime(e){if(v().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0)return this.gpgpu.waitForQueryAndGetTime(e);let r=e;return r.endMs-r.startMs}disposeData(e,r=!1){if(this.pendingDisposal.has(e))return!1;if(!this.texData.has(e))return!0;if(r?this.texData.get(e).refCount=0:this.texData.get(e).refCount--,!r&&this.texData.get(e).refCount>0)return!1;if(this.pendingRead.has(e))return this.pendingDisposal.add(e),this.pendingDeletes++,!1;this.releaseGPUData(e);let{complexTensorInfos:o}=this.texData.get(e);return o!=null&&(this.disposeData(o.real.dataId,r),this.disposeData(o.imag.dataId,r)),this.texData.delete(e),!0}releaseGPUData(e){let{texture:r,dtype:o,texShape:n,usage:s,isPacked:i,slice:a}=this.texData.get(e),l=a&&a.origDataId||e,u=this.dataRefCount.get(l);u>1?this.dataRefCount.set(l,u-1):(this.dataRefCount.delete(l),r!=null&&(this.numBytesInGPU-=this.computeBytes(n,o),this.textureManager.releaseTexture(r,n,s,i)));let c=this.texData.get(e);c.texture=null,c.texShape=null,c.isPacked=!1,c.slice=null}getTexture(e){return this.uploadToGPU(e),this.texData.get(e).texture.texture}getDataInfo(e){return this.texData.get(e)}shouldExecuteOnCPU(e,r=$w){return v().getBool("WEBGL_CPU_FORWARD")&&e.every(o=>this.texData.get(o.dataId).texture==null&&x.sizeFromShape(o.shape)<r)}getGPGPUContext(){return this.gpgpu}where(e){F.warn("tf.where() in webgl locks the UI thread. Call tf.whereAsync() instead");let r=e.dataSync();return Sw(e.shape,r)}packedUnaryOp(e,r,o){let n=new Ze(e.shape,r),s=this.compileAndRun(n,[e],o);return Le().makeTensorFromTensorInfo(s)}abs(e){if(this.shouldExecuteOnCPU([e])&&e.dtype!=="complex64"){let n=qp(this.texData.get(e.dataId).values);return this.makeOutput(e.shape,e.dtype,n)}if(v().getBool("WEBGL_PACK_UNARY_OPERATIONS"))return this.packedUnaryOp(e,Yi,e.dtype);let r=new Oe(e.shape,Yi),o=this.compileAndRun(r,[e]);return Le().makeTensorFromTensorInfo(o)}makeTensorInfo(e,r,o){let n;if(r==="string"&&o!=null&&o.length>0&&x.isString(o[0])){let s=o.map(i=>x.encodeString(i));n=this.write(s,e,r)}else n=this.write(o,e,r);return this.texData.get(n).usage=null,{dataId:n,shape:e,dtype:r}}makeOutput(e,r,o){return Le().makeTensorFromTensorInfo(this.makeTensorInfo(e,r,o),this)}unpackTensor(e){let r=new Mn(e.shape);return this.runWebGLProgram(r,[e],e.dtype)}packTensor(e){let r=new On(e.shape);return this.runWebGLProgram(r,[e],e.dtype,null,!0)}packedReshape(e,r){let o=[St(e.shape),...vt(e.shape)],n={dtype:e.dtype,shape:o,dataId:e.dataId},s=[St(r),...vt(r)],i=new Pr(s,o),a=!0,l=[o],u=this.runWebGLProgram(i,[n],e.dtype,l,a);return{dataId:u.dataId,shape:r,dtype:u.dtype}}decode(e,r){let o=this.texData.get(e),{isPacked:n,shape:s,dtype:i}=o;if(r!=null){let f=x.sizeFromShape(s),m=r[0]*r[1]*4;x.assert(f<=m,()=>"customTexShape is too small. Row * Column * 4 should be equal or larger than the size of the tensor data.")}let a=fo(s),l;n?l=new Rn(a):l=new $n(a);let u=!0,c=[r??lo(a)],p=this.runWebGLProgram(l,[{shape:a,dtype:i,dataId:e}],i,c,u,r);return{dtype:i,shape:s,dataId:p.dataId}}runWebGLProgram(e,r,o,n,s=!1,i){let a=this.makeTensorInfo(e.outputShape,o),l=this.texData.get(a.dataId);if(e.packedOutput&&(l.isPacked=!0),e.outPackingScheme===Tt.DENSE){let d=i??lo(e.outputShape);l.texShape=d.map(w=>w*2)}if(e.outTexUsage!=null&&(l.usage=e.outTexUsage),x.sizeFromShape(a.shape)===0)return l.values=x.getTypedArrayFromDType(a.dtype,0),a;let u=[],c=r.map(d=>{if(d.dtype==="complex64")throw new Error("GPGPUProgram does not support complex64 input. For complex64 dtypes, please separate the program into real and imaginary parts.");let w=this.texData.get(d.dataId);if(w.texture==null){if(!e.packedInputs&&x.sizeFromShape(d.shape)<=v().getNumber("WEBGL_SIZE_UPLOAD_UNIFORM"))return{shape:d.shape,texData:null,isUniform:!0,uniformValues:w.values};e.packedInputs&&(w.isPacked=!0,w.shape=d.shape)}if(this.uploadToGPU(d.dataId),!!w.isPacked!=!!e.packedInputs)d=w.isPacked?this.unpackTensor(d):this.packTensor(d),u.push(d),w=this.texData.get(d.dataId);else if(w.isPacked&&!Qt(w.shape,d.shape)){let b=d,I=d.shape;d.shape=w.shape,d=this.packedReshape(d,I),u.push(d),w=this.texData.get(d.dataId),b.shape=I}return{shape:d.shape,texData:w,isUniform:!1}});this.uploadToGPU(a.dataId);let p={shape:a.shape,texData:l,isUniform:!1},f=Uc(e,c,p),m=this.getAndSaveBinary(f,()=>Pc(this.gpgpu,e,c,p)),h=this.activeTimers!=null,y;h&&(y=this.startTimer()),v().get("ENGINE_COMPILE_ONLY")||Lc(this.gpgpu,m,c,p,n),u.forEach(d=>this.disposeIntermediateTensorInfo(d)),h&&(y=this.endTimer(y),this.activeTimers.push({name:e.constructor.name,query:this.getQueryTime(y)}));let g=v().getNumber("WEBGL_FLUSH_THRESHOLD");if(g>0){let d=x.now();d-this.lastGlFlushTime>g&&(this.gpgpu.gl.flush(),this.lastGlFlushTime=d)}if(!v().getBool("WEBGL_LAZILY_UNPACK")&&l.isPacked&&s===!1){let d=this.unpackTensor(a);return this.disposeIntermediateTensorInfo(a),d}return a}compileAndRun(e,r,o,n,s=!1){return o=o||r[0].dtype,this.runWebGLProgram(e,r,o,n,s)}getAndSaveBinary(e,r){return e in this.binaryCache||(this.binaryCache[e]=r()),this.binaryCache[e]}getTextureManager(){return this.textureManager}dispose(){this.disposed||(v().getBool("IS_TEST")||Object.keys(this.binaryCache).forEach(r=>{this.gpgpu.deleteProgram(this.binaryCache[r].webGLProgram),delete this.binaryCache[r]}),this.textureManager.dispose(),this.canvas!=null&&typeof HTMLCanvasElement<"u"&&this.canvas instanceof HTMLCanvasElement?this.canvas.remove():this.canvas=null,this.gpgpuCreatedLocally&&(this.gpgpu.program=null,this.gpgpu.dispose()),this.disposed=!0)}floatPrecision(){return this.floatPrecisionValue==null&&(this.floatPrecisionValue=V(()=>{if(!v().get("WEBGL_RENDER_FLOAT32_ENABLED")){let e=v().getBool("DEBUG");v().set("DEBUG",!1);let r=this.abs(he(1e-8)).dataSync()[0];if(v().set("DEBUG",e),r>0)return 32}return 16})),this.floatPrecisionValue}epsilon(){return this.floatPrecision()===32?vw:Iw}uploadToGPU(e){let r=this.texData.get(e),{shape:o,dtype:n,values:s,texture:i,usage:a,isPacked:l}=r;if(i!=null)return;let u=this.activeTimers!=null,c;u&&(c=x.now());let p=r.texShape;if(p==null&&(p=Ic(o,l),r.texShape=p),s!=null){let f=fo(o),m,h=p[1],y=p[0],g=s instanceof Uint8Array||s instanceof Uint8ClampedArray;(l||!g)&&([h,y]=nt(p[0],p[1])),l?m=new _n(f,g):m=new mo(f,g);let d=g?[y,h]:p,w=this.makeTensorInfo(d,n),b=this.texData.get(w.dataId);g?b.usage=xe.PIXELS:b.usage=xe.UPLOAD,b.texShape=d,this.gpgpu.uploadDenseMatrixToTexture(this.getTexture(w.dataId),h,y,s);let I=[[y,h]],$=this.runWebGLProgram(m,[w],n,I,!0),R=this.texData.get($.dataId);r.texShape=R.texShape,r.isPacked=R.isPacked,r.usage=R.usage,v().get("ENGINE_COMPILE_ONLY")?this.disposeData($.dataId):(r.texture=R.texture,r.values=null,this.texData.delete($.dataId)),this.disposeIntermediateTensorInfo(w),u&&(this.uploadWaitMs+=x.now()-c)}else{let f=this.acquireTexture(p,a,n,l);r.texture=f}}convertAndCacheOnCPU(e,r){let o=this.texData.get(e),{dtype:n}=o;return r!=null&&(o.values=Fw(r,n)),o.values}acquireTexture(e,r,o,n){if(this.numBytesInGPU+=this.computeBytes(e,o),!this.warnedAboutMemory&&this.numBytesInGPU>this.numMBBeforeWarning*1024*1024){let s=(this.numBytesInGPU/1024/1024).toFixed(2);this.warnedAboutMemory=!0,console.warn(`High memory usage in GPU: ${s} MB, most likely due to a memory leak`)}return this.textureManager.acquireTexture(e,r,n)}computeBytes(e,r){return e[0]*e[1]*x.bytesPerElement(r)}checkCompileCompletion(){for(let[,e]of Object.entries(this.binaryCache))this.checkCompletion_(e)}async checkCompileCompletionAsync(){let e=[];if(this.gpgpu.parallelCompilationExtension){for(let[,r]of Object.entries(this.binaryCache))e.push(this.checkCompletionAsync_(r));return Promise.all(e)}else{for(let[,r]of Object.entries(this.binaryCache)){let o=new Promise(n=>{try{this.checkCompletion_(r),n(!0)}catch(s){throw s}});e.push(o)}return Promise.all(e)}}async checkCompletionAsync_(e){return this.gpgpu.gl.getProgramParameter(e.webGLProgram,this.gpgpu.parallelCompilationExtension.COMPLETION_STATUS_KHR)?this.checkCompletion_(e):(await ai(),this.checkCompletionAsync_(e))}checkCompletion_(e){if(this.gpgpu.gl.getProgramParameter(e.webGLProgram,this.gpgpu.gl.LINK_STATUS)===!1)throw console.log(this.gpgpu.gl.getProgramInfoLog(e.webGLProgram)),this.gpgpu.gl.getShaderParameter(e.fragmentShader,this.gpgpu.gl.COMPILE_STATUS)===!1?(hi(e.source,this.gpgpu.gl.getShaderInfoLog(e.fragmentShader)),new Error("Failed to compile fragment shader.")):new Error("Failed to link vertex and fragment shaders.");return!0}getUniformLocations(){for(let e of Object.values(this.binaryCache)){this.gpgpu.buildVao(e.webGLProgram);let{variablesLocations:r,customUniformLocations:o,infLoc:n,nanLoc:s,outShapeLocation:i,outShapeStridesLocation:a,outTexShapeLocation:l}=wi(this.gpgpu,e.program,e.webGLProgram);e.variablesLocations=r,e.customUniformLocations=o,e.infLoc=n,e.nanLoc=s,e.outShapeLocation=i,e.outShapeStridesLocation=a,e.outTexShapeLocation=l}}createTensorFromGPUData(e,r,o){e.channels=e.channels||"RGBA";let{texture:n,height:s,width:i,channels:a}=e,l=Le().backend;if(!l.gpgpu.gl.isTexture(n))throw new Error("The texture is invalid. Also, please make sure the texture and the TFJS WebGL backend are using the same canvas. If you want to use your own custom canvas, you have to create and use the custom TFJS WebGL backend created from the canvas through 'new tf.MathBackendWebGL(customCanvas)'.");let u=l.writeTexture(n,r,o,s,i,a);return Le().makeTensorFromDataId(u,r,o,l)}};yo.nextDataId=0;function Fw(t,e){if(e==="float32"||e==="complex64")return t;if(e==="int32"||e==="bool"){let r=e==="int32"?new Int32Array(t.length):new Uint8Array(t.length);for(let o=0;o<r.length;++o)r[o]=Math.round(t[o]);return r}else throw new Error(`Unknown dtype ${e}`)}var or=class{constructor(e,r,o){this.variableNames=["A","B"],this.outputShape=F.assertAndGetBroadcastShape(r,o),this.enableShapeUniforms=z(this.outputShape.length),this.userCode=`
      float binaryOperation(float a, float b) {
        ${e}
      }

      void main() {
        float a = getAAtOutCoords();
        float b = getBAtOutCoords();
        setOutput(binaryOperation(a, b));
      }
    `}};var Lr=class{constructor(e,r,o,n=!1){this.variableNames=["A","B"],this.supportsBroadcasting=!0,this.packedInputs=!0,this.packedOutput=!0,this.outputShape=F.assertAndGetBroadcastShape(r,o);let s=this.outputShape.length;this.enableShapeUniforms=z(s);let i="";if(n)if(s===0||x.sizeFromShape(this.outputShape)===1)i=`
          result.y = 0.;
          result.z = 0.;
          result.w = 0.;
        `;else if(i=`
          ${pe(s)} coords = getOutputCoords();
        `,s===1)this.enableShapeUniforms?i+=`
            result.y = (coords + 1) >= outShape ? 0. : result.y;
            result.z = 0.;
            result.w = 0.;
          `:i+=`
            result.y = (coords + 1) >= ${this.outputShape[0]} ? 0. : result.y;
            result.z = 0.;
            result.w = 0.;
          `;else{let l=Ye("coords",s);this.enableShapeUniforms?i+=`
            bool nextRowOutOfBounds =
              (${l[s-2]} + 1) >= outShape[${s} - 2];
            bool nextColOutOfBounds =
              (${l[s-1]} + 1) >= outShape[${s} - 1];
            result.y = nextColOutOfBounds ? 0. : result.y;
            result.z = nextRowOutOfBounds ? 0. : result.z;
            result.w = nextColOutOfBounds || nextRowOutOfBounds ? 0. : result.w;
          `:i+=`
            bool nextRowOutOfBounds =
              (${l[s-2]} + 1) >= ${this.outputShape[s-2]};
            bool nextColOutOfBounds =
              (${l[s-1]} + 1) >= ${this.outputShape[s-1]};
            result.y = nextColOutOfBounds ? 0. : result.y;
            result.z = nextRowOutOfBounds ? 0. : result.z;
            result.w = nextColOutOfBounds || nextRowOutOfBounds ? 0. : result.w;
          `}this.userCode=`
      vec4 binaryOperation(vec4 a, vec4 b) {
        ${e}
      }

      void main() {
        vec4 a = getAAtOutCoords();
        vec4 b = getBAtOutCoords();

        vec4 result = binaryOperation(a, b);
        ${i}

        setOutput(result);
      }
    `}};function ve(t){let{inputs:e,backend:r}=t,{x:o}=e;return r.incRef(o.dataId),{dataId:o.dataId,shape:o.shape,dtype:o.dtype}}var pf={kernelName:kt,backendName:"webgl",kernelFunc:ve};function It(t){let{inputs:e,backend:r}=t,{real:o,imag:n}=e,s=r.makeTensorInfo(o.shape,"complex64"),i=r.texData.get(s.dataId),a=ve({inputs:{x:o},backend:r}),l=ve({inputs:{x:n},backend:r});return i.complexTensorInfos={real:a,imag:l},s}var ff="return (a < 0.) ? b * a : a;",mf=`
  vec4 aLessThanZero = vec4(lessThan(a, vec4(0.)));
  return (aLessThanZero * (b * a)) + ((vec4(1.0) - aLessThanZero) * a);
`;var hf="return (a < 0.) ? b * a : a;",df=`
  vec4 aLessThanZero = vec4(lessThan(a, vec4(0.)));
  return (aLessThanZero * (b * a)) + ((vec4(1.0) - aLessThanZero) * a);
`;var gf="if (isnan(x)) return x;";function bo({opSnippet:t,packedOpSnippet:e,cpuKernelImpl:r,dtype:o}){return({inputs:n,backend:s})=>{let{x:i}=n,a=s,l=o||i.dtype;if(a.shouldExecuteOnCPU([i])&&r!=null){let p=a.texData.get(i.dataId),f=r(p.values,l);return a.makeTensorInfo(i.shape,l,f)}let u=v().getBool("WEBGL_PACK_UNARY_OPERATIONS")&&e!=null,c;return u?c=new Ze(i.shape,e):c=new Oe(i.shape,t),a.runWebGLProgram(c,[i],l)}}function Ct({opSnippet:t,packedOpSnippet:e,checkOutOfBounds:r=!1,supportsComplex:o=!1,cpuKernelImpl:n,dtype:s}){return({inputs:i,backend:a})=>{let{a:l,b:u}=i,c=a;if(o&&l.dtype==="complex64"){let h=c.texData.get(l.dataId),y=c.texData.get(u.dataId),[g,d]=[[h.complexTensorInfos.real,y.complexTensorInfos.real],[h.complexTensorInfos.imag,y.complexTensorInfos.imag]].map(b=>{let[I,E]=b,$={dataId:I.dataId,dtype:I.dtype,shape:l.shape},R={dataId:E.dataId,dtype:E.dtype,shape:u.shape},_=new or(t,l.shape,u.shape);return c.runWebGLProgram(_,[$,R],_e(I.dtype,E.dtype))}),w=It({inputs:{real:g,imag:d},backend:c});return c.disposeIntermediateTensorInfo(g),c.disposeIntermediateTensorInfo(d),w}let p=s||_e(l.dtype,u.dtype);if((l.dtype==="string"||u.dtype==="string"||c.shouldExecuteOnCPU([l,u]))&&n!=null){let h=c.texData.get(l.dataId).values,y=c.texData.get(u.dataId).values,g=l.dtype==="string"?F.fromUint8ToStringArray(h):h,d=l.dtype==="string"?F.fromUint8ToStringArray(y):y,[w,b]=n(l.shape,u.shape,g,d,p),I=c.makeTensorInfo(b,p),E=c.texData.get(I.dataId);return E.values=w,I}let f=v().getBool("WEBGL_PACK_BINARY_OPERATIONS")&&e!=null,m;return f?m=new Lr(e,l.shape,u.shape,r):m=new or(t,l.shape,u.shape),c.runWebGLProgram(m,[l,u],p)}}function ht(t,e=!1){if(t==="linear")return e?sf:Qp;if(t==="relu")return e?lf:tf;if(t==="elu")return e?af:ef;if(t==="relu6")return e?uf:rf;if(t==="prelu")return e?df:hf;if(t==="leakyrelu")return e?mf:ff;if(t==="sigmoid")return e?cf:of;throw new Error(`Activation ${t} has not been implemented for the WebGL backend.`)}var Ln=class{constructor(e,r=!1,o=null,n=!1,s=!1){this.variableNames=["x","W"],this.outputShape=e.outShape;let i=e.padInfo.top,a=e.padInfo.left,l=e.strideHeight,u=e.strideWidth,c=e.dilationHeight,p=e.dilationWidth,f=e.filterHeight,m=e.filterWidth,h=Math.floor(e.inChannels/4)*4,y=e.inChannels%4,g=e.dataFormat==="channelsLast",d=g?1:2,w=g?2:3,b=g?3:1,I="",E="";o&&(n?I=`float activation(float a) {
          float b = getPreluActivationWeightsAtOutCoords();
          ${o}
        }`:s?I=`float activation(float a) {
          float b = getLeakyreluAlphaAtOutCoords();
          ${o}
        }`:I=`
          float activation(float x) {
            ${o}
          }
        `,E="result = activation(result);");let $=r?"result += getBiasAtOutCoords();":"";r&&this.variableNames.push("bias"),n&&this.variableNames.push("preluActivationWeights"),s&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${I}

      const ivec2 strides = ivec2(${l}, ${u});
      const ivec2 pads = ivec2(${i}, ${a});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d2 = coords[${b}];

        ivec2 xRCCorner =
            ivec2(coords[${d}], coords[${w}]) * strides - pads;
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // Convolve x(?, ?, d1) with w(:, :, d1, d2) to get y(yR, yC, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${f}; wR++) {
          int xR = xRCorner + wR * ${c};

          if (xR < 0 || xR >= ${e.inHeight}) {
            continue;
          }

          for (int wC = 0; wC < ${m}; wC++) {
            int xC = xCCorner + wC * ${p};

            if (xC < 0 || xC >= ${e.inWidth}) {
              continue;
            }

            for (int d1 = 0; d1 < ${h}; d1 += 4) {
              vec4 wValues = vec4(
                getW(wR, wC, d1, d2),
                getW(wR, wC, d1 + 1, d2),
                getW(wR, wC, d1 + 2, d2),
                getW(wR, wC, d1 + 3, d2)
              );

              if (${g}) {
                vec4 xValues = vec4(
                  getX(batch, xR, xC, d1),
                  getX(batch, xR, xC, d1 + 1),
                  getX(batch, xR, xC, d1 + 2),
                  getX(batch, xR, xC, d1 + 3)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec4 xValues = vec4(
                  getX(batch, d1, xR, xC),
                  getX(batch, d1 + 1, xR, xC),
                  getX(batch, d1 + 2, xR, xC),
                  getX(batch, d1 + 3, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }
            }

            if (${y===1}) {

              if (${g}) {
                dotProd +=
                    getX(batch, xR, xC, ${h}) *
                    getW(wR, wC, ${h}, d2);
              } else {
                dotProd +=
                    getX(batch, ${h}, xR, xC) *
                    getW(wR, wC, ${h}, d2);
              }

            } else if (${y===2}) {
              vec2 wValues = vec2(
                getW(wR, wC, ${h}, d2),
                getW(wR, wC, ${h} + 1, d2)
              );

              if (${g}) {
                vec2 xValues = vec2(
                  getX(batch, xR, xC, ${h}),
                  getX(batch, xR, xC, ${h} + 1)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec2 xValues = vec2(
                  getX(batch, ${h}, xR, xC),
                  getX(batch, ${h} + 1, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }

            } else if (${y===3}) {
              vec3 wValues = vec3(
                getW(wR, wC, ${h}, d2),
                getW(wR, wC, ${h} + 1, d2),
                getW(wR, wC, ${h} + 2, d2)
              );

              if (${g}) {
                vec3 xValues = vec3(
                  getX(batch, xR, xC, ${h}),
                  getX(batch, xR, xC, ${h} + 1),
                  getX(batch, xR, xC, ${h} + 2)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec3 xValues = vec3(
                  getX(batch, ${h}, xR, xC),
                  getX(batch, ${h} + 1, xR, xC),
                  getX(batch, ${h} + 2, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }

            }
          }
        }

        float result = dotProd;
        ${$}
        ${E}
        setOutput(result);
      }
    `}};var Un=class{constructor(e,r=!1,o=null,n=!1,s=!1){this.variableNames=["x","W"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=z(this.outputShape.length);let i=e.padInfo.left,a=e.strideWidth,l=e.dilationWidth,u=e.filterHeight,c=e.filterWidth,p=c,f=`
       int xR; int xC; int xCOffset;
       vec4 wTexel; vec4 previous; vec4 final;`;for(let g=0;g<c;g++)f+=`
           vec4 xTexelC${g*2};
           int xTexelC${g*2}Ready;
           vec4 xTexelC${g*2+1};
           int xTexelC${g*2+1}Ready;
           vec4 xC${g};`;f+=`
     for (int r = 0; r < ${u}; r++) {
      for (int d1 = 0; d1 < ${e.inChannels}; d1 += 2) {
       `;for(let g=0;g<c;g++)f+=`
           xTexelC${g*2} = vec4(0.0);
           xTexelC${g*2}Ready = 0;
           xTexelC${g*2+1} = vec4(0.0);
           xTexelC${g*2+1}Ready = 0;
           xC${g} = vec4(0.0);`;f+=`
         xR = xRCorner + r * dilations[0];
         if (xR >=0 && xR < inDims[0]) {
       `;for(let g=0;g<(p+1)/2;g++){let d=g*2;if(f+=`
           xC = xCCorner + ${d*l};
           `,a===1){if(d<c&&(i%2===1?(f+=`
                 xCOffset = xC + 1;
                 if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${d}Ready == 0) {
                   xTexelC${d} = getX(batch, xR, xCOffset, d1);

                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${d}.zw = vec2(0.0);
                   }
                   xTexelC${d}Ready = 1;
                 }
               `,l===1&&d>0?f+=`
                 xC${d} = vec4(xTexelC${d-2}.zw, xTexelC${d}.xy);
                 `:f+=`
                   xCOffset = xC + 1 - 2;

                   if (xCOffset >= 0 && xCOffset < inDims[1]) {
                     previous = getX(batch, xR, xCOffset, d1);

                     // Need to manually clear unused channels in case
                     // we're reading from recycled texture.
                     if (xCOffset + 1 >= inDims[1]) {
                       previous.zw = vec2(0.0);
                     }

                     xC${d} = vec4(previous.zw, xTexelC${d}.xy);
                   } else {
                     xC${d} = vec4(0.0, 0.0, xTexelC${d}.xy);
                   }
                   `):f+=`
                 if (xC >= 0 && xC < inDims[1] && xTexelC${d}Ready == 0) {
                   xTexelC${d} = getX(batch, xR, xC, d1);
                   if (xC + 1 >= inDims[1]) {
                     xTexelC${d}.zw = vec2(0.0);
                   }
                   xTexelC${d}Ready = 1;
                 }

                 xC${d} = xTexelC${d};
                 `,d+1<c)){let w=i%2===0?x.nearestLargerEven(l):l;l%2===0&&i%2===1||l%2!==0&&i%2!==1?(f+=`
                   xCOffset = xC + imod(pads[1], 2) + ${w};

                   if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${d+1}Ready == 0) {
                     xTexelC${d+1} = getX(batch, xR, xCOffset, d1);

                     // Need to manually clear unused channels in case
                     // we're reading from recycled texture.
                     if (xCOffset + 1 >= inDims[1]) {
                       xTexelC${d+1}.zw = vec2(0.0);
                     }
                     xTexelC${d+1}Ready = 1;
                   }
                   `,l>1?f+=`
                     xCOffset -= 2;
                     if (xCOffset >= 0 && xCOffset < inDims[1]) {
                      previous = getX(batch, xR, xCOffset, d1);
                      xC${d+1} = vec4(previous.zw, xTexelC${d+1}.xy);
                     } else {
                      xC${d+1} = vec4(0.0, 0.0, xTexelC${d+1}.xy);
                     }
                     `:f+=`
                     xC${d+1} = vec4(xTexelC${d}.zw, xTexelC${d+1}.xy);
                     `):w===1?f+=`
                     xC${d+1} = xTexelC${d};
                     `:f+=`
                     xCOffset = xC + ${w};

                     if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${d+1}Ready == 0) {
                       xTexelC${d+1} = getX(batch, xR, xCOffset, d1);
                       if (xCOffset + 1 >= inDims[1]) {
                         xTexelC${d+1}.zw = vec2(0.0);
                       }
                       xTexelC${d+1}Ready = 1;
                     }

                     xC${d+1} = xTexelC${d+1};
                     `}}else d<c&&(i%2===1?(f+=`
                 xCOffset = xC + 1 - strides[1];
                 if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${d}Ready == 0) {
                   xTexelC${d} = getX(batch, xR, xCOffset, d1);
                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${d}.zw = vec2(0.0);
                   }
                   xTexelC${d}Ready = 1;
                 }

                 if(xC + 1 >= 0 && xC + 1 < inDims[1] && xTexelC${d+1}Ready == 0) {
                   xTexelC${d+1} = getX(batch, xR, xC + 1, d1);
                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xC + 2 >= inDims[1]) {
                     xTexelC${d+1}.zw = vec2(0.0);
                   }
                   xTexelC${d+1}Ready = 1;
                 }

                 xC${d} = vec4(xTexelC${d}.zw, xTexelC${d+1}.zw);
               `,d+1<c&&(f+=`
                   final = vec4(0.0);
                   xCOffset = xC + 1 + strides[1];
                   if(xCOffset >= 0 && xCOffset < inDims[1]) {
                     final = getX(batch, xR, xCOffset, d1);
                   }
                   xC${d+1} = vec4(xTexelC${d+1}.xy, final.xy);
                 `)):(f+=`
                 if(xC >= 0 && xC < inDims[1] && xTexelC${d}Ready == 0) {
                   xTexelC${d} = getX(batch, xR, xC, d1);
                   if (xC + 1 >= inDims[1]) {
                     xTexelC${d}.zw = vec2(0.0);
                   }
                   xTexelC${d}Ready = 1;
                 }

                 xCOffset = xC + strides[1];
                 if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${d+1}Ready == 0) {
                   xTexelC${d+1} = getX(batch, xR, xCOffset, d1);
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${d+1}.zw = vec2(0.);
                   }
                   xTexelC${d+1}Ready = 1;
                 }

                 xC${d} = vec4(
                   xTexelC${d}.xy, xTexelC${d+1}.xy);
               `,d+1<c&&(f+=`
                   xC${d+1} = vec4(xTexelC${d}.zw, xTexelC${d+1}.zw);
                 `)));d<c&&(f+=`
             wTexel = getW(r, ${d}, d1, d2);
             dotProd += xC${d}.xxzz * vec4(wTexel.xy, wTexel.xy);
             if(d1 + 1 < ${e.inChannels}) {
               dotProd += xC${d}.yyww * vec4(wTexel.zw, wTexel.zw);
             }
           `,d+1<c&&(f+=`
               wTexel = getW(r, ${d+1}, d1, d2);
               dotProd += xC${d+1}.xxzz * vec4(wTexel.xy, wTexel.xy);
               if(d1 + 1 < ${e.inChannels}) {
                 dotProd += xC${d+1}.yyww * vec4(wTexel.zw, wTexel.zw);
               }
             `))}f+=`
     }
   `,f+=`
     }
   `,f+=`
     }
   `;let m="",h="";o&&(n?m=`vec4 activation(vec4 a) {
           vec4 b = getPreluActivationWeightsAtOutCoords();
           ${o}
         }`:s?m=`vec4 activation(vec4 a) {
           vec4 b = getLeakyreluAlphaAtOutCoords();
           ${o}
         }`:m=`vec4 activation(vec4 x) {
           ${o}
         }`,h="result = activation(result);");let y=r?"result += getBiasAtOutCoords();":"";r&&this.variableNames.push("bias"),n&&this.variableNames.push("preluActivationWeights"),s&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
       ${m}

       void main() {
         ivec4 coords = getOutputCoords();
         int batch = coords.x;
         ivec2 xRCCorner = coords.yz * strides - pads;
         int d2 = coords.w;
         int xRCorner = xRCCorner.x;
         int xCCorner = xRCCorner.y;

         //intialize dotProd with a small epsilon seems to reduce GPU accuracy loss.
         vec4 dotProd = vec4(0.000000000000001);

         ${f}

         vec4 result = dotProd - vec4(0.000000000000001);
         ${y}
         ${h}
         setOutput(result);
       }
     `}};var Gn=class{constructor(e,r){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"inputShape",type:"ivec4"},{name:"pad",type:"ivec2"},{name:"stride",type:"ivec2"},{name:"dilation",type:"ivec2"},{name:"inChannels",type:"int"},{name:"itemsPerBlockRow",type:"int"},{name:"outWidth",type:"int"}],this.outputShape=e,this.enableShapeUniforms=z(this.outputShape.length);let{dataFormat:o}=r,n=re(),s=o==="channelsLast",i=s?1:2,a=s?2:3,l=this.enableShapeUniforms?"if(blockIndex < outShape[2] && pos < outShape[1]) {":`if(blockIndex < ${e[2]} && pos < ${e[1]}) {`,u="";for(let c=0;c<=1;c++)for(let p=0;p<=1;p++)u+=`
          blockIndex = rc.z + ${p};
          pos = rc.y + ${c};

          ${l}
            offsetY = int(blockIndex / outWidth) * stride[0] - pad[0];
            d0 = offsetY + dilation[0] * (pos / itemsPerBlockRow);

            if(d0 < inputShape[${i}] && d0 >= 0) {
              // Use custom imod instead mod. On Intel GPU, mod may generate
              // unexpected value.
              // https://github.com/tensorflow/tfjs/issues/5447
              offsetX = imod(blockIndex, outWidth) * stride[1] - pad[1];
              d1 = offsetX + dilation[1] * (imod(pos, itemsPerBlockRow) /
                  inChannels);

              if(d1 < inputShape[${a}] && d1 >= 0) {

                ch = imod(pos, inChannels);

                if (${s}) {
                  innerDims = vec2(d1, ch);
                  result[${c*2+p}] = getChannel(
                    getA(rc.x, d0, int(innerDims.x),
                    int(innerDims.y)), innerDims);
                } else {
                  innerDims = vec2(d0, d1);
                  result[${c*2+p}] = getChannel(
                    getA(rc.x, ch, int(innerDims.x),
                    int(innerDims.y)), innerDims);
                }
              }
            }
          }
        `;this.userCode=`
      void main() {
        ivec3 rc = getOutputCoords();

        vec4 result = vec4(0);

        int blockIndex, pos, offsetY, d0, offsetX, d1, ch;
        vec2 innerDims;

        ${u}

        ${n.output} = result;
      }
    `}};var Ur=class{constructor(e,r,o,n=!1,s=!1,i=!1,a=null,l=!1,u=!1){this.variableNames=["matrixA","matrixB"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=o,this.enableShapeUniforms=z(this.outputShape.length);let c=n?e[1]:e[2],p=Math.ceil(c/2),f=n?"i * 2, rc.y":"rc.y, i * 2",m=s?"rc.z, i * 2":"i * 2, rc.z",h=n?["a.xxyy","a.zzww"]:["a.xxzz","a.yyww"],y=s?["b.xzxz","b.ywyw"]:["b.xyxy","b.zwzw"],g="",d="";a&&(l?g=`vec4 activation(vec4 a) {
          vec4 b = getPreluActivationWeightsAtOutCoords();
          ${a}
        }`:u?g=`vec4 activation(vec4 a) {
          vec4 b = getLeakyreluAlphaAtOutCoords();
          ${a}
        }`:g=`vec4 activation(vec4 x) {
          ${a}
        }`,d="result = activation(result);");let w=i?"result += getBiasAtOutCoords();":"";i&&this.variableNames.push("bias"),l&&this.variableNames.push("preluActivationWeights"),u&&this.variableNames.push("leakyreluAlpha");let b="rc.x",I="rc.x";e[0]<r[0]?b=`imod(rc.x, ${e[0]})`:r[0]<e[0]&&(I=`imod(rc.x, ${r[0]})`),this.userCode=`
      ${g}
      // Don't use uniform for sharedDimensionPacked for performance.
      const float sharedDimension = ${p}.0;

      vec4 dot2x2ARowBCol(ivec3 rc) {
        vec4 result = vec4(0);
        int batchA = ${b};
        int batchB = ${I};
        for (int i = 0; i < ${p}; i++) {
          vec4 a = getMatrixA(batchA, ${f});
          vec4 b = getMatrixB(batchB, ${m});

          // These swizzled products need to be separately added.
          // See: https://github.com/tensorflow/tfjs/issues/1735
          result += (${h[0]} * ${y[0]});
          result += (${h[1]} * ${y[1]});
        }
        return result;
      }

      void main() {
        ivec3 rc = getOutputCoords();
        vec4 result = dot2x2ARowBCol(rc);

        ${w}

        ${d}

        setOutput(result);
      }
    `}};var Zi={REAL:"return areal * breal - aimag * bimag;",IMAG:"return areal * bimag + aimag * breal;"},Eo=class{constructor(e,r,o){this.variableNames=["AReal","AImag","BReal","BImag"],this.outputShape=F.assertAndGetBroadcastShape(r,o),this.userCode=`
      float binaryOpComplex(
          float areal, float aimag, float breal, float bimag) {
        ${e}
      }

      void main() {
        float areal = getARealAtOutCoords();
        float aimag = getAImagAtOutCoords();
        float breal = getBRealAtOutCoords();
        float bimag = getBImagAtOutCoords();
        setOutput(binaryOpComplex(areal, aimag, breal, bimag));
      }
    `}};var xf="return a * b;";function Ji(t){let{inputs:e,backend:r}=t,{a:o,b:n}=e,s=F.upcastType(o.dtype,n.dtype);if(o.dtype==="complex64"){let a=r.texData.get(o.dataId),l=r.texData.get(n.dataId),u=new Eo(Zi.REAL,o.shape,n.shape),c=new Eo(Zi.IMAG,o.shape,n.shape),p=[{dataId:a.complexTensorInfos.real.dataId,dtype:a.complexTensorInfos.real.dtype,shape:o.shape},{dataId:a.complexTensorInfos.imag.dataId,dtype:a.complexTensorInfos.imag.dtype,shape:o.shape},{dataId:l.complexTensorInfos.real.dataId,dtype:l.complexTensorInfos.real.dtype,shape:n.shape},{dataId:l.complexTensorInfos.imag.dataId,dtype:l.complexTensorInfos.imag.dtype,shape:n.shape}],f=r.runWebGLProgram(u,p,"float32"),m=r.runWebGLProgram(c,p,"float32"),h=It({inputs:{real:f,imag:m},backend:r});return r.disposeIntermediateTensorInfo(f),r.disposeIntermediateTensorInfo(m),h}if(r.shouldExecuteOnCPU([o,n])){let a=r.texData.get(o.dataId),l=r.texData.get(n.dataId),[u,c]=Wp(o.shape,n.shape,a.values,l.values,s),p=r.makeTensorInfo(c,s),f=r.texData.get(p.dataId);return f.values=u,p}let i;return v().getBool("WEBGL_PACK_BINARY_OPERATIONS")?i=new Lr(xf,o.shape,n.shape):i=new or(xf,o.shape,n.shape),r.runWebGLProgram(i,[o,n],s)}var wf={kernelName:fr,backendName:"webgl",kernelFunc:Ji};function yf(t,e,r){let o=[St(t.shape),...vt(t.shape)],n={dtype:t.dtype,shape:o,dataId:t.dataId},s=[St(e),...vt(e)],i=new Pr(s,o),a=!0,l=[o],u=r.runWebGLProgram(i,[n],t.dtype,l,a);return{dataId:u.dataId,shape:e,dtype:u.dtype}}function W(t){let{inputs:e,backend:r,attrs:o}=t,{x:n}=e,{shape:s}=o,i=r,a=x.sizeFromShape(n.shape),l=x.inferFromImplicitShape(s,a),u=x.sizeFromShape(l);x.assert(a===u,()=>`The new shape (${l}) has ${u} elements and the old shape (${n.shape}) has ${a} elements. The new shape and old shape must have the same number of elements.`);let c=i.texData.get(n.dataId);return c.isPacked&&!Qt(n.shape,l)&&!(c.texture!==null&&Qt(c.shape,l))?yf(n,l,i):(i.incRef(n.dataId),{dataId:n.dataId,shape:l,dtype:n.dtype})}var bf={kernelName:Oo,backendName:"webgl",kernelFunc:W};var To=class{constructor(e,r){this.variableNames=["x"];let{windowSize:o,batchSize:n,inSize:s,outSize:i}=e;this.outputShape=[n,i];let a=Math.floor(o/4)*4,l=o%4,u="sumValue += dot(values, ones);";if(r!=null){let p=1/r;u=`sumValue += dot(values * ${x.isInt(p)?p.toPrecision(2):p}, ones);`}let c="";s%o>0&&(c=`
        if (inIdx < 0 || inIdx >= ${s}) {
          return 0.0;
        }
      `),this.userCode=`
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float getValue(int batch, int inIdx) {
        ${c}
        return getX(batch, inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${o};

        float sumValue = 0.0;

        for (int i = 0; i < ${a}; i += 4) {
          int inIdx = inOffset + i;
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          ${u}
        }

        int inIdx = inOffset + ${a};
        if (${l===1}) {
          vec4 values = vec4(getValue(batch, inIdx), 0.0, 0.0, 0.0);

          ${u}
        } else if (${l===2}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1), 0.0, 0.0);

          ${u}
        } else if (${l===3}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2), 0.0);

          ${u}
        }
        setOutput(sumValue);
      }
    `}};var Wn=class{constructor(e,r){this.variableNames=["x"];let{windowSize:o,batchSize:n,inSize:s,outSize:i}=e;this.outputShape=[n,i];let a="0.0",l="";r==="prod"?a="1.0":r==="min"?(a="1.0 / 1e-20",l="min"):r==="max"&&(a="-1.0 / 1e-20",l="max");let u=`${r}(${r}(${r}(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])`;r==="sum"?u="sumValue":r==="prod"?u="prodValue":r==="all"?u="allValue":r==="any"&&(u="anyValue");let c=Math.floor(o/4)*4,p=o%4,f=`
      if (${r==="sum"}) {
        sumValue += dot(values, ones);
      } else if (${r==="prod"}) {
        vec2 tmp = vec2(values[0], values[1]) * vec2(values[2], values[3]);
        prodValue *= tmp[0] * tmp[1];
      } else {
        minMaxValue = ${l}(values, minMaxValue);
        if (${r==="min"} || ${r==="max"}) {
          minMaxValue = ${l}(values, minMaxValue);
          bvec4 isNaN = isnan(values);
          if (isNaN.r || isNaN.g || isNaN.b || isNaN.a) {
            minMaxValue = vec4(NAN);
          }
        }
      }
    `,m="vec4";r==="all"?(a="1.0",f=`
        bool reducedAllValue = all(values);
        float floatedReducedAllValue = float(reducedAllValue);
        allValue = float(allValue >= 1.0 && floatedReducedAllValue >= 1.0);
      `,m="bvec4"):r==="any"&&(a="0.0",f=`
        bool reducedAnyValue = any(values);
        float floatedReducedAnyValue = float(reducedAnyValue);
        anyValue = float(anyValue >= 1.0 || floatedReducedAnyValue >= 1.0);
      `,m="bvec4");let h="";s%o>0&&(h=`
        if (inIdx < 0 || inIdx >= ${s}) {
          return initializationValue;
        }
      `),this.userCode=`
      const float initializationValue = ${a};
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float getValue(int batch, int inIdx) {
        ${h}
        return getX(batch, inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${o};

        vec4 minMaxValue = vec4(${a});
        float prodValue = 1.0;
        float sumValue = 0.0;
        float allValue = 1.0;
        float anyValue = 0.0;

        for (int i = 0; i < ${c}; i += 4) {
          int inIdx = inOffset + i;
          ${m} values = ${m}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          ${f}
        }

        int inIdx = inOffset + ${c};
        if (${p===1}) {
          ${m} values = ${m}(
            getValue(batch, inIdx),
            initializationValue,
            initializationValue,
            initializationValue
          );

          ${f}
        } else if (${p===2}) {
          ${m} values = ${m}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            initializationValue,
            initializationValue
          );

          ${f}
        } else if (${p===3}) {
          ${m} values = ${m}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            initializationValue
          );

          ${f}
        }
        setOutput(${u});
      }
    `}};function Nw(t){let e=[];for(;e.length===0||e[e.length-1].outSize!==1;){let r=e.length?e[e.length-1].outSize:t[1],o=F.computeOptimalWindowSize(r);e.push({inSize:r,windowSize:o,outSize:Math.ceil(r/o)})}return e}function Gr(t,e,r,o){let n=Nw(t.shape),s=t;for(let i=0;i<n.length;i++){let{inSize:a,windowSize:l,outSize:u}=n[i],c,p;r==="mean"?c=i===0?new To({windowSize:l,inSize:a,batchSize:t.shape[0],outSize:u},a):new To({windowSize:l,inSize:a,batchSize:t.shape[0],outSize:u}):c=new Wn({windowSize:l,inSize:a,batchSize:t.shape[0],outSize:u},r),p=s,s=o.runWebGLProgram(c,[s],e),p.dataId!==t.dataId&&o.disposeIntermediateTensorInfo(p)}return s}var Vn=class{constructor(e,r){this.variableNames=["A"];let o=new Array(e.length);for(let i=0;i<o.length;i++)o[i]=e[r[i]];this.outputShape=o,this.rank=o.length;let n=pe(this.rank),s=kw(r);this.userCode=`
    void main() {
      ${n} resRC = getOutputCoords();
      setOutput(getA(${s}));
    }
    `}};function kw(t){let e=t.length;if(e>6)throw Error(`Transpose for rank ${e} is not yet supported`);let r=["resRC.x","resRC.y","resRC.z","resRC.w","resRC.u","resRC.v"],o=new Array(e);for(let n=0;n<t.length;n++)o[t[n]]=r[n];return o.join()}var zn=class{constructor(e,r){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0;let o=new Array(e.length);for(let c=0;c<o.length;c++)o[c]=e[r[c]];if(this.outputShape=o,this.rank=o.length,this.rank>6)throw Error(`Packed transpose for rank ${this.rank} is not yet supported.`);let n=pe(this.rank),s=ji("rc",this.rank),i=new Array(this.rank);for(let c=0;c<r.length;c++)i[r[c]]=s[c];let a=`vec2(${i.slice(-2).join()})`,l=`++${s[this.rank-1]} < ${o[this.rank-1]}`,u=`getChannel(getA(${i.join()}), ${a})`;this.userCode=`
    void main() {
      ${n} rc = getOutputCoords();
      vec4 result = vec4(0.);
      result[0] = ${u};
      if(${l}) {
        result[1] = ${u};
      }
      --${s[this.rank-1]};
      if(++${s[this.rank-2]} < ${o[this.rank-2]}) {
        result[2] = ${u};
        if(${l}) {
          result[3] = ${u};
        }
      }
      setOutput(result);
    }
    `}};function $t(t,e,r){let o=v().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new zn(t.shape,e):new Vn(t.shape,e);return r.runWebGLProgram(o,[t],t.dtype)}function Ef(t,e,r,o){let n=e,s=t.shape.length,i=x.parseAxisParam(n,t.shape),a=i,l=F.getAxesPermutation(a,s),u=l!=null,c=t;u&&(c=$t(t,l,o),a=F.getInnerMostAxes(a.length,s)),F.assertAxesAreInnerMostDims("sum",a,s);let[p,f]=F.computeOutAndReduceShapes(c.shape,a),m=p;r&&(m=F.expandShapeToKeepDim(p,i));let h=x.sizeFromShape(f),g=x.sizeFromShape(t.shape)/h,d=W({inputs:{x:c},attrs:{shape:[g,h]},backend:o}),w=Ds(t.dtype),b=Gr(d,w,"sum",o),I=W({inputs:{x:b},attrs:{shape:m},backend:o});return o.disposeIntermediateTensorInfo(d),o.disposeIntermediateTensorInfo(b),u&&o.disposeIntermediateTensorInfo(c),I}function Qi(t){let{inputs:e,backend:r,attrs:o}=t,{x:n}=e,{axis:s,keepDims:i}=o;return Ef(n,s,i,r)}var Tf={kernelName:"Sum",backendName:"webgl",kernelFunc:Qi};function qn(t){let{inputs:e,backend:r,attrs:o}=t,{x:n}=e,{perm:s}=o,i=r,a=n.shape.length,l=new Array(a);for(let c=0;c<l.length;c++)l[c]=n.shape[s[c]];let u;if(i.shouldExecuteOnCPU([n])){let p=i.texData.get(n.dataId).values,f=rr(p,n.shape,n.dtype,s,l);u=i.makeTensorInfo(l,n.dtype);let m=i.texData.get(u.dataId);m.values=f}else u=$t(n,s,i);return u}var Sf={kernelName:Za,backendName:"webgl",kernelFunc:qn};var ea=1e3;function ta({a:t,b:e,transposeA:r,transposeB:o,backend:n,bias:s=null,preluActivationWeights:i=null,leakyreluAlpha:a=0,activation:l=null}){let u=t.shape.length,c=e.shape.length,p=r?t.shape[u-2]:t.shape[u-1],f=o?e.shape[c-1]:e.shape[c-2],m=r?t.shape[u-1]:t.shape[u-2],h=o?e.shape[c-2]:e.shape[c-1],y=t.shape.slice(0,-2),g=e.shape.slice(0,-2),d=x.sizeFromShape(y),w=x.sizeFromShape(g),I=Et.assertAndGetBroadcastShape(t.shape.slice(0,-2),e.shape.slice(0,-2)).concat([m,h]);x.assert(p===f,()=>`Error in matMul: inner shapes (${p}) and (${f}) of Tensors with shapes ${t.shape} and ${e.shape} and transposeA=${r} and transposeB=${o} must match.`);let E=r?[d,p,m]:[d,m,p],$=o?[w,h,f]:[w,f,h],R=W({inputs:{x:t},backend:n,attrs:{shape:E}}),_=W({inputs:{x:e},backend:n,attrs:{shape:$}}),N=[R,_],O=Math.max(d,w),B=r?R.shape[1]:R.shape[2],G=s!=null,H=i!=null,q=l==="leakyrelu",te=l!=null?ht(l,!0):null,Ve=G||H||q||te!=null,de;if((m===1||h===1)&&B>ea&&Ve===!1){let we=R,dt=_;r&&(we=qn({inputs:{x:R},backend:n,attrs:{perm:[0,2,1]}}),N.push(we)),o&&(dt=qn({inputs:{x:_},backend:n,attrs:{perm:[0,2,1]}}),N.push(dt));let nr=h!==1,So=h===1,ns=we;nr&&(ns=W({inputs:{x:we},backend:n,attrs:{shape:[O,B,1]}}),N.push(ns));let Xf=h===1?2:1,ss=dt;So&&(ss=W({inputs:{x:dt},backend:n,attrs:{shape:[O,1,B]}}),N.push(ss));let ia=Ji({inputs:{a:ns,b:ss},backend:n});de=Qi({inputs:{x:ia},backend:n,attrs:{axis:Xf,keepDims:!0}}),N.push(ia)}else{let we=_e(t.dtype,e.dtype),dt=new Ur(E,$,[O,m,h],r,o,G,te,H,q),nr=[R,_];if(s!=null&&nr.push(s),H&&nr.push(i),q){let So=n.makeTensorInfo([],"float32",x.createScalarValue(a,"float32"));nr.push(So),N.push(So)}de=n.runWebGLProgram(dt,nr,we)}let ie=W({inputs:{x:de},backend:n,attrs:{shape:I}});N.push(de);for(let we of N)n.disposeIntermediateTensorInfo(we);return ie}function Hn(t,e){let r=t.length;return r>=3?e?[...t.slice(0,-3),t[r-3]*t[r-2],t[r-1]]:[...t.slice(0,-3),t[r-3],t[r-2]*t[r-1]]:!e&&r===1&&t[0]>1?[t[0],1]:null}function vf({x:t,filter:e,convInfo:r,backend:o,bias:n=null,preluActivationWeights:s=null,leakyreluAlpha:i=0,activation:a=null}){let l=t.shape,u=o.texData.get(t.dataId),c=r.inChannels,p=l[0]*l[1]*l[2],f=r.outChannels,m=r.dataFormat==="channelsLast",h=!1,y=!1,g,d=[];if(s!=null){let I=Hn(s.shape,m);I!=null&&(s=W({inputs:{x:s},backend:o,attrs:{shape:I}}),d.push(s))}if(n!=null){let I=Hn(n.shape,m);I!=null&&(n=W({inputs:{x:n},backend:o,attrs:{shape:I}}),d.push(n))}if(!((p===1||f===1)&&c>ea)&&u.isPacked&&m&&u.texture!=null&&l[2]%2!==0&&x.arraysEqual(u.shape.slice(-3),l.slice(-3))){let I=l[0]*l[1]*(l[2]+1),E={dataId:t.dataId,shape:[1,I,r.inChannels],dtype:t.dtype},$=u.shape;u.shape=u.shape.slice(),u.shape[u.shape.length-2]++,x.assert(Qt(u.shape,E.shape),()=>`packed reshape ${u.shape} to ${E.shape} isn't free`);let R=W({inputs:{x:e},backend:o,attrs:{shape:[1,r.inChannels,r.outChannels]}});d.push(R);let _=ta({a:E,b:R,backend:o,transposeA:h,transposeB:y,bias:n,activation:a,preluActivationWeights:s,leakyreluAlpha:i}),N=o.texData.get(_.dataId);x.assert(N.isPacked,()=>"batchMatMul result is expected to be packed"),u.shape=$,N.shape=r.outShape,g=ve({inputs:{x:_},backend:o}),g.shape=r.outShape,d.push(_)}else{let I=r.outHeight*r.outWidth,E=W({inputs:{x:t},backend:o,attrs:{shape:m?[r.batchSize,I,r.inChannels]:[r.batchSize,r.inChannels,I]}}),$=W({inputs:{x:e},backend:o,attrs:{shape:[1,r.inChannels,r.outChannels]}}),R=ta({a:m?E:$,b:m?$:E,transposeA:!m,transposeB:y,backend:o,bias:n,activation:a,preluActivationWeights:s,leakyreluAlpha:i});g=W({inputs:{x:R},backend:o,attrs:{shape:r.outShape}}),d.push(E),d.push($),d.push(R)}for(let I of d)o.disposeIntermediateTensorInfo(I);return g}function If({x:t,filter:e,convInfo:r,backend:o,bias:n=null,preluActivationWeights:s=null,leakyreluAlpha:i=0,activation:a=null}){let{filterWidth:l,filterHeight:u,inChannels:c,outWidth:p,outHeight:f,dataFormat:m}=r,h=m==="channelsLast",y=l*u*c,g=f*p,d=[r.batchSize,y,g],w=!0,b=!1,I=[];if(s!=null){let ie=Hn(s.shape,h);ie!=null&&(s=W({inputs:{x:s},backend:o,attrs:{shape:ie}}),I.push(s))}if(n!=null){let ie=Hn(n.shape,h);ie!=null&&(n=W({inputs:{x:n},backend:o,attrs:{shape:ie}}),I.push(n))}let E=W({inputs:{x:e},backend:o,attrs:{shape:[1,y,x.sizeFromShape(e.shape)/y]}});I.push(E);let $=new Gn(d,r),R=[t.shape,[r.padInfo.top,r.padInfo.left],[r.strideHeight,r.strideWidth],[r.dilationHeight,r.dilationWidth],[r.inChannels],[r.filterWidth*r.inChannels],[r.outWidth]],_=o.runWebGLProgram($,[t],"float32",R),N=W({inputs:{x:_},backend:o,attrs:{shape:d}});I.push(_),I.push(N);let O=n!=null,B=s!=null,G=a==="leakyrelu",H=a?ht(a,!0):null,q=new Ur(h?N.shape:E.shape,h?E.shape:N.shape,h?[r.batchSize,g,r.outChannels]:[r.batchSize,r.outChannels,g],w,b,O,H,B,G),te=h?[N,E]:[E,N];if(n&&te.push(n),B&&te.push(s),G){let ie=o.makeTensorInfo([],"float32",x.createScalarValue(i,"float32"));te.push(ie),I.push(ie)}let Ve=o.runWebGLProgram(q,te,"float32"),de=W({inputs:{x:Ve},backend:o,attrs:{shape:r.outShape}});I.push(Ve);for(let ie of I)o.disposeIntermediateTensorInfo(ie);return de}function Dw(t){let{inputs:e,backend:r,attrs:o}=t,{x:n,filter:s,bias:i,preluActivationWeights:a}=e,{strides:l,pad:u,dataFormat:c,dilations:p,dimRoundingMode:f,activation:m,leakyreluAlpha:h}=o,y=F.convertConv2DDataFormat(c),g=F.computeConv2DInfo(n.shape,s.shape,l,p,u,f,!1,y),d,w=[],b=i!=null,I=a!=null,E=m==="leakyrelu",$=()=>{let _=[n,s],N=(O,B)=>{if(B==="NCHW"&&O.shape.length===1&&O.shape[0]!==1){let G=W({inputs:{x:O},backend:r,attrs:{shape:[O.shape[0],1,1]}});return w.push(G),G}return O};if(b&&_.push(N(i,c)),I&&_.push(N(a,c)),E){let O=r.makeTensorInfo([],"float32",x.createScalarValue(h,"float32"));_.push(O),w.push(O)}return _};if(g.filterHeight===1&&g.filterWidth===1&&g.dilationHeight===1&&g.dilationWidth===1&&g.strideHeight===1&&g.strideWidth===1&&(g.padInfo.type==="SAME"||g.padInfo.type==="VALID"))d=vf({x:n,filter:s,convInfo:g,backend:r,bias:i,activation:m,preluActivationWeights:a,leakyreluAlpha:h});else if(g.strideWidth<=2&&y==="channelsLast"&&v().getBool("WEBGL_EXP_CONV")){let _=m?ht(m,!0):null,N=new Un(g,b,_,I,E),O=[[g.padInfo.top,g.padInfo.left],[g.strideHeight,g.strideWidth],[g.dilationHeight,g.dilationWidth],[g.inHeight,g.inWidth]],B=$();d=r.runWebGLProgram(N,B,"float32",O)}else if(v().getBool("WEBGL_CONV_IM2COL"))d=If({x:n,filter:s,convInfo:g,backend:r,bias:i,activation:m,preluActivationWeights:a,leakyreluAlpha:h});else{let _=m?ht(m,!1):null,N=new Ln(g,b,_,I,E),O=$();d=r.runWebGLProgram(N,O,"float32")}let R=W({inputs:{x:d},backend:r,attrs:{shape:g.outShape}});return w.push(d),w.forEach(_=>r.disposeIntermediateTensorInfo(_)),R}var Cf={kernelName:jr,backendName:"webgl",kernelFunc:Dw};var Kn=class{constructor(e,r=!1,o=null,n=!1,s=!1){this.variableNames=["x","W"],this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=z(this.outputShape.length);let i=e.filterHeight,a=e.filterWidth,l=e.outChannels/e.inChannels,u="",c="";o&&(n?u=`float activation(float a) {
          float b = getPreluActivationWeightsAtOutCoords();
          ${o}
        }`:s?u=`float activation(float a) {
          float b = getLeakyreluAlphaAtOutCoords();
          ${o}
        }`:u=`
          float activation(float x) {
            ${o}
          }
        `,c="result = activation(result);");let p=r?"result += getBiasAtOutCoords();":"";r&&this.variableNames.push("bias"),n&&this.variableNames.push("preluActivationWeights"),s&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${u}

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        ivec2 xRCCorner = coords.yz * strides - pads;
        int d2 = coords.w;
        int d1 = d2 / ${l};
        int q = d2 - d1 * ${l};

        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // Convolve x(?, ?, d1) with w(:, :, d1, q) to get y(yR, yC, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        // TO DO(dsmilkov): Flatten the two for loops and vec4 the operations.
        for (int wR = 0; wR < ${i}; wR++) {
          int xR = xRCorner + wR * dilations[0];

          if (xR < 0 || xR >= inDims[0]) {
            continue;
          }

          for (int wC = 0; wC < ${a}; wC++) {
            int xC = xCCorner + wC * dilations[1];

            if (xC < 0 || xC >= inDims[1]) {
              continue;
            }

            float xVal = getX(batch, xR, xC, d1);
            float wVal = getW(wR, wC, d1, q);
            dotProd += xVal * wVal;
          }
        }

        float result = dotProd;
        ${p}
        ${c}
        setOutput(result);
      }
    `}};var Xn=class{constructor(e,r=!1,o=null,n=!1,s=!1){this.variableNames=["x","W"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=z(this.outputShape.length);let i=e.outChannels/e.inChannels,a=e.padInfo.left,l=e.strideWidth,u=e.dilationWidth,c=e.filterHeight,p=e.filterWidth,f=p,m=`
      int xR; int xC; int xCOffset;
      vec4 wTexel; vec4 previous; vec4 final;`;for(let d=0;d<p;d++)m+=`
          vec4 xTexelC${d*2};
          int xTexelC${d*2}Ready;
          vec4 xTexelC${d*2+1};
          int xTexelC${d*2+1}Ready;
          vec4 xC${d};`;m+=`
    for (int r = 0; r < ${c}; r++) {
      `;for(let d=0;d<p;d++)m+=`
          xTexelC${d*2} = vec4(0.0);
          xTexelC${d*2}Ready = 0;
          xTexelC${d*2+1} = vec4(0.0);
          xTexelC${d*2+1}Ready = 0;
          xC${d} = vec4(0.0);`;m+=`
        xR = xRCorner + r * dilations[0];
        if (xR >=0 && xR < inDims[0]) {
      `;for(let d=0;d<(f+1)/2;d++){let w=d*2;if(m+=`
          xC = xCCorner + ${w*u};
          `,l===1){if(w<p&&(a%2===1?(m+=`
                xCOffset = xC + 1;
                if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${w}Ready == 0) {
                  xTexelC${w} = getX(batch, xR, xCOffset, d1);

                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${w}.zw = vec2(0.0);
                  }
                  xTexelC${w}Ready = 1;
                }
              `,u===1&&w>0?m+=`
                xC${w} = vec4(xTexelC${w-2}.zw, xTexelC${w}.xy);
                `:m+=`
                  xCOffset = xC + 1 - 2;

                  if (xCOffset >= 0 && xCOffset < inDims[1]) {
                    previous = getX(batch, xR, xCOffset, d1);

                    // Need to manually clear unused channels in case
                    // we're reading from recycled texture.
                    if (xCOffset + 1 >= inDims[1]) {
                      previous.zw = vec2(0.0);
                    }

                    xC${w} = vec4(previous.zw, xTexelC${w}.xy);
                  } else {
                    xC${w} = vec4(0.0, 0.0, xTexelC${w}.xy);
                  }
                  `):m+=`
                if (xC >= 0 && xC < inDims[1] && xTexelC${w}Ready == 0) {
                  xTexelC${w} = getX(batch, xR, xC, d1);
                  if (xC + 1 >= inDims[1]) {
                    xTexelC${w}.zw = vec2(0.0);
                  }
                  xTexelC${w}Ready = 1;
                }

                xC${w} = xTexelC${w};
                `,w+1<p)){let b=a%2===0?x.nearestLargerEven(u):u;u%2===0&&a%2===1||u%2!==0&&a%2!==1?(m+=`
                  xCOffset = xC + imod(pads[1], 2) + ${b};

                  if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${w+1}Ready == 0) {
                    xTexelC${w+1} = getX(batch, xR, xCOffset, d1);

                    // Need to manually clear unused channels in case
                    // we're reading from recycled texture.
                    if (xCOffset + 1 >= inDims[1]) {
                      xTexelC${w+1}.zw = vec2(0.0);
                    }
                    xTexelC${w+1}Ready = 1;
                  }
                  `,u>1?m+=`
                    xCOffset -= 2;
                    if (xCOffset >= 0 && xCOffset < inDims[1]) {
                     previous = getX(batch, xR, xCOffset, d1);
                     xC${w+1} = vec4(previous.zw, xTexelC${w+1}.xy);
                    } else {
                     xC${w+1} = vec4(0.0, 0.0, xTexelC${w+1}.xy);
                    }
                    `:m+=`
                    xC${w+1} = vec4(xTexelC${w}.zw, xTexelC${w+1}.xy);
                    `):b===1?m+=`
                    xC${w+1} = xTexelC${w};
                    `:m+=`
                    xCOffset = xC + ${b};

                    if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${w+1}Ready == 0) {
                      xTexelC${w+1} = getX(batch, xR, xCOffset, d1);
                      if (xCOffset + 1 >= inDims[1]) {
                        xTexelC${w+1}.zw = vec2(0.0);
                      }
                      xTexelC${w+1}Ready = 1;
                    }

                    xC${w+1} = xTexelC${w+1};
                    `}}else w<p&&(a%2===1?(m+=`
                xCOffset = xC + 1 - strides[1];
                if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${w}Ready == 0) {
                  xTexelC${w} = getX(batch, xR, xCOffset, d1);
                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${w}.zw = vec2(0.0);
                  }
                  xTexelC${w}Ready = 1;
                }

                if(xC + 1 >= 0 && xC + 1 < inDims[1] && xTexelC${w+1}Ready == 0) {
                  xTexelC${w+1} = getX(batch, xR, xC + 1, d1);
                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xC + 2 >= inDims[1]) {
                    xTexelC${w+1}.zw = vec2(0.0);
                  }
                  xTexelC${w+1}Ready = 1;
                }

                xC${w} = vec4(xTexelC${w}.zw, xTexelC${w+1}.zw);
              `,w+1<p&&(m+=`
                  final = vec4(0.0);
                  xCOffset = xC + 1 + strides[1];
                  if(xCOffset >= 0 && xCOffset < inDims[1]) {
                    final = getX(batch, xR, xCOffset, d1);
                  }
                  xC${w+1} = vec4(xTexelC${w+1}.xy, final.xy);
                `)):(m+=`
                if(xC >= 0 && xC < inDims[1] && xTexelC${w}Ready == 0) {
                  xTexelC${w} = getX(batch, xR, xC, d1);
                  if (xC + 1 >= inDims[1]) {
                    xTexelC${w}.zw = vec2(0.0);
                  }
                  xTexelC${w}Ready = 1;
                }

                xCOffset = xC + strides[1];
                if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${w+1}Ready == 0) {
                  xTexelC${w+1} = getX(batch, xR, xCOffset, d1);
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${w+1}.zw = vec2(0.);
                  }
                  xTexelC${w+1}Ready = 1;
                }

                xC${w} = vec4(
                  xTexelC${w}.xy, xTexelC${w+1}.xy);
              `,w+1<p&&(m+=`
                  xC${w+1} = vec4(xTexelC${w}.zw, xTexelC${w+1}.zw);
                `)));w<p&&(m+=`
            wTexel = getW(r, ${w}, d1, q);
            dotProd += xC${w} * vec4(wTexel.xz, wTexel.xz);
          `,w+1<p&&(m+=`
              wTexel = getW(r, ${w+1}, d1, q);
              dotProd += xC${w+1} * vec4(wTexel.xz, wTexel.xz);
            `))}m+=`
    }
  `,m+=`
      }
    `;let h="",y="";o&&(n?h=`vec4 activation(vec4 a) {
          vec4 b = getPreluActivationWeightsAtOutCoords();
          ${o}
        }`:s?h=`vec4 activation(vec4 a) {
          vec4 b = getLeakyreluAlphaAtOutCoords();
          ${o}
        }`:h=`vec4 activation(vec4 x) {
          ${o}
        }`,y="result = activation(result);");let g=r?"result += getBiasAtOutCoords();":"";r&&this.variableNames.push("bias"),n&&this.variableNames.push("preluActivationWeights"),s&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${h}

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        ivec2 xRCCorner = coords.yz * strides - pads;
        int d2 = coords.w;
        int d1 = d2 / ${i};
        int q = d2 - d1 * ${i};
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        //intialize dotProd with a small epsilon seems to reduce GPU accuracy loss.
        vec4 dotProd = vec4(0.000000000000001);

        ${m}

        vec4 result = dotProd - vec4(0.000000000000001);
        ${g}
        ${y}
        setOutput(result);
      }
    `}};function Ow(t){let{inputs:e,backend:r,attrs:o}=t,{x:n,filter:s,bias:i,preluActivationWeights:a}=e,{strides:l,pad:u,dilations:c,dimRoundingMode:p,activation:f,leakyreluAlpha:m}=o,h=[],y=c;y==null&&(y=[1,1]),x.assert(F.eitherStridesOrDilationsAreOne(l,y),()=>`Error in depthwiseConv2d: Either strides or dilations must be 1. Got strides ${l} and dilations '${y}'`);let g=F.computeConv2DInfo(n.shape,s.shape,l,y,u,p,!0),d=v().getBool("WEBGL_PACK_DEPTHWISECONV")&&g.strideWidth<=2&&g.outChannels/g.inChannels===1,w=f?ht(f,d):null,b=[n,s],I=i!=null,E=a!=null,$=f==="leakyrelu";if(I&&b.push(i),E&&b.push(a),$){let O=r.makeTensorInfo([],"float32",x.createScalarValue(m,"float32"));b.push(O),h.push(O)}let R;d?R=new Xn(g,I,w,E,$):R=new Kn(g,I,w,E,$);let _=[[g.padInfo.top,g.padInfo.left],[g.strideHeight,g.strideWidth],[g.dilationHeight,g.dilationWidth],[g.inHeight,g.inWidth]],N=r.runWebGLProgram(R,b,"float32",_);return h.forEach(O=>r.disposeIntermediateTensorInfo(O)),N}var $f={kernelName:Yr,backendName:"webgl",kernelFunc:Ow};var Rf="return a + b;",Bw=Ct({opSnippet:Rf,packedOpSnippet:Rf,supportsComplex:!0,cpuKernelImpl:Pp}),Af={kernelName:"Add",backendName:"webgl",kernelFunc:Bw};function Ff(t,e,r,o){let n=x.sizeFromShape(e),i=x.sizeFromShape(t.shape)/n,a=W({inputs:{x:t},attrs:{shape:[i,n]},backend:o}),l=Gr(a,"float32","mean",o),u=W({inputs:{x:l},attrs:{shape:r},backend:o});return o.disposeIntermediateTensorInfo(a),o.disposeIntermediateTensorInfo(l),u}var _f={kernelName:Do,backendName:"webgl",kernelFunc:({inputs:t,attrs:e,backend:r})=>{let{x:o}=t,{keepDims:n,axis:s}=e,i=r,a=o.shape.length,l=x.parseAxisParam(s,o.shape),u=l,c=F.getAxesPermutation(u,a),p=c!=null,f=i.shouldExecuteOnCPU([o]),m=[],h=o;if(p){if(f){let I=i.texData.get(h.dataId).values,E=new Array(a);for(let _=0;_<E.length;_++)E[_]=o.shape[c[_]];let $=rr(I,o.shape,o.dtype,c,E);h=i.makeTensorInfo(E,o.dtype);let R=i.texData.get(h.dataId);R.values=$}else h=$t(o,c,i);m.push(h),u=F.getInnerMostAxes(u.length,a)}F.assertAxesAreInnerMostDims("sum",u,a);let[y,g]=F.computeOutAndReduceShapes(h.shape,u),d=y;n&&(d=F.expandShapeToKeepDim(y,l));let w=Ff(h,g,d,i);for(let b of m)i.disposeIntermediateTensorInfo(b);return w}};function Nf(t,e,r,o){let n=x.sizeFromShape(e),i=x.sizeFromShape(t.shape)/n,a=W({inputs:{x:t},attrs:{shape:[i,n]},backend:o}),l=Gr(a,t.dtype,"max",o),u=W({inputs:{x:l},attrs:{shape:r},backend:o});return o.disposeIntermediateTensorInfo(a),o.disposeIntermediateTensorInfo(l),u}function Pw(t){let{inputs:e,backend:r,attrs:o}=t,{x:n}=e,{reductionIndices:s,keepDims:i}=o,a=n.shape.length,l=x.parseAxisParam(s,n.shape),u=l,c=F.getAxesPermutation(u,a),p=c!=null,f=r.shouldExecuteOnCPU([n]),m=n;if(p){if(f){let b=r.texData.get(m.dataId).values,I=new Array(a);for(let R=0;R<I.length;R++)I[R]=n.shape[c[R]];let E=rr(b,n.shape,n.dtype,c,I);m=r.makeTensorInfo(I,n.dtype);let $=r.texData.get(m.dataId);$.values=E}else m=$t(n,c,r);u=F.getInnerMostAxes(u.length,a)}F.assertAxesAreInnerMostDims("max",u,a);let[h,y]=F.computeOutAndReduceShapes(m.shape,u),g=h;i&&(g=F.expandShapeToKeepDim(h,l));let d;if(f){let b=r.texData.get(m.dataId).values,I=Gp(b,x.sizeFromShape(y),g,n.dtype);d=r.makeTensorInfo(g,n.dtype);let E=r.texData.get(d.dataId);E.values=I}else d=Nf(m,y,g,r);return p&&r.disposeIntermediateTensorInfo(m),d}var kf={kernelName:"Max",backendName:"webgl",kernelFunc:Pw};var jn=class{constructor(e,r,o,n,s){this.variableNames=["A"],this.outputShape=[];let[i,a,l,u]=e;this.outputShape=[i,r,o,u];let c=[n&&r>1?a-1:a,n&&o>1?l-1:l],p=[n&&r>1?r-1:r,n&&o>1?o-1:o],f;s?f="(vec2(yRC) + vec2(0.5)) * effectiveInputOverOutputRatioRC - vec2(0.5)":f="vec2(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec2 effectiveInputOverOutputRatioRC = vec2(
          ${c[0]/p[0]},
          ${c[1]/p[1]});
      const vec2 inputShapeRC = vec2(${a}.0, ${l}.0);

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        ivec2 yRC = coords.yz;

        // Fractional source index.
        vec2 sourceFracIndexRC = ${f};

        // Compute the four integer indices.
        ivec2 sourceFloorRC = ivec2(max(sourceFracIndexRC, vec2(0.0)));
        ivec2 sourceCeilRC = ivec2(
          min(inputShapeRC - 1.0, ceil(sourceFracIndexRC)));

        float topLeft = getA(b, sourceFloorRC.x, sourceFloorRC.y, d);
        float bottomLeft = getA(b, sourceCeilRC.x, sourceFloorRC.y, d);
        float topRight = getA(b, sourceFloorRC.x, sourceCeilRC.y, d);
        float bottomRight = getA(b, sourceCeilRC.x, sourceCeilRC.y, d);

        vec2 fracRC = sourceFracIndexRC - vec2(sourceFloorRC);

        float top = topLeft + (topRight - topLeft) * fracRC.y;
        float bottom = bottomLeft + (bottomRight - bottomLeft) * fracRC.y;
        float newValue = top + (bottom - top) * fracRC.x;

        setOutput(newValue);
      }
    `}};var Yn=class{constructor(e,r,o,n,s){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[];let[i,a,l,u]=e;this.outputShape=[i,r,o,u];let c=[n&&r>1?a-1:a,n&&o>1?l-1:l],p=[n&&r>1?r-1:r,n&&o>1?o-1:o],f;s?f="(vec3(yRC) + vec3(0.5)) * effectiveInputOverOutputRatioRC - vec3(0.5)":f="vec3(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec3 effectiveInputOverOutputRatioRC = vec3(
          ${c[0]/p[0]},
          ${c[1]/p[1]},
          ${c[1]/p[1]});
      const vec3 inputShapeRC = vec3(${a}.0, ${l}.0,
                                     ${l}.0);

      float getAValue(int b, int r, int c, int d) {
        return getChannel(getA(b, r, c, d), vec2(c, d));
      }

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        // Calculate values for next column in yRC.z.
        ivec3 yRC = coords.yzz + ivec3(0, 0, 1);

        // Fractional source index.
        vec3 sourceFracIndexRC = ${f};

        // Compute the four integer indices.
        ivec3 sourceFloorRC = ivec3(max(sourceFracIndexRC, vec3(0.0)));
        ivec3 sourceCeilRC = ivec3(
          min(inputShapeRC - 1.0, ceil(sourceFracIndexRC)));

        // Should we calculate next column and row elements in 2x2 packed cell.
        bool hasNextCol = d < ${u-1};
        bool hasNextRow = coords.z < ${o-1};

        // In parallel, construct four corners for all four components in
        // packed 2x2 cell.
        vec4 topLeft = vec4(
          getAValue(b, sourceFloorRC.x, sourceFloorRC.y, d),
          hasNextCol ? getAValue(b, sourceFloorRC.x, sourceFloorRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceFloorRC.x, sourceFloorRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceFloorRC.x, sourceFloorRC.z, d + 1) : 0.0);

        vec4 bottomLeft = vec4(
          getAValue(b, sourceCeilRC.x, sourceFloorRC.y, d),
          hasNextCol ? getAValue(b, sourceCeilRC.x, sourceFloorRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceCeilRC.x, sourceFloorRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceCeilRC.x, sourceFloorRC.z, d + 1) : 0.0);

        vec4 topRight = vec4(
          getAValue(b, sourceFloorRC.x, sourceCeilRC.y, d),
          hasNextCol ? getAValue(b, sourceFloorRC.x, sourceCeilRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceFloorRC.x, sourceCeilRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceFloorRC.x, sourceCeilRC.z, d + 1) : 0.0);

        vec4 bottomRight = vec4(
          getAValue(b, sourceCeilRC.x, sourceCeilRC.y, d),
          hasNextCol ? getAValue(b, sourceCeilRC.x, sourceCeilRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceCeilRC.x, sourceCeilRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceCeilRC.x, sourceCeilRC.z, d + 1) : 0.0);

        vec3 fracRC = sourceFracIndexRC - vec3(sourceFloorRC);

        vec4 top = mix(topLeft, topRight, fracRC.yyzz);
        vec4 bottom = mix(bottomLeft, bottomRight, fracRC.yyzz);
        vec4 newValue = mix(top, bottom, fracRC.x);

        setOutput(newValue);
      }
    `}};function Lw(t){let{inputs:e,backend:r,attrs:o}=t,{images:n}=e,{alignCorners:s,halfPixelCenters:i,size:a}=o,[l,u]=a,c=v().getBool("WEBGL_PACK_IMAGE_OPERATIONS")?new Yn(n.shape,l,u,s,i):new jn(n.shape,l,u,s,i);return r.runWebGLProgram(c,[n],"float32")}var Df={kernelName:Bo,backendName:"webgl",kernelFunc:Lw};var Uw="return float(a != b);",Of=Ct({opSnippet:Uw,cpuKernelImpl:Vp,dtype:"bool"});function Zn(t){let{inputs:e,backend:r}=t,{input:o}=e,n=r.texData.get(o.dataId);return ve({inputs:{x:n.complexTensorInfos.real},backend:r})}var Gw="return float(int(x));";function Bf(t,e){let r=new Oe(t.shape,Gw),o=e.runWebGLProgram(r,[t],"int32");return{dataId:o.dataId,shape:o.shape,dtype:o.dtype}}function ra(t){let{inputs:e,backend:r,attrs:o}=t,{x:n}=e,{dtype:s}=o;if(s==="complex64"){if(n.dtype==="complex64")return ve({inputs:{x:n},backend:r});let i=Ht(n.shape),a=ra({inputs:{x:n},backend:r,attrs:{dtype:"float32"}}),l=It({inputs:{real:a,imag:i},backend:r});return i.dispose(),r.disposeIntermediateTensorInfo(a),l}if(n.dtype==="complex64"){let i=Zn({inputs:{input:n},backend:r}),a=ra({inputs:{x:i},backend:r,attrs:{dtype:s}});return r.disposeIntermediateTensorInfo(i),a}if(!x.hasEncodingLoss(n.dtype,s)){let i=ve({inputs:{x:n},backend:r});return{dataId:i.dataId,shape:i.shape,dtype:s}}if(r.shouldExecuteOnCPU([n])){let i=r.texData.get(n.dataId).values,[a,l,u]=Lp(i,n.shape,n.dtype,s);return r.makeTensorInfo(a,l,u)}if(s==="int32")return Bf(n,r);if(s==="bool"){let i=r.makeTensorInfo([],"bool",x.getTypedArrayFromDType("bool",1)),l=Of({inputs:{a:n,b:i},backend:r});return r.disposeIntermediateTensorInfo(i),l}throw new Error(`Error in Cast: failed to cast ${n.dtype} to ${s}`)}var Mf={kernelName:Nt,backendName:"webgl",kernelFunc:ra};var Ww=gf+`
  return 1.0 / (1.0 + exp(-1.0 * x));
`,Vw=`
  vec4 result = 1.0 / (1.0 + exp(-1.0 * x));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,zw=bo({opSnippet:Ww,packedOpSnippet:Vw,cpuKernelImpl:zp}),Pf={kernelName:mr,backendName:"webgl",kernelFunc:zw};var Jn=class{constructor(e){this.outputShape=[],this.outputShape=F.computeOutShape(e,1),this.variableNames=e.map((i,a)=>`T${a}`);let r=new Array(e.length-1);r[0]=e[0][1];for(let i=1;i<r.length;i++)r[i]=r[i-1]+e[i][1];let o=[`if (yC < ${r[0]}) setOutput(getT0(yR, yC));`];for(let i=1;i<r.length;i++){let a=r[i-1];o.push(`else if (yC < ${r[i]}) setOutput(getT${i}(yR, yC-${a}));`)}let n=r.length,s=r[r.length-1];o.push(`else setOutput(getT${n}(yR, yC-${s}));`),this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int yR = coords.x;
        int yC = coords.y;

        ${o.join(`
        `)}
      }
    `}};var es=class{constructor(e,r){this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[],this.outputShape=F.computeOutShape(e,r);let o=this.outputShape,n=o.length,s=pe(n),i=Ye("coords",n),a=["x","y","z","w","u","v"].slice(0,n);this.variableNames=e.map((y,g)=>`T${g}`);let l=new Array(e.length-1);l[0]=e[0][r];for(let y=1;y<l.length;y++)l[y]=l[y-1]+e[y][r];let u=a[r],c=a.slice(-2),p=a.join(),f=`if (${u} < ${l[0]}) {
        return getChannel(
            getT0(${p}), vec2(${c.join()}));
        }`;for(let y=1;y<l.length;y++){let g=l[y-1];f+=`
        if (${u} < ${l[y]}  && ${u} >= ${l[y-1]}) {
          return getChannel(
            getT${y}(${Qn(a,u,g)}),
            vec2(${Qn(c,u,g)}));
        }`}let m=l.length,h=l[l.length-1];f+=`
        return getChannel(
          getT${m}(${Qn(a,u,h)}),
          vec2(${Qn(c,u,h)}));`,this.userCode=`
      float getValue(${a.map(y=>"int "+y)}) {
        ${f}
      }

      void main() {
        ${s} coords = getOutputCoords();
        vec4 result = vec4(getValue(${i}), 0., 0., 0.);

        ${i[n-1]} = ${i[n-1]} + 1;
        if (${i[n-1]} < ${o[n-1]}) {
          result.g = getValue(${i});
        }

        ${i[n-2]} = ${i[n-2]} + 1;
        if (${i[n-2]} < ${o[n-2]}) {
          result.a = getValue(${i});
        }

        ${i[n-1]} = ${i[n-1]} - 1;
        if (${i[n-2]} < ${o[n-2]} &&
            ${i[n-1]} < ${o[n-1]}) {
          result.b = getValue(${i});
        }
        setOutput(result);
      }
    `}};function Qn(t,e,r){let o=t.indexOf(e);return t.map((s,i)=>i===o?`${s} - ${r}`:s).join()}function Lf(t){let{inputs:e,backend:r}=t,{input:o}=e,n=r.texData.get(o.dataId);return ve({inputs:{x:n.complexTensorInfos.imag},backend:r})}function Wr(t,e,r){let o=t[0].dtype;if(o==="complex64"){let m=t.map(w=>Zn({inputs:{input:w},backend:r})),h=t.map(w=>Lf({inputs:{input:w},backend:r})),y=Wr(m,e,r),g=Wr(h,e,r),d=It({inputs:{real:y,imag:g},backend:r});return m.forEach(w=>r.disposeIntermediateTensorInfo(w)),h.forEach(w=>r.disposeIntermediateTensorInfo(w)),r.disposeIntermediateTensorInfo(y),r.disposeIntermediateTensorInfo(g),d}let n=r.shouldExecuteOnCPU(t);if(o==="string"&&(n=!0),n){let m=t.map(I=>{let $=[-1,x.sizeFromShape(I.shape.slice(e))];return W({inputs:{x:I},backend:r,attrs:{shape:$}})}),h=m.map(I=>({vals:r.readSync(I.dataId),shape:I.shape})),y=F.computeOutShape(m.map(I=>I.shape),1),g=m[0].shape[0]===1,d=Up(h,y,o,g),w=F.computeOutShape(t.map(I=>I.shape),e),b=r.makeTensorInfo(w,o,d);return m.forEach(I=>r.disposeIntermediateTensorInfo(I)),b}let s=t.filter(m=>x.sizeFromShape(m.shape)>0),i=v().getBool("WEBGL_PACK_ARRAY_OPERATIONS")&&s[0].shape.length>1;if(s.length===1){let m=i?new Oe(t[0].shape,st):new Ze(t[0].shape,st);return r.runWebGLProgram(m,t,o)}let a=v().getNumber("WEBGL_MAX_TEXTURES_IN_SHADER");if(s.length>a){let m=[];for(let y=0;y<s.length;y+=a){let g=s.slice(y,y+a);m.push(Wr(g,e,r))}let h=Wr(m,e,r);for(let y of m)r.disposeIntermediateTensorInfo(y);return h}if(i){let m=new es(s.map(h=>h.shape),e);return r.runWebGLProgram(m,s,o)}let{tensors2D:l,outShape:u}=qw(s,e,r),c=new Jn(l.map(m=>m.shape)),p=r.runWebGLProgram(c,l,o);l.forEach(m=>r.disposeIntermediateTensorInfo(m));let f=W({inputs:{x:p},attrs:{shape:u},backend:r});return r.disposeIntermediateTensorInfo(p),f}function qw(t,e,r){let o=F.computeOutShape(t.map(s=>s.shape),e);return{tensors2D:t.map(s=>W({inputs:{x:s},attrs:{shape:[-1,x.sizeFromShape(s.shape.slice(e))]},backend:r})),outShape:o}}function oa(t){let{inputs:e,backend:r,attrs:o}=t,{axis:n}=o,s=x.parseAxisParam(n,e[0].shape)[0],i=e.map(u=>u.shape);F.assertParamsConsistent(i,s);let a=F.computeOutShape(e.map(u=>u.shape),s);if(x.sizeFromShape(a)===0)return r.makeTensorInfo(a,e[0].dtype,[]);let l=e.filter(u=>x.sizeFromShape(u.shape)>0);return l.length===1?ve({inputs:{x:l[0]},backend:r}):Wr(l,s,r)}var Uf={kernelName:ba,backendName:"webgl",kernelFunc:oa};function na(t){let{inputs:e,attrs:r,backend:o}=t,{dim:n}=r,{input:s}=e,i=s.shape.length,a=s.shape.slice(),l=n;return n<0&&(x.assert(-(i+1)<=n,()=>`Axis must be in the interval [${-(i+1)}, ${i}]`),l=i+n+1),a.splice(l,0,1),W({inputs:{x:s},backend:o,attrs:{shape:a}})}function Hw(t){let{inputs:e,backend:r,attrs:o}=t,{axis:n}=o;if(e.length===1)return na({inputs:{input:e[0]},backend:r,attrs:{dim:n}});let s=e[0].shape,i=e[0].dtype;e.forEach(c=>{x.assertShapesMatch(s,c.shape,"All tensors passed to stack must have matching shapes"),x.assert(i===c.dtype,()=>"All tensors passed to stack must have matching dtypes")});let a=[],l=e.map(c=>{let p=na({inputs:{input:c},backend:r,attrs:{dim:n}});return a.push(p),p}),u=oa({inputs:l,backend:r,attrs:{axis:n}});return a.forEach(c=>r.disposeIntermediateTensorInfo(c)),u}var Gf={kernelName:La,backendName:"webgl",kernelFunc:Hw};var Kw=`
if (a == b) {
  return 1.0;
};
return a / b;`,Xw=`
  // vec4 one = vec4(equal(a, b));
  // return one + (vec4(1.0) - one) * a / b;
  vec4 result = a / b;
  if(a.x == b.x) {
    result.x = 1.;
  }
  if(a.y == b.y) {
    result.y = 1.;
  }
  if(a.z == b.z) {
    result.z = 1.;
  }
  if(a.w == b.w) {
    result.w = 1.;
  }

  return result;
`,jw=Ct({opSnippet:Kw,packedOpSnippet:Xw,checkOutOfBounds:!0}),Wf={kernelName:Ro,backendName:"webgl",kernelFunc:jw};var ts=class{constructor(e,r){this.outputShape=[],this.customUniforms=[{name:"value",type:"float"}],this.variableNames=["x"],this.outputShape=e,this.userCode=`
      void main() {
        // Input can be obtained from uniform value.
        setOutput(value);
      }
    `}};function Yw(t){let{backend:e,attrs:r}=t,{shape:o,value:n}=r,{dtype:s}=r;if(s=s||x.inferDtype(n),s==="string"){let i=x.getArrayFromDType(s,x.sizeFromShape(o));return i.fill(n),e.makeTensorInfo(o,s,i)}else{let i=new ts(o,n),a=[[n]];return e.runWebGLProgram(i,[],s,a)}}var Vf={kernelName:Ao,backendName:"webgl",kernelFunc:Yw};var rs=class{constructor(e){this.variableNames=["source"],this.outputShape=e,this.rank=e.length;let r=pe(this.rank);this.customUniforms=[{name:"start",arrayIndex:this.rank,type:"int"}];let o=Zw(this.rank),n,s=e.map((i,a)=>`sourceLoc.${sa[a]} = start[${a}] + coords.${sa[a]};`);n=`
        ${r} sourceLoc;
        ${r} coords = getOutputCoords();
        ${s.join(`
`)}
      `,this.userCode=`
      void main() {
        ${n}
        setOutput(getSource(${o}));
      }
    `}},sa=["x","y","z","w","u","v"];function Zw(t){if(t===1)return"sourceLoc";if(t<=6)return sa.slice(0,t).map(e=>"sourceLoc."+e).join(",");throw Error(`Slicing for rank ${t} is not yet supported`)}var os=class{constructor(e){this.variableNames=["source"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e,this.rank=e.length,this.customUniforms=[{name:"start",arrayIndex:this.rank,type:"int"}];let r=pe(this.rank),o=Ye("coords",this.rank),n=Ye("sourceLoc",this.rank),s=this.rank===1?"sourceLoc":`vec2(${n.slice(-2).join()})`,i=`getChannel(getSource(${n.join()}), ${s})`,a=`
      result.x = ${i};
      if (++${o[this.rank-1]} < ${e[this.rank-1]}) {
        ++${n[this.rank-1]};
        result.y = ${i};
        --${n[this.rank-1]};
      }
    `,l=this.rank===1?"":`
      --${o[this.rank-1]};
      if (++${o[this.rank-2]} < ${e[this.rank-2]}) {
        ++${n[this.rank-2]};
        result.z = ${i};
        if (++${o[this.rank-1]} < ${e[this.rank-1]}) {
          ++${n[this.rank-1]};
          result.w = ${i};
        }
      }
    `,u=this.rank<=4?`sourceLoc = coords +
            ${r}(${e.map((c,p)=>`start[${p}]`).join()});`:e.map((c,p)=>`${n[p]} = ${o[p]} + start[${p}];`).join(`
`);this.userCode=`
      void main() {
        ${r} coords = getOutputCoords();
        ${r} sourceLoc;
        ${u}
        vec4 result = vec4(0.);
        ${a}
        ${l}
        setOutput(result);
      }
    `}};function Jw(t,e,r,o){let n=o.texData.get(t.dataId),s=o.makeTensorInfo(r,t.dtype),i=o.texData.get(s.dataId);Object.assign(i,n),i.refCount=1,i.shape=r,i.dtype=t.dtype;let a=Ge.computeFlatOffset(e,x.computeStrides(t.shape));n.slice&&(a+=n.slice.flatOffset),i.slice={flatOffset:a,origDataId:n.slice&&n.slice.origDataId||t.dataId};let l=o.dataRefCount.get(i.slice.origDataId)||1;return o.dataRefCount.set(i.slice.origDataId,l+1),s}function Qw(t){let{inputs:e,backend:r,attrs:o}=t,{x:n}=e,{begin:s,size:i}=o,[a,l]=Ge.parseSliceParams(n,s,i);if(Ge.assertParamsValid(n,a,l),x.sizeFromShape(l)===0)return r.makeTensorInfo(l,n.dtype,[]);if(r.shouldExecuteOnCPU([n])||n.dtype==="string"){let p=r.texData.get(n.dataId),f=Hp(p.values,a,l,n.shape,n.dtype);return r.makeTensorInfo(l,n.dtype,f)}let{isPacked:u}=r.texData.get(n.dataId),c=Ge.isSliceContinous(n.shape,a,l);if(u||!c){let p=v().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new os(l):new rs(l),f=[a];return r.runWebGLProgram(p,[n],n.dtype,f)}return r.uploadToGPU(n.dataId),Jw(n,a,l,r)}var zf={kernelName:Xr,backendName:"webgl",kernelFunc:Qw};var qf="return a - b;",ey=Ct({opSnippet:qf,packedOpSnippet:qf,supportsComplex:!0,cpuKernelImpl:Kp}),Hf={kernelName:"Sub",backendName:"webgl",kernelFunc:ey};var Kf=!1;function ty(){if(Le().registryFactory.webgl||Dl("webgl",()=>new yo,2),Kf)return;Kf=!0,[Cf,$f,Af,wf,_f,Tf,kf,bf,Df,pf,Mf,Sf,Pf,Gf,Wf,Uf,Vf,zf,Hf].forEach(Uo);let t="return x * clamp(x / 6. + .5, 0., 1.);",e="return clamp(x / 6. + .5, 0., 1.);";Uo({kernelName:"HSwish",backendName:"webgl",kernelFunc:bo({opSnippet:t,packedOpSnippet:t})}),Uo({kernelName:"HSig",backendName:"webgl",kernelFunc:bo({opSnippet:e,packedOpSnippet:e})})}var ry=(t,e)=>Le().runKernel(t,{x:e});async function y3(t,e){let r=await fetch(t);if(!r.ok)throw new Error("net "+r.status);let o=+r.headers.get("content-length")||32e5,n=r.body?.getReader(),s;if(n){let E=[],$=0;for(;;){let{done:_,value:N}=await n.read();if(_)break;E.push(N),$+=N.length,e?.(Math.min(1,$/o))}s=new Uint8Array($);let R=0;for(let _ of E)s.set(_,R),R+=_.length;s=s.buffer}else s=await r.arrayBuffer();if(ty(),!await _l("webgl"))throw new Error("webgl");await Nl();let i=new DataView(s).getUint32(0,!0),a=JSON.parse(new TextDecoder().decode(new Uint8Array(s,4,i))),l=4+i,u=[],c=(E,$,R)=>{let _=$.reduce((q,te)=>q*te),N=$[R],O=new Int8Array(s,l+E,_),B=new Float32Array(s.slice(l+E+_,l+E+_+N*4)),G=new Float32Array(_),H=$[3];for(let q=0;q<_;q++)G[q]=O[q]*B[R===3?q%H:(q/H|0)%$[2]];return Ut(G,$)},p=(E,$)=>ce(new Float32Array(s.slice(l+E,l+E+$*4)));a.ops.forEach((E,$)=>{E.w!==void 0&&(u[$]=[c(E.w,E.s,E.d?2:3),p(E.b,E.d?E.s[2]:E.s[3])])});let f={};a.ops.forEach((E,$)=>{E.i.forEach(R=>{f[R]=$})}),a.out.forEach(E=>{f[E]=1e9});let m=Ut(a.mean.map(E=>E*255),[1,1,1,3]),h=Ut(a.std.map(E=>1/(E*255)),[1,1,1,3]),y=(E,$)=>{if(!$||$==="r")return E;let R=ry($==="h"?"HSwish":"HSig",E);return E.dispose(),R};function g(E){let $=[V(()=>P(Ee(E,m),h))];return a.ops.forEach((R,_)=>{let N=$[R.i[0]],O;if(R.t==="c"){let B={x:N,filter:u[_][0],strides:R.q,pad:R.p,bias:u[_][1],activation:R.a==="r"?"relu":"linear"};O=y(R.d?io.depthwiseConv2d(B):io.conv2d(B),R.a)}else R.t==="m"?O=Qs(N,[1,2],!0):R.t==="x"?O=P(N,$[R.i[1]]):R.t==="+"?O=L(N,$[R.i[1]]):R.t==="u"&&(O=Vu.resizeBilinear(N,[N.shape[1]*2,N.shape[2]*2],!1,!0));$.push(O),R.i.forEach(B=>{f[B]===_&&$[B]&&($[B].dispose(),$[B]=null)})}),a.out.map(R=>{let _=so($[R]);return $[R].dispose(),_})}let d=E=>ti(E,[1,a.h,a.w,3]),w=Yo(),b=()=>Ht([1,a.h,a.w,3]);try{v().set("ENGINE_COMPILE_ONLY",!0);let E=b(),$=g(E);E.dispose(),$.forEach(R=>R.dispose()),await w.checkCompileCompletionAsync(),w.getUniformLocations()}finally{v().set("ENGINE_COMPILE_ONLY",!1)}{let E=b(),$=g(E);E.dispose(),await $[1].data(),$.forEach(R=>R.dispose())}let I={w:a.w,h:a.h,gl:Yo().gpgpu.gl,async run(E){let $=a.w*a.h,R=I.f||(I.f=new Float32Array($*3));for(let B=0,G=0,H=0;B<$;B++,G+=4)R[H++]=E[G],R[H++]=E[G+1],R[H++]=E[G+2];let _=d(R),N=g(_);_.dispose();let O=await Promise.all(N.map(B=>B.data()));return N.forEach(B=>B.dispose()),O},get mem(){return Al()},free(){u.forEach($=>$?.forEach(R=>R.dispose())),m.dispose(),h.dispose();let E=Yo();try{E.gpgpu.gl.getExtension("WEBGL_lose_context")?.loseContext()}catch{}kl("webgl")}};return I}export{y3 as loadNet};
