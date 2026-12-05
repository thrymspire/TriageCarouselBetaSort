(()=>{var ip=Object.create;var ed=Object.defineProperty;var lp=Object.getOwnPropertyDescriptor;var rp=Object.getOwnPropertyNames;var op=Object.getPrototypeOf,sp=Object.prototype.hasOwnProperty;var Ye=(t,e)=>()=>{try{return e||t((e={exports:{}}).exports,e),e.exports}catch(n){throw e=0,n}};var up=(t,e,n,a)=>{if(e&&typeof e=="object"||typeof e=="function")for(let i of rp(e))!sp.call(t,i)&&i!==n&&ed(t,i,{get:()=>e[i],enumerable:!(a=lp(e,i))||a.enumerable});return t};var Wt=(t,e,n)=>(n=t!=null?ip(op(t)):{},up(e||!t||!t.__esModule?ed(n,"default",{value:t,enumerable:!0}):n,t));var md=Ye(D=>{"use strict";/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var qo=Symbol.for("react.transitional.element"),cp=Symbol.for("react.portal"),dp=Symbol.for("react.fragment"),fp=Symbol.for("react.strict_mode"),hp=Symbol.for("react.profiler"),mp=Symbol.for("react.consumer"),gp=Symbol.for("react.context"),pp=Symbol.for("react.forward_ref"),vp=Symbol.for("react.suspense"),bp=Symbol.for("react.memo"),rd=Symbol.for("react.lazy"),yp=Symbol.for("react.activity"),xp=Symbol.for("react.view_transition"),nd=Symbol.iterator;function Tp(t){return t===null||typeof t!="object"?null:(t=nd&&t[nd]||t["@@iterator"],typeof t=="function"?t:null)}var od={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},sd=Object.assign,ud={};function Ua(t,e,n){this.props=t,this.context=e,this.refs=ud,this.updater=n||od}Ua.prototype.isReactComponent={};Ua.prototype.setState=function(t,e){if(typeof t!="object"&&typeof t!="function"&&t!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,t,e,"setState")};Ua.prototype.forceUpdate=function(t){this.updater.enqueueForceUpdate(this,t,"forceUpdate")};function cd(){}cd.prototype=Ua.prototype;function Vo(t,e,n){this.props=t,this.context=e,this.refs=ud,this.updater=n||od}var jo=Vo.prototype=new cd;jo.constructor=Vo;sd(jo,Ua.prototype);jo.isPureReactComponent=!0;var ad=Array.isArray;function Yo(){}var at={H:null,A:null,T:null,S:null},dd=Object.prototype.hasOwnProperty;function Qo(t,e,n){var a=n.ref;return{$$typeof:qo,type:t,key:e,ref:a!==void 0?a:null,props:n}}function Sp(t,e){return Qo(t.type,e,t.props)}function Zo(t){return typeof t=="object"&&t!==null&&t.$$typeof===qo}function wp(t){var e={"=":"=0",":":"=2"};return"$"+t.replace(/[=:]/g,function(n){return e[n]})}var id=/\/+/g;function Xo(t,e){return typeof t=="object"&&t!==null&&t.key!=null?wp(""+t.key):e.toString(36)}function _p(t){switch(t.status){case"fulfilled":return t.value;case"rejected":throw t.reason;default:switch(typeof t.status=="string"?t.then(Yo,Yo):(t.status="pending",t.then(function(e){t.status==="pending"&&(t.status="fulfilled",t.value=e)},function(e){t.status==="pending"&&(t.status="rejected",t.reason=e)})),t.status){case"fulfilled":return t.value;case"rejected":throw t.reason}}throw t}function Oa(t,e,n,a,i){var l=typeof t;(l==="undefined"||l==="boolean")&&(t=null);var r=!1;if(t===null)r=!0;else switch(l){case"bigint":case"string":case"number":r=!0;break;case"object":switch(t.$$typeof){case qo:case cp:r=!0;break;case rd:return r=t._init,Oa(r(t._payload),e,n,a,i)}}if(r)return i=i(t),r=a===""?"."+Xo(t,0):a,ad(i)?(n="",r!=null&&(n=r.replace(id,"$&/")+"/"),Oa(i,e,n,"",function(c){return c})):i!=null&&(Zo(i)&&(i=Sp(i,n+(i.key==null||t&&t.key===i.key?"":(""+i.key).replace(id,"$&/")+"/")+r)),e.push(i)),1;r=0;var o=a===""?".":a+":";if(ad(t))for(var s=0;s<t.length;s++)a=t[s],l=o+Xo(a,s),r+=Oa(a,e,n,l,i);else if(s=Tp(t),typeof s=="function")for(t=s.call(t),s=0;!(a=t.next()).done;)a=a.value,l=o+Xo(a,s++),r+=Oa(a,e,n,l,i);else if(l==="object"){if(typeof t.then=="function")return Oa(_p(t),e,n,a,i);throw e=String(t),Error("Objects are not valid as a React child (found: "+(e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e)+"). If you meant to render a collection of children, use an array instead.")}return r}function Ql(t,e,n){if(t==null)return t;var a=[],i=0;return Oa(t,a,"","",function(l){return e.call(n,l,i++)}),a}function Ep(t){if(t._status===-1){var e=t._result,n=e();n.then(function(a){(t._status===0||t._status===-1)&&(t._status=1,t._result=a,n.status===void 0&&(n.status="fulfilled",n.value=a))},function(a){(t._status===0||t._status===-1)&&(t._status=2,t._result=a,n.status===void 0&&(n.status="rejected",n.reason=a))}),t._status===-1&&(t._status=0,t._result=n)}if(t._status===1)return t._result.default;throw t._result}var ld=typeof reportError=="function"?reportError:function(t){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var e=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof t=="object"&&t!==null&&typeof t.message=="string"?String(t.message):String(t),error:t});if(!window.dispatchEvent(e))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",t);return}console.error(t)};function fd(t){var e=at.T,n={};n.types=e!==null?e.types:null,at.T=n;try{var a=t(),i=at.S;i!==null&&i(n,a),typeof a=="object"&&a!==null&&typeof a.then=="function"&&a.then(Yo,ld)}catch(l){ld(l)}finally{e!==null&&n.types!==null&&(e.types=n.types),at.T=e}}function hd(t){var e=at.T;if(e!==null){var n=e.types;n===null?e.types=[t]:n.indexOf(t)===-1&&n.push(t)}else fd(hd.bind(null,t))}var Ap={map:Ql,forEach:function(t,e,n){Ql(t,function(){e.apply(this,arguments)},n)},count:function(t){var e=0;return Ql(t,function(){e++}),e},toArray:function(t){return Ql(t,function(e){return e})||[]},only:function(t){if(!Zo(t))throw Error("React.Children.only expected to receive a single React element child.");return t}};D.Activity=yp;D.Children=Ap;D.Component=Ua;D.Fragment=dp;D.Profiler=hp;D.PureComponent=Vo;D.StrictMode=fp;D.Suspense=vp;D.ViewTransition=xp;D.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=at;D.__COMPILER_RUNTIME={__proto__:null,c:function(t){return at.H.useMemoCache(t)}};D.addTransitionType=hd;D.cache=function(t){return function(){return t.apply(null,arguments)}};D.cacheSignal=function(){return null};D.cloneElement=function(t,e,n){if(t==null)throw Error("The argument must be a React element, but you passed "+t+".");var a=sd({},t.props),i=t.key;if(e!=null)for(l in e.key!==void 0&&(i=""+e.key),e)!dd.call(e,l)||l==="key"||l==="__self"||l==="__source"||l==="ref"&&e.ref===void 0||(a[l]=e[l]);var l=arguments.length-2;if(l===1)a.children=n;else if(1<l){for(var r=Array(l),o=0;o<l;o++)r[o]=arguments[o+2];a.children=r}return Qo(t.type,i,a)};D.createContext=function(t){return t={$$typeof:gp,_currentValue:t,_currentValue2:t,_threadCount:0,Provider:null,Consumer:null},t.Provider=t,t.Consumer={$$typeof:mp,_context:t},t};D.createElement=function(t,e,n){var a,i={},l=null;if(e!=null)for(a in e.key!==void 0&&(l=""+e.key),e)dd.call(e,a)&&a!=="key"&&a!=="__self"&&a!=="__source"&&(i[a]=e[a]);var r=arguments.length-2;if(r===1)i.children=n;else if(1<r){for(var o=Array(r),s=0;s<r;s++)o[s]=arguments[s+2];i.children=o}if(t&&t.defaultProps)for(a in r=t.defaultProps,r)i[a]===void 0&&(i[a]=r[a]);return Qo(t,l,i)};D.createRef=function(){return{current:null}};D.forwardRef=function(t){return{$$typeof:pp,render:t}};D.isValidElement=Zo;D.lazy=function(t){return{$$typeof:rd,_payload:{_status:-1,_result:t},_init:Ep}};D.memo=function(t,e){return{$$typeof:bp,type:t,compare:e===void 0?null:e}};D.startTransition=fd;D.unstable_useCacheRefresh=function(){return at.H.useCacheRefresh()};D.use=function(t){return at.H.use(t)};D.useActionState=function(t,e,n){return at.H.useActionState(t,e,n)};D.useCallback=function(t,e){return at.H.useCallback(t,e)};D.useContext=function(t){return at.H.useContext(t)};D.useDebugValue=function(){};D.useDeferredValue=function(t,e){return at.H.useDeferredValue(t,e)};D.useEffect=function(t,e){return at.H.useEffect(t,e)};D.useEffectEvent=function(t){return at.H.useEffectEvent(t)};D.useId=function(){return at.H.useId()};D.useImperativeHandle=function(t,e,n){return at.H.useImperativeHandle(t,e,n)};D.useInsertionEffect=function(t,e){return at.H.useInsertionEffect(t,e)};D.useLayoutEffect=function(t,e){return at.H.useLayoutEffect(t,e)};D.useMemo=function(t,e){return at.H.useMemo(t,e)};D.useOptimistic=function(t,e){return at.H.useOptimistic(t,e)};D.useReducer=function(t,e,n){return at.H.useReducer(t,e,n)};D.useRef=function(t){return at.H.useRef(t)};D.useState=function(t){return at.H.useState(t)};D.useSyncExternalStore=function(t,e,n){return at.H.useSyncExternalStore(t,e,n)};D.useTransition=function(){return at.H.useTransition()};D.version="19.3.1"});var Be=Ye((e2,gd)=>{"use strict";gd.exports=md()});var Ed=Ye(dt=>{"use strict";/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */function Jo(t,e){var n=t.length;t.push(e);t:for(;0<n;){var a=n-1>>>1,i=t[a];if(0<Zl(i,e))t[a]=e,t[n]=i,n=a;else break t}}function qe(t){return t.length===0?null:t[0]}function Wl(t){if(t.length===0)return null;var e=t[0],n=t.pop();if(n!==e){t[0]=n;t:for(var a=0,i=t.length,l=i>>>1;a<l;){var r=2*(a+1)-1,o=t[r],s=r+1,c=t[s];if(0>Zl(o,n))s<i&&0>Zl(c,o)?(t[a]=c,t[s]=n,a=s):(t[a]=o,t[r]=n,a=r);else if(s<i&&0>Zl(c,n))t[a]=c,t[s]=n,a=s;else break t}}return e}function Zl(t,e){var n=t.sortIndex-e.sortIndex;return n!==0?n:t.id-e.id}dt.unstable_now=void 0;typeof performance=="object"&&typeof performance.now=="function"?(pd=performance,dt.unstable_now=function(){return pd.now()}):(Fo=Date,vd=Fo.now(),dt.unstable_now=function(){return Fo.now()-vd});var pd,Fo,vd,ln=[],En=[],Cp=1,Te=null,Qt=3,Po=!1,Ui=!1,Li=!1,Io=!1,xd=typeof setTimeout=="function"?setTimeout:null,Td=typeof clearTimeout=="function"?clearTimeout:null,bd=typeof setImmediate<"u"?setImmediate:null;function Fl(t){for(var e=qe(En);e!==null;){if(e.callback===null)Wl(En);else if(e.startTime<=t)Wl(En),e.sortIndex=e.expirationTime,Jo(ln,e);else break;e=qe(En)}}function $o(t){if(Li=!1,Fl(t),!Ui)if(qe(ln)!==null)Ui=!0,Ha||(Ha=!0,La());else{var e=qe(En);e!==null&&ts($o,e.startTime-t)}}var Ha=!1,Hi=-1,Sd=5,wd=-1;function _d(){return Io?!0:!(dt.unstable_now()-wd<Sd)}function Wo(){if(Io=!1,Ha){var t=dt.unstable_now();wd=t;var e=!0;try{t:{Ui=!1,Li&&(Li=!1,Td(Hi),Hi=-1),Po=!0;var n=Qt;try{e:{for(Fl(t),Te=qe(ln);Te!==null&&!(Te.expirationTime>t&&_d());){var a=Te.callback;if(typeof a=="function"){Te.callback=null,Qt=Te.priorityLevel;var i=a(Te.expirationTime<=t);if(t=dt.unstable_now(),typeof i=="function"){Te.callback=i,Fl(t),e=!0;break e}Te===qe(ln)&&Wl(ln),Fl(t)}else Wl(ln);Te=qe(ln)}if(Te!==null)e=!0;else{var l=qe(En);l!==null&&ts($o,l.startTime-t),e=!1}}break t}finally{Te=null,Qt=n,Po=!1}e=void 0}}finally{e?La():Ha=!1}}}var La;typeof bd=="function"?La=function(){bd(Wo)}:typeof MessageChannel<"u"?(Ko=new MessageChannel,yd=Ko.port2,Ko.port1.onmessage=Wo,La=function(){yd.postMessage(null)}):La=function(){xd(Wo,0)};var Ko,yd;function ts(t,e){Hi=xd(function(){t(dt.unstable_now())},e)}dt.unstable_IdlePriority=5;dt.unstable_ImmediatePriority=1;dt.unstable_LowPriority=4;dt.unstable_NormalPriority=3;dt.unstable_Profiling=null;dt.unstable_UserBlockingPriority=2;dt.unstable_cancelCallback=function(t){t.callback=null};dt.unstable_forceFrameRate=function(t){0>t||125<t?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Sd=0<t?Math.floor(1e3/t):5};dt.unstable_getCurrentPriorityLevel=function(){return Qt};dt.unstable_next=function(t){switch(Qt){case 1:case 2:case 3:var e=3;break;default:e=Qt}var n=Qt;Qt=e;try{return t()}finally{Qt=n}};dt.unstable_requestPaint=function(){Io=!0};dt.unstable_runWithPriority=function(t,e){switch(t){case 1:case 2:case 3:case 4:case 5:break;default:t=3}var n=Qt;Qt=t;try{return e()}finally{Qt=n}};dt.unstable_scheduleCallback=function(t,e,n){var a=dt.unstable_now();switch(typeof n=="object"&&n!==null?(n=n.delay,n=typeof n=="number"&&0<n?a+n:a):n=a,t){case 1:var i=-1;break;case 2:i=250;break;case 5:i=1073741823;break;case 4:i=1e4;break;default:i=5e3}return i=n+i,t={id:Cp++,callback:e,priorityLevel:t,startTime:n,expirationTime:i,sortIndex:-1},n>a?(t.sortIndex=n,Jo(En,t),qe(ln)===null&&t===qe(En)&&(Li?(Td(Hi),Hi=-1):Li=!0,ts($o,n-a))):(t.sortIndex=i,Jo(ln,t),Ui||Po||(Ui=!0,Ha||(Ha=!0,La()))),t};dt.unstable_shouldYield=_d;dt.unstable_wrapCallback=function(t){var e=Qt;return function(){var n=Qt;Qt=e;try{return t.apply(this,arguments)}finally{Qt=n}}}});var Cd=Ye((a2,Ad)=>{"use strict";Ad.exports=Ed()});var zd=Ye(Zt=>{"use strict";/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Mp=Be();function kd(t){var e="https://react.dev/errors/"+t;if(1<arguments.length){e+="?args[]="+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)e+="&args[]="+encodeURIComponent(arguments[n])}return"Minified React error #"+t+"; visit "+e+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function An(){}var Kt={d:{f:An,r:function(){throw Error(kd(522))},D:An,C:An,L:An,m:An,X:An,S:An,M:An},p:0,findDOMNode:null},kp=Symbol.for("react.portal"),zp=Symbol.for("react.recoverable"),Md=Symbol.for("react.optimistic_key");function Rp(t,e,n){var a=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:kp,key:a==null?null:a===Md?Md:""+a,children:t,containerInfo:e,implementation:n}}var Gi=Mp.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function Kl(t,e){if(t==="font")return"";if(typeof e=="string")return e==="use-credentials"?e:""}Zt.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=Kt;Zt.browser=function(t){return{$$typeof:zp,_reason:t}};Zt.createPortal=function(t,e){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)throw Error(kd(299));return Rp(t,e,null,n)};Zt.flushSync=function(t){var e=Gi.T,n=Kt.p;try{if(Gi.T=null,Kt.p=2,t)return t()}finally{Gi.T=e,Kt.p=n,Kt.d.f()}};Zt.preconnect=function(t,e){typeof t=="string"&&(e?(e=e.crossOrigin,e=typeof e=="string"?e==="use-credentials"?e:"":void 0):e=null,Kt.d.C(t,e))};Zt.prefetchDNS=function(t){typeof t=="string"&&Kt.d.D(t)};Zt.preinit=function(t,e){if(typeof t=="string"&&e&&typeof e.as=="string"){var n=e.as,a=Kl(n,e.crossOrigin),i=typeof e.integrity=="string"?e.integrity:void 0,l=typeof e.fetchPriority=="string"?e.fetchPriority:void 0;n==="style"?Kt.d.S(t,typeof e.precedence=="string"?e.precedence:void 0,{crossOrigin:a,integrity:i,fetchPriority:l}):n==="script"&&Kt.d.X(t,{crossOrigin:a,integrity:i,fetchPriority:l,nonce:typeof e.nonce=="string"?e.nonce:void 0})}};Zt.preinitModule=function(t,e){if(typeof t=="string")if(typeof e=="object"&&e!==null){if(e.as==null||e.as==="script"){var n=Kl(e.as,e.crossOrigin);Kt.d.M(t,{crossOrigin:n,integrity:typeof e.integrity=="string"?e.integrity:void 0,nonce:typeof e.nonce=="string"?e.nonce:void 0,fetchPriority:typeof e.fetchPriority=="string"?e.fetchPriority:void 0})}}else e==null&&Kt.d.M(t)};Zt.preload=function(t,e){if(typeof t=="string"&&typeof e=="object"&&e!==null&&typeof e.as=="string"){var n=e.as,a=Kl(n,e.crossOrigin);Kt.d.L(t,n,{crossOrigin:a,integrity:typeof e.integrity=="string"?e.integrity:void 0,nonce:typeof e.nonce=="string"?e.nonce:void 0,type:typeof e.type=="string"?e.type:void 0,fetchPriority:typeof e.fetchPriority=="string"?e.fetchPriority:void 0,referrerPolicy:typeof e.referrerPolicy=="string"?e.referrerPolicy:void 0,imageSrcSet:typeof e.imageSrcSet=="string"?e.imageSrcSet:void 0,imageSizes:typeof e.imageSizes=="string"?e.imageSizes:void 0,media:typeof e.media=="string"?e.media:void 0})}};Zt.preloadModule=function(t,e){if(typeof t=="string")if(e){var n=Kl(e.as,e.crossOrigin);Kt.d.m(t,{as:typeof e.as=="string"&&e.as!=="script"?e.as:void 0,crossOrigin:n,integrity:typeof e.integrity=="string"?e.integrity:void 0,nonce:typeof e.nonce=="string"?e.nonce:void 0,fetchPriority:typeof e.fetchPriority=="string"?e.fetchPriority:void 0})}else Kt.d.m(t)};Zt.requestFormReset=function(t){Kt.d.r(t)};Zt.unstable_batchedUpdates=function(t,e){return t(e)};Zt.useFormState=function(t,e,n){return Gi.H.useFormState(t,e,n)};Zt.useFormStatus=function(){return Gi.H.useHostTransitionStatus()};Zt.version="19.3.1"});var Bd=Ye((l2,Nd)=>{"use strict";function Rd(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Rd)}catch(t){console.error(t)}}Rd(),Nd.exports=zd()});var xg=Ye(Ro=>{"use strict";/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Ct=Cd(),yh=Be(),Np=Bd();function y(t){var e="https://react.dev/errors/"+t;if(1<arguments.length){e+="?args[]="+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)e+="&args[]="+encodeURIComponent(arguments[n])}return"Minified React error #"+t+"; visit "+e+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function xh(t){return!(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)}function Al(t){for(var e=t,n=e;n&&!n.alternate;)e=n,(e.flags&4098)!==0&&(t=e.return),n=e.return;for(;e.return;)e=e.return;return e.tag===3?t:null}function Th(t){if(t.tag===13){var e=t.memoizedState;if(e===null&&(t=t.alternate,t!==null&&(e=t.memoizedState)),e!==null)return e.dehydrated}return null}function Sh(t){if(t.tag===31){var e=t.memoizedState;if(e===null&&(t=t.alternate,t!==null&&(e=t.memoizedState)),e!==null)return e.dehydrated}return null}function Dd(t){if(Al(t)!==t)throw Error(y(188))}function Bp(t){var e=t.alternate;if(!e){if(e=Al(t),e===null)throw Error(y(188));return e!==t?null:t}for(var n=t,a=e;;){var i=n.return;if(i===null)break;var l=i.alternate;if(l===null){if(a=i.return,a!==null){n=a;continue}break}if(i.child===l.child){for(l=i.child;l;){if(l===n)return Dd(i),t;if(l===a)return Dd(i),e;l=l.sibling}throw Error(y(188))}if(n.return!==a.return)n=i,a=l;else{for(var r=!1,o=i.child;o;){if(o===n){r=!0,n=i,a=l;break}if(o===a){r=!0,a=i,n=l;break}o=o.sibling}if(!r){for(o=l.child;o;){if(o===n){r=!0,n=l,a=i;break}if(o===a){r=!0,a=l,n=i;break}o=o.sibling}if(!r)throw Error(y(189))}}if(n.alternate!==a)throw Error(y(190))}if(n.tag!==3)throw Error(y(188));return n.stateNode.current===n?t:e}function wh(t){var e=t.tag;if(e===5||e===26||e===27||e===6)return t;for(t=t.child;t!==null;){if(e=wh(t),e!==null)return e;t=t.sibling}return null}function re(t,e,n,a,i,l){for(;t!==null;){if((t.tag===5||t.tag===27||t.tag===6)&&n(t,a,i,l)||(t.tag!==22||t.memoizedState===null)&&(e||t.tag!==5&&t.tag!==27)&&re(t.child,e,n,a,i,l))return!0;t=t.sibling}return!1}function Ca(t){for(t=t.return;t!==null;){if(t.tag===3||t.tag===5||t.tag===27)return t;t=t.return}return null}function Od(t){var e=!1;for(t=t.return;t!==null&&(t.tag===4&&(e=!0),!(t.tag===3||t.tag===5||t.tag===27));)t=t.return;return e}function _h(t){var e=[null,null],n=Ca(t);return n===null||Eh(e,t,n.child,{foundSelf:!1}),e}function Eh(t,e,n,a){for(;n!==null;){if(n===e)a.foundSelf=!0;else if(n.tag===5||n.tag===27||n.tag===6){if(a.foundSelf)return t[1]=n,!0;t[0]=n}else if((n.tag!==22||n.memoizedState===null)&&Eh(t,e,n.child,a))return!0;n=n.sibling}return!1}function At(t){switch(t.tag){case 5:case 27:case 6:return t.stateNode;case 3:return t.stateNode.containerInfo;default:throw Error(y(559))}}var Qa=null,Ns=null;function Dp(t,e,n){return t===n?!0:t===e?(Qa=t,!0):!1}function Op(t,e,n){return t===n?(Ns=t,!1):t===e?(Ns!==null&&(Qa=t),!0):!1}function Ud(t){if(t===null)return null;do t=t===null?null:t.return;while(t&&t.tag!==5&&t.tag!==27&&t.tag!==3);return t||null}function Bs(t,e,n){for(var a=0,i=t;i;i=n(i))a++;i=0;for(var l=e;l;l=n(l))i++;for(;0<a-i;)t=n(t),a--;for(;0<i-a;)e=n(e),i--;for(;a--;){if(t===e||e!==null&&t===e.alternate)return t;t=n(t),e=n(e)}return null}var nt=Object.assign,Up=Symbol.for("react.element"),Jl=Symbol.for("react.transitional.element"),Zi=Symbol.for("react.portal"),Za=Symbol.for("react.fragment"),Ah=Symbol.for("react.strict_mode"),Ds=Symbol.for("react.profiler"),Ch=Symbol.for("react.consumer"),We=Symbol.for("react.context"),Vu=Symbol.for("react.forward_ref"),Os=Symbol.for("react.suspense"),Us=Symbol.for("react.suspense_list"),ju=Symbol.for("react.memo"),zn=Symbol.for("react.lazy"),Ls=Symbol.for("react.activity"),Lp=Symbol.for("react.legacy_hidden"),Hp=Symbol.for("react.memo_cache_sentinel"),Hs=Symbol.for("react.view_transition"),Gp=Symbol.for("react.recoverable"),Ld=Symbol.iterator;function Xi(t){return t===null||typeof t!="object"?null:(t=Ld&&t[Ld]||t["@@iterator"],typeof t=="function"?t:null)}var Xp=Symbol.for("react.client.reference");function Gs(t){if(t==null)return null;if(typeof t=="function")return t.$$typeof===Xp?null:t.displayName||t.name||null;if(typeof t=="string")return t;switch(t){case Za:return"Fragment";case Ds:return"Profiler";case Ah:return"StrictMode";case Os:return"Suspense";case Us:return"SuspenseList";case Ls:return"Activity";case Hs:return"ViewTransition"}if(typeof t=="object")switch(t.$$typeof){case Zi:return"Portal";case We:return t.displayName||"Context";case Ch:return(t._context.displayName||"Context")+".Consumer";case Vu:var e=t.render;return t=t.displayName,t||(t=e.displayName||e.name||"",t=t!==""?"ForwardRef("+t+")":"ForwardRef"),t;case ju:return e=t.displayName||null,e!==null?e:Gs(t.type)||"Memo";case zn:e=t._payload,t=t._init;try{return Gs(t(e))}catch{}}return null}var Fi=Array.isArray,R=yh.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,K=Np.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,ma={pending:!1,data:null,method:null,action:null},Xs=[],Fa=-1;function en(t){return{current:t}}function Xt(t){0>Fa||(t.current=Xs[Fa],Xs[Fa]=null,Fa--)}function rt(t,e){Fa++,Xs[Fa]=t.current,t.current=e}var Ie=en(null),cl=en(null),Gn=en(null),Ur=en(null);function Lr(t,e){switch(rt(Gn,e),rt(cl,t),rt(Ie,null),e.nodeType){case 9:case 11:t=(t=e.documentElement)&&(t=t.namespaceURI)?If(t):0;break;default:if(t=e.tagName,e=e.namespaceURI)e=If(e),t=Km(e,t);else switch(t){case"svg":t=1;break;case"math":t=2;break;default:t=0}}Xt(Ie),rt(Ie,t)}function hi(){Xt(Ie),Xt(cl),Xt(Gn)}function Ys(t){var e=t.memoizedState;e!==null&&(wi._currentValue=e.memoizedState,rt(Ur,t)),e=Ie.current;var n=Km(e,t.type);e!==n&&(rt(cl,t),rt(Ie,n))}function Hr(t){cl.current===t&&(Xt(Ie),Xt(cl)),Ur.current===t&&(Xt(Ur),wi._currentValue=ma)}var es,Hd;function Mn(t){if(es===void 0)try{throw Error()}catch(n){var e=n.stack.trim().match(/\n( *(at )?)/);es=e&&e[1]||"",Hd=-1<n.stack.indexOf(`
    at`)?" (<anonymous>)":-1<n.stack.indexOf("@")?"@unknown:0:0":""}return`
`+es+t+Hd}var ns=!1;function as(t,e){if(!t||ns)return"";ns=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var a={DetermineComponentFrameRoot:function(){try{if(e){var p=function(){throw Error()};if(Object.defineProperty(p.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(p,[])}catch(x){var d=x}Reflect.construct(t,[],p)}else{try{p.call()}catch(x){d=x}p=!1;try{var h=Object.getOwnPropertyDescriptor(t.prototype,"props");Object.defineProperty(t.prototype,"props",{configurable:!0,set:function(){throw Error()}}),p=!0,new t}finally{p&&(h!==void 0?Object.defineProperty(t.prototype,"props",h):delete t.prototype.props)}}}else{try{throw Error()}catch(x){d=x}(p=t())&&typeof p.catch=="function"&&p.catch(function(){})}}catch(x){if(x&&d&&typeof x.stack=="string")return[x.stack,d.stack]}return[null,null]}};a.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var i=Object.getOwnPropertyDescriptor(a.DetermineComponentFrameRoot,"name");i&&i.configurable&&Object.defineProperty(a.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var l=a.DetermineComponentFrameRoot(),r=l[0],o=l[1];if(r&&o){var s=r.split(`
`),c=o.split(`
`);for(i=a=0;a<s.length&&!s[a].includes("DetermineComponentFrameRoot");)a++;for(;i<c.length&&!c[i].includes("DetermineComponentFrameRoot");)i++;if(a===s.length||i===c.length)for(a=s.length-1,i=c.length-1;1<=a&&0<=i&&s[a]!==c[i];)i--;for(;1<=a&&0<=i;a--,i--)if(s[a]!==c[i]){if(a!==1||i!==1)do if(a--,i--,0>i||s[a]!==c[i]){var m=`
`+s[a].replace(" at new "," at ");return t.displayName&&m.includes("<anonymous>")&&(m=m.replace("<anonymous>",t.displayName)),m}while(1<=a&&0<=i);break}}}finally{ns=!1,Error.prepareStackTrace=n}return(n=t?t.displayName||t.name:"")?Mn(n):""}function Yp(t,e){switch(t.tag){case 26:case 27:case 5:return Mn(t.type);case 16:return Mn("Lazy");case 13:return t.child!==e&&e!==null?Mn("Suspense Fallback"):Mn("Suspense");case 19:return Mn("SuspenseList");case 0:case 15:return as(t.type,!1);case 11:return as(t.type.render,!1);case 1:return as(t.type,!0);case 31:return Mn("Activity");case 30:return Mn("ViewTransition");default:return""}}function Gd(t){try{var e="",n=null;do e+=Yp(t,n),n=t,t=t.return;while(t);return e}catch(a){return`
Error generating stack: `+a.message+`
`+a.stack}}var qs=Object.prototype.hasOwnProperty,Qu=Ct.unstable_scheduleCallback,is=Ct.unstable_cancelCallback,qp=Ct.unstable_shouldYield,Vp=Ct.unstable_requestPaint,ge=Ct.unstable_now,jp=Ct.unstable_getCurrentPriorityLevel,Mh=Ct.unstable_ImmediatePriority,kh=Ct.unstable_UserBlockingPriority,Gr=Ct.unstable_NormalPriority,Qp=Ct.unstable_LowPriority,zh=Ct.unstable_IdlePriority,Zp=Ct.log,Fp=Ct.unstable_setDisableYieldValue,Cl=null,pe=null;function Bn(t){if(typeof Zp=="function"&&Fp(t),pe&&typeof pe.setStrictMode=="function")try{pe.setStrictMode(Cl,t)}catch{}}var ve=Math.clz32?Math.clz32:Jp,Wp=Math.log,Kp=Math.LN2;function Jp(t){return t>>>=0,t===0?32:31-(Wp(t)/Kp|0)|0}var Pl=256,Il=262144,$l=4194304;function ua(t){var e=t&42;if(e!==0)return e;switch(t&-t){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return t&-t;case 262144:case 524288:case 1048576:case 2097152:return t&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return t&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return t}}function fo(t,e,n){var a=t.pendingLanes;if(a===0)return 0;var i=0,l=t.suspendedLanes,r=t.pingedLanes;t=t.warmLanes;var o=a&134217727;return o!==0?(a=o&~l,a!==0?i=ua(a):(r&=o,r!==0?i=ua(r):n||(n=o&~t,n!==0&&(i=ua(n))))):(o=a&~l,o!==0?i=ua(o):r!==0?i=ua(r):n||(n=a&~t,n!==0&&(i=ua(n)))),i===0?0:e!==0&&e!==i&&(e&l)===0&&(l=i&-i,n=e&-e,l>=n||l===32&&(n&4194048)!==0)?e:i}function Ml(t,e){return(t.pendingLanes&~(t.suspendedLanes&~t.pingedLanes)&e)===0}function Rh(t,e){(e&8)!==0&&(e|=e&32);var n=t.entangledLanes;if(n!==0)for(t=t.entanglements,n&=e;0<n;){var a=31-ve(n),i=1<<a;e|=t[a],n&=~i}return e}function Pp(t,e){switch(t){case 1:case 2:case 4:case 8:case 64:return e+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Nh(){var t=$l;return $l<<=1,($l&62914560)===0&&($l=4194304),t}function ls(t){for(var e=[],n=0;31>n;n++)e.push(t);return e}function kl(t,e){t.pendingLanes|=e,e!==268435456&&(t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0)}function Ip(t,e,n,a,i,l){var r=t.pendingLanes;t.pendingLanes=n,t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0,t.expiredLanes&=n,t.entangledLanes&=n,t.errorRecoveryDisabledLanes&=n,t.shellSuspendCounter=0;var o=t.entanglements,s=t.expirationTimes,c=t.hiddenUpdates;for(n=r&~n;0<n;){var m=31-ve(n),p=1<<m;o[m]=0,s[m]=-1;var d=c[m];if(d!==null)for(c[m]=null,m=0;m<d.length;m++){var h=d[m];h!==null&&(h.lane&=-536870913)}n&=~p}a!==0&&Bh(t,a,0),l!==0&&i===0&&t.tag!==0&&(t.suspendedLanes|=l&~(r&~e))}function Bh(t,e,n){t.pendingLanes|=e,t.suspendedLanes&=~e;var a=31-ve(e);t.entangledLanes|=e,t.entanglements[a]=t.entanglements[a]|1073741824|n&261930}function Dh(t,e){var n=t.entangledLanes|=e;for(t=t.entanglements;n;){var a=31-ve(n),i=1<<a;i&e|t[a]&e&&(t[a]|=e),n&=~i}}function Oh(t,e){var n=e&-e;return n=(n&42)!==0?1:Zu(n),(n&(t.suspendedLanes|e))!==0?0:n}function Zu(t){switch(t){case 2:t=1;break;case 8:t=4;break;case 32:t=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:t=128;break;case 268435456:t=134217728;break;default:t=0}return t}function Fu(t){return t&=-t,2<t?8<t?(t&134217727)!==0?32:268435456:8:2}function Uh(){var t=K.p;return t!==0?t:(t=window.event,t===void 0?32:vg(t.type))}function Xd(t,e){var n=K.p;try{return K.p=t,e()}finally{K.p=n}}var bn=Math.random().toString(36).slice(2),Ht="__reactFiber$"+bn,oe="__reactProps$"+bn,Ai="__reactContainer$"+bn,Yd="__reactEvents$"+bn,$p="__reactListeners$"+bn,tv="__reactHandles$"+bn,qd="__reactResources$"+bn,zl="__reactMarker$"+bn,Xr="__reactLoad$"+bn;function ho(t){delete t[Ht],delete t[oe],delete t[$p],delete t[tv]}function fa(t){var e;if(e=t[Ht])return e;for(var n=t.parentNode;n;){if(e=n[Ai]||n[Ht]){if(n=e.alternate,e.child!==null||n!==null&&n.child!==null)for(t=rh(t);t!==null;){if(n=t[Ht])return n;t=rh(t)}return e}t=n,n=t.parentNode}return null}function Ci(t){if(t=t[Ht]||t[Ai]){var e=t.tag;if(e===5||e===6||e===13||e===31||e===26||e===27||e===3)return t}return null}function Wi(t){var e=t.tag;if(e===5||e===26||e===27||e===6)return t.stateNode;throw Error(y(33))}function ai(t){var e=t[qd];return e||(e=t[qd]={hoistableStyles:new Map,hoistableScripts:new Map}),e}function Ot(t){t[zl]=!0}function Lh(t){t[Xr]=void 0}var Hh=new Set,Gh={};function Ma(t,e){mi(t,e),mi(t+"Capture",e)}function mi(t,e){for(Gh[t]=e,t=0;t<e.length;t++)Hh.add(e[t])}var ev=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),Vd={},jd={};function nv(t){return qs.call(jd,t)?!0:qs.call(Vd,t)?!1:ev.test(t)?jd[t]=!0:(Vd[t]=!0,!1)}var Z=!1;function Qd(){var t=Z;return Z=!1,t}function vr(t,e,n){if(nv(e))if(n===null)t.removeAttribute(e);else{switch(typeof n){case"undefined":case"function":case"symbol":t.removeAttribute(e);return;case"boolean":var a=e.toLowerCase().slice(0,5);if(a!=="data-"&&a!=="aria-"){t.removeAttribute(e);return}}t.setAttribute(e,n)}}function tr(t,e,n){if(n===null)t.removeAttribute(e);else{switch(typeof n){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(e);return}t.setAttribute(e,n)}}function rn(t,e,n,a){if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(n);return}t.setAttributeNS(e,n,a)}}function de(t){switch(typeof t){case"bigint":case"boolean":case"number":case"string":case"undefined":return t;case"object":return t;default:return""}}function Xh(t){var e=t.type;return(t=t.nodeName)&&t.toLowerCase()==="input"&&(e==="checkbox"||e==="radio")}function av(t,e,n){var a=Object.getOwnPropertyDescriptor(t.constructor.prototype,e);if(!t.hasOwnProperty(e)&&typeof a<"u"&&typeof a.get=="function"&&typeof a.set=="function"){var i=a.get,l=a.set;return Object.defineProperty(t,e,{configurable:!0,get:function(){return i.call(this)},set:function(r){n=""+r,l.call(this,r)}}),Object.defineProperty(t,e,{enumerable:a.enumerable}),{getValue:function(){return n},setValue:function(r){n=""+r},stopTracking:function(){t._valueTracker=null,delete t[e]}}}}function Vs(t){if(!t._valueTracker){var e=Xh(t)?"checked":"value";t._valueTracker=av(t,e,""+t[e])}}function Yh(t){if(!t)return!1;var e=t._valueTracker;if(!e)return!0;var n=e.getValue(),a="";return t&&(a=Xh(t)?t.checked?"true":"false":t.value),t=a,t!==n?(e.setValue(t),!0):!1}var iv=/[\n"\\]/g;function Ae(t){return t.replace(iv,function(e){return"\\"+e.charCodeAt(0).toString(16)+" "})}function js(t,e,n,a,i,l,r,o){t.name="",r!=null&&typeof r!="function"&&typeof r!="symbol"&&typeof r!="boolean"?t.type=r:t.removeAttribute("type"),e!=null?r==="number"?(e===0&&t.value===""||t.value!=e)&&(t.value=""+de(e)):t.value!==""+de(e)&&(t.value=""+de(e)):r!=="submit"&&r!=="reset"||t.removeAttribute("value"),e!=null?r==="number"&&t.value==e?rs(t,de(t.value)):rs(t,de(e)):n!=null?rs(t,de(n)):a!=null&&t.removeAttribute("value"),i==null&&l!=null&&(t.defaultChecked=!!l),i!=null&&(t.checked=i&&typeof i!="function"&&typeof i!="symbol"),o!=null&&typeof o!="function"&&typeof o!="symbol"&&typeof o!="boolean"?t.name=""+de(o):t.removeAttribute("name")}function qh(t,e,n,a,i,l,r,o){if(l!=null&&typeof l!="function"&&typeof l!="symbol"&&typeof l!="boolean"&&(t.type=l),e!=null||n!=null){if(!(l!=="submit"&&l!=="reset"||e!=null)){Vs(t);return}n=n!=null?""+de(n):"",e=e!=null?""+de(e):n,o||e===t.value||(t.value=e),t.defaultValue=e}a=a??i,a=typeof a!="function"&&typeof a!="symbol"&&!!a,t.checked=o?t.checked:!!a,t.defaultChecked=!!a,r!=null&&typeof r!="function"&&typeof r!="symbol"&&typeof r!="boolean"&&(t.name=r),Vs(t)}function rs(t,e){t.defaultValue!==""+e&&(t.defaultValue=""+e)}function ii(t,e,n,a){if(t=t.options,e){e={};for(var i=0;i<n.length;i++)e["$"+n[i]]=!0;for(n=0;n<t.length;n++)i=e.hasOwnProperty("$"+t[n].value),t[n].selected!==i&&(t[n].selected=i),i&&a&&(t[n].defaultSelected=!0)}else{for(n=""+de(n),e=null,i=0;i<t.length;i++){if(t[i].value===n){t[i].selected=!0,a&&(t[i].defaultSelected=!0);return}e!==null||t[i].disabled||(e=t[i])}e!==null&&(e.selected=!0)}}function Vh(t,e,n){if(e!=null&&(e=""+de(e),e!==t.value&&(t.value=e),n==null)){t.defaultValue!==e&&(t.defaultValue=e);return}t.defaultValue=n!=null?""+de(n):""}function jh(t,e,n,a){if(e==null){if(a!=null){if(n!=null)throw Error(y(92));if(Fi(a)){if(1<a.length)throw Error(y(93));a=a[0]}n=a}n==null&&(n=""),e=n}n=de(e),t.defaultValue=n,a=t.textContent,a===n&&a!==""&&a!==null&&(t.value=a),Vs(t)}function gi(t,e){if(e){var n=t.firstChild;if(n&&n===t.lastChild&&n.nodeType===3){n.nodeValue=e;return}}t.textContent=e}var lv=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function Zd(t,e,n){var a=e.indexOf("--")===0;n==null||typeof n=="boolean"||n===""?a?t.setProperty(e,""):e==="float"?t.cssFloat="":t[e]="":a?t.setProperty(e,n):typeof n!="number"||n===0||lv.has(e)?e==="float"?t.cssFloat=n:t[e]=(""+n).trim():t[e]=n+"px"}function Qh(t,e,n){if(e!=null&&typeof e!="object")throw Error(y(62));if(t=t.style,n!=null){for(var a in n)!n.hasOwnProperty(a)||e!=null&&e.hasOwnProperty(a)||(a.indexOf("--")===0?t.setProperty(a,""):a==="float"?t.cssFloat="":t[a]="",Z=!0);for(var i in e)a=e[i],e.hasOwnProperty(i)&&n[i]!==a&&(Zd(t,i,a),Z=!0)}else for(var l in e)e.hasOwnProperty(l)&&Zd(t,l,e[l])}function Wu(t){if(t.indexOf("-")===-1)return!1;switch(t){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var rv=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),ov=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function br(t){return ov.test(""+t)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":t}function Ke(){}var Qs=null;function Ku(t){return t=t.target||t.srcElement||window,t.correspondingUseElement&&(t=t.correspondingUseElement),t.nodeType===3?t.parentNode:t}var Wa=null,li=null;function Fd(t){var e=Ci(t);if(e&&(t=e.stateNode)){var n=t[oe]||null;t:switch(t=e.stateNode,e.type){case"input":if(js(t,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name),e=n.name,n.type==="radio"&&e!=null){for(n=t;n.parentNode;)n=n.parentNode;for(n=n.querySelectorAll('input[name="'+Ae(""+e)+'"][type="radio"]'),e=0;e<n.length;e++){var a=n[e];if(a!==t&&a.form===t.form){var i=a[oe]||null;if(!i)throw Error(y(90));js(a,i.value,i.defaultValue,i.defaultValue,i.checked,i.defaultChecked,i.type,i.name)}}for(e=0;e<n.length;e++)a=n[e],a.form===t.form&&Yh(a)}break t;case"textarea":Vh(t,n.value,n.defaultValue);break t;case"select":e=n.value,e!=null&&ii(t,!!n.multiple,e,!1)}}}var os=!1;function Zh(t,e,n){if(os)return t(e,n);os=!0;try{var a=t(e);return a}finally{if(os=!1,(Wa!==null||li!==null)&&(Co(),Wa&&(e=Wa,t=li,li=Wa=null,Fd(e),t)))for(e=0;e<t.length;e++)Fd(t[e])}}function dl(t,e){var n=t.stateNode;if(n===null)return null;var a=n[oe]||null;if(a===null)return null;n=a[e];t:switch(e){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(a=!a.disabled)||(t=t.type,a=!(t==="button"||t==="input"||t==="select"||t==="textarea")),t=!a;break t;default:t=!1}if(t)return null;if(n&&typeof n!="function")throw Error(y(231,e,typeof n));return n}var fn=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Zs=!1;if(fn)try{Ga={},Object.defineProperty(Ga,"passive",{get:function(){Zs=!0}}),window.addEventListener("test",Ga,Ga),window.removeEventListener("test",Ga,Ga)}catch{Zs=!1}var Ga,Dn=null,Ju=null,yr=null;function Fh(){if(yr)return yr;var t,e=Ju,n=e.length,a,i="value"in Dn?Dn.value:Dn.textContent,l=i.length;for(t=0;t<n&&e[t]===i[t];t++);var r=n-t;for(a=1;a<=r&&e[n-a]===i[l-a];a++);return yr=i.slice(t,1<a?1-a:void 0)}function xr(t){var e=t.keyCode;return"charCode"in t?(t=t.charCode,t===0&&e===13&&(t=13)):t=e,t===10&&(t=13),32<=t||t===13?t:0}function er(){return!0}function Wd(){return!1}function $t(t){function e(n,a,i,l,r){this._reactName=n,this._targetInst=i,this.type=a,this.nativeEvent=l,this.target=r,this.currentTarget=null;for(var o in t)t.hasOwnProperty(o)&&(n=t[o],this[o]=n?n(l):l[o]);return this.isDefaultPrevented=(l.defaultPrevented!=null?l.defaultPrevented:l.returnValue===!1)?er:Wd,this.isPropagationStopped=Wd,this}return nt(e.prototype,{preventDefault:function(){this.defaultPrevented=!0;var n=this.nativeEvent;n&&(n.preventDefault?n.preventDefault():typeof n.returnValue!="unknown"&&(n.returnValue=!1),this.isDefaultPrevented=er)},stopPropagation:function(){var n=this.nativeEvent;n&&(n.stopPropagation?n.stopPropagation():typeof n.cancelBubble!="unknown"&&(n.cancelBubble=!0),this.isPropagationStopped=er)},persist:function(){},isPersistent:er}),e}var ta={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(t){return t.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},mo=$t(ta),Rl=nt({},ta,{view:0,detail:0}),sv=$t(Rl),ss,us,Yi,go=nt({},Rl,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Pu,button:0,buttons:0,relatedTarget:function(t){return t.relatedTarget===void 0?t.fromElement===t.srcElement?t.toElement:t.fromElement:t.relatedTarget},movementX:function(t){return"movementX"in t?t.movementX:(t!==Yi&&(Yi&&t.type==="mousemove"?(ss=t.screenX-Yi.screenX,us=t.screenY-Yi.screenY):us=ss=0,Yi=t),ss)},movementY:function(t){return"movementY"in t?t.movementY:us}}),Kd=$t(go),uv=nt({},go,{dataTransfer:0}),cv=$t(uv),dv=nt({},Rl,{relatedTarget:0}),cs=$t(dv),fv=nt({},ta,{animationName:0,elapsedTime:0,pseudoElement:0}),hv=$t(fv),mv=nt({},ta,{clipboardData:function(t){return"clipboardData"in t?t.clipboardData:window.clipboardData}}),gv=$t(mv),pv=nt({},ta,{data:0}),Jd=$t(pv),vv={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},bv={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},yv={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function xv(t){var e=this.nativeEvent;return e.getModifierState?e.getModifierState(t):(t=yv[t])?!!e[t]:!1}function Pu(){return xv}var Tv=nt({},Rl,{key:function(t){if(t.key){var e=vv[t.key]||t.key;if(e!=="Unidentified")return e}return t.type==="keypress"?(t=xr(t),t===13?"Enter":String.fromCharCode(t)):t.type==="keydown"||t.type==="keyup"?bv[t.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Pu,charCode:function(t){return t.type==="keypress"?xr(t):0},keyCode:function(t){return t.type==="keydown"||t.type==="keyup"?t.keyCode:0},which:function(t){return t.type==="keypress"?xr(t):t.type==="keydown"||t.type==="keyup"?t.keyCode:0}}),Sv=$t(Tv),wv=nt({},go,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Pd=$t(wv),_v=nt({},ta,{submitter:0}),Ev=$t(_v),Av=nt({},Rl,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Pu}),Cv=$t(Av),Mv=nt({},ta,{propertyName:0,elapsedTime:0,pseudoElement:0}),kv=$t(Mv),zv=nt({},go,{deltaX:function(t){return"deltaX"in t?t.deltaX:"wheelDeltaX"in t?-t.wheelDeltaX:0},deltaY:function(t){return"deltaY"in t?t.deltaY:"wheelDeltaY"in t?-t.wheelDeltaY:"wheelDelta"in t?-t.wheelDelta:0},deltaZ:0,deltaMode:0}),Rv=$t(zv),Nv=nt({},ta,{newState:0,oldState:0,source:0}),Bv=$t(Nv),Dv=[9,13,27,32],Iu=fn&&"CompositionEvent"in window,Pi=null;fn&&"documentMode"in document&&(Pi=document.documentMode);var Ov=fn&&"TextEvent"in window&&!Pi,Wh=fn&&(!Iu||Pi&&8<Pi&&11>=Pi),Id=" ",$d=!1;function Kh(t,e){switch(t){case"keyup":return Dv.indexOf(e.keyCode)!==-1;case"keydown":return e.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Jh(t){return t=t.detail,typeof t=="object"&&"data"in t?t.data:null}var Ka=!1;function Uv(t,e){switch(t){case"compositionend":return Jh(e);case"keypress":return e.which!==32?null:($d=!0,Id);case"textInput":return t=e.data,t===Id&&$d?null:t;default:return null}}function Lv(t,e){if(Ka)return t==="compositionend"||!Iu&&Kh(t,e)?(t=Fh(),yr=Ju=Dn=null,Ka=!1,t):null;switch(t){case"paste":return null;case"keypress":if(!(e.ctrlKey||e.altKey||e.metaKey)||e.ctrlKey&&e.altKey){if(e.char&&1<e.char.length)return e.char;if(e.which)return String.fromCharCode(e.which)}return null;case"compositionend":return Wh&&e.locale!=="ko"?null:e.data;default:return null}}var Hv={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function tf(t){var e=t&&t.nodeName&&t.nodeName.toLowerCase();return e==="input"?!!Hv[t.type]:e==="textarea"}function Ph(t,e,n,a){Wa?li?li.push(a):li=[a]:Wa=a,e=so(e,"onChange"),0<e.length&&(n=new mo("onChange","change",null,n,a),t.push({event:n,listeners:e}))}var Ii=null,fl=null;function Gv(t){Zm(t,0)}function po(t){var e=Wi(t);if(Yh(e))return t}function ef(t,e){if(t==="change")return e}var Ih=!1;fn&&(fn?(ar="oninput"in document,ar||(ds=document.createElement("div"),ds.setAttribute("oninput","return;"),ar=typeof ds.oninput=="function"),nr=ar):nr=!1,Ih=nr&&(!document.documentMode||9<document.documentMode));var nr,ar,ds;function nf(){Ii&&(Ii.detachEvent("onpropertychange",$h),fl=Ii=null)}function $h(t){if(t.propertyName==="value"&&po(fl)){var e=[];Ph(e,fl,t,Ku(t)),Zh(Gv,e)}}function Xv(t,e,n){t==="focusin"?(nf(),Ii=e,fl=n,Ii.attachEvent("onpropertychange",$h)):t==="focusout"&&nf()}function Yv(t){if(t==="selectionchange"||t==="keyup"||t==="keydown")return po(fl)}function qv(t,e){if(t==="click")return po(e)}function Vv(t,e){if(t==="input"||t==="change")return po(e)}function jv(t,e){return t===e&&(t!==0||1/t===1/e)||t!==t&&e!==e}var ye=typeof Object.is=="function"?Object.is:jv;function hl(t,e){if(ye(t,e))return!0;if(typeof t!="object"||t===null||typeof e!="object"||e===null)return!1;var n=Object.keys(t),a=Object.keys(e);if(n.length!==a.length)return!1;for(a=0;a<n.length;a++){var i=n[a];if(!qs.call(e,i)||!ye(t[i],e[i]))return!1}return!0}function Fs(t){if(t=t||(typeof document<"u"?document:void 0),typeof t>"u")return null;try{return t.activeElement||t.body}catch{return t.body}}function af(t){for(;t&&t.firstChild;)t=t.firstChild;return t}function lf(t,e){var n=af(t);t=0;for(var a;n;){if(n.nodeType===3){if(a=t+n.textContent.length,t<=e&&a>=e)return{node:n,offset:e-t};t=a}t:{for(;n;){if(n.nextSibling){n=n.nextSibling;break t}n=n.parentNode}n=void 0}n=af(n)}}function t0(t,e){return t&&e?t===e?!0:t&&t.nodeType===3?!1:e&&e.nodeType===3?t0(t,e.parentNode):"contains"in t?t.contains(e):t.compareDocumentPosition?!!(t.compareDocumentPosition(e)&16):!1:!1}function e0(t){t=t!=null&&t.ownerDocument!=null&&t.ownerDocument.defaultView!=null?t.ownerDocument.defaultView:window;for(var e=Fs(t.document);e instanceof t.HTMLIFrameElement;){try{var n=typeof e.contentWindow.location.href=="string"}catch{n=!1}if(n)t=e.contentWindow;else break;e=Fs(t.document)}return e}function $u(t){var e=t&&t.nodeName&&t.nodeName.toLowerCase();return e&&(e==="input"&&(t.type==="text"||t.type==="search"||t.type==="tel"||t.type==="url"||t.type==="password")||e==="textarea"||t.contentEditable==="true")}var Qv=fn&&"documentMode"in document&&11>=document.documentMode,Ja=null,Ws=null,$i=null,Ks=!1;function rf(t,e,n){var a=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;Ks||Ja==null||Ja!==Fs(a)||(a=Ja,"selectionStart"in a&&$u(a)?a={start:a.selectionStart,end:a.selectionEnd}:(a=(a.ownerDocument&&a.ownerDocument.defaultView||window).getSelection(),a={anchorNode:a.anchorNode,anchorOffset:a.anchorOffset,focusNode:a.focusNode,focusOffset:a.focusOffset}),$i&&hl($i,a)||($i=a,a=so(Ws,"onSelect"),0<a.length&&(e=new mo("onSelect","select",null,e,n),t.push({event:e,listeners:a}),e.target=Ja)))}function oa(t,e){var n={};return n[t.toLowerCase()]=e.toLowerCase(),n["Webkit"+t]="webkit"+e,n["Moz"+t]="moz"+e,n}var Pa={animationend:oa("Animation","AnimationEnd"),animationiteration:oa("Animation","AnimationIteration"),animationstart:oa("Animation","AnimationStart"),transitionrun:oa("Transition","TransitionRun"),transitionstart:oa("Transition","TransitionStart"),transitioncancel:oa("Transition","TransitionCancel"),transitionend:oa("Transition","TransitionEnd")},fs={},n0={};fn&&(n0=document.createElement("div").style,"AnimationEvent"in window||(delete Pa.animationend.animation,delete Pa.animationiteration.animation,delete Pa.animationstart.animation),"TransitionEvent"in window||delete Pa.transitionend.transition);function ka(t){if(fs[t])return fs[t];if(!Pa[t])return t;var e=Pa[t],n;for(n in e)if(e.hasOwnProperty(n)&&n in n0)return fs[t]=e[n];return t}var a0=ka("animationend"),i0=ka("animationiteration"),l0=ka("animationstart"),Zv=ka("transitionrun"),Fv=ka("transitionstart"),Wv=ka("transitioncancel"),r0=ka("transitionend"),o0=new Map,Js="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");Js.push("scrollEnd");function Ge(t,e){o0.set(t,e),Ma(e,[t])}var Kv=0;function hn(t,e){if(t.name!=null&&t.name!=="auto")return t.name;if(e.autoName!==null)return e.autoName;t=He.identifierPrefix;var n=Kv++;return t="_"+t+"t_"+n.toString(32)+"_",e.autoName=t}function of(t){if(t==null||typeof t=="string")return t;var e=null,n=fi;if(n!==null)for(var a=0;a<n.length;a++){var i=t[n[a]];if(i!=null){if(i==="none")return"none";e=e==null?i:e+(" "+i)}}return e??t.default}function yn(t,e){return t=of(t),e=of(e),e==null?t==="auto"?null:t:e==="auto"?null:e}var Yr=typeof reportError=="function"?reportError:function(t){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var e=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof t=="object"&&t!==null&&typeof t.message=="string"?String(t.message):String(t),error:t});if(!window.dispatchEvent(e))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",t);return}console.error(t)},we=[],Ia=0,tc=0;function vo(){for(var t=Ia,e=tc=Ia=0;e<t;){var n=we[e];we[e++]=null;var a=we[e];we[e++]=null;var i=we[e];we[e++]=null;var l=we[e];if(we[e++]=null,a!==null&&i!==null){var r=a.pending;r===null?i.next=i:(i.next=r.next,r.next=i),a.pending=i}l!==0&&s0(n,i,l)}}function bo(t,e,n,a){we[Ia++]=t,we[Ia++]=e,we[Ia++]=n,we[Ia++]=a,tc|=a,t.lanes|=a,t=t.alternate,t!==null&&(t.lanes|=a)}function ec(t,e,n,a){return bo(t,e,n,a),qr(t)}function za(t,e){return bo(t,null,null,e),qr(t)}function s0(t,e,n){t.lanes|=n;var a=t.alternate;a!==null&&(a.lanes|=n);for(var i=!1,l=t.return;l!==null;)l.childLanes|=n,a=l.alternate,a!==null&&(a.childLanes|=n),l.tag===22&&(t=l.stateNode,t===null||t._visibility&1||(i=!0)),t=l,l=l.return;return t.tag===3?(l=t.stateNode,i&&e!==null&&(i=31-ve(n),t=l.hiddenUpdates,a=t[i],a===null?t[i]=[e]:a.push(e),e.lane=n|536870912),l):null}function qr(t){if(50<ul)throw ul=0,zr=null,Error(y(185));for(var e=t.return;e!==null;)t=e,e=t.return;return t.tag===3?t.stateNode:null}var $a={};function Jv(t,e,n,a){this.tag=t,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=e,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=a,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function ie(t,e,n,a){return new Jv(t,e,n,a)}function nc(t){return t=t.prototype,!(!t||!t.isReactComponent)}function cn(t,e){var n=t.alternate;return n===null?(n=ie(t.tag,e,t.key,t.mode),n.elementType=t.elementType,n.type=t.type,n.stateNode=t.stateNode,n.alternate=t,t.alternate=n):(n.pendingProps=e,n.type=t.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=t.flags&1206910976,n.childLanes=t.childLanes,n.lanes=t.lanes,n.child=t.child,n.memoizedProps=t.memoizedProps,n.memoizedState=t.memoizedState,n.updateQueue=t.updateQueue,e=t.dependencies,n.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext},n.sibling=t.sibling,n.index=t.index,n.ref=t.ref,n.refCleanup=t.refCleanup,n}function u0(t,e){t.flags&=1206910978;var n=t.alternate;return n===null?(t.childLanes=0,t.lanes=e,t.child=null,t.subtreeFlags=0,t.memoizedProps=null,t.memoizedState=null,t.updateQueue=null,t.dependencies=null,t.stateNode=null):(t.childLanes=n.childLanes,t.lanes=n.lanes,t.child=n.child,t.subtreeFlags=0,t.deletions=null,t.memoizedProps=n.memoizedProps,t.memoizedState=n.memoizedState,t.updateQueue=n.updateQueue,t.type=n.type,e=n.dependencies,t.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),t}function Tr(t,e,n,a,i,l){var r=0;if(a=t,typeof a=="function")nc(a)&&(r=1);else if(typeof a=="string")r=S1(t,n,Ie.current)?26:t==="html"||t==="head"||t==="body"?27:5;else t:switch(a){case Ls:return t=ie(31,n,e,i),t.elementType=Ls,t.lanes=l,t;case Za:return ga(n.children,i,l,e);case Ah:r=8,i|=24;break;case Ds:return t=ie(12,n,e,i|2),t.elementType=Ds,t.lanes=l,t;case Os:return t=ie(13,n,e,i),t.elementType=Os,t.lanes=l,t;case Us:return t=ie(19,n,e,i),t.elementType=Us,t.lanes=l,t;case Lp:case Hs:return t=i|32,t=ie(30,n,e,t),t.elementType=Hs,t.lanes=l,t.stateNode={autoName:null,paired:null,clones:null,ref:null},t;default:if(typeof a=="object"&&a!==null)switch(a.$$typeof){case We:r=10;break t;case Ch:r=9;break t;case Vu:r=11;break t;case ju:r=14;break t;case zn:r=16,a=null;break t}r=29,n=Error(y(130,t===null?"null":typeof t,"")),a=null}return e=ie(r,n,e,i),e.elementType=t,e.type=a,e.lanes=l,e}function ga(t,e,n,a){return t=ie(7,t,a,e),t.lanes=n,t}function hs(t,e,n){return t=ie(6,t,null,e),t.lanes=n,t}function c0(t){var e=ie(18,null,null,0);return e.stateNode=t,e}function ms(t,e,n){return e=ie(4,t.children!==null?t.children:[],t.key,e),e.lanes=n,e.stateNode={containerInfo:t.containerInfo,pendingChildren:null,implementation:t.implementation},e}var sf=new WeakMap;function Ce(t,e){if(typeof t=="object"&&t!==null){var n=sf.get(t);return n!==void 0?n:(e={value:t,source:e,stack:Gd(e)},sf.set(t,e),e)}return{value:t,source:e,stack:Gd(e)}}var ti=[],ei=0,Vr=null,ml=0,_e=[],Ee=0,Kn=null,Je=1,Pe="";function sn(t,e){ti[ei++]=ml,ti[ei++]=Vr,Vr=t,ml=e}function d0(t,e,n){_e[Ee++]=Je,_e[Ee++]=Pe,_e[Ee++]=Kn,Kn=t;var a=Je;t=Pe;var i=32-ve(a)-1;a&=~(1<<i),n+=1;var l=32-ve(e)+i;if(30<l){var r=i-i%5;l=(a&(1<<r)-1).toString(32),a>>=r,i-=r,Je=1<<32-ve(e)+i|n<<i|a,Pe=l+t}else Je=1<<l|n<<i|a,Pe=t}function yo(t){t.return!==null&&(sn(t,1),d0(t,1,0))}function ac(t){for(;t===Vr;)Vr=ti[--ei],ti[ei]=null,ml=ti[--ei],ti[ei]=null;for(;t===Kn;)Kn=_e[--Ee],_e[Ee]=null,Pe=_e[--Ee],_e[Ee]=null,Je=_e[--Ee],_e[Ee]=null}function f0(t,e){_e[Ee++]=Je,_e[Ee++]=Pe,_e[Ee++]=Kn,Je=e.id,Pe=e.overflow,Kn=t}var Ut=null,lt=null,H=!1,Xn=null,Me=!1,Ps=Error(y(519));function Jn(t){var e=Error(y(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw gl(Ce(e,t)),Ps}function uf(t){var e=t.stateNode,n=t.type,a=t.memoizedProps;switch(e[Ht]=t,e[oe]=a,n){case"dialog":G("cancel",e),G("close",e);break;case"iframe":case"object":case"embed":G("load",e);break;case"video":case"audio":for(n=0;n<yl.length;n++)G(yl[n],e);break;case"source":G("error",e);break;case"img":case"image":case"link":G("error",e),G("load",e);break;case"details":G("toggle",e);break;case"input":G("invalid",e),qh(e,a.value,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name,!0);break;case"select":G("invalid",e);break;case"textarea":G("invalid",e),jh(e,a.value,a.defaultValue,a.children)}n=a.children,typeof n!="string"&&typeof n!="number"&&typeof n!="bigint"||e.textContent===""+n||a.suppressHydrationWarning===!0||Wm(e.textContent,n)?(a.popover!=null&&(G("beforetoggle",e),G("toggle",e)),a.onScroll!=null&&G("scroll",e),a.onScrollEnd!=null&&G("scrollend",e),a.onClick!=null&&(e.onclick=Ke),e=!0):e=!1,e||Jn(t,!0)}function jr(t){for(Ut=t.return;Ut;)switch(Ut.tag){case 5:case 31:case 13:Me=!1;return;case 27:case 3:Me=!0;return;default:Ut=Ut.return}}function Xa(t){if(t!==Ut)return!1;if(!H)return jr(t),H=!0,!1;var e=t.tag,n;if((n=e!==3&&e!==27)&&((n=e===5)&&(n=t.type,n=!(n!=="form"&&n!=="button")||Ou(t.type,t.memoizedProps)),n=!n),n&&lt&&Jn(t),jr(t),e===13){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(y(317));lt=lh(t)}else if(e===31){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(y(317));lt=lh(t)}else e===27?(e=lt,ea(t.type)?(t=Gu,Gu=null,lt=t):lt=e):lt=Ut?ke(t.stateNode.nextSibling):null;return!0}function ya(){lt=Ut=null,H=!1}function gs(){var t=Xn;return t!==null&&(ne===null?ne=t:ne.push.apply(ne,t),Xn=null),t}function gl(t){Xn===null?Xn=[t]:Xn.push(t)}var Is=en(null),Ra=null,un=null;function On(t,e,n){rt(Is,e._currentValue),e._currentValue=n}function dn(t){t._currentValue=Is.current,Xt(Is)}function Sr(t,e,n){for(;t!==null;){var a=t.alternate;if((t.childLanes&e)!==e?(t.childLanes|=e,a!==null&&(a.childLanes|=e)):a!==null&&(a.childLanes&e)!==e&&(a.childLanes|=e),t===n)break;t=t.return}}function $s(t,e,n,a){var i=t.child;for(i!==null&&(i.return=t);i!==null;){var l=i.dependencies;if(l!==null){var r=i.child;l=l.firstContext;t:for(;l!==null;){var o=l;l=i;for(var s=0;s<e.length;s++)if(o.context===e[s]){l.lanes|=n,o=l.alternate,o!==null&&(o.lanes|=n),Sr(l.return,n,t),a||(r=null);break t}l=o.next}}else if(i.tag===18){if(r=i.return,r===null)throw Error(y(341));r.lanes|=n,l=r.alternate,l!==null&&(l.lanes|=n),Sr(r,n,t),r=null}else i.tag===13&&i.memoizedState!==null&&i.memoizedState.dehydrated===null?(i.lanes|=n,r=i.alternate,r!==null&&(r.lanes|=n),Sr(i.return,n,t),r=i.child,r=r!==null?r.sibling:null):r=i.child;if(r!==null)r.return=i;else for(r=i;r!==null;){if(r===t){r=null;break}if(i=r.sibling,i!==null){i.return=r.return,r=i;break}r=r.return}i=r}}function xa(t,e,n,a){t=null;for(var i=e,l=!1;i!==null;){if(!l){if((i.flags&524288)!==0)l=!0;else if((i.flags&262144)!==0)break}if(i.tag===10){var r=i.alternate;if(r===null)throw Error(y(387));if(r=r.memoizedProps,r!==null){var o=i.type;ye(i.pendingProps.value,r.value)||(t!==null?t.push(o):t=[o])}}else if(i===Ur.current){if(r=i.alternate,r===null)throw Error(y(387));r.memoizedState.memoizedState!==i.memoizedState.memoizedState&&(t!==null?t.push(wi):t=[wi])}i=i.return}return t!==null&&$s(e,t,n,a),e.flags|=262144,t!==null}function Qr(t){for(t=t.firstContext;t!==null;){if(!ye(t.context._currentValue,t.memoizedValue))return!0;t=t.next}return!1}function Ta(t){Ra=t,un=null,t=t.dependencies,t!==null&&(t.firstContext=null)}function Gt(t){return h0(Ra,t)}function ir(t,e){return Ra===null&&Ta(t),h0(t,e)}function h0(t,e){var n=e._currentValue;if(e={context:e,memoizedValue:n,next:null},un===null){if(t===null)throw Error(y(308));un=e,t.dependencies={lanes:0,firstContext:e},t.flags|=524288}else un=un.next=e;return n}var Pv=typeof AbortController<"u"?AbortController:function(){var t=[],e=this.signal={aborted:!1,addEventListener:function(n,a){t.push(a)}};this.abort=function(){e.aborted=!0,t.forEach(function(n){return n()})}},Iv=Ct.unstable_scheduleCallback,$v=Ct.unstable_NormalPriority,St={$$typeof:We,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function ic(){return{controller:new Pv,data:new Map,refCount:0}}function Nl(t){t.refCount--,t.refCount===0&&Iv($v,function(){t.controller.abort()})}function cf(t,e){if((t.pendingLanes&4194048)!==0){var n=t.transitionTypes;for(n===null&&(n=t.transitionTypes=[]),t=0;t<e.length;t++){var a=e[t];n.indexOf(a)===-1&&n.push(a)}}}var Ki=null;function tb(t){var e=t.transitionTypes;return t.transitionTypes=null,e}var tl=null,tu=0,Sa=0,ri=null;function eb(t,e){if(tl===null){var n=tl=[];tu=0,Sa=Nc(),ri={status:"pending",value:void 0,then:function(a){n.push(a)}}}return tu++,e.then(df,df),e}function df(){if(--tu===0&&(Ki=null,tl!==null)){ri!==null&&(ri.status="fulfilled");var t=tl;tl=null,Sa=0,ri=null;for(var e=0;e<t.length;e++)(0,t[e])()}}function nb(t,e){var n=[],a={status:"pending",value:null,reason:null,then:function(i){n.push(i)}};return t.then(function(){a.status="fulfilled",a.value=e;for(var i=0;i<n.length;i++)(0,n[i])(e)},function(i){for(a.status="rejected",a.reason=i,i=0;i<n.length;i++)(0,n[i])(void 0)}),a}var ff=R.S;R.S=function(t,e){if(Rm=ge(),typeof e=="object"&&e!==null&&typeof e.then=="function"&&eb(t,e),Ki!==null)for(var n=xi;n!==null;)cf(n,Ki),n=n.next;if(n=t.types,n!==null){for(var a=xi;a!==null;)cf(a,n),a=a.next;if(Sa!==0){a=Ki,a===null&&(a=Ki=[]);for(var i=0;i<n.length;i++){var l=n[i];a.indexOf(l)===-1&&a.push(l)}}}ff!==null&&ff(t,e)};var pa=en(null);function lc(){var t=pa.current;return t!==null?t:et.pooledCache}function wr(t,e){e===null?rt(pa,pa.current):rt(pa,e.pool)}function m0(){var t=lc();return t===null?null:{parent:St._currentValue,pool:t}}var Mi=Error(y(460)),rc=Error(y(474)),xo=Error(y(542)),Zr={then:function(){}};function hf(t){return t=t.status,t==="fulfilled"||t==="rejected"}function g0(t,e,n){switch(n=t[n],n===void 0?t.push(e):n!==e&&(e.then(Ke,Ke),e=n),e.status){case"fulfilled":return e.value;case"rejected":throw t=e.reason,gf(t),t===void 0&&!("reason"in e)?Error(y(600)):t;default:if(typeof e.status=="string")e.then(Ke,Ke);else{if(t=et,t!==null&&100<t.shellSuspendCounter)throw Error(y(482));t=e,t.status="pending",t.then(function(a){if(e.status==="pending"){var i=e;i.status="fulfilled",i.value=a}},function(a){if(e.status==="pending"){var i=e;i.status="rejected",i.reason=a}})}switch(e.status){case"fulfilled":return e.value;case"rejected":throw t=e.reason,gf(t),t}throw va=e,Mi}}function ca(t){try{var e=t._init;return e(t._payload)}catch(n){throw n!==null&&typeof n=="object"&&typeof n.then=="function"?(va=n,Mi):n}}var va=null;function mf(){if(va===null)throw Error(y(459));var t=va;return va=null,t}function gf(t){if(t===Mi||t===xo)throw Error(y(483))}var oi=null,pl=0;function lr(t){var e=pl;return pl+=1,oi===null&&(oi=[]),g0(oi,t,e)}function Cn(t,e){e=e.props.ref,t.ref=e!==void 0?e:null}function rr(t,e){throw e.$$typeof===Up?Error(y(525)):(t=Object.prototype.toString.call(e),Error(y(31,t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t)))}function p0(t){function e(f,u){if(t){var g=f.deletions;g===null?(f.deletions=[u],f.flags|=16):g.push(u)}}function n(f,u){if(!t)return null;for(;u!==null;)e(f,u),u=u.sibling;return null}function a(f){for(var u=new Map;f!==null;)f.key===null?u.set(f.index,f):u.set(f.key,f),f=f.sibling;return u}function i(f,u){return f=cn(f,u),f.index=0,f.sibling=null,f}function l(f,u,g){return f.index=g,t?(g=f.alternate,g!==null?(g=g.index,g<u?(f.flags|=2,u):g):(f.flags|=134217730,u)):(f.flags|=1048576,u)}function r(f){return t&&f.alternate===null&&(f.flags|=134217730),f}function o(f,u,g,v){return u===null||u.tag!==6?(u=hs(g,f.mode,v),u.return=f,u):(u=i(u,g),u.return=f,u)}function s(f,u,g,v){var S=g.type;return S===Za?(f=m(f,u,g.props.children,v,g.key),Cn(f,g),f):u!==null&&(u.elementType===S||typeof S=="object"&&S!==null&&S.$$typeof===zn&&ca(S)===u.type)?(u=i(u,g.props),Cn(u,g),u.return=f,u):(u=Tr(g.type,g.key,g.props,null,f.mode,v),Cn(u,g),u.return=f,u)}function c(f,u,g,v){return u===null||u.tag!==4||u.stateNode.containerInfo!==g.containerInfo||u.stateNode.implementation!==g.implementation?(u=ms(g,f.mode,v),u.return=f,u):(u=i(u,g.children||[]),u.return=f,u)}function m(f,u,g,v,S){return u===null||u.tag!==7?(u=ga(g,f.mode,v,S),u.return=f,u):(u=i(u,g),u.return=f,u)}function p(f,u,g){if(typeof u=="string"&&u!==""||typeof u=="number"||typeof u=="bigint")return u=hs(""+u,f.mode,g),u.return=f,u;if(typeof u=="object"&&u!==null){switch(u.$$typeof){case Jl:return g=Tr(u.type,u.key,u.props,null,f.mode,g),Cn(g,u),g.return=f,g;case Zi:return u=ms(u,f.mode,g),u.return=f,u;case zn:return u=ca(u),p(f,u,g)}if(Fi(u)||Xi(u))return u=ga(u,f.mode,g,null),u.return=f,u;if(typeof u.then=="function")return p(f,lr(u),g);if(u.$$typeof===We)return p(f,ir(f,u),g);rr(f,u)}return null}function d(f,u,g,v){var S=u!==null?u.key:null;if(typeof g=="string"&&g!==""||typeof g=="number"||typeof g=="bigint")return S!==null?null:o(f,u,""+g,v);if(typeof g=="object"&&g!==null){switch(g.$$typeof){case Jl:return g.key===S?s(f,u,g,v):null;case Zi:return g.key===S?c(f,u,g,v):null;case zn:return g=ca(g),d(f,u,g,v)}if(Fi(g)||Xi(g))return S!==null?null:m(f,u,g,v,null);if(typeof g.then=="function")return d(f,u,lr(g),v);if(g.$$typeof===We)return d(f,u,ir(f,g),v);rr(f,g)}return null}function h(f,u,g,v,S){if(typeof v=="string"&&v!==""||typeof v=="number"||typeof v=="bigint")return f=f.get(g)||null,o(u,f,""+v,S);if(typeof v=="object"&&v!==null){switch(v.$$typeof){case Jl:return f=f.get(v.key===null?g:v.key)||null,s(u,f,v,S);case Zi:return f=f.get(v.key===null?g:v.key)||null,c(u,f,v,S);case zn:return v=ca(v),h(f,u,g,v,S)}if(Fi(v)||Xi(v))return f=f.get(g)||null,m(u,f,v,S,null);if(typeof v.then=="function")return h(f,u,g,lr(v),S);if(v.$$typeof===We)return h(f,u,g,ir(u,v),S);rr(u,v)}return null}function x(f,u,g,v){for(var S=null,_=null,w=u,b=u=0,N=null;w!==null&&b<g.length;b++){w.index>b?(N=w,w=null):N=w.sibling;var B=d(f,w,g[b],v);if(B===null){w===null&&(w=N);break}t&&w&&B.alternate===null&&e(f,w),u=l(B,u,b),_===null?S=B:_.sibling=B,_=B,w=N}if(b===g.length)return n(f,w),H&&sn(f,b),S;if(w===null){for(;b<g.length;b++)w=p(f,g[b],v),w!==null&&(u=l(w,u,b),_===null?S=w:_.sibling=w,_=w);return H&&sn(f,b),S}for(w=a(w);b<g.length;b++)N=h(w,f,b,g[b],v),N!==null&&(t&&(B=N.alternate,B!==null&&w.delete(B.key===null?b:B.key)),u=l(N,u,b),_===null?S=N:_.sibling=N,_=N);return t&&w.forEach(function(_t){return e(f,_t)}),H&&sn(f,b),S}function T(f,u,g,v){if(g==null)throw Error(y(151));for(var S=null,_=null,w=u,b=u=0,N=null,B=g.next();w!==null&&!B.done;b++,B=g.next()){w.index>b?(N=w,w=null):N=w.sibling;var _t=d(f,w,B.value,v);if(_t===null){w===null&&(w=N);break}t&&w&&_t.alternate===null&&e(f,w),u=l(_t,u,b),_===null?S=_t:_.sibling=_t,_=_t,w=N}if(B.done)return n(f,w),H&&sn(f,b),S;if(w===null){for(;!B.done;b++,B=g.next())B=p(f,B.value,v),B!==null&&(u=l(B,u,b),_===null?S=B:_.sibling=B,_=B);return H&&sn(f,b),S}for(w=a(w);!B.done;b++,B=g.next())B=h(w,f,b,B.value,v),B!==null&&(t&&(N=B.alternate,N!==null&&w.delete(N.key===null?b:N.key)),u=l(B,u,b),_===null?S=B:_.sibling=B,_=B);return t&&w.forEach(function(te){return e(f,te)}),H&&sn(f,b),S}function E(f,u,g,v){if(typeof g=="object"&&g!==null&&g.type===Za&&g.key===null&&g.props.ref===void 0&&(g=g.props.children),typeof g=="object"&&g!==null){switch(g.$$typeof){case Jl:t:{for(var S=g.key;u!==null;){if(u.key===S){if(S=g.type,S===Za){if(u.tag===7){n(f,u.sibling),v=i(u,g.props.children),Cn(v,g),v.return=f,f=v;break t}}else if(u.elementType===S||typeof S=="object"&&S!==null&&S.$$typeof===zn&&ca(S)===u.type){n(f,u.sibling),v=i(u,g.props),Cn(v,g),v.return=f,f=v;break t}n(f,u);break}else e(f,u);u=u.sibling}g.type===Za?(v=ga(g.props.children,f.mode,v,g.key),Cn(v,g),v.return=f,f=v):(v=Tr(g.type,g.key,g.props,null,f.mode,v),Cn(v,g),v.return=f,f=v)}return r(f);case Zi:t:{for(S=g.key;u!==null;){if(u.key===S)if(u.tag===4&&u.stateNode.containerInfo===g.containerInfo&&u.stateNode.implementation===g.implementation){n(f,u.sibling),v=i(u,g.children||[]),v.return=f,f=v;break t}else{n(f,u);break}else e(f,u);u=u.sibling}v=ms(g,f.mode,v),v.return=f,f=v}return r(f);case zn:return g=ca(g),E(f,u,g,v)}if(Fi(g))return x(f,u,g,v);if(Xi(g)){if(S=Xi(g),typeof S!="function")throw Error(y(150));return g=S.call(g),T(f,u,g,v)}if(typeof g.then=="function")return E(f,u,lr(g),v);if(g.$$typeof===We)return E(f,u,ir(f,g),v);rr(f,g)}return typeof g=="string"&&g!==""||typeof g=="number"||typeof g=="bigint"?(g=""+g,u!==null&&u.tag===6?(n(f,u.sibling),v=i(u,g),v.return=f,f=v):(n(f,u),v=hs(g,f.mode,v),v.return=f,f=v),r(f)):n(f,u)}return function(f,u,g,v){try{pl=0;var S=E(f,u,g,v);return oi=null,S}catch(w){if(w===Mi||w===xo)throw w;var _=ie(29,w,null,f.mode);return _.lanes=v,_.return=f,_}}}var wa=p0(!0),v0=p0(!1),Rn=!1;function oc(t){t.updateQueue={baseState:t.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function eu(t,e){t=t.updateQueue,e.updateQueue===t&&(e.updateQueue={baseState:t.baseState,firstBaseUpdate:t.firstBaseUpdate,lastBaseUpdate:t.lastBaseUpdate,shared:t.shared,callbacks:null})}function Yn(t){return{lane:t,tag:0,payload:null,callback:null,next:null}}function qn(t,e,n){var a=t.updateQueue;if(a===null)return null;if(a=a.shared,(W&2)!==0){var i=a.pending;return i===null?e.next=e:(e.next=i.next,i.next=e),a.pending=e,e=qr(t),s0(t,null,n),e}return bo(t,a,e,n),qr(t)}function el(t,e,n){if(e=e.updateQueue,e!==null&&(e=e.shared,(n&4194048)!==0)){var a=e.lanes;a&=t.pendingLanes,n|=a,e.lanes=n,Dh(t,n)}}function ps(t,e){var n=t.updateQueue,a=t.alternate;if(a!==null&&(a=a.updateQueue,n===a)){var i=null,l=null;if(n=n.firstBaseUpdate,n!==null){do{var r={lane:n.lane,tag:n.tag,payload:n.payload,callback:null,next:null};l===null?i=l=r:l=l.next=r,n=n.next}while(n!==null);l===null?i=l=e:l=l.next=e}else i=l=e;n={baseState:a.baseState,firstBaseUpdate:i,lastBaseUpdate:l,shared:a.shared,callbacks:a.callbacks},t.updateQueue=n;return}t=n.lastBaseUpdate,t===null?n.firstBaseUpdate=e:t.next=e,n.lastBaseUpdate=e}var nu=!1;function nl(){if(nu){var t=ri;if(t!==null)throw t}}function al(t,e,n,a){nu=!1;var i=t.updateQueue;Rn=!1;var l=i.firstBaseUpdate,r=i.lastBaseUpdate,o=i.shared.pending;if(o!==null){i.shared.pending=null;var s=o,c=s.next;s.next=null,r===null?l=c:r.next=c,r=s;var m=t.alternate;m!==null&&(m=m.updateQueue,o=m.lastBaseUpdate,o!==r&&(o===null?m.firstBaseUpdate=c:o.next=c,m.lastBaseUpdate=s))}if(l!==null){var p=i.baseState;r=0,m=c=s=null,o=l;do{var d=o.lane&-536870913,h=d!==o.lane;if(h?(Y&d)===d:(a&d)===d){d!==0&&d===Sa&&(nu=!0),m!==null&&(m=m.next={lane:0,tag:o.tag,payload:o.payload,callback:null,next:null});t:{var x=t,T=o;d=e;var E=n;switch(T.tag){case 1:if(x=T.payload,typeof x=="function"){p=x.call(E,p,d);break t}p=x;break t;case 3:x.flags=x.flags&-65537|128;case 0:if(x=T.payload,d=typeof x=="function"?x.call(E,p,d):x,d==null)break t;p=nt({},p,d);break t;case 2:Rn=!0}}d=o.callback,d!==null&&(t.flags|=64,h&&(t.flags|=8192),h=i.callbacks,h===null?i.callbacks=[d]:h.push(d))}else h={lane:d,tag:o.tag,payload:o.payload,callback:o.callback,next:null},m===null?(c=m=h,s=p):m=m.next=h,r|=d;if(o=o.next,o===null){if(o=i.shared.pending,o===null)break;h=o,o=h.next,h.next=null,i.lastBaseUpdate=h,i.shared.pending=null}}while(!0);m===null&&(s=p),i.baseState=s,i.firstBaseUpdate=c,i.lastBaseUpdate=m,l===null&&(i.shared.lanes=0),$n|=r,t.lanes=r,t.memoizedState=p}}function b0(t,e){if(typeof t!="function")throw Error(y(191,t));t.call(e)}function y0(t,e){var n=t.callbacks;if(n!==null)for(t.callbacks=null,t=0;t<n.length;t++)b0(n[t],e)}var Pn=en(null),Fr=en(0);function pf(t,e){t=vn,rt(Fr,t),rt(Pn,e),vn=t|e.baseLanes}function au(){rt(Fr,vn),rt(Pn,Pn.current)}function sc(){vn=Fr.current,Xt(Pn),Xt(Fr)}var Vt=en(null),Ft=null;function Vn(t){var e=t.alternate;rt(Yt,Yt.current&1),rt(Vt,t),Ft===null&&(e===null||Pn.current!==null||e.memoizedState!==null)&&(Ft=t)}function iu(t){rt(Yt,Yt.current),rt(Vt,t),Ft===null&&(Ft=t)}function x0(t){t.tag===22?(rt(Yt,Yt.current),rt(Vt,t),Ft===null&&(Ft=t)):jn()}function jn(){rt(Yt,Yt.current),rt(Vt,Vt.current)}function fe(t){Xt(Vt),Ft===t&&(Ft=null),Xt(Yt)}var Yt=en(0);function vl(t,e){rt(Vt,Vt.current),rt(Yt,e)}function uc(t){Xt(Yt),Xt(Vt),Ft===t&&(Ft=null)}function Wr(t){for(var e=t;e!==null;){if(e.tag===13){var n=e.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||Hu(n)||Uc(n)))return e}else if(e.tag===19&&e.memoizedProps.revealOrder!=="independent"){if((e.flags&128)!==0)return e}else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break;for(;e.sibling===null;){if(e.return===null||e.return===t)return null;e=e.return}e.sibling.return=e.return,e=e.sibling}return null}var mn=0,O=null,tt=null,Tt=null,Kr=!1,si=!1,_a=!1,Jr=0,bl=0,ui=null,ab=0;function pt(){throw Error(y(321))}function cc(t,e){if(e===null)return!1;for(var n=0;n<e.length&&n<t.length;n++)if(!ye(t[n],e[n]))return!1;return!0}function dc(t,e,n,a,i,l){return mn=l,O=e,e.memoizedState=null,e.updateQueue=null,e.lanes=0,R.H=t===null||t.memoizedState===null?P0:I0,_a=!1,l=n(a,i),_a=!1,si&&(l=S0(e,n,a,i)),T0(t),l}function T0(t){R.H=Pr;var e=tt!==null&&tt.next!==null;if(mn=0,Tt=tt=O=null,Kr=!1,bl=0,ui=null,e)throw Error(y(300));t===null||wt||(t=t.dependencies,t!==null&&Qr(t)&&(wt=!0))}function S0(t,e,n,a){O=t;var i=0;do{if(si&&(ui=null),bl=0,si=!1,25<=i)throw Error(y(301));if(i+=1,Tt=tt=null,t.updateQueue!=null){var l=t.updateQueue;l.lastEffect=null,l.events=null,l.stores=null,l.memoCache!=null&&(l.memoCache.index=0)}R.H=db,l=e(n,a)}while(si);return l}function ib(){var t=R.H,e=t.useState()[0];return e=typeof e.then=="function"?Bl(e):e,t=t.useState()[0],(tt!==null?tt.memoizedState:null)!==t&&(O.flags|=1024),e}function fc(){var t=Jr!==0;return Jr=0,t}function hc(t,e,n){e.updateQueue=t.updateQueue,e.flags&=-2053,t.lanes&=~n}function mc(t){if(Kr){for(t=t.memoizedState;t!==null;){var e=t.queue;e!==null&&(e.pending=null),t=t.next}Kr=!1}mn=0,Tt=tt=O=null,si=!1,bl=Jr=0,ui=null}function It(){var t={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Tt===null?O.memoizedState=Tt=t:Tt=Tt.next=t,Tt}function xt(){if(tt===null){var t=O.alternate;t=t!==null?t.memoizedState:null}else t=tt.next;var e=Tt===null?O.memoizedState:Tt.next;if(e!==null)Tt=e,tt=t;else{if(t===null)throw O.alternate===null?Error(y(467)):Error(y(310));tt=t,t={memoizedState:tt.memoizedState,baseState:tt.baseState,baseQueue:tt.baseQueue,queue:tt.queue,next:null},Tt===null?O.memoizedState=Tt=t:Tt=Tt.next=t}return Tt}function To(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Bl(t){var e=bl;return bl+=1,ui===null&&(ui=[]),t=g0(ui,t,e),e=O,(Tt===null?e.memoizedState:Tt.next)===null&&(e=e.alternate,R.H=e===null||e.memoizedState===null?P0:I0),t}function So(t){if(t!==null&&typeof t=="object"){if(typeof t.then=="function")return Bl(t);if(t.$$typeof===Gp)return;if(t.$$typeof===We)return Gt(t)}throw Error(y(438,String(t)))}function gc(t){var e=null,n=O.updateQueue;if(n!==null&&(e=n.memoCache),e==null){var a=O.alternate;a!==null&&(a=a.updateQueue,a!==null&&(a=a.memoCache,a!=null&&(e={data:a.data.map(function(i){return i.slice()}),index:0})))}if(e==null&&(e={data:[],index:0}),n===null&&(n=To(),O.updateQueue=n),n.memoCache=e,n=e.data[e.index],n===void 0)for(n=e.data[e.index]=Array(t),a=0;a<t;a++)n[a]=Hp;return e.index++,n}function gn(t,e){return typeof e=="function"?e(t):e}function _r(t){var e=xt();return pc(e,tt,t)}function pc(t,e,n){var a=t.queue;if(a===null)throw Error(y(311));a.lastRenderedReducer=n;var i=t.baseQueue,l=a.pending;if(l!==null){if(i!==null){var r=i.next;i.next=l.next,l.next=r}e.baseQueue=i=l,a.pending=null}if(l=t.baseState,i===null)t.memoizedState=l;else{e=i.next;var o=r=null,s=null,c=e,m=!1;do{var p=c.lane&-536870913;if(p!==c.lane?(Y&p)===p:(mn&p)===p){var d=c.revertLane;if(d===0)s!==null&&(s=s.next={lane:0,revertLane:0,gesture:null,action:c.action,hasEagerState:c.hasEagerState,eagerState:c.eagerState,next:null}),p===Sa&&(m=!0);else if((mn&d)===d){c=c.next,d===Sa&&(m=!0);continue}else p={lane:0,revertLane:c.revertLane,gesture:null,action:c.action,hasEagerState:c.hasEagerState,eagerState:c.eagerState,next:null},s===null?(o=s=p,r=l):s=s.next=p,O.lanes|=d,$n|=d;p=c.action,_a&&n(l,p),l=c.hasEagerState?c.eagerState:n(l,p)}else d={lane:p,revertLane:c.revertLane,gesture:c.gesture,action:c.action,hasEagerState:c.hasEagerState,eagerState:c.eagerState,next:null},s===null?(o=s=d,r=l):s=s.next=d,O.lanes|=p,$n|=p;c=c.next}while(c!==null&&c!==e);if(s===null?r=l:s.next=o,!ye(l,t.memoizedState)&&(wt=!0,m&&(n=ri,n!==null)))throw n;t.memoizedState=l,t.baseState=r,t.baseQueue=s,a.lastRenderedState=l}return i===null&&(a.lanes=0),[t.memoizedState,a.dispatch]}function vs(t){var e=xt(),n=e.queue;if(n===null)throw Error(y(311));n.lastRenderedReducer=t;var a=n.dispatch,i=n.pending,l=e.memoizedState;if(i!==null){n.pending=null;var r=i=i.next;do l=t(l,r.action),r=r.next;while(r!==i);ye(l,e.memoizedState)||(wt=!0),e.memoizedState=l,e.baseQueue===null&&(e.baseState=l),n.lastRenderedState=l}return[l,a]}function w0(t,e,n){var a=O,i=xt(),l=H;if(l){if(n===void 0)throw Error(y(407));n=n()}else n=e();var r=!ye((tt||i).memoizedState,n);if(r&&(i.memoizedState=n,wt=!0),i=i.queue,vc(A0.bind(null,a,i,t),[t]),t=i.getSnapshot!==e||r||Tt!==null&&(Tt.memoizedState.tag&1)!==0,pi(t?9:8,{destroy:void 0},E0.bind(null,a,i,n,e),null),t){if(a.flags|=2048,et===null)throw Error(y(349));l||(mn&127)!==0||_0(a,e,n)}return n}function _0(t,e,n){t.flags|=16384,t={getSnapshot:e,value:n},e=O.updateQueue,e===null?(e=To(),O.updateQueue=e,e.stores=[t]):(n=e.stores,n===null?e.stores=[t]:n.push(t))}function E0(t,e,n,a){e.value=n,e.getSnapshot=a,C0(e)&&M0(t)}function A0(t,e,n){return n(function(){C0(e)&&M0(t)})}function C0(t){var e=t.getSnapshot;t=t.value;try{var n=e();return!ye(t,n)}catch{return!0}}function M0(t){var e=za(t,2);e!==null&&le(e,t,2)}function lu(t){var e=It();if(typeof t=="function"){var n=t;if(t=n(),_a){Bn(!0);try{n()}finally{Bn(!1)}}}return e.memoizedState=e.baseState=t,e.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:gn,lastRenderedState:t},e}function k0(t,e,n,a){return t.baseState=n,pc(t,tt,typeof a=="function"?a:gn)}function lb(t,e,n,a,i){if(_o(t))throw Error(y(485));if(t=e.action,t!==null){var l={payload:i,action:t,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(r){l.listeners.push(r)}};R.T!==null?n(!0):l.isTransition=!1,a(l),n=e.pending,n===null?(l.next=e.pending=l,z0(e,l)):(l.next=n.next,e.pending=n.next=l)}}function z0(t,e){var n=e.action,a=e.payload,i=t.state;if(e.isTransition){var l=R.T,r={};r.types=l!==null?l.types:null,R.T=r;try{var o=n(i,a),s=R.S;s!==null&&s(r,o),vf(t,e,o)}catch(c){ru(t,e,c)}finally{l!==null&&r.types!==null&&(l.types=r.types),R.T=l}}else try{l=n(i,a),vf(t,e,l)}catch(c){ru(t,e,c)}}function vf(t,e,n){n!==null&&typeof n=="object"&&typeof n.then=="function"?n.then(function(a){bf(t,e,a)},function(a){return ru(t,e,a)}):bf(t,e,n)}function bf(t,e,n){e.status="fulfilled",e.value=n,R0(e),t.state=n,e=t.pending,e!==null&&(n=e.next,n===e?t.pending=null:(n=n.next,e.next=n,z0(t,n)))}function ru(t,e,n){var a=t.pending;if(t.pending=null,a!==null){a=a.next;do e.status="rejected",e.reason=n,R0(e),e=e.next;while(e!==a)}t.action=null}function R0(t){t=t.listeners;for(var e=0;e<t.length;e++)(0,t[e])()}function N0(t,e){return e}function yf(t,e){if(H){var n=et.formState;if(n!==null){t:{var a=O;if(H){if(lt){e:{for(var i=lt,l=Me;i.nodeType!==8;){if(!l){i=null;break e}if(i=ke(i.nextSibling),i===null){i=null;break e}}l=i.data,i=l==="F!"||l==="F"?i:null}if(i){lt=ke(i.nextSibling),a=i.data==="F!";break t}}Jn(a)}a=!1}a&&(e=n[0])}}return n=It(),n.memoizedState=n.baseState=e,a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:N0,lastRenderedState:e},n.queue=a,n=W0.bind(null,O,a),a.dispatch=n,a=lu(!1),l=Tc.bind(null,O,!1,a.queue),a=It(),i={state:e,dispatch:null,action:t,pending:null},a.queue=i,n=lb.bind(null,O,i,l,n),i.dispatch=n,a.memoizedState=t,[e,n,!1]}function xf(t){var e=xt();return B0(e,tt,t)}function B0(t,e,n){if(e=pc(t,e,N0)[0],t=_r(gn)[0],typeof e=="object"&&e!==null&&typeof e.then=="function")try{var a=Bl(e)}catch(r){throw r===Mi?xo:r}else a=e;e=xt();var i=e.queue,l=i.dispatch;return n!==e.memoizedState&&(O.flags|=2048,pi(9,{destroy:void 0},rb.bind(null,i,n),null)),[a,l,t]}function rb(t,e){t.action=e}function Tf(t){var e=xt(),n=tt;if(n!==null)return B0(e,n,t);xt(),e=e.memoizedState,n=xt();var a=n.queue.dispatch;return n.memoizedState=t,[e,a,!1]}function pi(t,e,n,a){return t={tag:t,create:n,deps:a,inst:e,next:null},e=O.updateQueue,e===null&&(e=To(),O.updateQueue=e),n=e.lastEffect,n===null?e.lastEffect=t.next=t:(a=n.next,n.next=t,t.next=a,e.lastEffect=t),t}function D0(){return xt().memoizedState}function Er(t,e,n,a){var i=It();O.flags|=t,i.memoizedState=pi(1|e,{destroy:void 0},n,a===void 0?null:a)}function wo(t,e,n,a){var i=xt();a=a===void 0?null:a;var l=i.memoizedState.inst;tt!==null&&a!==null&&cc(a,tt.memoizedState.deps)?i.memoizedState=pi(e,l,n,a):(O.flags|=t,i.memoizedState=pi(1|e,l,n,a))}function Sf(t,e){Er(8390656,8,t,e)}function vc(t,e){wo(2048,8,t,e)}function ob(t){O.flags|=4;var e=O.updateQueue;if(e===null)e=To(),O.updateQueue=e,e.events=[t];else{var n=e.events;n===null?e.events=[t]:n.push(t)}}function O0(t){var e=xt().memoizedState;return ob({ref:e,nextImpl:t}),function(){if((W&2)!==0)throw Error(y(440));return e.impl.apply(void 0,arguments)}}function U0(t,e){return wo(4,2,t,e)}function L0(t,e){return wo(4,4,t,e)}function H0(t,e){if(typeof e=="function"){t=t();var n=e(t);return function(){typeof n=="function"?n():e(null)}}if(e!=null)return t=t(),e.current=t,function(){e.current=null}}function G0(t,e,n){n=n!=null?n.concat([t]):null,wo(4,4,H0.bind(null,e,t),n)}function bc(){}function X0(t,e){var n=xt();e=e===void 0?null:e;var a=n.memoizedState;return e!==null&&cc(e,a[1])?a[0]:(n.memoizedState=[t,e],t)}function Y0(t,e){var n=xt();e=e===void 0?null:e;var a=n.memoizedState;if(e!==null&&cc(e,a[1]))return a[0];if(a=t(),_a){Bn(!0);try{t()}finally{Bn(!1)}}return n.memoizedState=[a,e],a}function yc(t,e,n){return n===void 0||(mn&1073741824)!==0&&(Y&261930)===0?t.memoizedState=e:(t.memoizedState=n,t=Bm(),O.lanes|=t,$n|=t,n)}function q0(t,e,n,a){return ye(n,e)?n:Pn.current!==null?(t=yc(t,n,a),ye(t,e)||(wt=!0),t):(mn&106)===0||(mn&1073741824)!==0&&(Y&261930)===0?(wt=!0,t.memoizedState=n):(t=Bm(),O.lanes|=t,$n|=t,e)}function V0(t,e,n,a,i){var l=K.p;K.p=l!==0&&8>l?l:8;var r=R.T,o={};o.types=r!==null?r.types:null,R.T=o,Tc(t,!1,e,n);try{var s=i(),c=R.S;if(c!==null&&c(o,s),s!==null&&typeof s=="object"&&typeof s.then=="function"){var m=nb(s,a);il(t,e,m,be(t))}else il(t,e,a,be(t))}catch(p){il(t,e,{then:function(){},status:"rejected",reason:p},be())}finally{K.p=l,r!==null&&o.types!==null&&(r.types=o.types),R.T=r}}function sb(){}function ou(t,e,n,a){if(t.tag!==5)throw Error(y(476));var i=j0(t).queue;V0(t,i,e,ma,n===null?sb:function(){return Q0(t),n(a)})}function j0(t){var e=t.memoizedState;if(e!==null)return e;e={memoizedState:ma,baseState:ma,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:gn,lastRenderedState:ma},next:null};var n={};return e.next={memoizedState:n,baseState:n,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:gn,lastRenderedState:n},next:null},t.memoizedState=e,t=t.alternate,t!==null&&(t.memoizedState=e),e}function Q0(t){var e=j0(t);e.next===null&&(e=t.alternate.memoizedState),il(t,e.next.queue,{},be())}function xc(){return Gt(wi)}function Z0(){return xt().memoizedState}function F0(){return xt().memoizedState}function ub(t){for(var e=t.return;e!==null;){switch(e.tag){case 24:case 3:var n=be();t=Yn(n);var a=qn(e,t,n);a!==null&&(le(a,e,n),el(a,e,n)),e={cache:ic()},t.payload=e;return}e=e.return}}function cb(t,e,n){var a=be();n={lane:a,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null},_o(t)?K0(e,n):(n=ec(t,e,n,a),n!==null&&(le(n,t,a),J0(n,e,a)))}function W0(t,e,n){var a=be();il(t,e,n,a)}function il(t,e,n,a){var i={lane:a,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null};if(_o(t))K0(e,i);else{var l=t.alternate;if(t.lanes===0&&(l===null||l.lanes===0)&&(l=e.lastRenderedReducer,l!==null))try{var r=e.lastRenderedState,o=l(r,n);if(i.hasEagerState=!0,i.eagerState=o,ye(o,r))return bo(t,e,i,0),et===null&&vo(),!1}catch{}if(n=ec(t,e,i,a),n!==null)return le(n,t,a),J0(n,e,a),!0}return!1}function Tc(t,e,n,a){if(a={lane:2,revertLane:Nc(),gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},_o(t)){if(e)throw Error(y(479))}else e=ec(t,n,a,2),e!==null&&le(e,t,2)}function _o(t){var e=t.alternate;return t===O||e!==null&&e===O}function K0(t,e){si=Kr=!0;var n=t.pending;n===null?e.next=e:(e.next=n.next,n.next=e),t.pending=e}function J0(t,e,n){if((n&4194048)!==0){var a=e.lanes;a&=t.pendingLanes,n|=a,e.lanes=n,Dh(t,n)}}var Pr={readContext:Gt,use:So,useCallback:pt,useContext:pt,useEffect:pt,useImperativeHandle:pt,useLayoutEffect:pt,useInsertionEffect:pt,useMemo:pt,useReducer:pt,useRef:pt,useState:pt,useDebugValue:pt,useDeferredValue:pt,useTransition:pt,useSyncExternalStore:pt,useId:pt,useHostTransitionStatus:pt,useFormState:pt,useActionState:pt,useOptimistic:pt,useMemoCache:pt,useCacheRefresh:pt,useEffectEvent:pt},P0={readContext:Gt,use:So,useCallback:function(t,e){return It().memoizedState=[t,e===void 0?null:e],t},useContext:Gt,useEffect:Sf,useImperativeHandle:function(t,e,n){n=n!=null?n.concat([t]):null,Er(4194308,4,H0.bind(null,e,t),n)},useLayoutEffect:function(t,e){return Er(4194308,4,t,e)},useInsertionEffect:function(t,e){Er(4,2,t,e)},useMemo:function(t,e){var n=It();e=e===void 0?null:e;var a=t();if(_a){Bn(!0);try{t()}finally{Bn(!1)}}return n.memoizedState=[a,e],a},useReducer:function(t,e,n){var a=It();if(n!==void 0){var i=n(e);if(_a){Bn(!0);try{n(e)}finally{Bn(!1)}}}else i=e;return a.memoizedState=a.baseState=i,t={pending:null,lanes:0,dispatch:null,lastRenderedReducer:t,lastRenderedState:i},a.queue=t,t=t.dispatch=cb.bind(null,O,t),[a.memoizedState,t]},useRef:function(t){var e=It();return t={current:t},e.memoizedState=t},useState:function(t){t=lu(t);var e=t.queue,n=W0.bind(null,O,e);return e.dispatch=n,[t.memoizedState,n]},useDebugValue:bc,useDeferredValue:function(t,e){var n=It();return yc(n,t,e)},useTransition:function(){var t=lu(!1);return t=V0.bind(null,O,t.queue,!0,!1),It().memoizedState=t,[!1,t]},useSyncExternalStore:function(t,e,n){var a=O,i=It();if(H){if(n===void 0)throw Error(y(407));n=n()}else{if(n=e(),et===null)throw Error(y(349));(Y&127)!==0||_0(a,e,n)}i.memoizedState=n;var l={value:n,getSnapshot:e};return i.queue=l,Sf(A0.bind(null,a,l,t),[t]),a.flags|=2048,pi(9,{destroy:void 0},E0.bind(null,a,l,n,e),null),n},useId:function(){var t=It(),e=et.identifierPrefix;if(H){var n=Pe,a=Je;n=(a&~(1<<32-ve(a)-1)).toString(32)+n,e="_"+e+"R_"+n,n=Jr++,0<n&&(e+="H"+n.toString(32)),e+="_"}else n=ab++,e="_"+e+"r_"+n.toString(32)+"_";return t.memoizedState=e},useHostTransitionStatus:xc,useFormState:yf,useActionState:yf,useOptimistic:function(t){var e=It();e.memoizedState=e.baseState=t;var n={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return e.queue=n,e=Tc.bind(null,O,!0,n),n.dispatch=e,[t,e]},useMemoCache:gc,useCacheRefresh:function(){return It().memoizedState=ub.bind(null,O)},useEffectEvent:function(t){var e=It(),n={impl:t};return e.memoizedState=n,function(){if((W&2)!==0)throw Error(y(440));return n.impl.apply(void 0,arguments)}}},I0={readContext:Gt,use:So,useCallback:X0,useContext:Gt,useEffect:vc,useImperativeHandle:G0,useInsertionEffect:U0,useLayoutEffect:L0,useMemo:Y0,useReducer:_r,useRef:D0,useState:function(){return _r(gn)},useDebugValue:bc,useDeferredValue:function(t,e){var n=xt();return q0(n,tt.memoizedState,t,e)},useTransition:function(){var t=_r(gn)[0],e=xt().memoizedState;return[typeof t=="boolean"?t:Bl(t),e]},useSyncExternalStore:w0,useId:Z0,useHostTransitionStatus:xc,useFormState:xf,useActionState:xf,useOptimistic:function(t,e){var n=xt();return k0(n,tt,t,e)},useMemoCache:gc,useCacheRefresh:F0,useEffectEvent:O0},db={readContext:Gt,use:So,useCallback:X0,useContext:Gt,useEffect:vc,useImperativeHandle:G0,useInsertionEffect:U0,useLayoutEffect:L0,useMemo:Y0,useReducer:vs,useRef:D0,useState:function(){return vs(gn)},useDebugValue:bc,useDeferredValue:function(t,e){var n=xt();return tt===null?yc(n,t,e):q0(n,tt.memoizedState,t,e)},useTransition:function(){var t=vs(gn)[0],e=xt().memoizedState;return[typeof t=="boolean"?t:Bl(t),e]},useSyncExternalStore:w0,useId:Z0,useHostTransitionStatus:xc,useFormState:Tf,useActionState:Tf,useOptimistic:function(t,e){var n=xt();return tt!==null?k0(n,tt,t,e):(n.baseState=t,[t,n.queue.dispatch])},useMemoCache:gc,useCacheRefresh:F0,useEffectEvent:O0};function bs(t,e,n,a){e=t.memoizedState,n=n(a,e),n=n==null?e:nt({},e,n),t.memoizedState=n,t.lanes===0&&(t.updateQueue.baseState=n)}var su={enqueueSetState:function(t,e,n){t=t._reactInternals;var a=be(),i=Yn(a);i.payload=e,n!=null&&(i.callback=n),e=qn(t,i,a),e!==null&&(le(e,t,a),el(e,t,a))},enqueueReplaceState:function(t,e,n){t=t._reactInternals;var a=be(),i=Yn(a);i.tag=1,i.payload=e,n!=null&&(i.callback=n),e=qn(t,i,a),e!==null&&(le(e,t,a),el(e,t,a))},enqueueForceUpdate:function(t,e){t=t._reactInternals;var n=be(),a=Yn(n);a.tag=2,e!=null&&(a.callback=e),e=qn(t,a,n),e!==null&&(le(e,t,n),el(e,t,n))}};function wf(t,e,n,a,i,l,r){return t=t.stateNode,typeof t.shouldComponentUpdate=="function"?t.shouldComponentUpdate(a,l,r):e.prototype&&e.prototype.isPureReactComponent?!hl(n,a)||!hl(i,l):!0}function _f(t,e,n,a){t=e.state,typeof e.componentWillReceiveProps=="function"&&e.componentWillReceiveProps(n,a),typeof e.UNSAFE_componentWillReceiveProps=="function"&&e.UNSAFE_componentWillReceiveProps(n,a),e.state!==t&&su.enqueueReplaceState(e,e.state,null)}function Ea(t,e){var n=e;if("ref"in e){n={};for(var a in e)a!=="ref"&&(n[a]=e[a])}if(t=t.defaultProps){n===e&&(n=nt({},n));for(var i in t)n[i]===void 0&&(n[i]=t[i])}return n}function $0(t){Yr(t)}function tm(t){console.error(t)}function em(t){Yr(t)}function Ir(t,e){try{var n=t.onUncaughtError;n(e.value,{componentStack:e.stack})}catch(a){setTimeout(function(){throw a})}}function Ef(t,e,n){try{var a=t.onCaughtError;a(n.value,{componentStack:n.stack,errorBoundary:e.tag===1?e.stateNode:null})}catch(i){setTimeout(function(){throw i})}}function uu(t,e,n){return n=Yn(n),n.tag=3,n.payload={element:null},n.callback=function(){Ir(t,e)},n}function nm(t){return t=Yn(t),t.tag=3,t}function am(t,e,n,a){var i=n.type.getDerivedStateFromError;if(typeof i=="function"){var l=a.value;t.payload=function(){return i(l)},t.callback=function(){Ef(e,n,a)}}var r=n.stateNode;r!==null&&typeof r.componentDidCatch=="function"&&(t.callback=function(){Ef(e,n,a),typeof i!="function"&&(Qn===null?Qn=new Set([this]):Qn.add(this));var o=a.stack;this.componentDidCatch(a.value,{componentStack:o!==null?o:""})})}function fb(t,e,n,a,i){if(n.flags|=32768,a!==null&&typeof a=="object"&&typeof a.then=="function"){if(e=n.alternate,e!==null&&xa(e,n,i,!0),n=Vt.current,n!==null){switch(n.tag){case 31:case 13:case 19:return Ft===null?ro():n.alternate===null&&vt===0&&(vt=3),n.flags&=-257,n.flags|=65536,n.lanes=i,a===Zr?n.flags|=16384:(e=n.updateQueue,e===null?n.updateQueue=new Set([a]):e.add(a),Es(t,a,i)),!1;case 22:return n.flags|=65536,a===Zr?n.flags|=16384:(e=n.updateQueue,e===null?(e={transitions:null,markerInstances:null,retryQueue:new Set([a])},n.updateQueue=e):(n=e.retryQueue,n===null?e.retryQueue=new Set([a]):n.add(a)),Es(t,a,i)),!1}throw Error(y(435,n.tag))}return Es(t,a,i),ro(),!1}if(H)return e=Vt.current,e!==null?((e.flags&65536)===0&&(e.flags|=256),e.flags|=65536,e.lanes=i,a!==Ps&&(t=Error(y(422),{cause:a}),gl(Ce(t,n)))):(a!==Ps&&(e=Error(y(423),{cause:a}),gl(Ce(e,n))),t=t.current.alternate,t.flags|=65536,i&=-i,t.lanes|=i,a=Ce(a,n),i=uu(t.stateNode,a,i),ps(t,i),vt!==4&&(vt=2)),!1;var l=Error(y(520),{cause:a});if(l=Ce(l,n),sl===null?sl=[l]:sl.push(l),vt!==4&&(vt=2),e===null)return!0;a=Ce(a,n),n=e;do{switch(n.tag){case 3:return n.flags|=65536,t=i&-i,n.lanes|=t,t=uu(n.stateNode,a,t),ps(n,t),!1;case 1:if(e=n.type,l=n.stateNode,(n.flags&128)===0&&(typeof e.getDerivedStateFromError=="function"||l!==null&&typeof l.componentDidCatch=="function"&&(Qn===null||!Qn.has(l))))return n.flags|=65536,i&=-i,n.lanes|=i,i=nm(i),am(i,t,n,a),ps(n,i),!1;break;case 22:if(n.memoizedState!==null)return n.flags|=65536,!1}n=n.return}while(n!==null);return!1}var Sc=Error(y(461)),wt=!1;function Et(t,e,n,a){e.child=t===null?v0(e,null,n,a):wa(e,t.child,n,a)}function Af(t,e,n,a,i){n=n.render;var l=e.ref;if("ref"in a){var r={};for(var o in a)o!=="ref"&&(r[o]=a[o])}else r=a;return Ta(e),a=dc(t,e,n,r,l,i),o=fc(),t!==null&&!wt?(hc(t,e,i),pn(t,e,i)):(H&&o&&yo(e),e.flags|=1,Et(t,e,a,i),e.child)}function Cf(t,e,n,a,i){if(t===null){var l=n.type;return typeof l=="function"&&!nc(l)&&l.defaultProps===void 0&&n.compare===null?(e.tag=15,e.type=l,im(t,e,l,a,i)):(t=Tr(n.type,null,a,e,e.mode,i),t.ref=e.ref,t.return=e,e.child=t)}if(l=t.child,!_c(t,i)){var r=l.memoizedProps;if(n=n.compare,n=n!==null?n:hl,n(r,a)&&t.ref===e.ref)return pn(t,e,i)}return e.flags|=1,t=cn(l,a),t.ref=e.ref,t.return=e,e.child=t}function im(t,e,n,a,i){if(t!==null){var l=t.memoizedProps;if(hl(l,a)&&t.ref===e.ref)if(wt=!1,e.pendingProps=a=l,_c(t,i))(t.flags&131072)!==0&&(wt=!0);else return e.lanes=t.lanes,pn(t,e,i)}return cu(t,e,n,a,i)}function lm(t,e,n,a){var i=a.children,l=t!==null?t.memoizedState:null;if(t===null&&e.stateNode===null&&(e.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),a.mode==="hidden"){if((e.flags&128)!==0){if(l=l!==null?l.baseLanes|n:n,t!==null){for(a=e.child=t.child,i=0;a!==null;)i=i|a.lanes|a.childLanes,a=a.sibling;a=i&~l}else a=0,e.child=null;return Mf(t,e,l,n,a)}if((n&536870912)!==0)e.memoizedState={baseLanes:0,cachePool:null},t!==null&&wr(e,l!==null?l.cachePool:null),l!==null?pf(e,l):au(),x0(e);else return a=e.lanes=536870912,Mf(t,e,l!==null?l.baseLanes|n:n,n,a)}else l!==null?(wr(e,l.cachePool),pf(e,l),jn(),e.memoizedState=null):(t!==null&&wr(e,null),au(),jn());return Et(t,e,i,n),e.child}function ll(t,e){return t!==null&&t.tag===22||e.stateNode!==null||(e.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),e.sibling}function Mf(t,e,n,a,i){var l=lc();return l=l===null?null:{parent:St._currentValue,pool:l},e.memoizedState={baseLanes:n,cachePool:l},t!==null&&wr(e,null),au(),x0(e),t!==null&&xa(t,e,a,!0),e.childLanes=i,null}function Ar(t,e){return e=Eo({mode:e.mode,children:e.children},t.mode),e.ref=t.ref,t.child=e,e.return=t,e}function kf(t,e,n){return wa(e,t.child,null,n),t=Ar(e,e.pendingProps),t.flags|=2,fe(e),e.memoizedState=null,t}function hb(t,e,n){var a=e.pendingProps,i=(e.flags&128)!==0;if(e.flags&=-129,t===null){if(H){if(a.mode==="hidden")return t=Ar(e,a),e.lanes=536870912,t.memoizedState={baseLanes:0,cachePool:null},ll(null,t);if(iu(e),(t=lt)?(t=lg(t,Me),t=t!==null&&t.data==="&"?t:null,t!==null&&(e.memoizedState={dehydrated:t,treeContext:Kn!==null?{id:Je,overflow:Pe}:null,retryLane:536870912,hydrationErrors:null},n=c0(t),n.return=e,e.child=n,Ut=e,lt=null)):t=null,t===null)throw Jn(e);return e.lanes=536870912,null}return Ar(e,a)}var l=t.memoizedState;if(l!==null){var r=l.dehydrated;if(iu(e),i)if(e.flags&256)e.flags&=-257,e=kf(t,e,n);else if(e.memoizedState!==null)e.child=t.child,e.flags|=128,e=null;else throw Error(y(558));else if(wt||xa(t,e,n,!1),i=(n&t.childLanes)!==0,wt||i){if(Pn.current===null){if(a=et,a!==null&&(r=Oh(a,n),r!==0&&r!==l.retryLane))throw l.retryLane=r,za(t,r),le(a,t,r),Sc;ro()}e=kf(t,e,n)}else t=l.treeContext,lt=ke(r.nextSibling),Ut=e,H=!0,Xn=null,Me=!1,t!==null&&f0(e,t),e=Ar(e,a),e.flags|=134221824;return e}return t=cn(t.child,{mode:a.mode,children:a.children}),t.ref=e.ref,e.child=t,t.return=e,t}function qa(t,e){var n=e.ref;if(n===null)t!==null&&t.ref!==null&&(e.flags|=4194816);else{if(typeof n!="function"&&typeof n!="object")throw Error(y(284));(t===null||t.ref!==n)&&(e.flags|=4194816)}}function cu(t,e,n,a,i){return Ta(e),n=dc(t,e,n,a,void 0,i),a=fc(),t!==null&&!wt?(hc(t,e,i),pn(t,e,i)):(H&&a&&yo(e),e.flags|=1,Et(t,e,n,i),e.child)}function zf(t,e,n,a,i,l){return Ta(e),e.updateQueue=null,n=S0(e,a,n,i),T0(t),a=fc(),t!==null&&!wt?(hc(t,e,l),pn(t,e,l)):(H&&a&&yo(e),e.flags|=1,Et(t,e,n,l),e.child)}function Rf(t,e,n,a,i){if(Ta(e),e.stateNode===null){var l=$a,r=n.contextType;typeof r=="object"&&r!==null&&(l=Gt(r)),l=new n(a,l),e.memoizedState=l.state!==null&&l.state!==void 0?l.state:null,l.updater=su,e.stateNode=l,l._reactInternals=e,l=e.stateNode,l.props=a,l.state=e.memoizedState,l.refs={},oc(e),r=n.contextType,l.context=typeof r=="object"&&r!==null?Gt(r):$a,l.state=e.memoizedState,r=n.getDerivedStateFromProps,typeof r=="function"&&(bs(e,n,r,a),l.state=e.memoizedState),typeof n.getDerivedStateFromProps=="function"||typeof l.getSnapshotBeforeUpdate=="function"||typeof l.UNSAFE_componentWillMount!="function"&&typeof l.componentWillMount!="function"||(r=l.state,typeof l.componentWillMount=="function"&&l.componentWillMount(),typeof l.UNSAFE_componentWillMount=="function"&&l.UNSAFE_componentWillMount(),r!==l.state&&su.enqueueReplaceState(l,l.state,null),al(e,a,l,i),nl(),l.state=e.memoizedState),typeof l.componentDidMount=="function"&&(e.flags|=4194308),a=!0}else if(t===null){l=e.stateNode;var o=e.memoizedProps,s=Ea(n,o);l.props=s;var c=l.context,m=n.contextType;r=$a,typeof m=="object"&&m!==null&&(r=Gt(m));var p=n.getDerivedStateFromProps;m=typeof p=="function"||typeof l.getSnapshotBeforeUpdate=="function",o=e.pendingProps!==o,m||typeof l.UNSAFE_componentWillReceiveProps!="function"&&typeof l.componentWillReceiveProps!="function"||(o||c!==r)&&_f(e,l,a,r),Rn=!1;var d=e.memoizedState;l.state=d,al(e,a,l,i),nl(),c=e.memoizedState,o||d!==c||Rn?(typeof p=="function"&&(bs(e,n,p,a),c=e.memoizedState),(s=Rn||wf(e,n,s,a,d,c,r))?(m||typeof l.UNSAFE_componentWillMount!="function"&&typeof l.componentWillMount!="function"||(typeof l.componentWillMount=="function"&&l.componentWillMount(),typeof l.UNSAFE_componentWillMount=="function"&&l.UNSAFE_componentWillMount()),typeof l.componentDidMount=="function"&&(e.flags|=4194308)):(typeof l.componentDidMount=="function"&&(e.flags|=4194308),e.memoizedProps=a,e.memoizedState=c),l.props=a,l.state=c,l.context=r,a=s):(typeof l.componentDidMount=="function"&&(e.flags|=4194308),a=!1)}else{l=e.stateNode,eu(t,e),r=e.memoizedProps,m=Ea(n,r),l.props=m,p=e.pendingProps,d=l.context,c=n.contextType,s=$a,typeof c=="object"&&c!==null&&(s=Gt(c)),o=n.getDerivedStateFromProps,(c=typeof o=="function"||typeof l.getSnapshotBeforeUpdate=="function")||typeof l.UNSAFE_componentWillReceiveProps!="function"&&typeof l.componentWillReceiveProps!="function"||(r!==p||d!==s)&&_f(e,l,a,s),Rn=!1,d=e.memoizedState,l.state=d,al(e,a,l,i),nl();var h=e.memoizedState;r!==p||d!==h||Rn||t!==null&&t.dependencies!==null&&Qr(t.dependencies)?(typeof o=="function"&&(bs(e,n,o,a),h=e.memoizedState),(m=Rn||wf(e,n,m,a,d,h,s)||t!==null&&t.dependencies!==null&&Qr(t.dependencies))?(c||typeof l.UNSAFE_componentWillUpdate!="function"&&typeof l.componentWillUpdate!="function"||(typeof l.componentWillUpdate=="function"&&l.componentWillUpdate(a,h,s),typeof l.UNSAFE_componentWillUpdate=="function"&&l.UNSAFE_componentWillUpdate(a,h,s)),typeof l.componentDidUpdate=="function"&&(e.flags|=4),typeof l.getSnapshotBeforeUpdate=="function"&&(e.flags|=1024)):(typeof l.componentDidUpdate!="function"||r===t.memoizedProps&&d===t.memoizedState||(e.flags|=4),typeof l.getSnapshotBeforeUpdate!="function"||r===t.memoizedProps&&d===t.memoizedState||(e.flags|=1024),e.memoizedProps=a,e.memoizedState=h),l.props=a,l.state=h,l.context=s,a=m):(typeof l.componentDidUpdate!="function"||r===t.memoizedProps&&d===t.memoizedState||(e.flags|=4),typeof l.getSnapshotBeforeUpdate!="function"||r===t.memoizedProps&&d===t.memoizedState||(e.flags|=1024),a=!1)}return l=a,qa(t,e),a=(e.flags&128)!==0,l||a?(l=e.stateNode,n=a&&typeof n.getDerivedStateFromError!="function"?null:l.render(),e.flags|=1,t!==null&&a?(e.child=wa(e,t.child,null,i),e.child=wa(e,null,n,i)):Et(t,e,n,i),e.memoizedState=l.state,t=e.child):t=pn(t,e,i),t}function Nf(t,e,n,a){return ya(),e.flags|=256,Et(t,e,n,a),e.child}var du={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function fu(t){return{baseLanes:t,cachePool:m0()}}function hu(t,e,n){return t=t!==null?t.childLanes&~n:0,e&&(t|=me),t}function rm(t,e,n){var a=e.pendingProps,i=!1,l=(e.flags&128)!==0,r;if((r=l)||(r=t!==null&&t.memoizedState===null?!1:(Yt.current&2)!==0),r&&(i=!0,e.flags&=-129),r=(e.flags&32)!==0,e.flags&=-33,t===null){if(H){if(i?Vn(e):jn(),(t=lt)?(t=lg(t,Me),t=t!==null&&t.data!=="&"?t:null,t!==null&&(e.memoizedState={dehydrated:t,treeContext:Kn!==null?{id:Je,overflow:Pe}:null,retryLane:536870912,hydrationErrors:null},n=c0(t),n.return=e,e.child=n,Ut=e,lt=null)):t=null,t===null)throw Jn(e);return Uc(t)?e.lanes=32:e.lanes=536870912,null}return l=a.children,a=a.fallback,i?(jn(),i=e.mode,l=Eo({mode:"hidden",children:l},i),a=ga(a,i,n,null),l.return=e,a.return=e,l.sibling=a,e.child=l,a=e.child,a.memoizedState=fu(n),a.childLanes=hu(t,r,n),e.memoizedState=du,ll(null,a)):(Vn(e),wc(e,l))}var o=t.memoizedState;if(o!==null){var s=o.dehydrated;if(s!==null)return mb(t,e,l,r,a,s,o,n)}return i?(jn(),i=a.fallback,l=e.mode,o=t.child,s=o.sibling,a=cn(o,{mode:"hidden",children:a.children}),a.subtreeFlags=o.subtreeFlags&1206910976,s!==null?i=cn(s,i):(i=ga(i,l,n,null),i.flags|=2),i.return=e,a.return=e,a.sibling=i,e.child=a,ll(null,a),a=e.child,i=t.child.memoizedState,i===null?i=fu(n):(l=i.cachePool,l!==null?(o=St._currentValue,l=l.parent!==o?{parent:o,pool:o}:l):l=m0(),i={baseLanes:i.baseLanes|n,cachePool:l}),a.memoizedState=i,a.childLanes=hu(t,r,n),e.memoizedState=du,ll(t.child,a)):(Vn(e),n=t.child,t=n.sibling,n=cn(n,{mode:"visible",children:a.children}),n.return=e,n.sibling=null,t!==null&&(r=e.deletions,r===null?(e.deletions=[t],e.flags|=16):r.push(t)),e.child=n,e.memoizedState=null,n)}function wc(t,e){return e=Eo({mode:"visible",children:e},t.mode),e.return=t,t.child=e}function Eo(t,e){return t=ie(22,t,null,e),t.lanes=0,t}function or(t,e,n){return wa(e,t.child,null,n),t=wc(e,e.pendingProps.children),t.flags|=2,e.memoizedState=null,t}function mb(t,e,n,a,i,l,r,o){if(n)return e.flags&256?(Vn(e),e.flags&=-257,or(t,e,o)):e.memoizedState!==null?(jn(),e.child=t.child,e.flags|=128,null):(jn(),l=i.fallback,r=e.mode,i=Eo({mode:"visible",children:i.children},r),l=ga(l,r,o,null),l.flags|=2,i.return=e,l.return=e,i.sibling=l,e.child=i,wa(e,t.child,null,o),i=e.child,i.memoizedState=fu(o),i.childLanes=hu(t,a,o),e.memoizedState=du,ll(null,i));if(Vn(e),Uc(l)){if(a=l.nextSibling&&l.nextSibling.dataset,a)var s=a.dgst;return a=s,a!==""&&(i=Error(y(419)),i.stack="",i.digest=a,gl({value:i,source:null,stack:null})),or(t,e,o)}if(wt||xa(t,e,o,!1),a=(o&t.childLanes)!==0,wt||a){if(Pn.current!==null)return or(t,e,o);if(a=et,a!==null&&(i=Oh(a,o),i!==0&&i!==r.retryLane))throw r.retryLane=i,za(t,i),le(a,t,i),Sc;return Hu(l)||ro(),or(t,e,o)}return Hu(l)?(e.flags|=192,e.child=t.child,null):(t=r.treeContext,lt=ke(l.nextSibling),Ut=e,H=!0,Xn=null,Me=!1,t!==null&&f0(e,t),e=wc(e,i.children),e.flags|=134221824,e)}function Bf(t,e,n){t.lanes|=e;var a=t.alternate;a!==null&&(a.lanes|=e),Sr(t.return,e,n)}function Df(t){for(var e=null;t!==null;){var n=t.alternate;n!==null&&Wr(n)===null&&(e=t),t=t.sibling}return e}function sr(t,e,n,a,i,l){var r=t.memoizedState;r===null?t.memoizedState={isBackwards:e,rendering:null,renderingStartTime:0,last:a,tail:n,tailMode:i,treeForkCount:l}:(r.isBackwards=e,r.rendering=null,r.renderingStartTime=0,r.last=a,r.tail=n,r.tailMode=i,r.treeForkCount=l)}function ys(t){var e=t.child;for(t.child=null;e!==null;){var n=e.sibling;e.sibling=t.child,t.child=e,e=n}}function mu(t,e,n){var a=e.pendingProps,i=a.revealOrder,l=a.tail;a=a.children;var r=Yt.current;if(e.flags&128)return vl(e,r),null;var o=(r&2)!==0;if(o?(r=r&1|2,e.flags|=128):r&=1,vl(e,r),i==="backwards"&&t!==null?(ys(t),Et(t,e,a,n),ys(t)):Et(t,e,a,n),a=H?ml:0,!o&&t!==null&&(t.flags&128)!==0)t:for(t=e.child;t!==null;){if(t.tag===13)t.memoizedState!==null&&Bf(t,n,e);else if(t.tag===19)Bf(t,n,e);else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break t;for(;t.sibling===null;){if(t.return===null||t.return===e)break t;t=t.return}t.sibling.return=t.return,t=t.sibling}switch(i){case"backwards":n=Df(e.child),n===null?(i=e.child,e.child=null):(i=n.sibling,n.sibling=null,ys(e)),sr(e,!0,i,null,l,a);break;case"unstable_legacy-backwards":for(n=null,i=e.child,e.child=null;i!==null;){if(t=i.alternate,t!==null&&Wr(t)===null){e.child=i;break}t=i.sibling,i.sibling=n,n=i,i=t}sr(e,!0,n,null,l,a);break;case"together":sr(e,!1,null,null,void 0,a);break;case"independent":e.memoizedState=null;break;default:n=Df(e.child),n===null?(i=e.child,e.child=null):(i=n.sibling,n.sibling=null),sr(e,!1,i,n,l,a)}return e.child}function Of(t,e,n){var a=e.pendingProps;return On(e,e.type,a.value),Et(t,e,a.children,n),e.child}function pn(t,e,n){if(t!==null&&(e.dependencies=t.dependencies),$n|=e.lanes,(n&e.childLanes)===0)if(t!==null){if(xa(t,e,n,!1),(n&e.childLanes)===0)return null}else return null;if(t!==null&&e.child!==t.child)throw Error(y(153));if(e.child!==null){for(t=e.child,n=cn(t,t.pendingProps),e.child=n,n.return=e;t.sibling!==null;)t=t.sibling,n=n.sibling=cn(t,t.pendingProps),n.return=e;n.sibling=null}return e.child}function _c(t,e){return(t.lanes&e)!==0?!0:(t=t.dependencies,!!(t!==null&&Qr(t)))}function gb(t,e,n){switch(e.tag){case 3:Lr(e,e.stateNode.containerInfo),On(e,St,t.memoizedState.cache),ya();break;case 27:case 5:Ys(e);break;case 4:Lr(e,e.stateNode.containerInfo);break;case 10:On(e,e.type,e.memoizedProps.value);break;case 31:if(e.memoizedState!==null)return e.flags|=128,iu(e),null;break;case 13:var a=e.memoizedState;if(a!==null){if(a.dehydrated!==null)return Vn(e),e.flags|=128,null;a=xa(t,e,n,!1);var i=e.child.childLanes;return a||(n&i)!==0?rm(t,e,n):(Vn(e),t=pn(t,e,n),t!==null?t.sibling:null)}Vn(e);break;case 19:if(e.flags&128)return mu(t,e,n);if(i=(t.flags&128)!==0,a=(n&e.childLanes)!==0,a||(xa(t,e,n,!1),a=(n&e.childLanes)!==0),i){if(a)return mu(t,e,n);e.flags|=128}if(i=e.memoizedState,i!==null&&(i.rendering=null,i.tail=null,i.lastEffect=null),vl(e,Yt.current),a)break;return null;case 22:return e.lanes=0,lm(t,e,n,e.pendingProps);case 24:On(e,St,t.memoizedState.cache)}return pn(t,e,n)}function om(t,e,n){if(t!==null)if(t.memoizedProps!==e.pendingProps)wt=!0;else{if(!_c(t,n)&&(e.flags&128)===0)return wt=!1,gb(t,e,n);wt=(t.flags&131072)!==0}else wt=!1,H&&(e.flags&1048576)!==0&&d0(e,ml,e.index);switch(e.lanes=0,e.tag){case 16:t:{var a=e.pendingProps;if(t=ca(e.elementType),e.type=t,typeof t=="function")nc(t)?(a=Ea(t,a),e.tag=1,e=Rf(null,e,t,a,n)):(e.tag=0,e=cu(null,e,t,a,n));else{if(t!=null){var i=t.$$typeof;if(i===Vu){e.tag=11,e=Af(null,e,t,a,n);break t}else if(i===ju){e.tag=14,e=Cf(null,e,t,a,n);break t}else if(i===We){e.tag=10,e.type=t,e=Of(null,e,n);break t}}throw e=Gs(t)||t,Error(y(306,e,""))}}return e;case 0:return cu(t,e,e.type,e.pendingProps,n);case 1:return a=e.type,i=Ea(a,e.pendingProps),Rf(t,e,a,i,n);case 3:t:{if(Lr(e,e.stateNode.containerInfo),t===null)throw Error(y(387));a=e.pendingProps;var l=e.memoizedState;i=l.element,eu(t,e),al(e,a,null,n);var r=e.memoizedState;if(a=r.cache,On(e,St,a),a!==l.cache&&$s(e,[St],n,!0),nl(),a=r.element,l.isDehydrated)if(l={element:a,isDehydrated:!1,cache:r.cache},e.updateQueue.baseState=l,e.memoizedState=l,e.flags&256){e=Nf(t,e,a,n);break t}else if(a!==i){i=Ce(Error(y(424)),e),gl(i),e=Nf(t,e,a,n);break t}else for(t=e.stateNode.containerInfo,t.nodeType===9?t=t.body:t=t.nodeName==="HTML"?t.ownerDocument.body:t,lt=ke(t.firstChild),Ut=e,H=!0,Xn=null,Me=!0,n=v0(e,null,a,n),e.child=n;n;)n.flags=n.flags&-3|134221824,n=n.sibling;else{if(ya(),a===i){e=pn(t,e,n);break t}Et(t,e,a,n)}e=e.child}return e;case 26:return qa(t,e),t===null?(n=sh(e.type,null,e.pendingProps,null))?e.memoizedState=n:H||(e.stateNode=Jm(e.type,e.pendingProps,Gn.current,e)):e.memoizedState=sh(e.type,t.memoizedProps,e.pendingProps,t.memoizedState),null;case 27:return Ys(e),t===null&&H&&(a=e.stateNode=rg(e.type,e.pendingProps,Gn.current),Ut=e,Me=!0,i=lt,ea(e.type)?(Gu=i,lt=ke(a.firstChild)):lt=i),Et(t,e,e.pendingProps.children,n),qa(t,e),t===null&&(e.flags|=4194304),e.child;case 5:return t===null&&H&&((i=a=lt)&&(a=o1(a,e.type,e.pendingProps,Me),a!==null?(e.stateNode=a,Ut=e,lt=ke(a.firstChild),Me=!1,i=!0):i=!1),i||Jn(e)),Ys(e),i=e.type,l=e.pendingProps,r=t!==null?t.memoizedProps:null,a=l.children,Ou(i,l)?a=null:r!==null&&Ou(i,r)&&(e.flags|=32),e.memoizedState!==null&&(i=dc(t,e,ib,null,null,n),wi._currentValue=i),qa(t,e),Et(t,e,a,n),e.child;case 6:return t===null&&H&&((t=n=lt)&&(n=s1(n,e.pendingProps,Me),n!==null?(e.stateNode=n,Ut=e,lt=null,t=!0):t=!1),t||Jn(e)),null;case 13:return rm(t,e,n);case 4:return Lr(e,e.stateNode.containerInfo),a=e.pendingProps,t===null?e.child=wa(e,null,a,n):Et(t,e,a,n),e.child;case 11:return Af(t,e,e.type,e.pendingProps,n);case 7:return a=e.pendingProps,qa(t,e),Et(t,e,a,n),e.child;case 8:return Et(t,e,e.pendingProps.children,n),e.child;case 12:return Et(t,e,e.pendingProps.children,n),e.child;case 10:return Of(t,e,n);case 9:return i=e.type._context,a=e.pendingProps.children,Ta(e),i=Gt(i),a=a(i),e.flags|=1,Et(t,e,a,n),e.child;case 14:return Cf(t,e,e.type,e.pendingProps,n);case 15:return im(t,e,e.type,e.pendingProps,n);case 19:return mu(t,e,n);case 31:return hb(t,e,n);case 22:return lm(t,e,n,e.pendingProps);case 24:return Ta(e),a=Gt(St),t===null?(i=lc(),i===null&&(i=et,l=ic(),i.pooledCache=l,l.refCount++,l!==null&&(i.pooledCacheLanes|=n),i=l),e.memoizedState={parent:a,cache:i},oc(e),On(e,St,i)):((t.lanes&n)!==0&&(eu(t,e),al(e,null,null,n),nl()),i=t.memoizedState,l=e.memoizedState,i.parent!==a?(i={parent:a,cache:a},e.memoizedState=i,e.lanes===0&&(e.memoizedState=e.updateQueue.baseState=i),On(e,St,a)):(a=l.cache,On(e,St,a),a!==i.cache&&$s(e,[St],n,!0))),Et(t,e,e.pendingProps.children,n),e.child;case 30:return e.stateNode===null&&(e.stateNode={autoName:null,paired:null,clones:null,ref:null}),a=e.pendingProps,a.name!=null&&a.name!=="auto"?e.flags|=t===null?18882560:18874368:H&&yo(e),t!==null&&t.memoizedProps.name!==a.name?e.flags|=4194816:qa(t,e),Et(t,e,a.children,n),e.child;case 29:throw e.pendingProps}throw Error(y(156,e.tag))}function on(t){t.flags|=4}function xs(t,e,n,a,i){var l;if((l=(t.mode&32)!==0)&&(l=n===null?dh(e,a):dh(e,a)&&(a.src!==n.src||a.srcSet!==n.srcSet)),l){if(t.flags|=16777216,(i&335544128)===i)if(t.stateNode.complete)t.flags|=8192;else if(Um())t.flags|=8192;else throw va=Zr,rc}else t.flags&=-16777217}function Uf(t,e){if(e.type!=="stylesheet"||(e.state.loading&4)!==0)t.flags&=-16777217;else if(t.flags|=16777216,!cg(e))if(Um())t.flags|=8192;else throw va=Zr,rc}function ur(t,e){e!==null&&(t.flags|=4),t.flags&16384&&(e=t.tag!==22?Nh():536870912,t.lanes|=e,vi|=e)}function qi(t,e){if(!H)switch(t.tailMode){case"visible":break;case"collapsed":for(var n=t.tail,a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?e||t.tail===null?t.tail=null:t.tail.sibling=null:a.sibling=null;break;default:for(e=t.tail,n=null;e!==null;)e.alternate!==null&&(n=e),e=e.sibling;n===null?t.tail=null:n.sibling=null}}function it(t){var e=t.alternate!==null&&t.alternate.child===t.child,n=0,a=0;if(e)for(var i=t.child;i!==null;)n|=i.lanes|i.childLanes,a|=i.subtreeFlags&1206910976,a|=i.flags&1206910976,i.return=t,i=i.sibling;else for(i=t.child;i!==null;)n|=i.lanes|i.childLanes,a|=i.subtreeFlags,a|=i.flags,i.return=t,i=i.sibling;return t.subtreeFlags|=a,t.childLanes=n,e}function pb(t,e,n){var a=e.pendingProps;switch(ac(e),e.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return it(e),null;case 1:return it(e),null;case 3:return n=e.stateNode,a=null,t!==null&&(a=t.memoizedState.cache),e.memoizedState.cache!==a&&(e.flags|=2048),dn(St),hi(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(t===null||t.child===null)&&(Xa(e)?on(e):t===null||t.memoizedState.isDehydrated&&(e.flags&256)===0||(e.flags|=1024,gs())),it(e),null;case 26:var i=e.type,l=e.memoizedState;return t===null?(on(e),l!==null?(it(e),Uf(e,l)):(it(e),xs(e,i,null,a,n))):l?l!==t.memoizedState?(on(e),it(e),Uf(e,l)):(it(e),e.flags&=-16777217):(t=t.memoizedProps,t!==a&&on(e),it(e),xs(e,i,t,a,n)),null;case 27:if(Hr(e),n=Gn.current,i=e.type,t!==null&&e.stateNode!=null)t.memoizedProps!==a&&on(e);else{if(!a){if(e.stateNode===null)throw Error(y(166));return it(e),e.subtreeFlags&=-33554433,null}t=Ie.current,Xa(e)?uf(e,t):(t=rg(i,a,n),e.stateNode=t,on(e))}return it(e),e.subtreeFlags&=-33554433,null;case 5:if(Hr(e),i=e.type,t!==null&&e.stateNode!=null)t.memoizedProps!==a&&on(e);else{if(!a){if(e.stateNode===null)throw Error(y(166));return it(e),e.subtreeFlags&=-33554433,null}if(l=Ie.current,Xa(e))uf(e,l);else{var r=Tl(Gn.current);switch(l){case 1:l=r.createElementNS("http://www.w3.org/2000/svg",i);break;case 2:l=r.createElementNS("http://www.w3.org/1998/Math/MathML",i);break;default:switch(i){case"svg":l=r.createElementNS("http://www.w3.org/2000/svg",i);break;case"math":l=r.createElementNS("http://www.w3.org/1998/Math/MathML",i);break;case"script":l=r.createElement("div"),l.innerHTML="<script><\/script>",l=l.removeChild(l.firstChild);break;case"select":l=typeof a.is=="string"?r.createElement("select",{is:a.is}):r.createElement("select"),a.multiple?l.multiple=!0:a.size&&(l.size=a.size);break;default:l=typeof a.is=="string"?r.createElement(i,{is:a.is}):r.createElement(i)}}l[Ht]=e,l[oe]=a;t:for(r=e.child;r!==null;){if(r.tag===5||r.tag===6)l.appendChild(r.stateNode);else if(r.tag!==4&&r.tag!==27&&r.child!==null){r.child.return=r,r=r.child;continue}if(r===e)break t;for(;r.sibling===null;){if(r.return===null||r.return===e)break t;r=r.return}r.sibling.return=r.return,r=r.sibling}e.stateNode=l;t:switch(qt(l,i,a),i){case"button":case"input":case"select":case"textarea":a=!!a.autoFocus;break t;case"img":a=!0;break t;default:a=!1}a&&on(e)}}return it(e),e.subtreeFlags&=-33554433,xs(e,e.type,t===null?null:t.memoizedProps,e.pendingProps,n),null;case 6:if(t&&e.stateNode!=null)t.memoizedProps!==a&&on(e);else{if(typeof a!="string"&&e.stateNode===null)throw Error(y(166));if(t=Gn.current,Xa(e)){if(t=e.stateNode,n=e.memoizedProps,a=null,i=Ut,i!==null)switch(i.tag){case 27:case 5:a=i.memoizedProps}t[Ht]=e,t=!!(t.nodeValue===n||a!==null&&a.suppressHydrationWarning===!0||Wm(t.nodeValue,n)),t||Jn(e,!0)}else t=Tl(t).createTextNode(a),t[Ht]=e,e.stateNode=t}return it(e),null;case 31:if(n=e.memoizedState,t===null||t.memoizedState!==null){if(a=Xa(e),n!==null){if(t===null){if(!a)throw Error(y(318));if(t=e.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(y(557));t[Ht]=e}else ya(),(e.flags&128)===0&&(e.memoizedState=null),e.flags|=4;it(e),t=!1}else n=gs(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=n),t=!0;if(!t)return e.flags&256?(fe(e),e):(fe(e),null);if((e.flags&128)!==0)throw Error(y(558))}return it(e),null;case 13:if(a=e.memoizedState,t===null||t.memoizedState!==null&&t.memoizedState.dehydrated!==null){if(i=Xa(e),a!==null&&a.dehydrated!==null){if(t===null){if(!i)throw Error(y(318));if(i=e.memoizedState,i=i!==null?i.dehydrated:null,!i)throw Error(y(317));i[Ht]=e}else ya(),(e.flags&128)===0&&(e.memoizedState=null),e.flags|=4;it(e),i=!1}else i=gs(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=i),i=!0;if(!i)return e.flags&256?(fe(e),e):(fe(e),null)}return fe(e),(e.flags&128)!==0?(e.lanes=n,e):(n=a!==null,t=t!==null&&t.memoizedState!==null,n&&(a=e.child,i=null,a.alternate!==null&&a.alternate.memoizedState!==null&&a.alternate.memoizedState.cachePool!==null&&(i=a.alternate.memoizedState.cachePool.pool),l=null,a.memoizedState!==null&&a.memoizedState.cachePool!==null&&(l=a.memoizedState.cachePool.pool),l!==i&&(a.flags|=2048)),n!==t&&n&&(e.child.flags|=8192),ur(e,e.updateQueue),it(e),null);case 4:return hi(),t===null&&Bc(e.stateNode.containerInfo),e.flags|=67108864,it(e),null;case 10:return dn(e.type),it(e),null;case 19:if(uc(e),a=e.memoizedState,a===null)return it(e),null;if(i=(e.flags&128)!==0,l=a.rendering,l===null)if(i)qi(a,!1);else{if(vt!==0||t!==null&&(t.flags&128)!==0)for(t=e.child;t!==null;){if(l=Wr(t),l!==null){for(e.flags|=128,qi(a,!1),t=l.updateQueue,e.updateQueue=t,ur(e,t),e.subtreeFlags=0,t=n,n=e.child;n!==null;)u0(n,t),n=n.sibling;return vl(e,Yt.current&1|2),H&&sn(e,a.treeForkCount),e.child}t=t.sibling}a.tail!==null&&ge()>io&&(e.flags|=128,i=!0,qi(a,!1),e.lanes=4194304)}else{if(!i)if(t=Wr(l),t!==null){if(e.flags|=128,i=!0,t=t.updateQueue,e.updateQueue=t,ur(e,t),qi(a,!0),a.tail===null&&a.tailMode!=="collapsed"&&a.tailMode!=="visible"&&!l.alternate&&!H)return it(e),null}else 2*ge()-a.renderingStartTime>io&&n!==536870912&&(e.flags|=128,i=!0,qi(a,!1),e.lanes=4194304);a.isBackwards?(l.sibling=e.child,e.child=l):(t=a.last,t!==null?t.sibling=l:e.child=l,a.last=l)}if(a.tail!==null){t=a.tail;t:{for(n=t;n!==null;){if(n.alternate!==null){n=!1;break t}n=n.sibling}n=!0}return a.rendering=t,a.tail=t.sibling,a.renderingStartTime=ge(),t.sibling=null,l=Yt.current,l=i?l&1|2:l&1,a.tailMode==="visible"||a.tailMode==="collapsed"||!n||H?vl(e,l):(n=l,rt(Vt,e),rt(Yt,n),Ft===null&&(Ft=e)),H&&sn(e,a.treeForkCount),t}return it(e),null;case 22:case 23:return fe(e),sc(),a=e.memoizedState!==null,t!==null?t.memoizedState!==null!==a&&(e.flags|=8192):a&&(e.flags|=8192),a?(n&536870912)!==0&&(e.flags&128)===0&&(it(e),e.subtreeFlags&6&&(e.flags|=8192)):it(e),n=e.updateQueue,n!==null&&ur(e,n.retryQueue),n=null,t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(n=t.memoizedState.cachePool.pool),a=null,e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(a=e.memoizedState.cachePool.pool),a!==n&&(e.flags|=2048),t!==null&&Xt(pa),null;case 24:return n=null,t!==null&&(n=t.memoizedState.cache),e.memoizedState.cache!==n&&(e.flags|=2048),dn(St),it(e),null;case 25:return null;case 30:return e.flags|=33554432,it(e),null}throw Error(y(156,e.tag))}function vb(t,e){switch(ac(e),e.tag){case 1:return t=e.flags,t&65536?(e.flags=t&-65537|128,e):null;case 3:return dn(St),hi(),t=e.flags,(t&65536)!==0&&(t&128)===0?(e.flags=t&-65537|128,e):null;case 26:case 27:case 5:return Hr(e),null;case 31:if(e.memoizedState!==null){if(fe(e),e.alternate===null)throw Error(y(340));ya()}return t=e.flags,t&65536?(e.flags=t&-65537|128,e):null;case 13:if(fe(e),t=e.memoizedState,t!==null&&t.dehydrated!==null){if(e.alternate===null)throw Error(y(340));ya()}return t=e.flags,t&65536?(e.flags=t&-65537|128,e):null;case 19:return uc(e),t=e.flags,t&65536?(e.flags=t&-65537|128,t=e.memoizedState,t!==null&&(t.rendering=null,t.tail=null),e.flags|=4,e):null;case 4:return hi(),null;case 10:return dn(e.type),null;case 22:case 23:return fe(e),sc(),t!==null&&Xt(pa),t=e.flags,t&65536?(e.flags=t&-65537|128,e):null;case 24:return dn(St),null;case 25:return null;default:return null}}function sm(t,e){switch(ac(e),e.tag){case 3:dn(St),hi();break;case 26:case 27:case 5:Hr(e);break;case 4:hi();break;case 31:e.memoizedState!==null&&fe(e);break;case 13:fe(e);break;case 19:uc(e);break;case 10:dn(e.type);break;case 22:case 23:fe(e),sc(),t!==null&&Xt(pa);break;case 24:dn(St)}}function Dl(t,e){try{var n=e.updateQueue,a=n!==null?n.lastEffect:null;if(a!==null){var i=a.next;n=i;do{if((n.tag&t)===t){a=void 0;var l=n.create,r=n.inst;a=l(),r.destroy=a}n=n.next}while(n!==i)}}catch(o){$(e,e.return,o)}}function In(t,e,n){try{var a=e.updateQueue,i=a!==null?a.lastEffect:null;if(i!==null){var l=i.next;a=l;do{if((a.tag&t)===t){var r=a.inst,o=r.destroy;if(o!==void 0){r.destroy=void 0,i=e;var s=n,c=o;try{c()}catch(m){$(i,s,m)}}}a=a.next}while(a!==l)}}catch(m){$(e,e.return,m)}}function um(t){var e=t.updateQueue;if(e!==null){var n=t.stateNode;try{y0(e,n)}catch(a){$(t,t.return,a)}}}function cm(t,e,n){n.props=Ea(t.type,t.memoizedProps),n.state=t.memoizedState;try{n.componentWillUnmount()}catch(a){$(t,e,a)}}function Ze(t,e){try{var n=t.ref;if(n!==null){switch(t.tag){case 26:case 27:case 5:var a=t.stateNode;break;case 30:var i=t.stateNode,l=hn(t.memoizedProps,i);(i.ref===null||i.ref.name!==l)&&(i.ref=tg(l)),a=i.ref;break;case 7:if(t.stateNode===null){var r=new xe(t);re(t.child,!1,l1,r,void 0,void 0),t.stateNode=r}a=t.stateNode;break;default:a=t.stateNode}typeof n=="function"?t.refCleanup=n(a):n.current=a}}catch(o){$(t,e,o)}}function Lt(t,e){var n=t.ref,a=t.refCleanup;if(n!==null)if(typeof a=="function")try{a()}catch(i){$(t,e,i)}finally{t.refCleanup=null,t=t.alternate,t!=null&&(t.refCleanup=null)}else if(typeof n=="function")try{n(null)}catch(i){$(t,e,i)}else n.current=null}function $r(t,e){if((t.tag===5||t.tag===27||t.tag===6)&&t.alternate===null&&e!==null)for(var n=0;n<e.length;n++)ig(t.stateNode,e[n])}function Lf(t){for(var e=t.return;e!==null&&(Ac(e)&&ig(t.stateNode,e.stateNode),!Ec(e));)e=e.return}function rl(t){for(var e=t.return;e!==null&&(Ac(e)&&r1(t.stateNode,e.stateNode),!Ec(e));)e=e.return}function Ec(t){return t.tag===5||t.tag===3||t.tag===27}function Ac(t){return t&&t.tag===7&&t.stateNode!==null}function gu(t){var e=t.type,n=t.memoizedProps,a=t.stateNode;try{t:switch(e){case"button":case"input":case"select":case"textarea":n.autoFocus&&a.focus();break t;case"img":n.src?a.src=n.src:n.srcSet&&(a.srcset=n.srcSet)}}catch(i){$(t,t.return,i)}}function Ts(t,e,n){try{var a=t.stateNode;Yb(a,t.type,n,e),a[oe]=e}catch(i){$(t,t.return,i)}}function dm(t){return t.tag===5||t.tag===3||t.tag===26||t.tag===27&&ea(t.type)||t.tag===4}function Ss(t){t:for(;;){for(;t.sibling===null;){if(t.return===null||dm(t.return))return null;t=t.return}for(t.sibling.return=t.return,t=t.sibling;t.tag!==5&&t.tag!==6&&t.tag!==18;){if(t.tag===27&&ea(t.type)||t.flags&2||t.child===null||t.tag===4)continue t;t.child.return=t,t=t.child}if(!(t.flags&2))return t.stateNode}}function pu(t,e,n,a){var i=t.tag;if(i===5||i===6)i=t.stateNode,e?(n.nodeType===9?n.body:n.nodeName==="HTML"?n.ownerDocument.body:n).insertBefore(i,e):(e=n.nodeType===9?n.body:n.nodeName==="HTML"?n.ownerDocument.body:n,e.appendChild(i),n=n._reactRootContainer,n!=null||e.onclick!==null||(e.onclick=Ke)),$r(t,a),Z=!0;else if(i!==4&&(i===27&&($r(t,a),a=null,ea(t.type)&&(n=t.stateNode,e=null)),t=t.child,t!==null))for(pu(t,e,n,a),t=t.sibling;t!==null;)pu(t,e,n,a),t=t.sibling}function to(t,e,n,a){var i=t.tag;if(i===5||i===6)i=t.stateNode,e?n.insertBefore(i,e):n.appendChild(i),$r(t,a),Z=!0;else if(i!==4&&(i===27&&($r(t,a),a=null,ea(t.type)&&(n=t.stateNode)),t=t.child,t!==null))for(to(t,e,n,a),t=t.sibling;t!==null;)to(t,e,n,a),t=t.sibling}function fm(t){var e=t.stateNode,n=t.memoizedProps;try{for(var a=t.type,i=e.attributes;i.length;)e.removeAttributeNode(i[0]);qt(e,a,n),e[Ht]=t,e[oe]=n}catch(l){$(t,t.return,l)}}var eo=!1,he=null;function Hf(t){(t.tag===30||(t.subtreeFlags&33554432)!==0)&&(eo=!0)}var Fe=null;function Gf(){var t=Fe;return Fe=null,t}var ae=0;function ki(t,e,n,a,i){return ae=0,hm(t.child,e,n,a,i)}function hm(t,e,n,a,i){for(var l=!1;t!==null;){if(t.tag===5){var r=t.stateNode;if(a!==null){var o=Uu(r);a.push(o),o.view&&(l=!0)}else l||Uu(r).view&&(l=!0);eo=!0,Pm(r,ae===0?e:e+"_"+ae,n),ae++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&i||hm(t.child,e,n,a,i)&&(l=!0));t=t.sibling}return l}function tn(t,e){for(;t!==null;)t.tag===5?Im(t.stateNode,t.memoizedProps):(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&e||tn(t.child,e)),t=t.sibling}function Cr(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if((t.tag!==22||t.memoizedState===null)&&(Cr(t),t.tag===30&&(t.flags&18874368)!==0&&t.stateNode.paired)){var e=t.memoizedProps;if(e.name==null||e.name==="auto")throw Error(y(544));var n=e.name;e=yn(e.default,e.share),e!=="none"&&(ki(t,n,e,null,!1)||tn(t.child,!1))}t=t.sibling}}function vu(t,e){if(t.tag===30){var n=t.stateNode,a=t.memoizedProps,i=hn(a,n),l=yn(a.default,n.paired?a.share:a.enter);l!=="none"?ki(t,i,l,null,!1)?(Cr(t),n.paired||e||bi(t,a.onEnter)):tn(t.child,!1):Cr(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)vu(t,e),t=t.sibling;else Cr(t)}function bu(t){if(he!==null&&he.size!==0){var e=he;if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var n=t.memoizedProps,a=n.name;if(a!=null&&a!=="auto"){var i=e.get(a);if(i!==void 0){var l=yn(n.default,n.share);if(l!=="none"&&(ki(t,a,l,null,!1)?(l=t.stateNode,i.paired=l,l.paired=i,bi(t,n.onShare)):tn(t.child,!1)),e.delete(a),e.size===0)break}}}bu(t)}t=t.sibling}}}function yu(t){if(t.tag===30){var e=t.memoizedProps,n=hn(e,t.stateNode),a=he!==null?he.get(n):void 0,i=yn(e.default,a!==void 0?e.share:e.exit);i!=="none"&&(ki(t,n,i,null,!1)?a!==void 0?(i=t.stateNode,a.paired=i,i.paired=a,he.delete(n),bi(t,e.onShare)):bi(t,e.onExit):tn(t.child,!1)),he!==null&&bu(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)yu(t),t=t.sibling;else he!==null&&bu(t)}function mm(t){for(t=t.child;t!==null;){if(t.tag===30){var e=t.memoizedProps,n=hn(e,t.stateNode);e=yn(e.default,e.update),t.flags&=-5,e!=="none"&&ki(t,n,e,t.memoizedState=[],!1)}else(t.subtreeFlags&33554432)!==0&&mm(t);t=t.sibling}}function xu(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var e=t.stateNode;e.paired!==null&&(e.paired=null,tn(t.child,!1))}xu(t)}t=t.sibling}}function Mr(t){if(t.tag===30)t.stateNode.paired=null,tn(t.child,!1),xu(t);else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)Mr(t),t=t.sibling;else xu(t)}function gm(t){for(t=t.child;t!==null;)t.tag===30?tn(t.child,!1):(t.subtreeFlags&33554432)!==0&&gm(t),t=t.sibling}function Cc(t,e,n,a,i,l,r){for(var o=!1;e!==null;){if(e.tag===5){var s=e.stateNode;if(l!==null&&ae<l.length){var c=l[ae],m=Uu(s);(c.view||m.view)&&(o=!0);var p;if(p=(t.flags&4)===0)if(m.clip)p=!0;else{p=c.rect;var d=m.rect;p=p.y!==d.y||p.x!==d.x||p.height!==d.height||p.width!==d.width}p&&(t.flags|=4),m.abs?m=!c.abs:(c=c.rect,m=m.rect,m=c.height!==m.height||c.width!==m.width),m&&(t.flags|=32)}else t.flags|=32;(t.flags&4)!==0&&Pm(s,ae===0?n:n+"_"+ae,i),o&&(t.flags&4)!==0||(Fe===null&&(Fe=[]),Fe.push(s,ae===0?a:a+"_"+ae,e.memoizedProps)),ae++}else(e.tag!==22||e.memoizedState===null)&&(e.tag===30&&r?t.flags|=e.flags&32:Cc(t,e.child,n,a,i,l,r)&&(o=!0));e=e.sibling}return o}function pm(t,e){for(t=t.child;t!==null;){if(t.tag===30){var n=t.memoizedProps,a=t.stateNode,i=hn(n,a),l=yn(n.default,n.update);if(e){a=a.clones;var r=a===null?null:a.map(Fb)}else r=t.memoizedState,t.memoizedState=null;a=t;var o=t.child;ae=0,i=Cc(a,o,i,i,l,r,!1),(t.flags&4)!==0&&i&&(e||bi(t,n.onUpdate))}else(t.subtreeFlags&33554432)!==0&&pm(t,e);t=t.sibling}}var Bt=!1,J=!1,Ve=!1,ws=!1,Xf=typeof WeakSet=="function"?WeakSet:Set,Dt=null,je=!1,Ji=!1,no=!1,Tu=!1;function bb(t,e,n){if(t=t.containerInfo,Bu=_i,t=e0(t),$u(t)){if("selectionStart"in t)var a={start:t.selectionStart,end:t.selectionEnd};else t:{a=(a=t.ownerDocument)&&a.defaultView||window;var i=a.getSelection&&a.getSelection();if(i&&i.rangeCount!==0){a=i.anchorNode;var l=i.anchorOffset,r=i.focusNode;i=i.focusOffset;try{a.nodeType,r.nodeType}catch{a=null;break t}var o=0,s=-1,c=-1,m=0,p=0,d=t,h=null;e:for(;;){for(var x;d!==a||l!==0&&d.nodeType!==3||(s=o+l),d!==r||i!==0&&d.nodeType!==3||(c=o+i),d.nodeType===3&&(o+=d.nodeValue.length),(x=d.firstChild)!==null;)h=d,d=x;for(;;){if(d===t)break e;if(h===a&&++m===l&&(s=o),h===r&&++p===i&&(c=o),(x=d.nextSibling)!==null)break;d=h,h=d.parentNode}d=x}a=s===-1||c===-1?null:{start:s,end:c}}else a=null}a=a||{start:0,end:0}}else a=null;for(Du={focusedElem:t,selectionRange:a},_i=!1,n=(n&335544064)===n,Dt=e,e=n?9270:1024;Dt!==null;){if(t=Dt,n&&(a=t.deletions,a!==null))for(l=0;l<a.length;l++)n&&yu(a[l]);if(t.alternate===null&&(t.flags&2)!==0)n&&Hf(t),cr(n);else{if(t.tag===22){if(a=t.alternate,t.memoizedState!==null){a!==null&&a.memoizedState===null&&n&&yu(a),cr(n);continue}else if(a!==null&&a.memoizedState!==null){n&&Hf(t),cr(n);continue}}a=t.child,(t.subtreeFlags&e)!==0&&a!==null?(a.return=t,Dt=a):(n&&mm(t),cr(n))}}he=null}function cr(t){for(;Dt!==null;){var e=Dt,n=t,a=e.alternate,i=e.flags;switch(e.tag){case 0:case 11:case 15:break;case 1:if((i&1024)!==0&&a!==null){n=void 0,i=a.memoizedProps,a=a.memoizedState;var l=e.stateNode;try{var r=Ea(e.type,i);n=l.getSnapshotBeforeUpdate(r,a),l.__reactInternalSnapshotBeforeUpdate=n}catch(o){$(e,e.return,o)}}break;case 3:if((i&1024)!==0){if(a=e.stateNode.containerInfo,n=a.nodeType,n===9)Lu(a);else if(n===1)switch(a.nodeName){case"HEAD":case"HTML":case"BODY":Lu(a);break;default:a.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:n&&a!==null&&(n=hn(a.memoizedProps,a.stateNode),i=e.memoizedProps,i=yn(i.default,i.update),i!=="none"&&ki(a,n,i,a.memoizedState=[],!0));break;default:if((i&1024)!==0)throw Error(y(163))}if(a=e.sibling,a!==null){a.return=e.return,Dt=a;break}Dt=e.return}}function vm(t,e,n){var a=n.flags;switch(n.tag){case 0:case 11:case 15:Qe(t,n),a&4&&Dl(5,n);break;case 1:if(Qe(t,n),a&4)if(t=n.stateNode,e===null)try{t.componentDidMount()}catch(r){$(n,n.return,r)}else{var i=Ea(n.type,e.memoizedProps);e=e.memoizedState;try{t.componentDidUpdate(i,e,t.__reactInternalSnapshotBeforeUpdate)}catch(r){$(n,n.return,r)}}a&64&&um(n),a&512&&Ze(n,n.return);break;case 3:if(Qe(t,n),a&64&&(t=n.updateQueue,t!==null)){if(e=null,n.child!==null)switch(n.child.tag){case 27:case 5:e=n.child.stateNode;break;case 1:e=n.child.stateNode}try{y0(t,e)}catch(r){$(n,n.return,r)}}break;case 27:e===null&&a&4&&fm(n);case 26:case 5:Qe(t,n),e===null&&a&4&&gu(n),a&512&&Ze(n,n.return);break;case 12:Qe(t,n);break;case 31:Qe(t,n),a&4&&Tm(t,n);break;case 13:Qe(t,n),a&4&&Sm(t,n),a&64&&(t=n.memoizedState,t!==null&&(t=t.dehydrated,t!==null&&(n=zb.bind(null,n),u1(t,n))));break;case 22:if(a=n.memoizedState!==null||Bt,!a){var l=e!==null&&e.memoizedState!==null||J;e=Bt,i=J,Bt=a,(J=l)&&!i?(a=2,(n.subtreeFlags&8772)!==0&&(a|=1),Oe(t,n,a)):Qe(t,n),Bt=e,J=i}break;case 30:Qe(t,n),a&512&&Ze(n,n.return);break;case 7:a&512&&Ze(n,n.return);default:Qe(t,n)}}function Su(t,e){for(t=t.child;t!==null;)bm(t,e),t=t.sibling}function bm(t,e){switch(t.tag){case 5:case 26:try{var n=t.stateNode;if(e){var a=n.style;typeof a.setProperty=="function"?a.setProperty("display","none","important"):a.display="none"}else{var i=t.stateNode,l=t.memoizedProps.style,r=l!=null&&l.hasOwnProperty("display")?l.display:null;i.style.display=r==null||typeof r=="boolean"?"":(""+r).trim()}}catch(s){$(t,t.return,s)}wu(t,e);break;case 6:try{t.stateNode.nodeValue=e?"":t.memoizedProps,Z=!0}catch(s){$(t,t.return,s)}break;case 18:try{var o=t.stateNode;e?nh(o,!0):nh(t.stateNode,!1)}catch(s){$(t,t.return,s)}break;case 22:case 23:t.memoizedState===null&&Su(t,e);break;default:Su(t,e)}}function wu(t,e){if(t.subtreeFlags&67108864)for(t=t.child;t!==null;){t:{var n=t,a=e;switch(n.tag){case 4:bm(n,a);break t;case 22:n.memoizedState===null&&wu(n,a);break t;default:wu(n,a)}}t=t.sibling}}function ym(t){var e=t.alternate;e!==null&&(t.alternate=null,ym(e)),t.child=null,t.deletions=null,t.sibling=null,t.tag===5&&(e=t.stateNode,e!==null&&ho(e)),t.stateNode=null,t.return=null,t.dependencies=null,t.memoizedProps=null,t.memoizedState=null,t.pendingProps=null,t.stateNode=null,t.updateQueue=null}var ft=null,ee=!1;function De(t,e,n){for(n=n.child;n!==null;)xm(t,e,n),n=n.sibling}function xm(t,e,n){if(pe&&typeof pe.onCommitFiberUnmount=="function")try{pe.onCommitFiberUnmount(Cl,n)}catch{}switch(n.tag){case 26:J||Lt(n,e),De(t,e,n),n.memoizedState?n.memoizedState.count--:n.stateNode&&!J&&(n=n.stateNode,n.parentNode.removeChild(n));break;case 27:J||Lt(n,e),rl(n);var a=ft,i=ee;ea(n.type)&&(ft=n.stateNode,ee=!1),De(t,e,n),og(n.stateNode,n.type,n.memoizedProps),ft=a,ee=i;break;case 5:J||Lt(n,e),rl(n);case 6:if(n.tag===6&&rl(n),a=ft,i=ee,ft=null,De(t,e,n),ft=a,ee=i,ft!==null)if(ee)try{(ft.nodeType===9?ft.body:ft.nodeName==="HTML"?ft.ownerDocument.body:ft).removeChild(n.stateNode),Z=!0}catch(l){$(n,e,l)}else try{ft.removeChild(n.stateNode),Z=!0}catch(l){$(n,e,l)}break;case 18:ft!==null&&(ee?(t=ft,eh(t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,n.stateNode),Ei(t)):eh(ft,n.stateNode));break;case 4:a=ft,i=ee,ft=n.stateNode.containerInfo,ee=!0,De(t,e,n),ft=a,ee=i;break;case 0:case 11:case 14:case 15:In(2,n,e),J||In(4,n,e),De(t,e,n);break;case 1:J||(Lt(n,e),a=n.stateNode,typeof a.componentWillUnmount=="function"&&cm(n,e,a)),De(t,e,n);break;case 21:De(t,e,n);break;case 22:J=(a=J)||n.memoizedState!==null,De(t,e,n),J=a;break;case 30:Lt(n,e),De(t,e,n);break;case 7:J||Lt(n,e),De(t,e,n);break;default:De(t,e,n)}}function Tm(t,e){if(e.memoizedState===null&&(t=e.alternate,t!==null&&(t=t.memoizedState,t!==null))){t=t.dehydrated;try{Ei(t)}catch(n){$(e,e.return,n)}}}function Sm(t,e){if(e.memoizedState===null&&(t=e.alternate,t!==null&&(t=t.memoizedState,t!==null&&(t=t.dehydrated,t!==null))))try{Ei(t)}catch(n){$(e,e.return,n)}}function yb(t){switch(t.tag){case 31:case 13:case 19:var e=t.stateNode;return e===null&&(e=t.stateNode=new Xf),e;case 22:return t=t.stateNode,e=t._retryCache,e===null&&(e=t._retryCache=new Xf),e;default:throw Error(y(435,t.tag))}}function dr(t,e){var n=yb(t);e.forEach(function(a){if(!n.has(a)){n.add(a);var i=Rb.bind(null,t,a);a.then(i,i)}})}function Jt(t,e,n){var a=e.deletions;if(a!==null)for(var i=0;i<a.length;i++){var l=a[i],r=t,o=e,s=o;t:for(;s!==null;){switch(s.tag){case 27:if(ea(s.type)){ft=s.stateNode,ee=!1;break t}break;case 5:ft=s.stateNode,ee=!1;break t;case 3:case 4:ft=s.stateNode.containerInfo,ee=!0;break t}s=s.return}if(ft===null)throw Error(y(160));xm(r,o,l),ft=null,ee=!1,r=l.alternate,r!==null&&(r.return=null),l.return=null}if(e.subtreeFlags&13886)for(e=e.child;e!==null;)wm(e,t,n),e=e.sibling}var Ue=null;function wm(t,e,n){var a=t.alternate,i=t.flags;switch(t.tag){case 0:case 11:case 14:case 15:if(i&4&&(a=t.updateQueue,a=a!==null?a.events:null,a!==null))for(var l=0;l<a.length;l++){var r=a[l];r.ref.impl=r.nextImpl}Jt(e,t,n),Pt(t),i&4&&(In(3,t,t.return),Dl(3,t),In(5,t,t.return));break;case 1:Jt(e,t,n),Pt(t),i&512&&(J||a===null||Lt(a,a.return)),i&64&&Bt&&(t=t.updateQueue,t!==null&&(e=t.callbacks,e!==null&&(n=t.shared.hiddenCallbacks,t.shared.hiddenCallbacks=n===null?e:n.concat(e))));break;case 26:if(l=Ue,Jt(e,t,n),Pt(t),i&512&&(J||a===null||Lt(a,a.return)),i&4)if(i=a!==null?a.memoizedState:null,n=t.memoizedState,a===null)if(n===null)if(t.stateNode===null)if(Bt)t.stateNode=Jm(t.type,t.memoizedProps,e.containerInfo,t);else{t:{e=t.type,n=t.memoizedProps,i=l.ownerDocument||l;e:switch(e){case"title":a=i.getElementsByTagName("title")[0],(!a||a[zl]||a[Ht]||a.namespaceURI==="http://www.w3.org/2000/svg"||a.hasAttribute("itemprop"))&&(a=i.createElement(e),i.head.insertBefore(a,i.querySelector("head > title"))),qt(a,e,n),a[Ht]=t,Ot(a),e=a;break t;case"link":if(l=ch("link","href",i).get(e+(n.href||""))){for(r=0;r<l.length;r++)if(a=l[r],a.getAttribute("href")===(n.href==null||n.href===""?null:n.href)&&a.getAttribute("rel")===(n.rel==null?null:n.rel)&&a.getAttribute("title")===(n.title==null?null:n.title)&&a.getAttribute("crossorigin")===(n.crossOrigin==null?null:n.crossOrigin)){l.splice(r,1);break e}}a=i.createElement(e),qt(a,e,n),i.head.appendChild(a);break;case"meta":if(l=ch("meta","content",i).get(e+(n.content||""))){for(r=0;r<l.length;r++)if(a=l[r],a.getAttribute("content")===(n.content==null?null:""+n.content)&&a.getAttribute("name")===(n.name==null?null:n.name)&&a.getAttribute("property")===(n.property==null?null:n.property)&&a.getAttribute("http-equiv")===(n.httpEquiv==null?null:n.httpEquiv)&&a.getAttribute("charset")===(n.charSet==null?null:n.charSet)){l.splice(r,1);break e}}a=i.createElement(e),qt(a,e,n),i.head.appendChild(a);break;default:throw Error(y(468,e))}a[Ht]=t,Ot(a),e=a}t.stateNode=e}else Bt||Xu(l,t.type,t.stateNode);else t.stateNode=uh(l,n,t.memoizedProps);else i!==n?(i===null?(e=a.stateNode,e===null||J||e.parentNode.removeChild(e)):i.count--,n===null?Bt||Xu(l,t.type,t.stateNode):uh(l,n,t.memoizedProps)):n===null&&t.stateNode!==null&&Ts(t,t.memoizedProps,a.memoizedProps);break;case 27:Jt(e,t,n),Pt(t),i&512&&(J||a===null||Lt(a,a.return)),a!==null&&i&4&&Ts(t,t.memoizedProps,a.memoizedProps);break;case 5:if(l=Ve,Ve=!1,Jt(e,t,n),Ve=l,Pt(t),i&512&&(J||a===null||Lt(a,a.return)),t.flags&32){e=t.stateNode;try{gi(e,""),Z=!0}catch(m){$(t,t.return,m)}}i&4&&t.stateNode!=null&&(e=t.memoizedProps,Ts(t,e,a!==null?a.memoizedProps:e)),i&1024&&(ws=!0);break;case 6:if(Jt(e,t,n),Pt(t),i&4){if(t.stateNode===null)throw Error(y(162));e=t.memoizedProps,n=t.stateNode;try{n.nodeValue=e,Z=!0}catch(m){$(t,t.return,m)}}break;case 3:if(Z=!1,Nr=null,l=Ue,Ue=Sl(e.containerInfo),Jt(e,t,n),Ue=l,Pt(t),i&4&&a!==null&&a.memoizedState.isDehydrated)try{Ei(e.containerInfo)}catch(m){$(t,t.return,m)}ws&&(ws=!1,_m(t)),Z=!1;break;case 4:i=Ve,Ve=Bt,a=Qd(),l=Ue,Ue=Sl(t.stateNode.containerInfo),Jt(e,t,n),Pt(t),Ue=l,Z&&Ji&&(no=!0),Z=a,Ve=i;break;case 12:Jt(e,t,n),Pt(t);break;case 31:Jt(e,t,n),Pt(t),i&4&&(e=t.updateQueue,e!==null&&(t.updateQueue=null,dr(t,e)));break;case 13:Jt(e,t,n),Pt(t),t.child.flags&8192&&t.memoizedState!==null!=(a!==null&&a.memoizedState!==null)&&(Ao=ge()),i&4&&(e=t.updateQueue,e!==null&&(t.updateQueue=null,dr(t,e)));break;case 22:l=t.memoizedState!==null,r=a!==null&&a.memoizedState!==null;var o=Bt,s=J,c=Ve;Bt=o||l,Ve=c||l,J=s||r,Jt(e,t,n),J=s,Ve=c,Bt=o,Pt(t),i&8192&&(e=t.stateNode,e._visibility=l?e._visibility&-2:e._visibility|1,!l||a===null||r||Bt||J||(e=r||J,n=Bt,a=J,Bt=l||Bt,J=e,kn(t,2),Bt=n,J=a),!l&&Ve||Su(t,l)),i&4&&(e=t.updateQueue,e!==null&&(n=e.retryQueue,n!==null&&(e.retryQueue=null,dr(t,n))));break;case 19:Jt(e,t,n),Pt(t),i&4&&(e=t.updateQueue,e!==null&&(t.updateQueue=null,dr(t,e)));break;case 30:i&512&&(J||a===null||Lt(a,a.return)),i=Qd(),l=Ji,r=(n&335544064)===n,o=t.memoizedProps,Ji=r&&yn(o.default,o.update)!=="none",Jt(e,t,n),Pt(t),r&&a!==null&&Z&&(t.flags|=4),Ji=l,Z=i;break;case 21:break;case 7:i&512&&(J||a===null||Lt(a,a.return)),a&&a.stateNode!==null&&(a.stateNode._fragmentFiber=t);default:Jt(e,t,n),Pt(t)}}function Pt(t){var e=t.flags;if(e&2){try{for(var n,a=t.return;a!==null;){if(dm(a)){n=a;break}a=a.return}a=null;for(var i=t.return;i!==null;){if(Ac(i)){var l=i.stateNode;a===null?a=[l]:a.push(l)}if(Ec(i))break;i=i.return}var r=a;if(n==null)throw Error(y(160));switch(n.tag){case 27:var o=n.stateNode,s=Ss(t);to(t,s,o,r);break;case 5:var c=n.stateNode;n.flags&32&&(gi(c,""),n.flags&=-33);var m=Ss(t);to(t,m,c,r);break;case 3:case 4:var p=n.stateNode.containerInfo,d=Ss(t);pu(t,d,p,r);break;default:throw Error(y(161))}}catch(h){$(t,t.return,h)}t.flags&=-3}e&4096&&(t.flags&=-4097)}function _m(t){if(t.subtreeFlags&1024)for(t=t.child;t!==null;){var e=t;_m(e),e.tag===5&&e.flags&1024&&(e=e.stateNode,_i=!0,e.reset(),_i=!1),t=t.sibling}}function Ya(t,e){if(e.subtreeFlags&9270)for(e=e.child;e!==null;)Em(e,t),e=e.sibling;else pm(e,!1)}function Em(t,e){var n=t.alternate;if(n===null)vu(t,!1);else switch(t.tag){case 3:if(Tu=je=!1,Gf(),Ya(e,t),!je&&!no){if(t=Fe,t!==null)for(var a=0;a<t.length;a+=3){n=t[a];var i=t[a+1];Im(n,t[a+2]),n=n.ownerDocument.documentElement,n!==null&&n.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+i+")"})}t=e.containerInfo,t=t.nodeType===9?t.documentElement:t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName===""&&(t.style.viewTransitionName="none",t.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),t.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),Tu=!0}Fe=null;break;case 5:Ya(e,t);break;case 4:a=je,je=!1,Ya(e,t),je&&(no=!0),je=a;break;case 22:t.memoizedState===null&&(n.memoizedState!==null?vu(t,!1):Ya(e,t));break;case 30:a=je,i=Gf(),je=!1,Ya(e,t),je&&(t.flags|=4);var l=t.memoizedProps,r=t.stateNode;e=hn(l,r),r=hn(n.memoizedProps,r);var o=yn(l.default,l.update);o==="none"?e=!1:(l=n.memoizedState,n.memoizedState=null,n=t.child,ae=0,e=Cc(t,n,e,r,o,l,!0),ae!==(l===null?0:l.length)&&(t.flags|=32)),(t.flags&4)!==0&&e?(bi(t,t.memoizedProps.onUpdate),Fe=i):i!==null&&(i.push.apply(i,Fe),Fe=i),je=(t.flags&32)!==0?!0:a;break;default:Ya(e,t)}}function Qe(t,e){if(e.subtreeFlags&8772)for(e=e.child;e!==null;)vm(t,e.alternate,e),e=e.sibling}function kn(t,e){for(t=t.child;t!==null;){var n=t,a=e;switch(n.tag){case 0:case 11:case 14:case 15:In(4,n,n.return),kn(n,a);break;case 1:Lt(n,n.return);var i=n.stateNode;typeof i.componentWillUnmount=="function"&&cm(n,n.return,i),kn(n,a);break;case 27:(a&2)!==0&&og(n.stateNode,n.type,n.memoizedProps);case 5:Lt(n,n.return),n.tag!==5&&n.tag!==27||rl(n),kn(n,a);break;case 6:rl(n);break;case 26:Lt(n,n.return),i=n.stateNode,n.memoizedState!==null||i===null||J||i.parentNode.removeChild(i),kn(n,a);break;case 22:n.memoizedState===null&&kn(n,a);break;case 30:Lt(n,n.return),kn(n,a);break;case 7:Lt(n,n.return);default:kn(n,a)}t=t.sibling}}function Oe(t,e,n){for(n=(e.subtreeFlags&8772)!==0?n:n&-2,e=e.child;e!==null;){var a=e.alternate,i=t,l=e,r=l.flags,o=(n&1)!==0;switch(l.tag){case 0:case 11:case 15:Oe(i,l,n),Dl(4,l);break;case 1:if(Oe(i,l,n),a=l,i=a.stateNode,typeof i.componentDidMount=="function")try{i.componentDidMount()}catch(m){$(a,a.return,m)}if(a=l,i=a.updateQueue,i!==null){var s=a.stateNode;try{var c=i.shared.hiddenCallbacks;if(c!==null)for(i.shared.hiddenCallbacks=null,i=0;i<c.length;i++)b0(c[i],s)}catch(m){$(a,a.return,m)}}o&&r&64&&um(l),Ze(l,l.return);break;case 27:(n&2)!==0&&fm(l);case 5:l.tag!==5&&l.tag!==27||Lf(l),Oe(i,l,n),o&&a===null&&r&4&&gu(l),Ze(l,l.return);break;case 6:Lf(l);break;case 26:s=l.stateNode,l.memoizedState!==null||s===null||Bt||Xu(Sl(s.ownerDocument),l.type,s),Oe(i,l,n),o&&a===null&&r&4&&gu(l),Ze(l,l.return);break;case 12:Oe(i,l,n);break;case 31:Oe(i,l,n),o&&r&4&&Tm(i,l);break;case 13:Oe(i,l,n),o&&r&4&&Sm(i,l);break;case 22:l.memoizedState===null&&Oe(i,l,n),Ze(l,l.return);break;case 30:Oe(i,l,n),Ze(l,l.return);break;case 7:Ze(l,l.return);default:Oe(i,l,n)}e=e.sibling}}function Mc(t,e){var n=null;t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(n=t.memoizedState.cachePool.pool),t=null,e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(t=e.memoizedState.cachePool.pool),t!==n&&(t!=null&&t.refCount++,n!=null&&Nl(n))}function kc(t,e){t=null,e.alternate!==null&&(t=e.alternate.memoizedState.cache),e=e.memoizedState.cache,e!==t&&(e.refCount++,t!=null&&Nl(t))}function Se(t,e,n,a){var i=(n&335544064)===n;if(e.subtreeFlags&(i?10262:10256))for(e=e.child;e!==null;)Am(t,e,n,a),e=e.sibling;else i&&gm(e)}function Am(t,e,n,a){var i=(n&335544064)===n;i&&e.alternate===null&&e.return!==null&&e.return.alternate!==null&&Mr(e);var l=e.flags;switch(e.tag){case 0:case 11:case 15:Se(t,e,n,a),l&2048&&Dl(9,e);break;case 1:Se(t,e,n,a);break;case 3:Se(t,e,n,a),i&&Tu&&(t=t.containerInfo,t=t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,t.style.viewTransitionName==="root"&&(t.style.viewTransitionName=""),t=t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName==="none"&&(t.style.viewTransitionName="")),l&2048&&(l=null,e.alternate!==null&&(l=e.alternate.memoizedState.cache),e=e.memoizedState.cache,e!==l&&(e.refCount++,l!=null&&Nl(l)));break;case 12:if(l&2048){Se(t,e,n,a),l=e.stateNode;try{var r=e.memoizedProps,o=r.id,s=r.onPostCommit;typeof s=="function"&&s(o,e.alternate===null?"mount":"update",l.passiveEffectDuration,-0)}catch(c){$(e,e.return,c)}}else Se(t,e,n,a);break;case 31:Se(t,e,n,a);break;case 13:Se(t,e,n,a);break;case 23:break;case 22:r=e.stateNode,o=e.alternate,e.memoizedState!==null?(i&&o!==null&&o.memoizedState===null&&Mr(o),r._visibility&2?Se(t,e,n,a):ol(t,e)):(i&&o!==null&&o.memoizedState!==null&&Mr(e),r._visibility&2?Se(t,e,n,a):(r._visibility|=2,Va(t,e,n,a,(e.subtreeFlags&10256)!==0||!1))),l&2048&&Mc(o,e);break;case 24:Se(t,e,n,a),l&2048&&kc(e.alternate,e);break;case 30:i&&(l=e.alternate,l!==null&&(tn(l.child,!0),tn(e.child,!0))),Se(t,e,n,a);break;default:Se(t,e,n,a)}}function Va(t,e,n,a,i){for(i=i&&((e.subtreeFlags&10256)!==0||!1),e=e.child;e!==null;){var l=t,r=e,o=n,s=a,c=r.flags;switch(r.tag){case 0:case 11:case 15:Va(l,r,o,s,i),Dl(8,r);break;case 23:break;case 22:var m=r.stateNode;r.memoizedState!==null?m._visibility&2?Va(l,r,o,s,i):ol(l,r):(m._visibility|=2,Va(l,r,o,s,i)),i&&c&2048&&Mc(r.alternate,r);break;case 24:Va(l,r,o,s,i),i&&c&2048&&kc(r.alternate,r);break;default:Va(l,r,o,s,i)}e=e.sibling}}function ol(t,e){if(e.subtreeFlags&10256)for(e=e.child;e!==null;){var n=t,a=e,i=a.flags;switch(a.tag){case 22:ol(n,a),i&2048&&Mc(a.alternate,a);break;case 24:ol(n,a),i&2048&&kc(a.alternate,a);break;default:ol(n,a)}e=e.sibling}}var da=8192;function sa(t,e,n){if(t.subtreeFlags&da)for(t=t.child;t!==null;)Cm(t,e,n),t=t.sibling}function Cm(t,e,n){switch(t.tag){case 26:sa(t,e,n),t.flags&da&&(t.memoizedState!==null?w1(n,Ue,t.memoizedState,t.memoizedProps):(t=t.stateNode,(e&335544128)===e&&fh(n,t)));break;case 5:sa(t,e,n),t.flags&da&&(t=t.stateNode,(e&335544128)===e&&fh(n,t));break;case 3:case 4:var a=Ue;Ue=Sl(t.stateNode.containerInfo),sa(t,e,n),Ue=a;break;case 22:t.memoizedState===null&&(a=t.alternate,a!==null&&a.memoizedState!==null?(a=da,da=16777216,sa(t,e,n),da=a):sa(t,e,n));break;case 30:if((t.flags&da)!==0&&(a=t.memoizedProps.name,a!=null&&a!=="auto")){var i=t.stateNode;i.paired=null,he===null&&(he=new Map),he.set(a,i)}sa(t,e,n);break;default:sa(t,e,n)}}function Mm(t){var e=t.alternate;if(e!==null&&(t=e.child,t!==null)){e.child=null;do e=t.sibling,t.sibling=null,t=e;while(t!==null)}}function Vi(t){var e=t.deletions;if((t.flags&16)!==0){if(e!==null)for(var n=0;n<e.length;n++){var a=e[n];Dt=a,zm(a,t)}Mm(t)}if(t.subtreeFlags&10256)for(t=t.child;t!==null;)km(t),t=t.sibling}function km(t){switch(t.tag){case 0:case 11:case 15:Vi(t),t.flags&2048&&In(9,t,t.return);break;case 3:Vi(t);break;case 12:Vi(t);break;case 22:var e=t.stateNode;t.memoizedState!==null&&e._visibility&2&&(t.return===null||t.return.tag!==13)?(e._visibility&=-3,kr(t)):Vi(t);break;default:Vi(t)}}function kr(t){var e=t.deletions;if((t.flags&16)!==0){if(e!==null)for(var n=0;n<e.length;n++){var a=e[n];Dt=a,zm(a,t)}Mm(t)}for(t=t.child;t!==null;){switch(e=t,e.tag){case 0:case 11:case 15:In(8,e,e.return),kr(e);break;case 22:n=e.stateNode,n._visibility&2&&(n._visibility&=-3,kr(e));break;default:kr(e)}t=t.sibling}}function zm(t,e){for(;Dt!==null;){var n=Dt;switch(n.tag){case 0:case 11:case 15:In(8,n,e);break;case 23:case 22:if(n.memoizedState!==null&&n.memoizedState.cachePool!==null){var a=n.memoizedState.cachePool.pool;a!=null&&a.refCount++}break;case 24:Nl(n.memoizedState.cache)}if(a=n.child,a!==null)a.return=n,Dt=a;else t:for(n=t;Dt!==null;){a=Dt;var i=a.sibling,l=a.return;if(ym(a),a===n){Dt=null;break t}if(i!==null){i.return=l,Dt=i;break t}Dt=l}}}var xb={getCacheForType:function(t){var e=Gt(St),n=e.data.get(t);return n===void 0&&(n=t(),e.data.set(t,n)),n},cacheSignal:function(){return Gt(St).controller.signal}},Tb=typeof WeakMap=="function"?WeakMap:Map,W=0,et=null,X=null,Y=0,P=0,ce=null,Un=!1,zi=!1,zc=!1,vn=0,vt=0,$n=0,ba=0,ao=0,me=0,vi=0,sl=null,ne=null,_u=!1,Ao=0,Rm=0,io=1/0,lo=null,Qn=null,ht=0,He=null,Aa=null,$e=0,Eu=0,Au=null,Nm=null,ci=null,di=null,fi=null,ul=0,zr=null;function be(){return(W&2)!==0&&Y!==0?Y&-Y:R.T!==null?Nc():Uh()}function Bm(){if(me===0)if((Y&536870912)===0||H){var t=Il;Il<<=1,(Il&3932160)===0&&(Il=262144),me=t}else me=536870912;return t=Vt.current,t!==null&&(t.flags|=32),me}function bi(t,e){if(e!=null){var n=t.stateNode,a=n.ref;a===null&&(a=n.ref=tg(hn(t.memoizedProps,n))),di===null&&(di=[]),di.push(e.bind(null,a))}}function le(t,e,n){(t===et&&(P===2||P===9)||t.cancelPendingCommit!==null)&&(yi(t,0),Ln(t,Y,me,!1)),kl(t,n),((W&2)===0||t!==et)&&(t===et&&((W&2)===0&&(ba|=n),vt===4&&Ln(t,Y,me,!1)),nn(t))}function Dm(t,e,n){if((W&6)!==0)throw Error(y(327));var a=!n&&(e&127)===0&&(e&t.expiredLanes)===0||Ml(t,e),i=a?_b(t,e):_s(t,e,!0),l=a;do{if(i===0){zi&&!a&&Ln(t,e,0,!1);break}else{if(n=t.current.alternate,l&&!Sb(n)){i=_s(t,e,!1),l=!1;continue}if(i===2){if(l=e,t.errorRecoveryDisabledLanes&l)var r=0;else r=t.pendingLanes&-536870913,r=r!==0?r:r&536870912?536870912:0;if(r!==0){e=r;t:{var o=t;i=sl;var s=o.current.memoizedState.isDehydrated;if(s&&(yi(o,r).flags|=256),r=_s(o,r,!1),r!==2&&r!==6){if(zc&&!s){o.errorRecoveryDisabledLanes|=l,ba|=l,i=4;break t}l=ne,ne=i,l!==null&&(ne===null?ne=l:ne.push.apply(ne,l))}i=r}if(l=!1,i!==2)continue}}if(i===1){yi(t,0),Ln(t,e,0,!0);break}t:{switch(a=t,l=i,l){case 0:case 1:throw Error(y(345));case 4:if((e&4194048)!==e&&(e&62914560)!==e)break;case 6:Ln(a,e,me,!Un);break t;case 2:ne=null;break;case 3:case 5:break;default:throw Error(y(329))}if((e&62914560)===e&&(i=Ao+300-ge(),10<i)){if(Ln(a,e,me,!Un),fo(a,0,!0)!==0)break t;$e=e,a.timeoutHandle=Dc(Yf.bind(null,a,n,ne,lo,_u,e,me,ba,vi,Un,l,"Throttled",-0,0),i);break t}Yf(a,n,ne,lo,_u,e,me,ba,vi,Un,l,null,-0,0)}}break}while(!0);nn(t)}function Yf(t,e,n,a,i,l,r,o,s,c,m,p,d,h){t.timeoutHandle=-1;var x=e.subtreeFlags,T=(l&335544064)===l;if(p=null,(T||x&8192||(x&16785408)===16785408)&&(p={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:Ke},he=null,Cm(e,l,p),T&&(x=p,T=t.containerInfo,T=(T.nodeType===9?T:T.ownerDocument).__reactViewTransition,T!=null&&(x.count++,x.waitingForViewTransition=!0,x=wl.bind(x),T.finished.then(x,x))),x=(l&62914560)===l?Ao-ge():(l&4194048)===l?Rm-ge():0,x=_1(p,x),x!==null)){$e=l,t.cancelPendingCommit=x(Vf.bind(null,t,e,l,n,a,i,r,o,s,c,m,p,null,d,h)),Ln(t,l,r,!c);return}Vf(t,e,l,n,a,i,r,o,s,c,m,p)}function Sb(t){for(var e=t;;){var n=e.tag;if((n===0||n===11||n===15)&&e.flags&16384&&(n=e.updateQueue,n!==null&&(n=n.stores,n!==null)))for(var a=0;a<n.length;a++){var i=n[a],l=i.getSnapshot;i=i.value;try{if(!ye(l(),i))return!1}catch{return!1}}if(n=e.child,e.subtreeFlags&16384&&n!==null)n.return=e,e=n;else{if(e===t)break;for(;e.sibling===null;){if(e.return===null||e.return===t)return!0;e=e.return}e.sibling.return=e.return,e=e.sibling}}return!0}function Ln(t,e,n,a){e=Rh(t,e),e&=~ao,e&=~ba,t.suspendedLanes|=e,t.pingedLanes&=~e,a&&(t.warmLanes|=e),a=t.expirationTimes;for(var i=e;0<i;){var l=31-ve(i),r=1<<l;a[l]=-1,i&=~r}n!==0&&Bh(t,n,e)}function Co(){return(W&6)===0?(Ol(0,!1),!1):!0}function Rc(){if(X!==null){if(P===0)var t=X.return;else t=X,un=Ra=null,mc(t),oi=null,pl=0,t=X;for(;t!==null;)sm(t.alternate,t),t=t.return;X=null}}function yi(t,e){var n=t.timeoutHandle;return n!==-1&&(t.timeoutHandle=-1,jb(n)),n=t.cancelPendingCommit,n!==null&&(t.cancelPendingCommit=null,n()),$e=0,Rc(),et=t,X=n=cn(t.current,null),Y=e,P=0,ce=null,Un=!1,zi=Ml(t,e),zc=!1,vi=me=ao=ba=$n=vt=0,ne=sl=null,_u=!1,vn=Rh(t,e),vo(),n}function Om(t,e){O=null,R.H=Pr,e===Mi||e===xo?(e=mf(),P=3):e===rc?(e=mf(),P=4):P=e===Sc?8:e!==null&&typeof e=="object"&&typeof e.then=="function"?6:1,ce=e,X===null&&(vt=1,Ir(t,Ce(e,t.current)))}function Um(){var t=Vt.current;return t===null?!0:(Y&4194048)===Y?Ft===null:(Y&62914560)===Y||(Y&536870912)!==0?t===Ft:!1}function Lm(){var t=R.H;return R.H=Pr,t===null?Pr:t}function Hm(){var t=R.A;return R.A=xb,t}function ro(){vt=4,Un||(Y&4194048)!==Y&&Vt.current!==null||(zi=!0),($n&134217727)===0&&(ba&134217727)===0||et===null||Ln(et,Y,me,!1)}function _s(t,e,n){var a=W;W|=2;var i=Lm(),l=Hm();(et!==t||Y!==e)&&(lo=null,yi(t,e)),e=!1;var r=vt;t:do try{if(P!==0&&X!==null){var o=X,s=ce;switch(P){case 8:Rc(),r=6;break t;case 3:case 2:case 9:case 6:Vt.current===null&&(e=!0);var c=P;if(P=0,ce=null,ni(t,o,s,c),n&&zi){r=0;break t}break;default:c=P,P=0,ce=null,ni(t,o,s,c)}}wb(),r=vt;break}catch(m){Om(t,m)}while(!0);return e&&t.shellSuspendCounter++,un=Ra=null,W=a,R.H=i,R.A=l,X===null&&(et=null,Y=0,vo()),r}function wb(){for(;X!==null;)Gm(X)}function _b(t,e){var n=W;W|=2;var a=Lm(),i=Hm();et!==t||Y!==e?(lo=null,io=ge()+500,yi(t,e)):zi=Ml(t,e);t:do try{if(P!==0&&X!==null){e=X;var l=ce;e:switch(P){case 1:P=0,ce=null,ni(t,e,l,1);break;case 2:case 9:if(hf(l)){P=0,ce=null,qf(e);break}e=function(){P!==2&&P!==9||et!==t||(P=7),nn(t)},l.then(e,e);break t;case 3:P=7;break t;case 4:P=5;break t;case 7:hf(l)?(P=0,ce=null,qf(e)):(P=0,ce=null,ni(t,e,l,7));break;case 5:var r=null;switch(X.tag){case 26:r=X.memoizedState;case 5:case 27:var o=X;if(r?cg(r):o.stateNode.complete){P=0,ce=null;var s=o.sibling;if(s!==null)X=s;else{var c=o.return;c!==null?(X=c,Mo(c)):X=null}break e}}P=0,ce=null,ni(t,e,l,5);break;case 6:P=0,ce=null,ni(t,e,l,6);break;case 8:Rc(),vt=6;break t;default:throw Error(y(462))}}Eb();break}catch(m){Om(t,m)}while(!0);return un=Ra=null,R.H=a,R.A=i,W=n,X!==null?0:(et=null,Y=0,vo(),vt)}function Eb(){for(;X!==null&&!qp();)Gm(X)}function Gm(t){var e=om(t.alternate,t,vn);t.memoizedProps=t.pendingProps,e===null?Mo(t):X=e}function qf(t){var e=t,n=e.alternate;switch(e.tag){case 15:case 0:e=zf(n,e,e.pendingProps,e.type,void 0,Y);break;case 11:e=zf(n,e,e.pendingProps,e.type.render,e.ref,Y);break;case 5:mc(e);var a=e;a===Ut&&(H?(jr(a),a.tag===5&&a.stateNode!=null&&(lt=a.stateNode)):(jr(a),H=!0));default:sm(n,e),e=X=u0(e,vn),e=om(n,e,vn)}t.memoizedProps=t.pendingProps,e===null?Mo(t):X=e}function ni(t,e,n,a){un=Ra=null,mc(e),oi=null,pl=0;var i=e.return;try{if(fb(t,i,e,n,Y)){vt=1,Ir(t,Ce(n,t.current)),X=null;return}}catch(l){if(i!==null)throw X=i,l;vt=1,Ir(t,Ce(n,t.current)),X=null;return}e.flags&32768?(H||a===1?t=!0:zi||(Y&536870912)!==0?t=!1:(Un=t=!0,(a===2||a===9||a===3||a===6)&&(a=Vt.current,a!==null&&a.tag===13&&(a.flags|=16384))),Xm(e,t)):Mo(e)}function Mo(t){var e=t;do{if((e.flags&32768)!==0){Xm(e,Un);return}t=e.return;var n=pb(e.alternate,e,vn);if(n!==null){X=n;return}if(e=e.sibling,e!==null){X=e;return}X=e=t}while(e!==null);vt===0&&(vt=5)}function Xm(t,e){do{var n=vb(t.alternate,t);if(n!==null){n.flags&=32767,X=n;return}if(n=t.return,n!==null&&(n.flags|=32768,n.subtreeFlags=0,n.deletions=null),!e&&(t=t.sibling,t!==null)){X=t;return}X=t=n}while(t!==null);vt=6,X=null}function Vf(t,e,n,a,i,l,r,o,s,c,m,p){t.cancelPendingCommit=null;do ko();while(ht!==0);if((W&6)!==0)throw Error(y(327));if(e!==null){if(e===t.current)throw Error(y(177));t===et&&(X=et=null,Y=0),Aa=e,He=t,$e=n,Au=i,Nm=a,Ab(t,e,n,r,o,s,p)}}function Ab(t,e,n,a,i,l,r){var o=e.lanes|e.childLanes;if(Eu=o,o|=tc,Ip(t,n,o,a,i,l),di=null,(n&335544064)===n?(fi=tb(t),a=10262):(fi=null,a=10256),(e.subtreeFlags&a)!==0||(e.flags&a)!==0?(t.callbackNode=null,t.callbackPriority=0,Nb(Gr,function(){return zu(),null})):(t.callbackNode=null,t.callbackPriority=0),eo=!1,a=(e.flags&13878)!==0,(e.subtreeFlags&13878)!==0||a){a=R.T,R.T=null,i=K.p,K.p=2,l=W,W|=4;try{bb(t,e,n)}finally{W=l,K.p=i,R.T=a}}ht=1,eo?ci=Jb(r,t.containerInfo,fi,Cu,Mu,Mb,ku,zu,Cb,null,null):(Cu(),Mu(),ku())}function Cb(t){if(ht!==0){var e=He.onRecoverableError;e(t,{componentStack:null})}}function Mb(){ht===3&&(ht=0,Em(Aa,He),ht=4)}function Cu(){if(ht===1){ht=0;var t=He,e=Aa,n=$e,a=(e.flags&13878)!==0;if((e.subtreeFlags&13878)!==0||a){a=R.T,R.T=null;var i=K.p;K.p=2;var l=W;W|=4;try{Ji=no=!1,wm(e,t,n),n=Du;var r=e0(t.containerInfo),o=n.focusedElem,s=n.selectionRange;if(r!==o&&o&&o.ownerDocument&&t0(o.ownerDocument.documentElement,o)){if(s!==null&&$u(o)){var c=s.start,m=s.end;if(m===void 0&&(m=c),"selectionStart"in o)o.selectionStart=c,o.selectionEnd=Math.min(m,o.value.length);else{var p=o.ownerDocument||document,d=p&&p.defaultView||window;if(d.getSelection){var h=d.getSelection(),x=o.textContent.length,T=Math.min(s.start,x),E=s.end===void 0?T:Math.min(s.end,x);!h.extend&&T>E&&(r=E,E=T,T=r);var f=lf(o,T),u=lf(o,E);if(f&&u&&(h.rangeCount!==1||h.anchorNode!==f.node||h.anchorOffset!==f.offset||h.focusNode!==u.node||h.focusOffset!==u.offset)){var g=p.createRange();g.setStart(f.node,f.offset),h.removeAllRanges(),T>E?(h.addRange(g),h.extend(u.node,u.offset)):(g.setEnd(u.node,u.offset),h.addRange(g))}}}}for(p=[],h=o;h=h.parentNode;)h.nodeType===1&&p.push({element:h,left:h.scrollLeft,top:h.scrollTop});for(typeof o.focus=="function"&&o.focus(),o=0;o<p.length;o++){var v=p[o];v.element.scrollLeft=v.left,v.element.scrollTop=v.top}}_i=!!Bu,Du=Bu=null}finally{W=l,K.p=i,R.T=a}}t.current=e,ht=2}}function Mu(){if(ht===2){ht=0;var t=He,e=Aa,n=(e.flags&8772)!==0;if((e.subtreeFlags&8772)!==0||n){n=R.T,R.T=null;var a=K.p;K.p=2;var i=W;W|=4;try{vm(t,e.alternate,e)}finally{W=i,K.p=a,R.T=n}}ht=3}}function ku(){if(ht===4||ht===3){ht=0;var t=ci;ci=null,Vp();var e=He,n=Aa,a=$e,i=Nm,l=(a&335544064)===a?10262:10256;if((n.subtreeFlags&l)!==0||(n.flags&l)!==0?ht=5:(ht=0,Aa=He=null,Ym(e,e.pendingLanes)),l=e.pendingLanes,l===0&&(Qn=null),Fu(a),n=n.stateNode,pe&&typeof pe.onCommitFiberRoot=="function")try{pe.onCommitFiberRoot(Cl,n,void 0,(n.current.flags&128)===128)}catch{}if(i!==null){n=R.T,l=K.p,K.p=2,R.T=null;try{for(var r=e.onRecoverableError,o=0;o<i.length;o++){var s=i[o];r(s.value,{componentStack:s.stack})}}finally{R.T=n,K.p=l}}if(i=di,r=fi,fi=null,i!==null&&(di=null,r===null&&(r=[]),t!==null))for(s=0;s<i.length;s++)n=(0,i[s])(r),n!==void 0&&t.finished.finally(n);($e&3)!==0&&ko(),nn(e),l=e.pendingLanes,(a&261930)!==0&&(l&42)!==0?e===zr?ul++:(ul=0,zr=e):(ul=0,zr=null),Ol(0,!1)}}function Ym(t,e){(t.pooledCacheLanes&=e)===0&&(e=t.pooledCache,e!=null&&(t.pooledCache=null,Nl(e)))}function ko(){return ci!==null&&(ci.skipTransition(),ci=null),Cu(),Mu(),ku(),zu()}function zu(){if(ht!==5)return!1;var t=He,e=Eu;Eu=0;var n=Fu($e),a=R.T,i=K.p;try{K.p=32>n?32:n,R.T=null,n=Au,Au=null;var l=He,r=$e;if(ht=0,Aa=He=null,$e=0,(W&6)!==0)throw Error(y(331));var o=W;if(W|=4,km(l.current),Am(l,l.current,r,n),W=o,Ol(0,!1),pe&&typeof pe.onPostCommitFiberRoot=="function")try{pe.onPostCommitFiberRoot(Cl,l)}catch{}return!0}finally{K.p=i,R.T=a,Ym(t,e)}}function jf(t,e,n){e=Ce(n,e),e=uu(t.stateNode,e,2),t=qn(t,e,2),t!==null&&(kl(t,2),nn(t))}function $(t,e,n){if(t.tag===3)jf(t,t,n);else for(;e!==null;){if(e.tag===3){jf(e,t,n);break}else if(e.tag===1){var a=e.stateNode;if(typeof e.type.getDerivedStateFromError=="function"||typeof a.componentDidCatch=="function"&&(Qn===null||!Qn.has(a))){t=Ce(n,t),n=nm(2),a=qn(e,n,2),a!==null&&(am(n,a,e,t),kl(a,2),nn(a));break}}e=e.return}}function Es(t,e,n){var a=t.pingCache;if(a===null){a=t.pingCache=new Tb;var i=new Set;a.set(e,i)}else i=a.get(e),i===void 0&&(i=new Set,a.set(e,i));i.has(n)||(zc=!0,i.add(n),t=kb.bind(null,t,e,n),e.then(t,t))}function kb(t,e,n){var a=t.pingCache;a!==null&&a.delete(e),t.pingedLanes|=t.suspendedLanes&n,t.warmLanes&=~n,et===t&&(Y&n)===n&&((vt===4||vt===3&&(Y&62914560)===Y&&300>ge()-Ao)&&(W&2)===0?yi(t,0):ao|=n,vi===Y&&(vi=0)),nn(t)}function qm(t,e){e===0&&(e=Nh()),t=za(t,e),t!==null&&(kl(t,e),nn(t))}function zb(t){var e=t.memoizedState,n=0;e!==null&&(n=e.retryLane),qm(t,n)}function Rb(t,e){var n=0;switch(t.tag){case 31:case 13:var a=t.stateNode,i=t.memoizedState;i!==null&&(n=i.retryLane);break;case 19:a=t.stateNode;break;case 22:a=t.stateNode._retryCache;break;default:throw Error(y(314))}a!==null&&a.delete(e),qm(t,n)}function Nb(t,e){return Qu(t,e)}var xi=null,ja=null,Ru=!1,oo=!1,As=!1,Hn=0;function nn(t){t!==ja&&t.next===null&&(ja===null?xi=ja=t:ja=ja.next=t),oo=!0,Ru||(Ru=!0,Db())}function Ol(t,e){if(!As&&oo){As=!0;do for(var n=!1,a=xi;a!==null;){if(!e)if(t!==0){var i=a.pendingLanes;if(i===0)var l=0;else{var r=a.suspendedLanes,o=a.pingedLanes;l=(1<<31-ve(42|t)+1)-1,l&=i&~(r&~o),l=l&201326741?l&201326741|1:l?l|2:0}l!==0&&(n=!0,Qf(a,l))}else l=Y,l=fo(a,a===et?l:0,a.cancelPendingCommit!==null||a.timeoutHandle!==-1),(l&3)===0||Ml(a,l)||(n=!0,Qf(a,l));a=a.next}while(n);As=!1}}function Bb(){Vm()}function Vm(){oo=Ru=!1;var t=0;Hn!==0&&Vb()&&(t=Hn);for(var e=ge(),n=null,a=xi;a!==null;){var i=a.next,l=jm(a,e);l===0?(a.next=null,n===null?xi=i:n.next=i,i===null&&(ja=n)):(n=a,(t!==0||(l&3)!==0)&&(oo=!0)),a=i}ht!==0&&ht!==5||Ol(t,!1),Hn!==0&&(Hn=0)}function jm(t,e){for(var n=t.suspendedLanes,a=t.pingedLanes,i=t.expirationTimes,l=t.pendingLanes&-62914561;0<l;){var r=31-ve(l),o=1<<r,s=i[r];s===-1?((o&n)===0||(o&a)!==0)&&(i[r]=Pp(o,e)):s<=e&&(t.expiredLanes|=o),l&=~o}if(e=et,n=Y,n=fo(t,t===e?n:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),a=t.callbackNode,n===0||t===e&&(P===2||P===9)||t.cancelPendingCommit!==null)return a!==null&&a!==null&&is(a),t.callbackNode=null,t.callbackPriority=0;if((n&3)===0||Ml(t,n)){if(e=n&-n,e===t.callbackPriority)return e;switch(a!==null&&is(a),Fu(n)){case 2:case 8:n=kh;break;case 32:n=Gr;break;case 268435456:n=zh;break;default:n=Gr}return a=Qm.bind(null,t),n=Qu(n,a),t.callbackPriority=e,t.callbackNode=n,e}return a!==null&&a!==null&&is(a),t.callbackPriority=2,t.callbackNode=null,2}function Qm(t,e){if(ht!==0&&ht!==5)return t.callbackNode=null,t.callbackPriority=0,null;var n=t.callbackNode;if(ko()&&t.callbackNode!==n)return null;var a=Y;return a=fo(t,t===et?a:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),a===0?null:(Dm(t,a,e),jm(t,ge()),t.callbackNode!=null&&t.callbackNode===n?Qm.bind(null,t):null)}function Qf(t,e){if(ko())return null;Dm(t,e,!0)}function Db(){Qb(function(){(W&6)!==0?Qu(Mh,Bb):Vm()})}function Nc(){if(Hn===0){var t=Sa;t===0&&(t=Pl,Pl<<=1,(Pl&261888)===0&&(Pl=256)),Hn=t}return Hn}function Zf(t){return t==null||typeof t=="symbol"||typeof t=="boolean"?null:typeof t=="function"?t:br(t)}function Ob(t,e,n,a,i){if(e==="submit"&&n&&n.stateNode===i){var l=Zf((i[oe]||null).action),r=a.submitter;r&&(e=(e=r[oe]||null)?Zf(e.formAction):r.getAttribute("formAction"),e!==null&&(l=e,r=null));var o=new mo("action","action",null,a,i);t.push({event:o,listeners:[{instance:null,listener:function(){if(a.defaultPrevented){if(Hn!==0){var s=new FormData(i,r);ou(n,{pending:!0,data:s,method:i.method,action:l},null,s)}}else typeof l=="function"&&(o.preventDefault(),s=new FormData(i,r),ou(n,{pending:!0,data:s,method:i.method,action:l},l,s))},currentTarget:i}]})}}for(fr=0;fr<Js.length;fr++)hr=Js[fr],Ff=hr.toLowerCase(),Wf=hr[0].toUpperCase()+hr.slice(1),Ge(Ff,"on"+Wf);var hr,Ff,Wf,fr;Ge(a0,"onAnimationEnd");Ge(i0,"onAnimationIteration");Ge(l0,"onAnimationStart");Ge("dblclick","onDoubleClick");Ge("focusin","onFocus");Ge("focusout","onBlur");Ge(Zv,"onTransitionRun");Ge(Fv,"onTransitionStart");Ge(Wv,"onTransitionCancel");Ge(r0,"onTransitionEnd");mi("onMouseEnter",["mouseout","mouseover"]);mi("onMouseLeave",["mouseout","mouseover"]);mi("onPointerEnter",["pointerout","pointerover"]);mi("onPointerLeave",["pointerout","pointerover"]);Ma("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Ma("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Ma("onBeforeInput",["compositionend","keypress","textInput","paste"]);Ma("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Ma("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Ma("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var yl="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),Ub=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(yl));function Zm(t,e){e=(e&4)!==0;for(var n=0;n<t.length;n++){var a=t[n],i=a.event;a=a.listeners;t:{var l=void 0;if(e)for(var r=a.length-1;0<=r;r--){var o=a[r],s=o.instance,c=o.currentTarget;if(o=o.listener,s!==l&&i.isPropagationStopped())break t;l=o,i.currentTarget=c;try{l(i)}catch(m){Yr(m)}i.currentTarget=null,l=s}else for(r=0;r<a.length;r++){if(o=a[r],s=o.instance,c=o.currentTarget,o=o.listener,s!==l&&i.isPropagationStopped())break t;l=o,i.currentTarget=c;try{l(i)}catch(m){Yr(m)}i.currentTarget=null,l=s}}}}function G(t,e){var n=e[Yd];n===void 0&&(n=e[Yd]=new Set);var a=t+"__bubble";n.has(a)||(Fm(e,t,2,!1),n.add(a))}function Cs(t,e,n){var a=0;e&&(a|=4),Fm(n,t,a,e)}var mr="_reactListening"+Math.random().toString(36).slice(2);function Bc(t){if(!t[mr]){t[mr]=!0,Hh.forEach(function(n){n!=="selectionchange"&&(Ub.has(n)||Cs(n,!1,t),Cs(n,!0,t))});var e=t.nodeType===9?t:t.ownerDocument;e===null||e[mr]||(e[mr]=!0,Cs("selectionchange",!1,e))}}function Fm(t,e,n,a){switch(vg(e)){case 2:var i=M1;break;case 8:i=k1;break;default:i=Xc}n=i.bind(null,e,n,t),i=void 0,!Zs||e!=="touchstart"&&e!=="touchmove"&&e!=="wheel"||(i=!0),a?i!==void 0?t.addEventListener(e,n,{capture:!0,passive:i}):t.addEventListener(e,n,!0):i!==void 0?t.addEventListener(e,n,{passive:i}):t.addEventListener(e,n,!1)}function Ms(t,e,n,a,i){var l=a;if((e&1)===0&&(e&2)===0&&a!==null)t:for(;;){if(a===null)return;var r=a.tag;if(r===3||r===4){var o=a.stateNode.containerInfo;if(o===i)break;if(r===4)for(r=a.return;r!==null;){var s=r.tag;if((s===3||s===4)&&r.stateNode.containerInfo===i)return;r=r.return}for(;o!==null;){if(r=fa(o),r===null)return;if(s=r.tag,s===5||s===6||s===26||s===27){a=l=r;continue t}o=o.parentNode}}a=a.return}Zh(function(){var c=l,m=Ku(n),p=[];t:{var d=o0.get(t);if(d!==void 0){var h=mo,x=t;switch(t){case"keypress":if(xr(n)===0)break t;case"keydown":case"keyup":h=Sv;break;case"focusin":x="focus",h=cs;break;case"focusout":x="blur",h=cs;break;case"beforeblur":case"afterblur":h=cs;break;case"click":if(n.button===2)break t;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":h=Kd;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":h=cv;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":h=Cv;break;case a0:case i0:case l0:h=hv;break;case r0:h=kv;break;case"scroll":case"scrollend":h=sv;break;case"wheel":h=Rv;break;case"copy":case"cut":case"paste":h=gv;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":h=Pd;break;case"submit":h=Ev;break;case"toggle":case"beforetoggle":h=Bv}var T=(e&4)!==0,E=!T&&(t==="scroll"||t==="scrollend"),f=T?d!==null?d+"Capture":null:d;T=[];for(var u=c,g;u!==null;){var v=u;if(g=v.stateNode,v=v.tag,v!==5&&v!==26&&v!==27||g===null||f===null||(v=dl(u,f),v!=null&&T.push(xl(u,v,g))),E)break;u=u.return}0<T.length&&(d=new h(d,x,null,n,m),p.push({event:d,listeners:T}))}}if((e&7)===0){t:{if(h=t==="mouseover"||t==="pointerover",d=t==="mouseout"||t==="pointerout",h&&n!==Qs&&(x=n.relatedTarget||n.fromElement)&&(fa(x)||x[Ai]))break t;(d||h)&&(x=m.window===m?m:(h=m.ownerDocument)?h.defaultView||h.parentWindow:window,d?(h=n.relatedTarget||n.toElement,d=c,h=h?fa(h):null,h!==null&&(E=Al(h),T=h.tag,h!==E||T!==5&&T!==27&&T!==6)&&(h=null)):(d=null,h=c),d!==h&&(T=Kd,v="onMouseLeave",f="onMouseEnter",u="mouse",(t==="pointerout"||t==="pointerover")&&(T=Pd,v="onPointerLeave",f="onPointerEnter",u="pointer"),E=d==null?x:Wi(d),g=h==null?x:Wi(h),x=new T(v,u+"leave",d,n,m),x.target=E,x.relatedTarget=g,v=null,fa(m)===c&&(T=new T(f,u+"enter",h,n,m),T.target=g,T.relatedTarget=E,v=T),E=v,T=d&&h?Bs(d,h,Lb):null,d!==null&&Kf(p,x,d,T,!1),h!==null&&E!==null&&Kf(p,E,h,T,!0)))}t:{if(d=c?Wi(c):window,h=d.nodeName&&d.nodeName.toLowerCase(),h==="select"||h==="input"&&d.type==="file")var S=ef;else if(tf(d))if(Ih)S=Vv;else{S=Yv;var _=Xv}else h=d.nodeName,!h||h.toLowerCase()!=="input"||d.type!=="checkbox"&&d.type!=="radio"?c&&Wu(c.elementType)&&(S=ef):S=qv;if(S&&(S=S(t,c))){Ph(p,S,n,m);break t}_&&_(t,d,c)}switch(_=c?Wi(c):window,t){case"focusin":(tf(_)||_.contentEditable==="true")&&(Ja=_,Ws=c,$i=null);break;case"focusout":$i=Ws=Ja=null;break;case"mousedown":Ks=!0;break;case"contextmenu":case"mouseup":case"dragend":Ks=!1,rf(p,n,m);break;case"selectionchange":if(Qv)break;case"keydown":case"keyup":rf(p,n,m)}var w;if(Iu)t:{switch(t){case"compositionstart":var b="onCompositionStart";break t;case"compositionend":b="onCompositionEnd";break t;case"compositionupdate":b="onCompositionUpdate";break t}b=void 0}else Ka?Kh(t,n)&&(b="onCompositionEnd"):t==="keydown"&&n.keyCode===229&&(b="onCompositionStart");b&&(Wh&&n.locale!=="ko"&&(Ka||b!=="onCompositionStart"?b==="onCompositionEnd"&&Ka&&(w=Fh()):(Dn=m,Ju="value"in Dn?Dn.value:Dn.textContent,Ka=!0)),_=so(c,b),0<_.length&&(b=new Jd(b,t,null,n,m),p.push({event:b,listeners:_}),w?b.data=w:(w=Jh(n),w!==null&&(b.data=w)))),(w=Ov?Uv(t,n):Lv(t,n))&&(b=so(c,"onBeforeInput"),0<b.length&&(_=new Jd("onBeforeInput","beforeinput",null,n,m),p.push({event:_,listeners:b}),_.data=w)),Ob(p,t,c,n,m)}Zm(p,e)})}function xl(t,e,n){return{instance:t,listener:e,currentTarget:n}}function so(t,e){for(var n=e+"Capture",a=[];t!==null;){var i=t,l=i.stateNode;if(i=i.tag,i!==5&&i!==26&&i!==27||l===null||(i=dl(t,n),i!=null&&a.unshift(xl(t,i,l)),i=dl(t,e),i!=null&&a.push(xl(t,i,l))),t.tag===3)return a;t=t.return}return[]}function Lb(t){if(t===null)return null;do t=t.return;while(t&&t.tag!==5&&t.tag!==27);return t||null}function Kf(t,e,n,a,i){for(var l=e._reactName,r=[];n!==null&&n!==a;){var o=n,s=o.alternate,c=o.stateNode;if(o=o.tag,s!==null&&s===a)break;o!==5&&o!==26&&o!==27||c===null||(s=c,i?(c=dl(n,l),c!=null&&r.unshift(xl(n,c,s))):i||(c=dl(n,l),c!=null&&r.push(xl(n,c,s)))),n=n.return}r.length!==0&&t.push({event:e,listeners:r})}var Hb=/\r\n?/g,Gb=/\u0000|\uFFFD/g;function Jf(t){return(typeof t=="string"?t:""+t).replace(Hb,`
`).replace(Gb,"")}function Wm(t,e){return e=Jf(e),Jf(t)===e}function I(t,e,n,a,i,l){switch(n){case"children":if(typeof a=="string")e==="body"||e==="textarea"&&a===""||gi(t,a);else if(typeof a=="number"||typeof a=="bigint")e!=="body"&&gi(t,""+a);else return;break;case"className":tr(t,"class",a);break;case"tabIndex":tr(t,"tabindex",a);break;case"dir":case"role":case"viewBox":case"width":case"height":tr(t,n,a);break;case"style":Qh(t,a,l);return;case"data":if(e!=="object"){tr(t,"data",a);break}case"src":case"href":if(a===""&&(e!=="a"||n!=="href")){t.removeAttribute(n);break}if(a==null||typeof a=="function"||typeof a=="symbol"||typeof a=="boolean"){t.removeAttribute(n);break}a=br(a),t.setAttribute(n,a);break;case"action":case"formAction":if(typeof a=="function"){t.setAttribute(n,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof l=="function"&&(n==="formAction"?(e!=="input"&&I(t,e,"name",i.name,i,null),I(t,e,"formEncType",i.formEncType,i,null),I(t,e,"formMethod",i.formMethod,i,null),I(t,e,"formTarget",i.formTarget,i,null)):(I(t,e,"encType",i.encType,i,null),I(t,e,"method",i.method,i,null),I(t,e,"target",i.target,i,null)));if(a==null||typeof a=="symbol"||typeof a=="boolean"){t.removeAttribute(n);break}a=br(a),t.setAttribute(n,a);break;case"onClick":a!=null&&(t.onclick=Ke);return;case"onScroll":a!=null&&G("scroll",t);return;case"onScrollEnd":a!=null&&G("scrollend",t);return;case"dangerouslySetInnerHTML":if(a!=null){if(typeof a!="object"||!("__html"in a))throw Error(y(61));if(n=a.__html,n!=null){if(i.children!=null)throw Error(y(60));l?.__html!==n&&(t.innerHTML=n)}}break;case"multiple":t.multiple=a&&typeof a!="function"&&typeof a!="symbol";break;case"muted":t.muted=a&&typeof a!="function"&&typeof a!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(a==null||typeof a=="function"||typeof a=="boolean"||typeof a=="symbol"){t.removeAttribute("xlink:href");break}n=br(a),t.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",n);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":a!=null&&typeof a!="function"&&typeof a!="symbol"?t.setAttribute(n,a):t.removeAttribute(n);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":a&&typeof a!="function"&&typeof a!="symbol"?t.setAttribute(n,""):t.removeAttribute(n);break;case"capture":case"download":a===!0?t.setAttribute(n,""):a!==!1&&a!=null&&typeof a!="function"&&typeof a!="symbol"?t.setAttribute(n,a):t.removeAttribute(n);break;case"cols":case"rows":case"size":case"span":a!=null&&typeof a!="function"&&typeof a!="symbol"&&!isNaN(a)&&1<=a?t.setAttribute(n,a):t.removeAttribute(n);break;case"rowSpan":case"start":a==null||typeof a=="function"||typeof a=="symbol"||isNaN(a)?t.removeAttribute(n):t.setAttribute(n,a);break;case"popover":G("beforetoggle",t),G("toggle",t),vr(t,"popover",a);break;case"xlinkActuate":rn(t,"http://www.w3.org/1999/xlink","xlink:actuate",a);break;case"xlinkArcrole":rn(t,"http://www.w3.org/1999/xlink","xlink:arcrole",a);break;case"xlinkRole":rn(t,"http://www.w3.org/1999/xlink","xlink:role",a);break;case"xlinkShow":rn(t,"http://www.w3.org/1999/xlink","xlink:show",a);break;case"xlinkTitle":rn(t,"http://www.w3.org/1999/xlink","xlink:title",a);break;case"xlinkType":rn(t,"http://www.w3.org/1999/xlink","xlink:type",a);break;case"xmlBase":rn(t,"http://www.w3.org/XML/1998/namespace","xml:base",a);break;case"xmlLang":rn(t,"http://www.w3.org/XML/1998/namespace","xml:lang",a);break;case"xmlSpace":rn(t,"http://www.w3.org/XML/1998/namespace","xml:space",a);break;case"is":vr(t,"is",a);break;case"innerText":case"textContent":return;default:if(!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")n=rv.get(n)||n,vr(t,n,a);else return}Z=!0}function Nu(t,e,n,a,i,l){switch(n){case"style":Qh(t,a,l);return;case"dangerouslySetInnerHTML":if(a!=null){if(typeof a!="object"||!("__html"in a))throw Error(y(61));if(n=a.__html,n!=null){if(i.children!=null)throw Error(y(60));l?.__html!==n&&(t.innerHTML=n)}}break;case"children":if(typeof a=="string")gi(t,a);else if(typeof a=="number"||typeof a=="bigint")gi(t,""+a);else return;break;case"onScroll":a!=null&&G("scroll",t);return;case"onScrollEnd":a!=null&&G("scrollend",t);return;case"onClick":a!=null&&(t.onclick=Ke);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:if(!Gh.hasOwnProperty(n))t:{if(n[0]==="o"&&n[1]==="n"&&(i=n.endsWith("Capture"),l=n.slice(2,i?n.length-7:void 0),e=t[oe]||null,e=e!=null?e[n]:null,typeof e=="function"&&t.removeEventListener(l,e,i),typeof a=="function")){typeof e!="function"&&e!==null&&(n in t?t[n]=null:t.hasAttribute(n)&&t.removeAttribute(n)),t.addEventListener(l,a,i);break t}Z=!0,n in t?t[n]=a:a===!0?t.setAttribute(n,""):vr(t,n,a)}return}Z=!0}function qt(t,e,n){switch(e){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":G("error",t),G("load",t);var a=!1,i=!1,l;for(l in n)if(n.hasOwnProperty(l)){var r=n[l];if(r!=null)switch(l){case"src":a=!0;break;case"srcSet":i=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(y(137,e));default:I(t,e,l,r,n,null)}}i&&I(t,e,"srcSet",n.srcSet,n,null),a&&I(t,e,"src",n.src,n,null);return;case"input":G("invalid",t);var o=l=r=i=null,s=null,c=null;for(a in n)if(n.hasOwnProperty(a)){var m=n[a];if(m!=null)switch(a){case"name":i=m;break;case"type":r=m;break;case"checked":s=m;break;case"defaultChecked":c=m;break;case"value":l=m;break;case"defaultValue":o=m;break;case"children":case"dangerouslySetInnerHTML":if(m!=null)throw Error(y(137,e));break;default:I(t,e,a,m,n,null)}}qh(t,l,o,s,c,r,i,!1);return;case"select":G("invalid",t),a=r=l=null;for(i in n)if(n.hasOwnProperty(i)&&(o=n[i],o!=null))switch(i){case"value":l=o;break;case"defaultValue":r=o;break;case"multiple":a=o;default:I(t,e,i,o,n,null)}e=l,n=r,t.multiple=!!a,e!=null?ii(t,!!a,e,!1):n!=null&&ii(t,!!a,n,!0);return;case"textarea":G("invalid",t),l=i=a=null;for(r in n)if(n.hasOwnProperty(r)&&(o=n[r],o!=null))switch(r){case"value":a=o;break;case"defaultValue":i=o;break;case"children":l=o;break;case"dangerouslySetInnerHTML":if(o!=null)throw Error(y(91));break;default:I(t,e,r,o,n,null)}jh(t,a,i,l);return;case"option":for(s in n)n.hasOwnProperty(s)&&(a=n[s],a!=null)&&(s==="selected"?t.selected=a&&typeof a!="function"&&typeof a!="symbol":I(t,e,s,a,n,null));return;case"dialog":G("beforetoggle",t),G("toggle",t),G("cancel",t),G("close",t);break;case"iframe":case"object":G("load",t);break;case"video":case"audio":for(a=0;a<yl.length;a++)G(yl[a],t);break;case"image":G("error",t),G("load",t);break;case"details":G("toggle",t);break;case"embed":case"source":case"link":G("error",t),G("load",t);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(c in n)if(n.hasOwnProperty(c)&&(a=n[c],a!=null))switch(c){case"children":case"dangerouslySetInnerHTML":throw Error(y(137,e));default:I(t,e,c,a,n,null)}return;default:if(Wu(e)){for(m in n)n.hasOwnProperty(m)&&(a=n[m],a!==void 0&&Nu(t,e,m,a,n,void 0));return}}for(o in n)n.hasOwnProperty(o)&&(a=n[o],a!=null&&I(t,e,o,a,n,null))}var Xb={};function Yb(t,e,n,a){switch(e){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var i=null,l=null,r=null,o=null,s=null,c=null,m=null;for(h in n){var p=n[h];if(n.hasOwnProperty(h)&&p!=null)switch(h){case"checked":break;case"value":break;case"defaultValue":s=p;default:a.hasOwnProperty(h)||I(t,e,h,null,a,p)}}for(var d in a){var h=a[d];if(p=n[d],a.hasOwnProperty(d)&&(h!=null||p!=null))switch(d){case"type":h!==p&&(Z=!0),l=h;break;case"name":h!==p&&(Z=!0),i=h;break;case"checked":h!==p&&(Z=!0),c=h;break;case"defaultChecked":h!==p&&(Z=!0),m=h;break;case"value":h!==p&&(Z=!0),r=h;break;case"defaultValue":h!==p&&(Z=!0),o=h;break;case"children":case"dangerouslySetInnerHTML":if(h!=null)throw Error(y(137,e));break;default:h!==p&&I(t,e,d,h,a,p)}}js(t,r,o,s,c,m,l,i);return;case"select":h=r=o=d=null;for(l in n)if(s=n[l],n.hasOwnProperty(l)&&s!=null)switch(l){case"value":break;case"multiple":h=s;default:a.hasOwnProperty(l)||I(t,e,l,null,a,s)}for(i in a)if(l=a[i],s=n[i],a.hasOwnProperty(i)&&(l!=null||s!=null))switch(i){case"value":l!==s&&(Z=!0),d=l;break;case"defaultValue":l!==s&&(Z=!0),o=l;break;case"multiple":l!==s&&(Z=!0),r=l;default:l!==s&&I(t,e,i,l,a,s)}e=o,n=r,a=h,d!=null?ii(t,!!n,d,!1):!!a!=!!n&&(e!=null?ii(t,!!n,e,!0):ii(t,!!n,n?[]:"",!1));return;case"textarea":h=d=null;for(o in n)if(i=n[o],n.hasOwnProperty(o)&&i!=null&&!a.hasOwnProperty(o))switch(o){case"value":break;case"children":break;default:I(t,e,o,null,a,i)}for(r in a)if(i=a[r],l=n[r],a.hasOwnProperty(r)&&(i!=null||l!=null))switch(r){case"value":i!==l&&(Z=!0),d=i;break;case"defaultValue":i!==l&&(Z=!0),h=i;break;case"children":break;case"dangerouslySetInnerHTML":if(i!=null)throw Error(y(91));break;default:i!==l&&I(t,e,r,i,a,l)}Vh(t,d,h);return;case"option":for(var x in n)d=n[x],n.hasOwnProperty(x)&&d!=null&&!a.hasOwnProperty(x)&&(x==="selected"?t.selected=!1:I(t,e,x,null,a,d));for(s in a)d=a[s],h=n[s],a.hasOwnProperty(s)&&d!==h&&(d!=null||h!=null)&&(s==="selected"?(d!==h&&(Z=!0),t.selected=d&&typeof d!="function"&&typeof d!="symbol"):I(t,e,s,d,a,h));return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var T in n)d=n[T],n.hasOwnProperty(T)&&d!=null&&!a.hasOwnProperty(T)&&I(t,e,T,null,a,d);for(c in a)if(d=a[c],h=n[c],a.hasOwnProperty(c)&&d!==h&&(d!=null||h!=null))switch(c){case"children":case"dangerouslySetInnerHTML":if(d!=null)throw Error(y(137,e));break;default:I(t,e,c,d,a,h)}return;default:if(Wu(e)){for(var E in n)d=n[E],n.hasOwnProperty(E)&&d!==void 0&&!a.hasOwnProperty(E)&&Nu(t,e,E,void 0,a,d);for(m in a)d=a[m],h=n[m],!a.hasOwnProperty(m)||d===h||d===void 0&&h===void 0||Nu(t,e,m,d,a,h);return}}for(var f in n)d=n[f],n.hasOwnProperty(f)&&d!=null&&!a.hasOwnProperty(f)&&I(t,e,f,null,a,d);for(p in a)d=a[p],h=n[p],!a.hasOwnProperty(p)||d===h||d==null&&h==null||I(t,e,p,d,a,h)}function Pf(t){switch(t){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function qb(){if(typeof performance.getEntriesByType=="function"){for(var t=0,e=0,n=performance.getEntriesByType("resource"),a=0;a<n.length;a++){var i=n[a],l=i.transferSize,r=i.initiatorType,o=i.duration;if(l&&o&&Pf(r)){for(r=0,o=i.responseEnd,a+=1;a<n.length;a++){var s=n[a],c=s.startTime;if(c>o)break;var m=s.transferSize,p=s.initiatorType;m&&Pf(p)&&(s=s.responseEnd,r+=m*(s<o?1:(o-c)/(s-c)))}if(--a,e+=8*(l+r)/(i.duration/1e3),t++,10<t)break}}if(0<t)return e/t/1e6}return navigator.connection&&(t=navigator.connection.downlink,typeof t=="number")?t:5}var Bu=null,Du=null;function Tl(t){return t.nodeType===9?t:t.ownerDocument}function If(t){switch(t){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function Km(t,e){if(t===0)switch(e){case"svg":return 1;case"math":return 2;default:return 0}return t===1&&e==="foreignObject"?0:t}function Jm(t,e,n,a){return n=Tl(n).createElement(t),n[Ht]=a,n[oe]=e,qt(n,t,e),Ot(n),n}function Ou(t,e){return t==="textarea"||t==="noscript"||typeof e.children=="string"||typeof e.children=="number"||typeof e.children=="bigint"||typeof e.dangerouslySetInnerHTML=="object"&&e.dangerouslySetInnerHTML!==null&&e.dangerouslySetInnerHTML.__html!=null}var ks=null;function Vb(){var t=window.event;return t&&t.type==="popstate"?t===ks?!1:(ks=t,!0):(ks=null,!1)}var Dc=typeof setTimeout=="function"?setTimeout:void 0,jb=typeof clearTimeout=="function"?clearTimeout:void 0,$f=typeof Promise=="function"?Promise:void 0,th=typeof requestAnimationFrame=="function"?requestAnimationFrame:Dc,Qb=typeof queueMicrotask=="function"?queueMicrotask:typeof $f<"u"?function(t){return $f.resolve(null).then(t).catch(Zb)}:Dc;function Zb(t){setTimeout(function(){throw t})}function ea(t){return t==="head"}function eh(t,e){var n=e,a=0;do{var i=n.nextSibling;if(t.removeChild(n),i&&i.nodeType===8)if(n=i.data,n==="/$"||n==="/&"){if(a===0){t.removeChild(i),Ei(e);return}a--}else if(n==="$"||n==="$?"||n==="$~"||n==="$!"||n==="&")a++;else if(n==="html")Rs(t.ownerDocument.documentElement);else if(n==="head"){n=t.ownerDocument.head,Rs(n);for(var l=n.firstChild;l;){var r=l.nextSibling,o=l.nodeName;l[zl]||o==="SCRIPT"||o==="STYLE"||o==="LINK"&&l.rel.toLowerCase()==="stylesheet"||n.removeChild(l),l=r}}else n==="body"&&Rs(t.ownerDocument.body);n=i}while(n);Ei(e)}function nh(t,e){var n=t;t=0;do{var a=n.nextSibling;if(n.nodeType===1?e?(n._stashedDisplay=n.style.display,n.style.display="none"):(n.style.display=n._stashedDisplay||"",n.getAttribute("style")===""&&n.removeAttribute("style")):n.nodeType===3&&(e?(n._stashedText=n.nodeValue,n.nodeValue=""):n.nodeValue=n._stashedText||""),a&&a.nodeType===8)if(n=a.data,n==="/$"){if(t===0)break;t--}else n!=="$"&&n!=="$?"&&n!=="$~"&&n!=="$!"||t++;n=a}while(n)}function Pm(t,e,n){if(e=CSS.escape(e)!==e?"r-"+btoa(e).replace(/=/g,""):e,t.style.viewTransitionName=e,n!=null&&(t.style.viewTransitionClass=n),n=getComputedStyle(t),n.display==="inline"){if(e=t.getClientRects(),e.length===1)var a=1;else for(var i=a=0;i<e.length;i++){var l=e[i];0<l.width&&0<l.height&&a++}a===1&&(t=t.style,t.display=e.length===1?"inline-block":"block",t.marginTop="-"+n.paddingTop,t.marginBottom="-"+n.paddingBottom)}}function Im(t,e){t=t.style,e=e.style;var n=e!=null?e.hasOwnProperty("viewTransitionName")?e.viewTransitionName:e.hasOwnProperty("view-transition-name")?e["view-transition-name"]:null:null;t.viewTransitionName=n==null||typeof n=="boolean"?"":(""+n).trim(),n=e!=null?e.hasOwnProperty("viewTransitionClass")?e.viewTransitionClass:e.hasOwnProperty("view-transition-class")?e["view-transition-class"]:null:null,t.viewTransitionClass=n==null||typeof n=="boolean"?"":(""+n).trim(),t.display==="inline-block"&&(e==null?t.display=t.margin="":(n=e.display,t.display=n==null||typeof n=="boolean"?"":n,n=e.margin,n!=null?t.margin=n:(n=e.hasOwnProperty("marginTop")?e.marginTop:e["margin-top"],t.marginTop=n==null||typeof n=="boolean"?"":n,e=e.hasOwnProperty("marginBottom")?e.marginBottom:e["margin-bottom"],t.marginBottom=e==null||typeof e=="boolean"?"":e)))}function $m(t,e,n){return n=n.ownerDocument.defaultView,{rect:t,abs:e.position==="absolute"||e.position==="fixed",clip:e.clipPath!=="none"||e.overflow!=="visible"||e.filter!=="none"||e.mask!=="none"||e.mask!=="none"||e.borderRadius!=="0px",view:0<=t.bottom&&0<=t.right&&t.top<=n.innerHeight&&t.left<=n.innerWidth}}function Uu(t){var e=t.getBoundingClientRect(),n=getComputedStyle(t);return $m(e,n,t)}function Fb(t){var e=t.getBoundingClientRect();e=new DOMRect(e.x+2e4,e.y+2e4,e.width,e.height);var n=getComputedStyle(t);return $m(e,n,t)}function Wb(t){return t.documentElement.clientHeight}function Kb(t){this.addEventListener("load",t),this.addEventListener("error",t)}function Jb(t,e,n,a,i,l,r,o,s){var c=e.nodeType===9?e:e.ownerDocument;try{var m=c.startViewTransition({update:function(){var d=c.defaultView,h=d.navigation&&d.navigation.transition,x=c.fonts.status;a();var T=[];if(x==="loaded"&&(Wb(c),c.fonts.status==="loading"&&T.push(c.fonts.ready)),x=T.length,t!==null)for(var E=t.suspenseyImages,f=0,u=0;u<E.length;u++){var g=E[u];if(!g.complete){var v=g.getBoundingClientRect();if(0<v.bottom&&0<v.right&&v.top<d.innerHeight&&v.left<d.innerWidth){if(f+=dg(g),f>Br){T.length=x;break}g=new Promise(Kb.bind(g)),T.push(g)}}}if(0<T.length)return d=Promise.race([Promise.all(T),new Promise(function(S){return setTimeout(S,500)})]).then(i,i),(h?Promise.allSettled([h.finished,d]):d).then(l,l);if(i(),h)return h.finished.then(l,l);l()},types:n});c.__reactViewTransition=m;var p=[];return m.ready.then(function(){for(var d=c.documentElement.getAnimations({subtree:!0}),h=0;h<d.length;h++){var x=d[h],T=x.effect,E=T.pseudoElement;if(E!=null&&E.startsWith("::view-transition")){p.push(x),x=T.getKeyframes();for(var f=E=void 0,u=!0,g=0;g<x.length;g++){var v=x[g],S=v.width;if(E===void 0)E=S;else if(E!==S){u=!1;break}if(S=v.height,f===void 0)f=S;else if(f!==S){u=!1;break}delete v.width,delete v.height,v.transform==="none"&&delete v.transform}u&&E!==void 0&&f!==void 0&&(T.setKeyframes(x),u=getComputedStyle(T.target,T.pseudoElement),u.width!==E||u.height!==f)&&(u=x[0],u.width=E,u.height=f,u=x[x.length-1],u.width=E,u.height=f,T.setKeyframes(x))}}r()},function(d){c.__reactViewTransition===m&&(c.__reactViewTransition=null);try{typeof d=="object"&&d!==null&&d.name==="InvalidStateError"&&(d.message==="View transition was skipped because document visibility state is hidden."||d.message==="Skipping view transition because document visibility state has become hidden."||d.message==="Skipping view transition because viewport size changed."||d.message==="Transition was aborted because of invalid state")&&(d=null),d!==null&&s(d)}finally{a(),i(),r()}}),m.finished.finally(function(){for(var d=0;d<p.length;d++)p[d].cancel();c.__reactViewTransition===m&&(c.__reactViewTransition=null),o()}),m}catch{return a(),i(),r(),null}}function ha(t,e){this._scope=document.documentElement,this._selector="::view-transition-"+t+"("+e+")"}ha.prototype.animate=function(t,e){return e=typeof e=="number"?{duration:e}:nt({},e),e.pseudoElement=this._selector,this._scope.animate(t,e)};ha.prototype.getAnimations=function(){for(var t=this._scope,e=this._selector,n=t.getAnimations({subtree:!0}),a=[],i=0;i<n.length;i++){var l=n[i].effect;l!==null&&l.target===t&&l.pseudoElement===e&&a.push(n[i])}return a};ha.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function tg(t){return{name:t,group:new ha("group",t),imagePair:new ha("image-pair",t),old:new ha("old",t),new:new ha("new",t)}}function xe(t){this._fragmentFiber=t,this._observers=this._eventListeners=null}xe.prototype.addEventListener=function(t,e,n){var a=null,i=null;if(!(n!=null&&typeof n!="boolean"&&(a=n.signal||null,a!==null&&a.aborted))){this._eventListeners===null&&(this._eventListeners=[]);var l=this._eventListeners;if(eg(l,t,e,n)===-1){var r=this,o=e;n!=null&&typeof n!="boolean"&&n.once===!0&&(o=function(s){r.removeEventListener(t,e,n),typeof e=="function"?e.call(this,s):e.handleEvent(s)}),a!==null&&(i=r.removeEventListener.bind(r,t,e,n),a.addEventListener("abort",i,{once:!0}),i=a.removeEventListener.bind(a,"abort",i)),a=Ti(n),l.push({type:t,listener:e,optionsOrUseCapture:n,attachedListener:o,cleanup:i}),re(this._fragmentFiber.child,!1,Pb,t,o,a)}this._eventListeners=l}};function Pb(t,e,n,a){return At(t).addEventListener(e,n,a),!1}xe.prototype.removeEventListener=function(t,e,n){var a=this._eventListeners;if(a!==null&&(e=eg(a,t,e,n),e!==-1)){var i=a[e];n=i.attachedListener;var l=i.cleanup;i=Ti(i.optionsOrUseCapture),re(this._fragmentFiber.child,!1,Ib,t,n,i),a.splice(e,1),l!==null&&l()}};function Ib(t,e,n,a){return At(t).removeEventListener(e,n,a),!1}function Ti(t){return t!=null&&typeof t!="boolean"&&(t.once===!0||t.signal instanceof AbortSignal)?{capture:t.capture,passive:t.passive}:t}function ah(t){return t==null?"c=0":typeof t=="boolean"?"c="+(t?"1":"0"):"c="+(t.capture?"1":"0")}function eg(t,e,n,a){if(t.length===0)return-1;a=ah(a);for(var i=0;i<t.length;i++){var l=t[i];if(l.type===e&&l.listener===n&&ah(l.optionsOrUseCapture)===a)return i}return-1}xe.prototype.dispatchEvent=function(t){var e=Ca(this._fragmentFiber);if(e===null)return!0;e=At(e);var n=this._eventListeners;if(n!==null&&0<n.length||!t.bubbles){var a=e.nodeType===9?e.createComment(""):document.createTextNode("");if(n)for(var i=0;i<n.length;i++){var l=n[i];a.addEventListener(l.type,l.attachedListener,Ti(l.optionsOrUseCapture))}if(e.appendChild(a),t=a.dispatchEvent(t),n)for(i=0;i<n.length;i++)l=n[i],a.removeEventListener(l.type,l.attachedListener,Ti(l.optionsOrUseCapture));return e.removeChild(a),t}return e.dispatchEvent(t)};xe.prototype.focus=function(t){re(this._fragmentFiber.child,!0,ng,t,void 0,void 0)};function ng(t,e){return t.tag===6?!1:(t=At(t),c1(t,e))}xe.prototype.focusLast=function(t){var e=[];re(this._fragmentFiber.child,!0,Oc,e,void 0,void 0);for(var n=e.length-1;0<=n&&!ng(e[n],t);n--);};function Oc(t,e){return e.push(t),!1}xe.prototype.blur=function(){var t=Ca(this._fragmentFiber);t!==null&&(t=At(t),t=Tl(t).activeElement,t!==null&&re(this._fragmentFiber.child,!1,$b,t,void 0,void 0))};function $b(t,e){return t.tag===6?!1:(t=At(t),t===e||t.contains(e)?(e.blur(),!0):!1)}xe.prototype.observeUsing=function(t){this._observers===null&&(this._observers=new Set),this._observers.add(t),re(this._fragmentFiber.child,!1,t1,t,void 0,void 0)};function t1(t,e){return t.tag===6||(t=At(t),e.observe(t)),!1}xe.prototype.unobserveUsing=function(t){var e=this._observers;if(e!==null&&e.has(t)){e.delete(t),re(this._fragmentFiber.child,!1,e1,t,void 0,void 0);for(var n=e=0;n<Le.length;n++){var a=Le[n];a.fragmentInstance===this&&a.observer===t?t.unobserve(a.instance):Le[e++]=a}Le.length=e}};function e1(t,e){return t.tag===6||(t=At(t),e.unobserve(t)),!1}var Le=[],zs=!1;function n1(t,e,n){Le.push({fragmentInstance:t,observer:e,instance:n}),zs||(zs=!0,d1(function(){zs=!1;var a=Le;Le=[];for(var i=0;i<a.length;i++){var l=a[i];l.observer.unobserve(l.instance)}}))}xe.prototype.getClientRects=function(){var t=[];return re(this._fragmentFiber.child,!1,a1,t,void 0,void 0),t};function a1(t,e){if(t.tag===6){t=t.stateNode;var n=t.ownerDocument.createRange();n.selectNodeContents(t),e.push.apply(e,n.getClientRects())}else t=At(t),e.push.apply(e,t.getClientRects());return!1}xe.prototype.getRootNode=function(t){var e=Ca(this._fragmentFiber);return e===null?this:At(e).getRootNode(t)};xe.prototype.compareDocumentPosition=function(t){var e=Ca(this._fragmentFiber);if(e===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var n=[];re(this._fragmentFiber.child,!1,Oc,n,void 0,void 0);var a=At(e);if(n.length===0){if(n=a,Od(this._fragmentFiber)){t:{for(e=this._fragmentFiber.return;e!==null;){if(e.tag===4){e=e.stateNode.containerInfo;break t}if(e.tag===3||e.tag===5||e.tag===27)break;e=e.return}e=null}e!=null&&(n=e)}e=this._fragmentFiber;var i=a=n.compareDocumentPosition(t);return n===t?i=Node.DOCUMENT_POSITION_CONTAINS:a&Node.DOCUMENT_POSITION_CONTAINED_BY&&(n=_h(e)[1],n===null?i=Node.DOCUMENT_POSITION_PRECEDING:(t=At(n).compareDocumentPosition(t),i=t===0||t&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),i|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}e=At(n[0]),i=At(n[n.length-1]);var l=Od(this._fragmentFiber)?e.parentElement:a;if(l==null)return Node.DOCUMENT_POSITION_DISCONNECTED;a=l.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_CONTAINED_BY,l=l.compareDocumentPosition(i)&Node.DOCUMENT_POSITION_CONTAINED_BY;var r=e.compareDocumentPosition(t),o=i.compareDocumentPosition(t),s=r&Node.DOCUMENT_POSITION_CONTAINED_BY||o&Node.DOCUMENT_POSITION_CONTAINED_BY;return o=a&&l&&r&Node.DOCUMENT_POSITION_FOLLOWING&&o&Node.DOCUMENT_POSITION_PRECEDING,e=a&&e===t||l&&i===t||s||o?Node.DOCUMENT_POSITION_CONTAINED_BY:!a&&e===t||!l&&i===t?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:r,e&Node.DOCUMENT_POSITION_DISCONNECTED||e&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||i1(e,this._fragmentFiber,n[0],n[n.length-1],t)?e:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function i1(t,e,n,a,i){var l=fa(i);if(t&Node.DOCUMENT_POSITION_CONTAINED_BY){if(n=!!l)t:{for(;l!==null;){if(l.tag===7&&(l===e||l.alternate===e)){n=!0;break t}l=l.return}n=!1}return n}if(t&Node.DOCUMENT_POSITION_CONTAINS){if(l===null)return l=i.ownerDocument,i===l||i===l.documentElement||i===l.body;t:{for(l=e,e=Ca(e);l!==null;){if(!(l.tag!==5&&l.tag!==3&&l.tag!==27||l!==e&&l.alternate!==e)){l=!0;break t}l=l.return}l=!1}return l}return t&Node.DOCUMENT_POSITION_PRECEDING?((e=!!l)&&!(e=l===n)&&(e=Bs(n,l,Ud),e===null?e=!1:(re(e,!0,Dp,l,n),l=Qa,Qa=null,e=l!==null)),e):t&Node.DOCUMENT_POSITION_FOLLOWING?((e=!!l)&&!(e=l===a)&&(e=Bs(a,l,Ud),e===null?e=!1:(re(e,!0,Op,l,a),l=Qa,Ns=Qa=null,e=l!==null)),e):!1}function ih(t,e){var n=t.ownerDocument.createRange();n.selectNodeContents(t),t=n.getBoundingClientRect(),window.scrollTo(window.scrollX+t.left,e?window.scrollY+t.top:window.scrollY+t.bottom-window.innerHeight)}xe.prototype.scrollIntoView=function(t){if(typeof t=="object")throw Error(y(566));var e=[];re(this._fragmentFiber.child,!1,Oc,e,void 0,void 0);var n=t!==!1;if(e.length===0){var a=_h(this._fragmentFiber);if(a=n?a[1]||a[0]||Ca(this._fragmentFiber):a[0]||a[1],a===null)return;if(a.tag===6){t=At(a),ih(t,n);return}if(a=At(a),a.nodeType!==9){if(a.nodeType===11){n="host"in a?a.host:null,n!==null&&n.scrollIntoView(t);return}a.scrollIntoView(t)}}for(a=n?e.length-1:0;a!==(n?-1:e.length);){var i=e[a];i.tag===6?(i=At(i),ih(i,n)):At(i).scrollIntoView(t),a+=n?-1:1}};function l1(t,e){return t=At(t),ag(t,e),!1}function ag(t,e){t.reactFragments==null&&(t.reactFragments=new Set),t.reactFragments.add(e)}function ig(t,e){var n=e._eventListeners;if(n!==null)for(var a=0;a<n.length;a++){var i=n[a];t.addEventListener(i.type,i.attachedListener,Ti(i.optionsOrUseCapture))}t.nodeType!==3&&(n=e._observers,n!==null&&n.forEach(function(l){for(var r=0,o=0;o<Le.length;o++){var s=Le[o];(s.fragmentInstance!==e||s.observer!==l||s.instance!==t)&&(Le[r++]=s)}Le.length=r,l.observe(t)}),ag(t,e))}function r1(t,e){var n=e._eventListeners;if(n!==null)for(var a=0;a<n.length;a++){var i=n[a];t.removeEventListener(i.type,i.attachedListener,Ti(i.optionsOrUseCapture))}t.nodeType!==3&&(n=e._observers,n!==null&&n.forEach(function(l){typeof l.rootMargin=="string"?n1(e,l,t):l.unobserve(t)}),t.reactFragments!=null&&t.reactFragments.delete(e))}function Lu(t){var e=t.firstChild;for(e&&e.nodeType===10&&(e=e.nextSibling);e;){var n=e;switch(e=e.nextSibling,n.nodeName){case"HTML":case"HEAD":case"BODY":Lu(n),ho(n);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(n.rel.toLowerCase()==="stylesheet")continue}t.removeChild(n)}}function o1(t,e,n,a){for(;t.nodeType===1;){var i=n;if(t.nodeName.toLowerCase()!==e.toLowerCase()){if(!a&&(t.nodeName!=="INPUT"||t.type!=="hidden"))break}else if(a){if(!t[zl])switch(e){case"meta":if(!t.hasAttribute("itemprop"))break;return t;case"link":if(l=t.getAttribute("rel"),l==="stylesheet"&&t.hasAttribute("data-precedence"))break;if(l!==i.rel||t.getAttribute("href")!==(i.href==null||i.href===""?null:i.href)||t.getAttribute("crossorigin")!==(i.crossOrigin==null?null:i.crossOrigin)||t.getAttribute("title")!==(i.title==null?null:i.title))break;return t;case"style":if(t.hasAttribute("data-precedence"))break;return t;case"script":if(l=t.getAttribute("src"),(l!==(i.src==null?null:i.src)||t.getAttribute("type")!==(i.type==null?null:i.type)||t.getAttribute("crossorigin")!==(i.crossOrigin==null?null:i.crossOrigin))&&l&&t.hasAttribute("async")&&!t.hasAttribute("itemprop"))break;return t;default:return t}}else if(e==="input"&&t.type==="hidden"){var l=i.name==null?null:""+i.name;if(i.type==="hidden"&&t.getAttribute("name")===l)return t}else return t;if(t=ke(t.nextSibling),t===null)break}return null}function s1(t,e,n){if(e==="")return null;for(;t.nodeType!==3;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!n||(t=ke(t.nextSibling),t===null))return null;return t}function lg(t,e){for(;t.nodeType!==8;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!e||(t=ke(t.nextSibling),t===null))return null;return t}function Hu(t){return t.data==="$?"||t.data==="$~"}function Uc(t){return t.data==="$!"||t.data==="$?"&&t.ownerDocument.readyState!=="loading"}function u1(t,e){var n=t.ownerDocument;if(t.data==="$~")t._reactRetry=e;else if(t.data!=="$?"||n.readyState!=="loading")e();else{var a=function(){e(),n.removeEventListener("DOMContentLoaded",a)};n.addEventListener("DOMContentLoaded",a),t._reactRetry=a}}function ke(t){for(;t!=null;t=t.nextSibling){var e=t.nodeType;if(e===1||e===3)break;if(e===8){if(e=t.data,e==="$"||e==="$!"||e==="$?"||e==="$~"||e==="&"||e==="F!"||e==="F")break;if(e==="/$"||e==="/&")return null}}return t}var Gu=null;function lh(t){t=t.nextSibling;for(var e=0;t;){if(t.nodeType===8){var n=t.data;if(n==="/$"||n==="/&"){if(e===0)return ke(t.nextSibling);e--}else n!=="$"&&n!=="$!"&&n!=="$?"&&n!=="$~"&&n!=="&"||e++}t=t.nextSibling}return null}function rh(t){t=t.previousSibling;for(var e=0;t;){if(t.nodeType===8){var n=t.data;if(n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"){if(e===0)return t;e--}else n!=="/$"&&n!=="/&"||e++}t=t.previousSibling}return null}function c1(t,e){function n(){a=!0}if(t.ownerDocument.activeElement===t)return!0;var a=!1;try{t.ownerDocument.addEventListener("focus",n,!0),(t.focus||HTMLElement.prototype.focus).call(t,e)}finally{t.ownerDocument.removeEventListener("focus",n,!0)}return a}function d1(t){th(function(){th(function(e){return t(e)})})}function rg(t,e,n){switch(e=Tl(n),t){case"html":if(t=e.documentElement,!t)throw Error(y(452));return t;case"head":if(t=e.head,!t)throw Error(y(453));return t;case"body":if(t=e.body,!t)throw Error(y(454));return t;default:throw Error(y(451))}}function og(t,e,n){for(var a in n){var i=n[a];n.hasOwnProperty(a)&&i!=null&&I(t,e,a,null,Xb,i)}n.dangerouslySetInnerHTML!=null&&(t.textContent=""),t.onclick===Ke&&(t.onclick=null),ho(t)}function Rs(t){for(var e=t.attributes;e.length;)t.removeAttributeNode(e[0]);ho(t)}var ze=new Map,oh=new Set;function Sl(t){if(typeof t.getRootNode=="function"){var e=t.getRootNode();if(e.nodeType===9||e.nodeType===11)return e}return t.nodeType===9?t:t.ownerDocument}var xn=K.d;K.d={f:f1,r:h1,D:m1,C:g1,L:p1,m:v1,X:y1,S:b1,M:x1};function f1(){var t=xn.f(),e=Co();return t||e}function h1(t){var e=Ci(t);e!==null&&e.tag===5&&e.type==="form"?Q0(e):xn.r(t)}var Ri=typeof document>"u"?null:document;function sg(t,e,n){var a=Ri;if(a&&typeof e=="string"&&e){var i=Ae(e);i='link[rel="'+t+'"][href="'+i+'"]',typeof n=="string"&&(i+='[crossorigin="'+n+'"]'),oh.has(i)||(oh.add(i),t={rel:t,crossOrigin:n,href:e},a.querySelector(i)===null&&(e=a.createElement("link"),qt(e,"link",t),Ot(e),a.head.appendChild(e)))}}function m1(t){xn.D(t),sg("dns-prefetch",t,null)}function g1(t,e){xn.C(t,e),sg("preconnect",t,e)}function p1(t,e,n){xn.L(t,e,n);var a=Ri;if(a&&t&&e){var i='link[rel="preload"][as="'+Ae(e)+'"]';e==="image"&&n&&n.imageSrcSet?(i+='[imagesrcset="'+Ae(n.imageSrcSet)+'"]',typeof n.imageSizes=="string"&&(i+='[imagesizes="'+Ae(n.imageSizes)+'"]')):i+='[href="'+Ae(t)+'"]';var l=i;switch(e){case"style":l=Si(t);break;case"script":l=Ni(t)}if(!(ze.has(l)||(t=nt({rel:"preload",href:e==="image"&&n&&n.imageSrcSet?void 0:t,as:e},n),ze.set(l,t),a.querySelector(i)!==null||e==="style"&&a.querySelector(Ul(l))||e==="script"&&a.querySelector(Ll(l))))){var r=a.createElement("link");qt(r,"link",t),e==="style"&&(r[Xr]=!0,r.onload=r.onerror=function(){Lh(r)}),Ot(r),a.head.appendChild(r)}}}function v1(t,e){xn.m(t,e);var n=Ri;if(n&&t){var a=e&&typeof e.as=="string"?e.as:"script",i='link[rel="modulepreload"][as="'+Ae(a)+'"][href="'+Ae(t)+'"]',l=i;switch(a){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":l=Ni(t)}if(!ze.has(l)&&(t=nt({rel:"modulepreload",href:t},e),ze.set(l,t),n.querySelector(i)===null)){switch(a){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(n.querySelector(Ll(l)))return}a=n.createElement("link"),qt(a,"link",t),Ot(a),n.head.appendChild(a)}}}function b1(t,e,n){xn.S(t,e,n);var a=Ri;if(a&&t){var i=ai(a).hoistableStyles,l=Si(t);e=e||"default";var r=i.get(l);if(!r){var o={loading:0,preload:null};if(r=a.querySelector(Ul(l)))o.loading=5;else{t=nt({rel:"stylesheet",href:t,"data-precedence":e},n),(n=ze.get(l))&&Lc(t,n);var s=r=a.createElement("link");Ot(s),qt(s,"link",t),s._p=new Promise(function(c,m){s.onload=c,s.onerror=m}),s.addEventListener("load",function(){o.loading|=1}),s.addEventListener("error",function(){o.loading|=2}),o.loading|=4,Rr(r,e,a)}r={type:"stylesheet",instance:r,count:1,state:o},i.set(l,r)}}}function y1(t,e){xn.X(t,e);var n=Ri;if(n&&t){var a=ai(n).hoistableScripts,i=Ni(t),l=a.get(i);l||(l=n.querySelector(Ll(i)),l||(t=nt({src:t,async:!0},e),(e=ze.get(i))&&Hc(t,e),l=n.createElement("script"),Ot(l),qt(l,"link",t),n.head.appendChild(l)),l={type:"script",instance:l,count:1,state:null},a.set(i,l))}}function x1(t,e){xn.M(t,e);var n=Ri;if(n&&t){var a=ai(n).hoistableScripts,i=Ni(t),l=a.get(i);l||(l=n.querySelector(Ll(i)),l||(t=nt({src:t,async:!0,type:"module"},e),(e=ze.get(i))&&Hc(t,e),l=n.createElement("script"),Ot(l),qt(l,"link",t),n.head.appendChild(l)),l={type:"script",instance:l,count:1,state:null},a.set(i,l))}}function sh(t,e,n,a){var i=(i=Gn.current)?Sl(i):null;if(!i)throw Error(y(446));switch(t){case"meta":case"title":return null;case"style":return typeof n.precedence=="string"&&typeof n.href=="string"?(n=Si(n.href),e=ai(i).hoistableStyles,a=e.get(n),a||(a={type:"style",instance:null,count:0,state:null},e.set(n,a)),a):{type:"void",instance:null,count:0,state:null};case"link":if(n.rel==="stylesheet"&&typeof n.href=="string"&&typeof n.precedence=="string"){t=Si(n.href);var l=ai(i).hoistableStyles,r=l.get(t);if(r||(i=i.ownerDocument||i,r={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},l.set(t,r),(l=i.querySelector(Ul(t)))?l._p||(r.instance=l,r.state.loading=5):(l=ze.get(t),l||(l={rel:"preload",as:"style",href:n.href,crossOrigin:n.crossOrigin,integrity:n.integrity,media:n.media,hrefLang:n.hrefLang,referrerPolicy:n.referrerPolicy},ze.set(t,l)),T1(i,t,l,r.state))),e&&a===null)throw Error(y(528,""));return r}if(e&&a!==null)throw Error(y(529,""));return null;case"script":return e=n.async,n=n.src,typeof n=="string"&&e&&typeof e!="function"&&typeof e!="symbol"?(n=Ni(n),e=ai(i).hoistableScripts,a=e.get(n),a||(a={type:"script",instance:null,count:0,state:null},e.set(n,a)),a):{type:"void",instance:null,count:0,state:null};default:throw Error(y(444,t))}}function Si(t){return'href="'+Ae(t)+'"'}function Ul(t){return'link[rel="stylesheet"]['+t+"]"}function ug(t){return nt({},t,{"data-precedence":t.precedence,precedence:null})}function T1(t,e,n,a){if(e=t.querySelector('link[rel="preload"][as="style"]['+e+"]")){if(e[Xr]!==!0){a.loading=1;return}}else e=t.createElement("link"),e[Xr]=!0,e.onload=e.onerror=Lh.bind(null,e),qt(e,"link",n),Ot(e),t.head.appendChild(e);a.preload=e,e.addEventListener("load",function(){return a.loading|=1}),e.addEventListener("error",function(){return a.loading|=2})}function Ni(t){return'[src="'+Ae(t)+'"]'}function Ll(t){return"script[async]"+t}function uh(t,e,n){if(e.count++,e.instance===null)switch(e.type){case"style":var a=t.querySelector('style[data-href~="'+Ae(n.href)+'"]');if(a)return e.instance=a,Ot(a),a;var i=nt({},n,{"data-href":n.href,"data-precedence":n.precedence,href:null,precedence:null});return a=(t.ownerDocument||t).createElement("style"),Ot(a),qt(a,"style",i),Rr(a,n.precedence,t),e.instance=a;case"stylesheet":i=Si(n.href);var l=t.querySelector(Ul(i));if(l)return e.state.loading|=4,e.instance=l,Ot(l),l;a=ug(n),(i=ze.get(i))&&Lc(a,i),l=(t.ownerDocument||t).createElement("link"),Ot(l);var r=l;return r._p=new Promise(function(o,s){r.onload=o,r.onerror=s}),qt(l,"link",a),e.state.loading|=4,Rr(l,n.precedence,t),e.instance=l;case"script":return l=Ni(n.src),(i=t.querySelector(Ll(l)))?(e.instance=i,Ot(i),i):(a=n,(i=ze.get(l))&&(a=nt({},n),Hc(a,i)),t=t.ownerDocument||t,i=t.createElement("script"),Ot(i),qt(i,"link",a),t.head.appendChild(i),e.instance=i);case"void":return null;default:throw Error(y(443,e.type))}else e.type==="stylesheet"&&(e.state.loading&4)===0&&(a=e.instance,e.state.loading|=4,Rr(a,n.precedence,t));return e.instance}function Rr(t,e,n){for(var a=n.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),i=a.length?a[a.length-1]:null,l=i,r=0;r<a.length;r++){var o=a[r];if(o.dataset.precedence===e)l=o;else if(l!==i)break}l?l.parentNode.insertBefore(t,l.nextSibling):(e=n.nodeType===9?n.head:n,e.insertBefore(t,e.firstChild))}function Lc(t,e){t.crossOrigin==null&&(t.crossOrigin=e.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=e.referrerPolicy),t.title==null&&(t.title=e.title)}function Hc(t,e){t.crossOrigin==null&&(t.crossOrigin=e.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=e.referrerPolicy),t.integrity==null&&(t.integrity=e.integrity)}var Nr=null;function ch(t,e,n){if(Nr===null){var a=new Map,i=Nr=new Map;i.set(n,a)}else i=Nr,a=i.get(n),a||(a=new Map,i.set(n,a));if(a.has(t))return a;for(a.set(t,null),n=n.getElementsByTagName(t),i=0;i<n.length;i++){var l=n[i];if(!(l[zl]||l[Ht]||t==="link"&&l.getAttribute("rel")==="stylesheet")&&l.namespaceURI!=="http://www.w3.org/2000/svg"){var r=l.getAttribute(e)||"";r=t+r;var o=a.get(r);o?o.push(l):a.set(r,[l])}}return a}function Xu(t,e,n){t=t.ownerDocument||t,t.head.insertBefore(n,e==="title"?t.querySelector("head > title"):null)}function S1(t,e,n){if(n===1||e.itemProp!=null)return!1;switch(t){case"meta":case"title":return!0;case"style":if(typeof e.precedence!="string"||typeof e.href!="string"||e.href==="")break;return!0;case"link":if(typeof e.rel!="string"||typeof e.href!="string"||e.href===""||e.onLoad||e.onError)break;return e.rel==="stylesheet"?(t=e.disabled,typeof e.precedence=="string"&&t==null):!0;case"script":if(e.async&&typeof e.async!="function"&&typeof e.async!="symbol"&&!e.onLoad&&!e.onError&&e.src&&typeof e.src=="string")return!0}return!1}function dh(t,e){return t==="img"&&e.src!=null&&e.src!==""&&e.onLoad==null&&e.loading!=="lazy"}function cg(t){return!(t.type==="stylesheet"&&(t.state.loading&3)===0)}function dg(t){return(t.width||100)*(t.height||100)*(typeof devicePixelRatio=="number"?devicePixelRatio:1)*.25}function fh(t,e){typeof e.decode=="function"&&(t.imgCount++,e.complete||(t.imgBytes+=dg(e),t.suspenseyImages.push(e)),t=E1.bind(t),e.decode().then(t,t))}function w1(t,e,n,a){if(n.type==="stylesheet"&&(typeof a.media!="string"||matchMedia(a.media).matches!==!1)&&(n.state.loading&4)===0){if(n.instance===null){var i=Si(a.href),l=e.querySelector(Ul(i));if(l){e=l._p,e!==null&&typeof e=="object"&&typeof e.then=="function"&&(t.count++,t=wl.bind(t),e.then(t,t)),n.state.loading|=4,n.instance=l,Ot(l);return}l=e.ownerDocument||e,a=ug(a),(i=ze.get(i))&&Lc(a,i),l=l.createElement("link"),Ot(l);var r=l;r._p=new Promise(function(o,s){r.onload=o,r.onerror=s}),qt(l,"link",a),n.instance=l}t.stylesheets===null&&(t.stylesheets=new Map),t.stylesheets.set(n,e),(e=n.state.preload)&&(n.state.loading&3)===0&&(t.count++,n=wl.bind(t),e.addEventListener("load",n),e.addEventListener("error",n))}}var Br=0;function _1(t,e){return t.stylesheets&&t.count===0&&Dr(t,t.stylesheets),0<t.count||0<t.imgCount?function(n){var a=setTimeout(function(){if(t.stylesheets&&Dr(t,t.stylesheets),t.unsuspend){var l=t.unsuspend;t.unsuspend=null,l()}},6e4+e);0<t.imgBytes&&Br===0&&(Br=62500*qb());var i=setTimeout(function(){if(t.waitingForImages=!1,t.count===0&&(t.stylesheets&&Dr(t,t.stylesheets),t.unsuspend)){var l=t.unsuspend;t.unsuspend=null,l()}},(t.imgBytes>Br?50:800)+e);return t.unsuspend=n,function(){t.unsuspend=null,clearTimeout(a),clearTimeout(i)}}:null}function fg(t){if(t.count===0&&(t.imgCount===0||!t.waitingForImages)){if(t.stylesheets)Dr(t,t.stylesheets);else if(t.unsuspend){var e=t.unsuspend;t.unsuspend=null,e()}}}function wl(){this.count--,fg(this)}function E1(){this.imgCount--,fg(this)}var uo=null;function Dr(t,e){t.stylesheets=null,t.unsuspend!==null&&(t.count++,uo=new Map,e.forEach(A1,t),uo=null,wl.call(t))}function A1(t,e){if(!(e.state.loading&4)){var n=uo.get(t);if(n)var a=n.get(null);else{n=new Map,uo.set(t,n);for(var i=t.querySelectorAll("link[data-precedence],style[data-precedence]"),l=0;l<i.length;l++){var r=i[l];(r.nodeName==="LINK"||r.getAttribute("media")!=="not all")&&(n.set(r.dataset.precedence,r),a=r)}a&&n.set(null,a)}i=e.instance,r=i.getAttribute("data-precedence"),l=n.get(r)||a,l===a&&n.set(null,i),n.set(r,i),this.count++,a=wl.bind(this),i.addEventListener("load",a),i.addEventListener("error",a),l?l.parentNode.insertBefore(i,l.nextSibling):(t=t.nodeType===9?t.head:t,t.insertBefore(i,t.firstChild)),e.state.loading|=4}}var wi={$$typeof:We,Provider:null,Consumer:null,_currentValue:ma,_currentValue2:ma,_threadCount:0};function C1(t,e,n,a,i,l,r,o,s){this.tag=1,this.containerInfo=t,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=ls(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=ls(0),this.hiddenUpdates=ls(null),this.identifierPrefix=a,this.onUncaughtError=i,this.onCaughtError=l,this.onRecoverableError=r,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=s,this.transitionTypes=null,this.incompleteTransitions=new Map}function hg(t,e,n,a,i,l,r,o,s,c,m,p){return t=new C1(t,e,n,r,s,c,m,p,o),e=1,l===!0&&(e|=24),l=ie(3,null,null,e),t.current=l,l.stateNode=t,e=ic(),e.refCount++,t.pooledCache=e,e.refCount++,l.memoizedState={element:a,isDehydrated:n,cache:e},oc(l),t}function mg(t){return t?(t=$a,t):$a}function gg(t,e,n,a,i,l){i=mg(i),a.context===null?a.context=i:a.pendingContext=i,a=Yn(e),a.payload={element:n},l=l===void 0?null:l,l!==null&&(a.callback=l),n=qn(t,a,e),n!==null&&(le(n,t,e),el(n,t,e))}function hh(t,e){if(t=t.memoizedState,t!==null&&t.dehydrated!==null){var n=t.retryLane;t.retryLane=n!==0&&n<e?n:e}}function Gc(t,e){hh(t,e),(t=t.alternate)&&hh(t,e)}function pg(t){if(t.tag===13||t.tag===31){var e=za(t,67108864);e!==null&&le(e,t,67108864),Gc(t,67108864)}}function mh(t){if(t.tag===13||t.tag===31){var e=be();e=Zu(e);var n=za(t,e);n!==null&&le(n,t,e),Gc(t,e)}}var _i=!0;function M1(t,e,n,a){var i=R.T;R.T=null;var l=K.p;try{K.p=2,Xc(t,e,n,a)}finally{K.p=l,R.T=i}}function k1(t,e,n,a){var i=R.T;R.T=null;var l=K.p;try{K.p=8,Xc(t,e,n,a)}finally{K.p=l,R.T=i}}function Xc(t,e,n,a){if(_i){var i=Yu(a);if(i===null)Ms(t,e,a,co,n),gh(t,a);else if(R1(i,t,e,n,a))a.stopPropagation();else if(gh(t,a),e&4&&-1<z1.indexOf(t)){for(;i!==null;){var l=Ci(i);if(l!==null)switch(l.tag){case 3:if(l=l.stateNode,l.current.memoizedState.isDehydrated){var r=ua(l.pendingLanes);if(r!==0){var o=l;for(o.pendingLanes|=2,o.entangledLanes|=2;r;){var s=1<<31-ve(r);o.entanglements[1]|=s,r&=~s}nn(l),(W&6)===0&&(io=ge()+500,Ol(0,!1))}}break;case 31:case 13:o=za(l,2),o!==null&&le(o,l,2),Co(),Gc(l,2)}if(l=Yu(a),l===null&&Ms(t,e,a,co,n),l===i)break;i=l}i!==null&&a.stopPropagation()}else Ms(t,e,a,null,n)}}function Yu(t){return t=Ku(t),Yc(t)}var co=null;function Yc(t){if(co=null,t=fa(t),t!==null){var e=Al(t);if(e===null)t=null;else{var n=e.tag;if(n===13){if(t=Th(e),t!==null)return t;t=null}else if(n===31){if(t=Sh(e),t!==null)return t;t=null}else if(n===3){if(e.stateNode.current.memoizedState.isDehydrated)return e.tag===3?e.stateNode.containerInfo:null;t=null}else e!==t&&(t=null)}}return co=t,null}function vg(t){switch(t){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(jp()){case Mh:return 2;case kh:return 8;case Gr:case Qp:return 32;case zh:return 268435456;default:return 32}default:return 32}}var qu=!1,Zn=null,Fn=null,Wn=null,_l=new Map,El=new Map,Nn=[],z1="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function gh(t,e){switch(t){case"focusin":case"focusout":Zn=null;break;case"dragenter":case"dragleave":Fn=null;break;case"mouseover":case"mouseout":Wn=null;break;case"pointerover":case"pointerout":_l.delete(e.pointerId);break;case"gotpointercapture":case"lostpointercapture":El.delete(e.pointerId)}}function ji(t,e,n,a,i,l){return t===null||t.nativeEvent!==l?(t={blockedOn:e,domEventName:n,eventSystemFlags:a,nativeEvent:l,targetContainers:[i]},e!==null&&(e=Ci(e),e!==null&&pg(e)),t):(t.eventSystemFlags|=a,e=t.targetContainers,i!==null&&e.indexOf(i)===-1&&e.push(i),t)}function R1(t,e,n,a,i){switch(e){case"focusin":return Zn=ji(Zn,t,e,n,a,i),!0;case"dragenter":return Fn=ji(Fn,t,e,n,a,i),!0;case"mouseover":return Wn=ji(Wn,t,e,n,a,i),!0;case"pointerover":var l=i.pointerId;return _l.set(l,ji(_l.get(l)||null,t,e,n,a,i)),!0;case"gotpointercapture":return l=i.pointerId,El.set(l,ji(El.get(l)||null,t,e,n,a,i)),!0}return!1}function bg(t){var e=fa(t.target);if(e!==null){var n=Al(e);if(n!==null){if(e=n.tag,e===13){if(e=Th(n),e!==null){t.blockedOn=e,Xd(t.priority,function(){mh(n)});return}}else if(e===31){if(e=Sh(n),e!==null){t.blockedOn=e,Xd(t.priority,function(){mh(n)});return}}else if(e===3&&n.stateNode.current.memoizedState.isDehydrated){t.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}t.blockedOn=null}function Or(t){if(t.blockedOn!==null)return!1;for(var e=t.targetContainers;0<e.length;){var n=Yu(t.nativeEvent);if(n===null){n=t.nativeEvent;var a=new n.constructor(n.type,n);Qs=a,n.target.dispatchEvent(a),Qs=null}else return e=Ci(n),e!==null&&pg(e),t.blockedOn=n,!1;e.shift()}return!0}function ph(t,e,n){Or(t)&&n.delete(e)}function N1(){qu=!1,Zn!==null&&Or(Zn)&&(Zn=null),Fn!==null&&Or(Fn)&&(Fn=null),Wn!==null&&Or(Wn)&&(Wn=null),_l.forEach(ph),El.forEach(ph)}function gr(t,e){t.blockedOn===e&&(t.blockedOn=null,qu||(qu=!0,Ct.unstable_scheduleCallback(Ct.unstable_NormalPriority,N1)))}var pr=null;function vh(t){pr!==t&&(pr=t,Ct.unstable_scheduleCallback(Ct.unstable_NormalPriority,function(){pr===t&&(pr=null);for(var e=0;e<t.length;e+=3){var n=t[e],a=t[e+1],i=t[e+2];if(typeof a!="function"){if(Yc(a||n)===null)continue;break}var l=Ci(n);l!==null&&(t.splice(e,3),e-=3,ou(l,{pending:!0,data:i,method:n.method,action:a},a,i))}}))}function Ei(t){function e(s){return gr(s,t)}Zn!==null&&gr(Zn,t),Fn!==null&&gr(Fn,t),Wn!==null&&gr(Wn,t),_l.forEach(e),El.forEach(e);for(var n=0;n<Nn.length;n++){var a=Nn[n];a.blockedOn===t&&(a.blockedOn=null)}for(;0<Nn.length&&(n=Nn[0],n.blockedOn===null);)bg(n),n.blockedOn===null&&Nn.shift();if(n=(t.ownerDocument||t).$$reactFormReplay,n!=null)for(a=0;a<n.length;a+=3){var i=n[a],l=n[a+1],r=i[oe]||null;if(typeof l=="function")r||vh(n);else if(r){var o=null;if(l&&l.hasAttribute("formAction")){if(i=l,r=l[oe]||null)o=r.formAction;else if(Yc(i)!==null)continue}else o=r.action;typeof o=="function"?n[a+1]=o:(n.splice(a,3),a-=3),vh(n)}}}function yg(){function t(l){l.canIntercept&&l.info==="react-transition"&&l.intercept({handler:function(){return new Promise(function(r){return i=r})},focusReset:"manual",scroll:"manual"})}function e(){i!==null&&(i(),i=null),a||setTimeout(n,20)}function n(){if(!a&&!navigation.transition){var l=navigation.currentEntry;l&&l.url!=null&&navigation.navigate(l.url,{state:l.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var a=!1,i=null;return navigation.addEventListener("navigate",t),navigation.addEventListener("navigatesuccess",e),navigation.addEventListener("navigateerror",e),setTimeout(n,100),function(){a=!0,navigation.removeEventListener("navigate",t),navigation.removeEventListener("navigatesuccess",e),navigation.removeEventListener("navigateerror",e),i!==null&&(i(),i=null)}}}function qc(t){this._internalRoot=t}zo.prototype.render=qc.prototype.render=function(t){var e=this._internalRoot;if(e===null)throw Error(y(409));var n=e.current,a=be();gg(n,a,t,e,null,null)};zo.prototype.unmount=qc.prototype.unmount=function(){var t=this._internalRoot;if(t!==null){this._internalRoot=null;var e=t.containerInfo;gg(t.current,2,null,t,null,null),Co(),e[Ai]=null}};function zo(t){this._internalRoot=t}zo.prototype.unstable_scheduleHydration=function(t){if(t){var e=Uh();t={blockedOn:null,target:t,priority:e};for(var n=0;n<Nn.length&&e!==0&&e<Nn[n].priority;n++);Nn.splice(n,0,t),n===0&&bg(t)}};var bh=yh.version;if(bh!=="19.3.1")throw Error(y(527,bh,"19.3.1"));K.findDOMNode=function(t){var e=t._reactInternals;if(e===void 0)throw typeof t.render=="function"?Error(y(188)):(t=Object.keys(t).join(","),Error(y(268,t)));return t=Bp(e),t=t!==null?wh(t):null,t=t===null?null:t.stateNode,t};var B1={bundleType:0,version:"19.3.1",rendererPackageName:"react-dom",currentDispatcherRef:R,reconcilerVersion:"19.3.1"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"&&(Qi=__REACT_DEVTOOLS_GLOBAL_HOOK__,!Qi.isDisabled&&Qi.supportsFiber))try{Cl=Qi.inject(B1),pe=Qi}catch{}var Qi;Ro.createRoot=function(t,e){if(!xh(t))throw Error(y(299));var n=!1,a="",i=$0,l=tm,r=em;return e!=null&&(e.unstable_strictMode===!0&&(n=!0),e.identifierPrefix!==void 0&&(a=e.identifierPrefix),e.onUncaughtError!==void 0&&(i=e.onUncaughtError),e.onCaughtError!==void 0&&(l=e.onCaughtError),e.onRecoverableError!==void 0&&(r=e.onRecoverableError)),e=hg(t,1,!1,null,null,n,a,null,i,l,r,yg),t[Ai]=e.current,Bc(t),new qc(e)};Ro.hydrateRoot=function(t,e,n){if(!xh(t))throw Error(y(299));var a=!1,i="",l=$0,r=tm,o=em,s=null;return n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(i=n.identifierPrefix),n.onUncaughtError!==void 0&&(l=n.onUncaughtError),n.onCaughtError!==void 0&&(r=n.onCaughtError),n.onRecoverableError!==void 0&&(o=n.onRecoverableError),n.formState!==void 0&&(s=n.formState)),e=hg(t,1,!0,e,n??null,a,i,s,l,r,o,yg),e.context=mg(null),n=e.current,a=be(),a=Zu(a),i=Yn(a),i.callback=null,qn(n,i,a),n=a,e.current.lanes=n,kl(e,n),nn(e),t[Ai]=e.current,Bc(t),new zo(e)};Ro.version="19.3.1"});var wg=Ye((o2,Sg)=>{"use strict";function Tg(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Tg)}catch(t){console.error(t)}}Tg(),Sg.exports=xg()});var Eg=Ye(No=>{"use strict";/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var D1=Symbol.for("react.transitional.element"),O1=Symbol.for("react.fragment");function _g(t,e,n){var a=null;if(n!==void 0&&(a=""+n),e.key!==void 0&&(a=""+e.key),"key"in e){n={};for(var i in e)i!=="key"&&(n[i]=e[i])}else n=e;return e=n.ref,{$$typeof:D1,type:t,key:a,ref:e!==void 0?e:null,props:n}}No.Fragment=O1;No.jsx=_g;No.jsxs=_g});var Na=Ye((u2,Ag)=>{"use strict";Ag.exports=Eg()});var V=Wt(Be()),Da=Wt(wg());var Tn=Wt(Na(),1),kt=Wt(Be(),1);if(typeof document<"u"&&!document.getElementById("tactile-glass-ui-styles")){let t=document.createElement("style");t.id="tactile-glass-ui-styles",t.textContent=`:root {
  /* ==========================================================================
     LAYER 1: FOUNDATION PRIMITIVES
     ========================================================================== */

  /* 1.1 Spacing Scale (Strict 4px grid, with 2px micro-step for compact insets) */
  --space-2: 2px;
  --space-4: 4px;
  --space-8: 8px;
  --space-12: 12px;
  --space-16: 16px;
  --space-20: 20px;
  --space-24: 24px;
  --space-28: 28px;
  --space-32: 32px;
  --space-36: 36px;
  --space-40: 40px;
  --space-48: 48px;
  --space-56: 56px;
  --space-64: 64px;
  --space-80: 80px;
  --space-96: 96px;

  /* 1.2 Border Radii
     - sm (8px): Inline code tags
     - md (12px): Sidebar navigation items and icon boxes
     - lg (16px): Major containers (.stage-block, .settings-panel, .doc-code-box)
     - xl..3xl: Optical WebGL glass component hulls (Prompt, Card, Audio)
     - full (9999px): Capsule buttons, shell actions, reset buttons, badges, and pills */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-2xl: 28px;
  --radius-3xl: 32px;
  --radius-full: 9999px;

  /* 1.3 Surfaces, Borders & Text Hierarchy (3-Tier Z-Axis Elevation: Canvas -> Surface -> Elevated)
     - bg-canvas (Z0): Root page and transparent WebGL stage backdrop
     - bg-surface / hover / active (Z1): Primary containers and controls sitting directly on canvas (inspector panels, code blocks, shell buttons, sidebar items, and mobile nav pills)
     - bg-elevated / hover / active (Z2): Nested elements sitting inside a surface (sidebar icon boxes, inspector Reset buttons, version badge, inline code tags, segmented state track, and prompt pills)
     - border-subtle: Delicate 1px structural outline for the stage block
     - text-primary / secondary / muted: 3-tier typographic contrast hierarchy */
  --bg-canvas: #141517;
  --bg-surface: rgba(27, 30, 33, 0.88);
  --bg-surface-hover: rgba(32, 36, 42, 0.92);
  --bg-surface-active: rgba(42, 47, 55, 0.96);
  --bg-elevated: rgba(255, 255, 255, 0.08);
  --bg-elevated-hover: rgba(255, 255, 255, 0.14);
  --bg-elevated-active: rgba(255, 255, 255, 0.20);
  --border-subtle: rgba(255, 255, 255, 0.04);

  --text-primary: #ffffff;
  --text-secondary: #9da0a6;
  --text-muted: #71757e;
  --focus-ring-color: rgba(255, 255, 255, 0.40);

  /* 1.4 Typography Scale
     - xs (11px): Badges, slider values, compact labels
     - sm (12px): Sidebar navigation, shell buttons, code snippets, timecodes, site footer
     - md (14px): Body descriptions (.stage-subtitle, .doc-section-desc), panel headers, brand title
     - base (16px): Primary interactive component labels (Button, Tabs, Prompt, Card brand)
     - lg (20px): Documentation section headings (H2) and audio track title
     - xl (24px): Embossed credit card number groups
     - 2xl (36px): Active component page heading (H1)
     - display: Fluid container-responsive hero typography (Tactile Heading) */
  --font-sans: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'SF Pro', sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace;
  --font-size-xs: 11px;
  --font-size-sm: 12px;
  --font-size-md: 14px;
  --font-size-base: 16px;
  --font-size-lg: 20px;
  --font-size-xl: 24px;
  --font-size-2xl: 36px;
  --font-size-display: clamp(var(--space-32), 11.5cqw, var(--space-80));

  /* Font Weights
     - regular (400): Body copy, descriptions, inactive nav items, slider labels, code, card number, footer
     - medium (500): All headings (H1, H2, brand, panel headers), active nav item, shell action buttons, badges, tabs, prompt pills, slider values, footer author
     - semibold (600): Primary button CTA, audio track title & timecodes, card metadata
     - extrabold (800): Hero display typography (Tactile Heading) */
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-extrabold: 800;

  /* Line Heights & Letter Spacing
     - line-height-none (1.0): Hero display typography (Tactile Heading & Hero Stage)
     - line-height-tight (16px): Compact numeric rows (.audio-time-row)
     - line-height-snug (24px): Monospace code blocks (.code-panel-pre)
     - line-height-relaxed (1.5): Body copy, subtitles, descriptions, and prompt textarea
     - line-height-2xl (44px): Active component page heading (.stage-title)
     - letter-spacing-tighter (-0.04em): Active component page heading (.stage-title)
     - letter-spacing-display (-0.025em): Hero display typography (Tactile Heading & Hero Stage)
     - letter-spacing-tight (-0.015em): Section headings (.doc-section-title) & primary button CTA (.btn-label)
     - letter-spacing-snug (-0.01em): Brand title, panel headers, and audio track title
     - letter-spacing-wide (0.04em): Segmented state pill labels (.state-btn)
     - letter-spacing-wider (0.08em): Credit card metadata values (.credit-card-value)
     - letter-spacing-widest (0.10em): Embossed credit card number (.credit-card-number)
     - letter-spacing-ultra (0.22em): Credit card bank wordmark (.credit-card-bank-name) */
  --line-height-none: 1.0;
  --line-height-tight: var(--space-16);
  --line-height-snug: var(--space-24);
  --line-height-relaxed: 1.5;
  --line-height-2xl: 44px;
  --letter-spacing-tighter: -0.04em;
  --letter-spacing-display: -0.025em;
  --letter-spacing-tight: -0.015em;
  --letter-spacing-snug: -0.01em;
  --letter-spacing-wide: 0.04em;
  --letter-spacing-wider: 0.08em;
  --letter-spacing-widest: 0.10em;
  --letter-spacing-ultra: 0.22em;

  /* 1.5 Iconography (Strict 4px grid) */
  --icon-sm: var(--space-16);
  --icon-md: var(--space-20);
  --icon-lg: var(--space-24);

  /* ==========================================================================
     LAYER 2: SEMANTIC SHELL & COMPONENT TOKENS
     ========================================================================== */

  /* 2.1 Shell Layout & Controls
     - control-h-sm (32px): Icon-only copy buttons inside code blocks
     - control-h-md (40px): Shell action buttons (Copy Prompt, SKILL.md, GitHub), Reset buttons, and mobile nav pills */
  --sidebar-nav-w: 220px;
  --sidebar-settings-w: 304px;
  --inspector-label-w: 88px;
  --inspector-value-w: var(--space-36);
  --heading-max-w: 920px;
  --subtitle-max-w: 680px;
  --perspective-3d: 1000px;
  --control-h-sm: var(--space-32);
  --control-h-md: var(--space-40);

  /* 2.2 Tactile Button (Unified 56px height) */
  --btn-h: var(--space-56);
  --btn-radius: var(--radius-2xl);
  --btn-pad-h: var(--space-32);

  /* 2.3 Tactile Switch (Unified 104x56px hull + molded 48px optical glass thumb dome) */
  --switch-w: 104px;
  --switch-h: var(--space-56);
  --switch-pad: var(--space-4);
  --switch-thumb-size: var(--space-48);
  --switch-travel: var(--space-48);

  /* 2.4 Tactile Tabs (Unified 56px hull + molded 48px optical glass capsule indicator) */
  --tabs-h: var(--space-56);
  --tabs-item-h: var(--space-48);

  /* 2.5 Tactile Prompt Input */
  --prompt-box-w: 580px;
  --prompt-box-radius: var(--radius-xl);
  --prompt-box-pad: var(--space-20);
  --prompt-pill-h: var(--space-40);
  --prompt-submit-size: var(--space-40);
  --prompt-textarea-min-h: var(--space-48);
  --prompt-textarea-max-h: 160px;

  /* 2.6 Tactile Credit Card (ISO/IEC 7810 ID-1 ratio ~1.586) */
  --card-w: 444px;
  --card-radius: var(--radius-xl);
  --card-pad: var(--space-24);
  --card-network-w: var(--space-48);
  --card-network-circle-size: var(--space-32);
  --card-icon-muted: rgba(255, 255, 255, 0.55);
  --card-text: rgba(255, 255, 255, 0.92);
  --card-network-left-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.05) 100%);
  --card-network-right-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.08) 100%);

  /* 2.7 Tactile Spatial Audio Player (480x304px) */
  --audio-w: 480px;
  --audio-radius: var(--radius-3xl);
  --audio-pad-top: var(--space-28);
  --audio-pad-h: var(--space-32);
  --audio-pad-bottom: var(--space-48);
  --audio-btn-sec-size: var(--space-56);
  --audio-btn-play-size: var(--space-80);
  --audio-like-btn-size: var(--space-36);
  --audio-transport-offset: -40px;
  --audio-scale: 1;

  /* 2.8 Tactile Background (Full-section / Hero Optical Glass Panel) */
  --bg-panel-min-h: 360px;
  --bg-panel-radius: var(--radius-lg);
  --bg-panel-pad: var(--space-32);
}

@media (max-width: 640px) {
  :root {
    --font-size-2xl: 28px;
    --line-height-2xl: 36px;
  }
}

/* ==========================================================================
   STANDALONE COMPONENT STRUCTURAL RULES (Tactile Glass UI)
   ========================================================================== */

.tactile-glass-fx {
  position: relative;
  display: inline-flex;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
}

.tactile-btn {
  position: relative;
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: auto;
  color: var(--text-primary);
  cursor: pointer;
  border: none;
  background: transparent;
  outline: none;
  box-sizing: border-box;
  -webkit-appearance: none;
  appearance: none;
  font-family: var(--font-sans);
  text-decoration: none;
  user-select: none;
  flex-shrink: 0;
  height: var(--btn-h);
  border-radius: var(--btn-radius);
  padding: 0 var(--btn-pad-h);
  gap: var(--space-12);
  -webkit-tap-highlight-color: transparent;
}

.tactile-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.tactile-btn .btn-label {
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  letter-spacing: var(--letter-spacing-tight);
  white-space: nowrap;
  transition: font-size 0.2s ease;
}

.tactile-btn .btn-icon {
  width: var(--icon-md);
  height: var(--icon-md);
  stroke: currentColor;
  stroke-width: 2;
  fill: none;
  transition: transform 0.2s ease, width 0.2s ease, height 0.2s ease;
  flex-shrink: 0;
}

.tactile-btn:hover .btn-icon {
  transform: translateX(var(--space-2));
}

.tactile-btn.btn-circle {
  width: var(--btn-h);
  height: var(--btn-h);
  padding: 0;
  justify-content: center;
  border-radius: var(--radius-full);
  flex-shrink: 0;
  background: transparent;
  aspect-ratio: 1 / 1;
}

.tactile-btn.btn-circle:hover .btn-icon {
  transform: scale(1.12);
}

.tactile-switch {
  position: relative;
  pointer-events: auto;
  cursor: pointer;
  border: none;
  background: transparent;
  outline: none;
  padding: 0;
  flex-shrink: 0;
  box-sizing: border-box;
  width: var(--switch-w);
  height: var(--switch-h);
  border-radius: calc(var(--switch-h) / 2);
  -webkit-tap-highlight-color: transparent;
}

.tactile-switch:focus-visible {
  outline: var(--space-2) solid var(--focus-ring-color);
  outline-offset: var(--space-2);
}

.tactile-switch:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.tactile-switch .switch-thumb {
  position: absolute;
  border-radius: var(--radius-full);
  background: transparent;
  box-shadow: none;
  width: var(--switch-thumb-size);
  height: var(--switch-thumb-size);
  top: var(--switch-pad);
  left: var(--switch-pad);
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  pointer-events: none;
}

.tactile-switch.active .switch-thumb,
.tactile-switch[aria-checked="true"] .switch-thumb {
  transform: translateX(var(--switch-travel));
}

.tactile-tabs {
  position: relative;
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  height: var(--tabs-h);
  padding: var(--space-4);
  background: transparent;
  border: none;
  border-radius: var(--radius-full);
  user-select: none;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

.tactile-tabs .tabs-indicator {
  position: absolute;
  left: 0;
  top: var(--space-4);
  height: var(--tabs-item-h);
  border-radius: var(--radius-full);
  background: transparent;
  box-shadow: none;
  border: none;
  pointer-events: none;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), width 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  z-index: 1;
}

.tactile-tabs .tab-item {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-12);
  height: var(--tabs-item-h);
  padding: 0 var(--space-24);
  border-radius: var(--radius-full);
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-family: var(--font-sans);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  outline: none;
  transition: color 0.15s ease;
  box-sizing: border-box;
  white-space: nowrap;
  -webkit-tap-highlight-color: transparent;
}

.tactile-tabs .tab-item:hover,
.tactile-tabs .tab-item.active {
  color: var(--text-primary);
}

.tactile-tabs .tab-item:disabled {
  opacity: 0.35;
  cursor: not-allowed;
  color: var(--text-muted);
}

.tactile-tabs .tab-item:focus-visible {
  outline: var(--space-2) solid var(--focus-ring-color);
  outline-offset: var(--space-2);
}

.tactile-prompt-box {
  position: relative;
  pointer-events: auto;
  width: min(100%, var(--prompt-box-w));
  border-radius: var(--prompt-box-radius);
  padding: var(--prompt-box-pad);
  background: transparent;
  border: none;
  outline: none;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
  user-select: none;
}

.prompt-body {
  width: 100%;
}

.prompt-textarea {
  width: 100%;
  min-height: var(--prompt-textarea-min-h);
  max-height: var(--prompt-textarea-max-h);
  border: none;
  outline: none;
  background: transparent;
  resize: none;
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: var(--font-size-base);
  line-height: var(--line-height-relaxed);
  caret-color: var(--text-primary);
  box-sizing: border-box;
  padding: 0;
  margin: 0;
}

.prompt-textarea::placeholder {
  color: var(--text-muted);
}

.prompt-bottom-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--space-4);
}

.prompt-pills-row {
  display: inline-flex;
  align-items: center;
  gap: var(--space-8);
}

.prompt-mention-btn {
  width: var(--prompt-pill-h);
  height: var(--prompt-pill-h);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-elevated);
  border: none;
  outline: none;
  color: var(--text-secondary);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, transform 0.15s ease;
}

.prompt-mention-btn:hover {
  background: var(--bg-elevated-hover);
  color: var(--text-primary);
}

.prompt-mention-btn:active {
  background: var(--bg-elevated-active);
  transform: scale(0.95);
}

.prompt-pill {
  height: var(--prompt-pill-h);
  padding: 0 var(--space-16);
  border-radius: var(--radius-full);
  background: var(--bg-elevated);
  border: none;
  outline: none;
  display: inline-flex;
  align-items: center;
  gap: var(--space-4);
  color: var(--text-secondary);
  font-family: var(--font-sans);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, transform 0.15s ease;
}

.prompt-pill:hover {
  background: var(--bg-elevated-hover);
  color: var(--text-primary);
}

.prompt-pill:active {
  background: var(--bg-elevated-active);
  transform: scale(0.97);
}

.prompt-submit-btn {
  width: var(--prompt-submit-size);
  height: var(--prompt-submit-size);
  border-radius: var(--radius-full);
  background: var(--bg-elevated);
  border: none;
  outline: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  cursor: pointer;
  transition: background 0.2s ease, transform 0.15s ease, opacity 0.2s ease;
}

.prompt-submit-btn:hover {
  background: var(--bg-elevated-hover);
  transform: scale(1.04);
}

.prompt-submit-btn:active {
  background: var(--bg-elevated-active);
  transform: scale(0.94);
}

.prompt-submit-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none;
}

.prompt-submit-icon {
  width: var(--icon-sm);
  height: var(--icon-sm);
  stroke: currentColor;
  stroke-width: 2.2;
  fill: none;
}

.tactile-heading-container {
  display: flex;
  flex-direction: column;
  max-width: var(--heading-max-w);
}

.tactile-heading-badge {
  margin-bottom: var(--space-16);
  display: inline-flex;
  align-items: center;
}

.display-heading,
.tactile-heading-title {
  font-family: var(--font-sans);
  color: var(--text-primary);
  font-weight: var(--font-weight-extrabold);
  letter-spacing: var(--letter-spacing-display);
  line-height: var(--line-height-none);
  width: 100%;
  user-select: none;
  font-size: var(--font-size-display);
  text-wrap: balance;
  margin: 0;
}

.tactile-heading-subtitle {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-regular);
  line-height: var(--line-height-relaxed);
  color: var(--text-secondary);
  max-width: var(--subtitle-max-w);
  margin-top: var(--space-16);
}

.tactile-glass-word {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  justify-content: center;
  vertical-align: baseline;
  margin: 0;
  padding: 0;
  line-height: inherit;
  border: none;
  background: transparent;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.tactile-card.tactile-credit-card {
  position: relative;
  border: none;
  background: transparent;
  outline: none;
  box-sizing: border-box;
  cursor: default;
  user-select: none;
  pointer-events: auto;
  overflow: visible;
  aspect-ratio: 1.5857;
  width: min(100%, var(--card-w));
  height: auto;
  padding: var(--card-pad);
  border-radius: var(--card-radius);
  transform-style: preserve-3d;
  transform: rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1);
  will-change: transform;
  -webkit-tap-highlight-color: transparent;
}

.credit-card-inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  pointer-events: none;
}

.credit-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
}

.credit-card-contactless {
  width: var(--icon-lg);
  height: var(--icon-lg);
  color: var(--card-icon-muted);
  transition: color 0.2s ease;
}

.tactile-card:hover .credit-card-contactless {
  color: var(--card-text);
}

.credit-card-brand {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.credit-card-bank-name {
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  letter-spacing: var(--letter-spacing-ultra);
  color: var(--card-text);
}

.credit-card-tier {
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  letter-spacing: var(--letter-spacing-wider);
  color: var(--card-icon-muted);
  text-transform: uppercase;
  margin-top: var(--space-4);
}

.credit-card-number {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  font-family: var(--font-mono);
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-regular);
  letter-spacing: var(--letter-spacing-widest);
  color: var(--card-text);
  margin: var(--space-8) 0;
  user-select: all;
}

.credit-card-bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  width: 100%;
}

.credit-card-field {
  display: flex;
  flex-direction: column;
}

.credit-card-value {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  letter-spacing: var(--letter-spacing-wider);
  color: var(--card-text);
  text-transform: uppercase;
}

.credit-card-network {
  display: flex;
  align-items: center;
  position: relative;
  width: var(--card-network-w);
  height: var(--card-network-circle-size);
}

.network-circle {
  width: var(--card-network-circle-size);
  height: var(--card-network-circle-size);
  border-radius: var(--radius-full);
  position: absolute;
  border: none;
  backdrop-filter: blur(var(--space-2));
}

.network-circle-left {
  left: 0;
  background: var(--card-network-left-bg);
}

.network-circle-right {
  right: 0;
  background: var(--card-network-right-bg);
  mix-blend-mode: screen;
}

.tactile-audio-player {
  position: relative;
  border: none;
  background: transparent;
  outline: none;
  box-sizing: border-box;
  cursor: default;
  user-select: none;
  pointer-events: auto;
  overflow: visible;
  aspect-ratio: 480 / 304;
  width: min(100%, var(--audio-w));
  height: auto;
  padding: var(--audio-pad-top) var(--audio-pad-h) var(--audio-pad-bottom);
  border-radius: var(--audio-radius);
  transform-style: flat;
  transform: perspective(var(--perspective-3d)) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1);
  will-change: transform;
  -webkit-tap-highlight-color: transparent;
}

.tactile-audio-player .audio-spectrum-front {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

.tactile-audio-player .audio-player-inner {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  pointer-events: none;
}

.tactile-audio-player .audio-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-16);
  width: 100%;
}

.tactile-audio-player .audio-track-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  letter-spacing: var(--letter-spacing-snug);
  color: var(--text-primary);
}

.tactile-audio-player .audio-like-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--audio-like-btn-size);
  height: var(--audio-like-btn-size);
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  pointer-events: auto;
  transition: color 0.15s ease, transform 0.15s ease;
}

.tactile-audio-player .audio-like-btn:hover,
.tactile-audio-player .audio-like-btn[aria-pressed="true"] {
  color: var(--text-primary);
}

.tactile-audio-player .audio-like-btn:hover {
  transform: scale(1.08);
}

.tactile-audio-player .audio-like-btn:active {
  transform: scale(0.94);
}

.tactile-audio-player .audio-like-btn svg {
  width: var(--icon-md);
  height: var(--icon-md);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
}

.tactile-audio-player .audio-timeline-group {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  width: 100%;
  pointer-events: auto;
}

.tactile-audio-player .audio-progress-hit {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  width: 100%;
  height: var(--space-4);
  padding: var(--space-8) 0;
  margin: calc(var(--space-8) * -1) 0;
  box-sizing: content-box;
  cursor: pointer;
  outline: none;
  pointer-events: auto;
  touch-action: none;
}

.tactile-audio-player .audio-progress-track {
  position: relative;
  width: 100%;
  height: var(--space-4);
  border-radius: var(--radius-full);
  background: var(--bg-elevated-hover);
  overflow: hidden;
  pointer-events: none;
}

.tactile-audio-player .audio-progress-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  border-radius: var(--radius-full);
  background: var(--text-primary);
  pointer-events: none;
}

.tactile-audio-player .audio-time-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: var(--space-16);
  line-height: var(--line-height-tight);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
  pointer-events: none;
}

.tactile-audio-player .audio-controls-dock {
  position: absolute;
  left: 50%;
  bottom: var(--audio-transport-offset);
  transform: translateX(-50%) scale(var(--audio-scale));
  transform-origin: 50% 50%;
  z-index: 2;
  display: flex;
  align-items: center;
  pointer-events: auto;
}

.tactile-audio-player .audio-transport-btn {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--audio-btn-sec-size);
  height: var(--audio-btn-sec-size);
  border-radius: var(--radius-full);
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
}

.tactile-audio-player .audio-transport-btn svg {
  width: var(--icon-md);
  height: var(--icon-md);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
}

.tactile-audio-player .audio-play-btn {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--audio-btn-play-size);
  height: var(--audio-btn-play-size);
  margin: 0 calc(var(--space-4) * -1);
  border-radius: var(--radius-full);
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
}

.tactile-audio-player .audio-play-btn svg {
  width: var(--icon-lg);
  height: var(--icon-lg);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
}

.tactile-background {
  position: relative;
  width: 100%;
  min-height: var(--bg-panel-min-h);
  padding: var(--bg-panel-pad);
  border-radius: var(--bg-panel-radius);
  border: none;
  background: transparent;
  outline: none;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  pointer-events: auto;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
}
`,document.head.appendChild(t)}if(typeof document<"u"&&!document.getElementById("tactile-glass-ui-styles")){let t=document.createElement("style");t.id="tactile-glass-ui-styles",t.textContent=`:root {
  /* ==========================================================================
     LAYER 1: FOUNDATION PRIMITIVES
     ========================================================================== */

  /* 1.1 Spacing Scale (Strict 4px grid, with 2px micro-step for compact insets) */
  --space-2: 2px;
  --space-4: 4px;
  --space-8: 8px;
  --space-12: 12px;
  --space-16: 16px;
  --space-20: 20px;
  --space-24: 24px;
  --space-28: 28px;
  --space-32: 32px;
  --space-36: 36px;
  --space-40: 40px;
  --space-48: 48px;
  --space-56: 56px;
  --space-64: 64px;
  --space-80: 80px;
  --space-96: 96px;

  /* 1.2 Border Radii
     - sm (8px): Inline code tags
     - md (12px): Sidebar navigation items and icon boxes
     - lg (16px): Major containers (.stage-block, .settings-panel, .doc-code-box)
     - xl..3xl: Optical WebGL glass component hulls (Prompt, Card, Audio)
     - full (9999px): Capsule buttons, shell actions, reset buttons, badges, and pills */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-2xl: 28px;
  --radius-3xl: 32px;
  --radius-full: 9999px;

  /* 1.3 Surfaces, Borders & Text Hierarchy (3-Tier Z-Axis Elevation: Canvas -> Surface -> Elevated)
     - bg-canvas (Z0): Root page and transparent WebGL stage backdrop
     - bg-surface / hover / active (Z1): Primary containers and controls sitting directly on canvas (inspector panels, code blocks, shell buttons, sidebar items, and mobile nav pills)
     - bg-elevated / hover / active (Z2): Nested elements sitting inside a surface (sidebar icon boxes, inspector Reset buttons, version badge, inline code tags, segmented state track, and prompt pills)
     - border-subtle: Delicate 1px structural outline for the stage block
     - text-primary / secondary / muted: 3-tier typographic contrast hierarchy */
  --bg-canvas: #141517;
  --bg-surface: rgba(27, 30, 33, 0.88);
  --bg-surface-hover: rgba(32, 36, 42, 0.92);
  --bg-surface-active: rgba(42, 47, 55, 0.96);
  --bg-elevated: rgba(255, 255, 255, 0.08);
  --bg-elevated-hover: rgba(255, 255, 255, 0.14);
  --bg-elevated-active: rgba(255, 255, 255, 0.20);
  --border-subtle: rgba(255, 255, 255, 0.04);

  --text-primary: #ffffff;
  --text-secondary: #9da0a6;
  --text-muted: #71757e;
  --focus-ring-color: rgba(255, 255, 255, 0.40);

  /* 1.4 Typography Scale
     - xs (11px): Badges, slider values, compact labels
     - sm (12px): Sidebar navigation, shell buttons, code snippets, timecodes, site footer
     - md (14px): Body descriptions (.stage-subtitle, .doc-section-desc), panel headers, brand title
     - base (16px): Primary interactive component labels (Button, Tabs, Prompt, Card brand)
     - lg (20px): Documentation section headings (H2) and audio track title
     - xl (24px): Embossed credit card number groups
     - 2xl (36px): Active component page heading (H1)
     - display: Fluid container-responsive hero typography (Tactile Heading) */
  --font-sans: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'SF Pro', sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace;
  --font-size-xs: 11px;
  --font-size-sm: 12px;
  --font-size-md: 14px;
  --font-size-base: 16px;
  --font-size-lg: 20px;
  --font-size-xl: 24px;
  --font-size-2xl: 36px;
  --font-size-display: clamp(var(--space-32), 11.5cqw, var(--space-80));

  /* Font Weights
     - regular (400): Body copy, descriptions, inactive nav items, slider labels, code, card number, footer
     - medium (500): All headings (H1, H2, brand, panel headers), active nav item, shell action buttons, badges, tabs, prompt pills, slider values, footer author
     - semibold (600): Primary button CTA, audio track title & timecodes, card metadata
     - extrabold (800): Hero display typography (Tactile Heading) */
  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-extrabold: 800;

  /* Line Heights & Letter Spacing
     - line-height-none (1.0): Hero display typography (Tactile Heading & Hero Stage)
     - line-height-tight (16px): Compact numeric rows (.audio-time-row)
     - line-height-snug (24px): Monospace code blocks (.code-panel-pre)
     - line-height-relaxed (1.5): Body copy, subtitles, descriptions, and prompt textarea
     - line-height-2xl (44px): Active component page heading (.stage-title)
     - letter-spacing-tighter (-0.04em): Active component page heading (.stage-title)
     - letter-spacing-display (-0.025em): Hero display typography (Tactile Heading & Hero Stage)
     - letter-spacing-tight (-0.015em): Section headings (.doc-section-title) & primary button CTA (.btn-label)
     - letter-spacing-snug (-0.01em): Brand title, panel headers, and audio track title
     - letter-spacing-wide (0.04em): Segmented state pill labels (.state-btn)
     - letter-spacing-wider (0.08em): Credit card metadata values (.credit-card-value)
     - letter-spacing-widest (0.10em): Embossed credit card number (.credit-card-number)
     - letter-spacing-ultra (0.22em): Credit card bank wordmark (.credit-card-bank-name) */
  --line-height-none: 1.0;
  --line-height-tight: var(--space-16);
  --line-height-snug: var(--space-24);
  --line-height-relaxed: 1.5;
  --line-height-2xl: 44px;
  --letter-spacing-tighter: -0.04em;
  --letter-spacing-display: -0.025em;
  --letter-spacing-tight: -0.015em;
  --letter-spacing-snug: -0.01em;
  --letter-spacing-wide: 0.04em;
  --letter-spacing-wider: 0.08em;
  --letter-spacing-widest: 0.10em;
  --letter-spacing-ultra: 0.22em;

  /* 1.5 Iconography (Strict 4px grid) */
  --icon-sm: var(--space-16);
  --icon-md: var(--space-20);
  --icon-lg: var(--space-24);

  /* ==========================================================================
     LAYER 2: SEMANTIC SHELL & COMPONENT TOKENS
     ========================================================================== */

  /* 2.1 Shell Layout & Controls
     - control-h-sm (32px): Icon-only copy buttons inside code blocks
     - control-h-md (40px): Shell action buttons (Copy Prompt, SKILL.md, GitHub), Reset buttons, and mobile nav pills */
  --sidebar-nav-w: 220px;
  --sidebar-settings-w: 304px;
  --inspector-label-w: 88px;
  --inspector-value-w: var(--space-36);
  --heading-max-w: 920px;
  --subtitle-max-w: 680px;
  --perspective-3d: 1000px;
  --control-h-sm: var(--space-32);
  --control-h-md: var(--space-40);

  /* 2.2 Tactile Button (Unified 56px height) */
  --btn-h: var(--space-56);
  --btn-radius: var(--radius-2xl);
  --btn-pad-h: var(--space-32);

  /* 2.3 Tactile Switch (Unified 104x56px hull + molded 48px optical glass thumb dome) */
  --switch-w: 104px;
  --switch-h: var(--space-56);
  --switch-pad: var(--space-4);
  --switch-thumb-size: var(--space-48);
  --switch-travel: var(--space-48);

  /* 2.4 Tactile Tabs (Unified 56px hull + molded 48px optical glass capsule indicator) */
  --tabs-h: var(--space-56);
  --tabs-item-h: var(--space-48);

  /* 2.5 Tactile Prompt Input */
  --prompt-box-w: 580px;
  --prompt-box-radius: var(--radius-xl);
  --prompt-box-pad: var(--space-20);
  --prompt-pill-h: var(--space-40);
  --prompt-submit-size: var(--space-40);
  --prompt-textarea-min-h: var(--space-48);
  --prompt-textarea-max-h: 160px;

  /* 2.6 Tactile Credit Card (ISO/IEC 7810 ID-1 ratio ~1.586) */
  --card-w: 444px;
  --card-radius: var(--radius-xl);
  --card-pad: var(--space-24);
  --card-network-w: var(--space-48);
  --card-network-circle-size: var(--space-32);
  --card-icon-muted: rgba(255, 255, 255, 0.55);
  --card-text: rgba(255, 255, 255, 0.92);
  --card-network-left-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.05) 100%);
  --card-network-right-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.08) 100%);

  /* 2.7 Tactile Spatial Audio Player (480x304px) */
  --audio-w: 480px;
  --audio-radius: var(--radius-3xl);
  --audio-pad-top: var(--space-28);
  --audio-pad-h: var(--space-32);
  --audio-pad-bottom: var(--space-48);
  --audio-btn-sec-size: var(--space-56);
  --audio-btn-play-size: var(--space-80);
  --audio-like-btn-size: var(--space-36);
  --audio-transport-offset: -40px;
  --audio-scale: 1;

  /* 2.8 Tactile Background (Full-section / Hero Optical Glass Panel) */
  --bg-panel-min-h: 360px;
  --bg-panel-radius: var(--radius-lg);
  --bg-panel-pad: var(--space-32);
}

@media (max-width: 640px) {
  :root {
    --font-size-2xl: 28px;
    --line-height-2xl: 36px;
  }
}

/* ==========================================================================
   STANDALONE COMPONENT STRUCTURAL RULES (Tactile Glass UI)
   ========================================================================== */

.tactile-glass-fx {
  position: relative;
  display: inline-flex;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
}

.tactile-btn {
  position: relative;
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: auto;
  color: var(--text-primary);
  cursor: pointer;
  border: none;
  background: transparent;
  outline: none;
  box-sizing: border-box;
  -webkit-appearance: none;
  appearance: none;
  font-family: var(--font-sans);
  text-decoration: none;
  user-select: none;
  flex-shrink: 0;
  height: var(--btn-h);
  border-radius: var(--btn-radius);
  padding: 0 var(--btn-pad-h);
  gap: var(--space-12);
  -webkit-tap-highlight-color: transparent;
}

.tactile-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.tactile-btn .btn-label {
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  letter-spacing: var(--letter-spacing-tight);
  white-space: nowrap;
  transition: font-size 0.2s ease;
}

.tactile-btn .btn-icon {
  width: var(--icon-md);
  height: var(--icon-md);
  stroke: currentColor;
  stroke-width: 2;
  fill: none;
  transition: transform 0.2s ease, width 0.2s ease, height 0.2s ease;
  flex-shrink: 0;
}

.tactile-btn:hover .btn-icon {
  transform: translateX(var(--space-2));
}

.tactile-btn.btn-circle {
  width: var(--btn-h);
  height: var(--btn-h);
  padding: 0;
  justify-content: center;
  border-radius: var(--radius-full);
  flex-shrink: 0;
  background: transparent;
  aspect-ratio: 1 / 1;
}

.tactile-btn.btn-circle:hover .btn-icon {
  transform: scale(1.12);
}

.tactile-switch {
  position: relative;
  pointer-events: auto;
  cursor: pointer;
  border: none;
  background: transparent;
  outline: none;
  padding: 0;
  flex-shrink: 0;
  box-sizing: border-box;
  width: var(--switch-w);
  height: var(--switch-h);
  border-radius: calc(var(--switch-h) / 2);
  -webkit-tap-highlight-color: transparent;
}

.tactile-switch:focus-visible {
  outline: var(--space-2) solid var(--focus-ring-color);
  outline-offset: var(--space-2);
}

.tactile-switch:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.tactile-switch .switch-thumb {
  position: absolute;
  border-radius: var(--radius-full);
  background: transparent;
  box-shadow: none;
  width: var(--switch-thumb-size);
  height: var(--switch-thumb-size);
  top: var(--switch-pad);
  left: var(--switch-pad);
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  pointer-events: none;
}

.tactile-switch.active .switch-thumb,
.tactile-switch[aria-checked="true"] .switch-thumb {
  transform: translateX(var(--switch-travel));
}

.tactile-tabs {
  position: relative;
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  height: var(--tabs-h);
  padding: var(--space-4);
  background: transparent;
  border: none;
  border-radius: var(--radius-full);
  user-select: none;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

.tactile-tabs .tabs-indicator {
  position: absolute;
  left: 0;
  top: var(--space-4);
  height: var(--tabs-item-h);
  border-radius: var(--radius-full);
  background: transparent;
  box-shadow: none;
  border: none;
  pointer-events: none;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), width 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  z-index: 1;
}

.tactile-tabs .tab-item {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-12);
  height: var(--tabs-item-h);
  padding: 0 var(--space-24);
  border-radius: var(--radius-full);
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-family: var(--font-sans);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  outline: none;
  transition: color 0.15s ease;
  box-sizing: border-box;
  white-space: nowrap;
  -webkit-tap-highlight-color: transparent;
}

.tactile-tabs .tab-item:hover,
.tactile-tabs .tab-item.active {
  color: var(--text-primary);
}

.tactile-tabs .tab-item:disabled {
  opacity: 0.35;
  cursor: not-allowed;
  color: var(--text-muted);
}

.tactile-tabs .tab-item:focus-visible {
  outline: var(--space-2) solid var(--focus-ring-color);
  outline-offset: var(--space-2);
}

.tactile-prompt-box {
  position: relative;
  pointer-events: auto;
  width: min(100%, var(--prompt-box-w));
  border-radius: var(--prompt-box-radius);
  padding: var(--prompt-box-pad);
  background: transparent;
  border: none;
  outline: none;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
  user-select: none;
}

.prompt-body {
  width: 100%;
}

.prompt-textarea {
  width: 100%;
  min-height: var(--prompt-textarea-min-h);
  max-height: var(--prompt-textarea-max-h);
  border: none;
  outline: none;
  background: transparent;
  resize: none;
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: var(--font-size-base);
  line-height: var(--line-height-relaxed);
  caret-color: var(--text-primary);
  box-sizing: border-box;
  padding: 0;
  margin: 0;
}

.prompt-textarea::placeholder {
  color: var(--text-muted);
}

.prompt-bottom-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--space-4);
}

.prompt-pills-row {
  display: inline-flex;
  align-items: center;
  gap: var(--space-8);
}

.prompt-mention-btn {
  width: var(--prompt-pill-h);
  height: var(--prompt-pill-h);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-elevated);
  border: none;
  outline: none;
  color: var(--text-secondary);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, transform 0.15s ease;
}

.prompt-mention-btn:hover {
  background: var(--bg-elevated-hover);
  color: var(--text-primary);
}

.prompt-mention-btn:active {
  background: var(--bg-elevated-active);
  transform: scale(0.95);
}

.prompt-pill {
  height: var(--prompt-pill-h);
  padding: 0 var(--space-16);
  border-radius: var(--radius-full);
  background: var(--bg-elevated);
  border: none;
  outline: none;
  display: inline-flex;
  align-items: center;
  gap: var(--space-4);
  color: var(--text-secondary);
  font-family: var(--font-sans);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, transform 0.15s ease;
}

.prompt-pill:hover {
  background: var(--bg-elevated-hover);
  color: var(--text-primary);
}

.prompt-pill:active {
  background: var(--bg-elevated-active);
  transform: scale(0.97);
}

.prompt-submit-btn {
  width: var(--prompt-submit-size);
  height: var(--prompt-submit-size);
  border-radius: var(--radius-full);
  background: var(--bg-elevated);
  border: none;
  outline: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  cursor: pointer;
  transition: background 0.2s ease, transform 0.15s ease, opacity 0.2s ease;
}

.prompt-submit-btn:hover {
  background: var(--bg-elevated-hover);
  transform: scale(1.04);
}

.prompt-submit-btn:active {
  background: var(--bg-elevated-active);
  transform: scale(0.94);
}

.prompt-submit-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none;
}

.prompt-submit-icon {
  width: var(--icon-sm);
  height: var(--icon-sm);
  stroke: currentColor;
  stroke-width: 2.2;
  fill: none;
}

.tactile-heading-container {
  display: flex;
  flex-direction: column;
  max-width: var(--heading-max-w);
}

.tactile-heading-badge {
  margin-bottom: var(--space-16);
  display: inline-flex;
  align-items: center;
}

.display-heading,
.tactile-heading-title {
  font-family: var(--font-sans);
  color: var(--text-primary);
  font-weight: var(--font-weight-extrabold);
  letter-spacing: var(--letter-spacing-display);
  line-height: var(--line-height-none);
  width: 100%;
  user-select: none;
  font-size: var(--font-size-display);
  text-wrap: balance;
  margin: 0;
}

.tactile-heading-subtitle {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-regular);
  line-height: var(--line-height-relaxed);
  color: var(--text-secondary);
  max-width: var(--subtitle-max-w);
  margin-top: var(--space-16);
}

.tactile-glass-word {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  justify-content: center;
  vertical-align: baseline;
  margin: 0;
  padding: 0;
  line-height: inherit;
  border: none;
  background: transparent;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.tactile-card.tactile-credit-card {
  position: relative;
  border: none;
  background: transparent;
  outline: none;
  box-sizing: border-box;
  cursor: default;
  user-select: none;
  pointer-events: auto;
  overflow: visible;
  aspect-ratio: 1.5857;
  width: min(100%, var(--card-w));
  height: auto;
  padding: var(--card-pad);
  border-radius: var(--card-radius);
  transform-style: preserve-3d;
  transform: rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1);
  will-change: transform;
  -webkit-tap-highlight-color: transparent;
}

.credit-card-inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  pointer-events: none;
}

.credit-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
}

.credit-card-contactless {
  width: var(--icon-lg);
  height: var(--icon-lg);
  color: var(--card-icon-muted);
  transition: color 0.2s ease;
}

.tactile-card:hover .credit-card-contactless {
  color: var(--card-text);
}

.credit-card-brand {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.credit-card-bank-name {
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  letter-spacing: var(--letter-spacing-ultra);
  color: var(--card-text);
}

.credit-card-tier {
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  letter-spacing: var(--letter-spacing-wider);
  color: var(--card-icon-muted);
  text-transform: uppercase;
  margin-top: var(--space-4);
}

.credit-card-number {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  font-family: var(--font-mono);
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-regular);
  letter-spacing: var(--letter-spacing-widest);
  color: var(--card-text);
  margin: var(--space-8) 0;
  user-select: all;
}

.credit-card-bottom {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  width: 100%;
}

.credit-card-field {
  display: flex;
  flex-direction: column;
}

.credit-card-value {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  letter-spacing: var(--letter-spacing-wider);
  color: var(--card-text);
  text-transform: uppercase;
}

.credit-card-network {
  display: flex;
  align-items: center;
  position: relative;
  width: var(--card-network-w);
  height: var(--card-network-circle-size);
}

.network-circle {
  width: var(--card-network-circle-size);
  height: var(--card-network-circle-size);
  border-radius: var(--radius-full);
  position: absolute;
  border: none;
  backdrop-filter: blur(var(--space-2));
}

.network-circle-left {
  left: 0;
  background: var(--card-network-left-bg);
}

.network-circle-right {
  right: 0;
  background: var(--card-network-right-bg);
  mix-blend-mode: screen;
}

.tactile-audio-player {
  position: relative;
  border: none;
  background: transparent;
  outline: none;
  box-sizing: border-box;
  cursor: default;
  user-select: none;
  pointer-events: auto;
  overflow: visible;
  aspect-ratio: 480 / 304;
  width: min(100%, var(--audio-w));
  height: auto;
  padding: var(--audio-pad-top) var(--audio-pad-h) var(--audio-pad-bottom);
  border-radius: var(--audio-radius);
  transform-style: flat;
  transform: perspective(var(--perspective-3d)) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1);
  will-change: transform;
  -webkit-tap-highlight-color: transparent;
}

.tactile-audio-player .audio-spectrum-front {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

.tactile-audio-player .audio-player-inner {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  pointer-events: none;
}

.tactile-audio-player .audio-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-16);
  width: 100%;
}

.tactile-audio-player .audio-track-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  letter-spacing: var(--letter-spacing-snug);
  color: var(--text-primary);
}

.tactile-audio-player .audio-like-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--audio-like-btn-size);
  height: var(--audio-like-btn-size);
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  pointer-events: auto;
  transition: color 0.15s ease, transform 0.15s ease;
}

.tactile-audio-player .audio-like-btn:hover,
.tactile-audio-player .audio-like-btn[aria-pressed="true"] {
  color: var(--text-primary);
}

.tactile-audio-player .audio-like-btn:hover {
  transform: scale(1.08);
}

.tactile-audio-player .audio-like-btn:active {
  transform: scale(0.94);
}

.tactile-audio-player .audio-like-btn svg {
  width: var(--icon-md);
  height: var(--icon-md);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
}

.tactile-audio-player .audio-timeline-group {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  width: 100%;
  pointer-events: auto;
}

.tactile-audio-player .audio-progress-hit {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  width: 100%;
  height: var(--space-4);
  padding: var(--space-8) 0;
  margin: calc(var(--space-8) * -1) 0;
  box-sizing: content-box;
  cursor: pointer;
  outline: none;
  pointer-events: auto;
  touch-action: none;
}

.tactile-audio-player .audio-progress-track {
  position: relative;
  width: 100%;
  height: var(--space-4);
  border-radius: var(--radius-full);
  background: var(--bg-elevated-hover);
  overflow: hidden;
  pointer-events: none;
}

.tactile-audio-player .audio-progress-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  border-radius: var(--radius-full);
  background: var(--text-primary);
  pointer-events: none;
}

.tactile-audio-player .audio-time-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: var(--space-16);
  line-height: var(--line-height-tight);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
  pointer-events: none;
}

.tactile-audio-player .audio-controls-dock {
  position: absolute;
  left: 50%;
  bottom: var(--audio-transport-offset);
  transform: translateX(-50%) scale(var(--audio-scale));
  transform-origin: 50% 50%;
  z-index: 2;
  display: flex;
  align-items: center;
  pointer-events: auto;
}

.tactile-audio-player .audio-transport-btn {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--audio-btn-sec-size);
  height: var(--audio-btn-sec-size);
  border-radius: var(--radius-full);
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
}

.tactile-audio-player .audio-transport-btn svg {
  width: var(--icon-md);
  height: var(--icon-md);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
}

.tactile-audio-player .audio-play-btn {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--audio-btn-play-size);
  height: var(--audio-btn-play-size);
  margin: 0 calc(var(--space-4) * -1);
  border-radius: var(--radius-full);
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
}

.tactile-audio-player .audio-play-btn svg {
  width: var(--icon-lg);
  height: var(--icon-lg);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
}

.tactile-background {
  position: relative;
  width: 100%;
  min-height: var(--bg-panel-min-h);
  padding: var(--bg-panel-pad);
  border-radius: var(--bg-panel-radius);
  border: none;
  background: transparent;
  outline: none;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  pointer-events: auto;
  overflow: hidden;
  -webkit-tap-highlight-color: transparent;
}
`,document.head.appendChild(t)}var U1=Object.defineProperty,L1=(t,e,n)=>e in t?U1(t,e,{enumerable:!0,configurable:!0,writable:!0,value:n}):t[e]=n,z=(t,e,n)=>L1(t,typeof e!="symbol"?e+"":e,n),Mt={refraction:4,thickness:8,bevelWidth:2,frost:2,dispersion:88,sheen:12,lightAngle:24,darkness:0,rim:16,fluidBright:36,fluidSpeed:80,fluidScale:24,fluidAuraWidth:8,fluidCenter:32,auroraFlow:100,hoverBright:264,lightTrack:100,clickWave:100};var H1=`#version 300 es
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = (a_pos + 1.0) * 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`,G1=`#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 fragColor;

  uniform vec2 u_resolution;
  uniform sampler2D u_src;
  uniform float u_srcComposite;
  uniform sampler2D u_textMask;
  uniform float u_isText;
  uniform float u_isAudioDeck;
  uniform vec4 u_switchThumb;
  uniform vec4 u_rect;
  uniform float u_radius;
  uniform float u_useBackdrop;
  uniform vec4 u_tilt;
  uniform vec3 u_bgColor;

  // Glass optic parameters
  uniform float u_refraction;
  uniform float u_thickness;
  uniform float u_bevelWidth;
  uniform float u_frost;
  uniform float u_dispersion;
  uniform float u_sheen;
  uniform float u_lightAngle;
  uniform float u_darkness;
  uniform float u_rim;
  uniform float u_time;

  // Fluid caustic uniforms
  uniform float u_fluidBright;
  uniform float u_fluidSpeed;
  uniform float u_fluidScale;
  uniform float u_fluidAuraWidth;
  uniform float u_fluidCenter;
  uniform float u_auroraFlow;

  // Interactivity uniforms
  uniform vec2 u_mousePos;
  uniform float u_hoverStrength;
  uniform float u_lightTrack;
  uniform float u_hoverBright;
  uniform vec2 u_clickPos;
  uniform float u_clickTime;
  uniform float u_clickWave;


  float smax(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return max(a, b) + h * h * k * 0.25;
  }

  float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return min(a, b) - h * h * k * 0.25;
  }

  float sdRoundRect(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    vec2 u = max(-q, 0.0);
    float inner = -(u.x * u.y) / max(length(u), 1e-4);
    return inner + length(max(q, 0.0)) - r;
  }

  float opSmoothUnion(float d1, float d2, float k) {
    vec2 u = max(vec2(k - d1, k - d2), vec2(0.0));
    return max(k, min(d1, d2)) - length(u);
  }

  float sdAudioDeck(vec2 p, vec2 b, float r) {
    float s = b.x / 240.0;
    float dCard = sdRoundRect(p, b, r);
    float dPlay = length(p - vec2(0.0, -b.y)) - 40.0 * s;
    float dPrev = length(p - vec2(-64.0 * s, -b.y)) - 28.0 * s;
    float dNext = length(p - vec2(64.0 * s, -b.y)) - 28.0 * s;
    float dBridge = length(p - vec2(clamp(p.x, -64.0 * s, 64.0 * s), -b.y)) - 9.0 * s;
    float dBtns = opSmoothUnion(opSmoothUnion(dPlay, min(dPrev, dNext), 2.0 * s), dBridge, 2.0 * s);
    return opSmoothUnion(dCard, dBtns, 2.0 * s);
  }

  float evalLensSDF(vec2 p, vec2 b, float r) {
    if (u_isAudioDeck > 0.5) {
      return sdAudioDeck(p, b, r);
    }
    return sdRoundRect(p, b, r);
  }

  // Domain-Warped Silky Fluid Caustic Field (Deep S-curls, soft rounded crests, zero straight sticks or grid tears)
  float getCausticWave(vec2 p, float t, float frostAmt, float dispOffset) {
    p *= 0.95;

    // 1. Primary S-curve vortex warp (tight enough to curve visibly inside edge auras)
    float w1 = sin(p.x * 1.85 + p.y * 0.55 + t * 0.62) * 0.62 +
               cos(p.y * 1.95 - p.x * 0.65 - t * 0.48) * 0.58;
    vec2 pWarp = p + vec2(
      cos(w1 * 2.25 + p.y * 1.15 + t * 0.45),
      sin(w1 * 2.25 - p.x * 1.15 - t * 0.35)
    ) * 0.56;

    // 2. Secondary swirl modulation so waves bend into flowing S-ribbons instead of straight sticks or square grids
    float swirl = sin(pWarp.y * 1.75 - pWarp.x * 1.25 + t * 0.52) * 0.75;
    float w2 = sin(pWarp.x * 2.05 + pWarp.y * 1.35 - t * 0.58 + swirl) * 0.58 +
               cos(pWarp.y * 2.30 - pWarp.x * 0.95 + t * 0.50 - swirl * 0.6) * 0.42;

    float w2_disp = w2 + dispOffset;
    // Intrinsic optical softness (0.022) eliminates hard laser "sticks" and prevents razor tears on refracted text
    float wAbs = sqrt(w2_disp * w2_disp + 0.022 + frostAmt * frostAmt * 0.045);
    float width = 0.11 + frostAmt * 0.16;
    float ridge = width / (pow(wAbs, 1.50) + width);
    float halo = exp(-wAbs * 1.65) * 0.50;
    return ridge * 0.68 + halo;
  }

  // Interactively warps fluid coordinate field based on cursor presence and click splash
  vec2 warpFluid(vec2 p, vec2 pSurf, vec2 mouseNorm, float hoverAmt, vec2 clickNorm, float clickDt, float clickAmt) {
    // 1. Smooth fingertip displacement: zero displacement at exact touch point, smooth outward swell
    if (hoverAmt > 0.001) {
      vec2 dMouse = pSurf - mouseNorm;
      float rMouse = length(dMouse);
      float radius = 0.90;
      float mouseInf = smoothstep(radius, 0.0, rMouse);
      
      vec2 push = dMouse * (mouseInf * 0.70);
      vec2 swirl = vec2(-dMouse.y, dMouse.x) * (mouseInf * 0.45);
      
      p += (push + swirl) * hoverAmt;
    }
    
    // 2. Click impulse: physical liquid undulation / splash wave expanding from tap point
    if (clickAmt > 0.001 && clickDt >= 0.0 && clickDt < 0.90) {
      vec2 dClick = pSurf - clickNorm;
      float rClick = length(dClick);
      float waveSpeed = 2.8;
      float waveFront = clickDt * waveSpeed;
      float waveWidth = 0.35 + clickDt * 0.30;
      float ring = smoothstep(waveWidth, 0.0, abs(rClick - waveFront));
      float decay = (1.0 - clickDt / 0.90) * exp(-clickDt * 2.2);
      
      vec2 waveDir = rClick > 1e-4 ? dClick / rClick : vec2(0.0);
      float splashDisplacement = ring * sin((rClick - waveFront) * 7.5) * decay * (clickAmt * 0.50);
      p += waveDir * splashDisplacement;
    }
    
    return p;
  }

  float getFluidExcitation(vec2 pSurf, vec2 mouseNorm, float hoverAmt, float hoverBright, vec2 clickNorm, float clickDt, float clickAmt) {
    float glow = 0.0;
    float brightScale = hoverBright * 0.01;
    
    // Faint bioluminescent / caustic awakening directly under the finger
    if (hoverAmt > 0.001) {
      float rMouse = length(pSurf - mouseNorm);
      float mouseInf = smoothstep(0.85, 0.0, rMouse);
      glow += mouseInf * hoverAmt * (brightScale * 0.45);
    }
    
    // Fluid splash glow expanding with the liquid wave
    if (clickAmt > 0.001 && clickDt >= 0.0 && clickDt < 0.90) {
      float rClick = length(pSurf - clickNorm);
      float waveFront = clickDt * 2.8;
      float waveWidth = 0.35 + clickDt * 0.30;
      float ring = smoothstep(waveWidth, 0.0, abs(rClick - waveFront));
      float decay = (1.0 - clickDt / 0.90) * exp(-clickDt * 2.2);
      glow += ring * decay * clickAmt * (brightScale * 0.70);
    }
    
    return glow;
  }

  vec4 sampleBackdropRGBA(vec2 uv) {
    if (u_srcComposite < -0.5) {
      return vec4(0.0);
    }
    vec2 uvSafe = 1.0 - abs(1.0 - abs(uv));
    if (u_srcComposite > 1.5) {
      vec4 s = texture(u_src, vec2(uvSafe.x, 1.0 - uvSafe.y));
      return vec4(s.rgb * s.a, s.a);
    }
    if (u_srcComposite > 0.5) {
      vec4 s = texture(u_src, uvSafe);
      return vec4(s.rgb + u_bgColor * (1.0 - s.a), 1.0);
    }
    vec2 uvTex = vec2(uvSafe.x, 1.0 - uvSafe.y);
    return vec4(mix(u_bgColor, vec3(1.0), texture(u_src, uvTex).a), 1.0);
  }

  vec4 sampleFrostedRGBA(vec2 uv, float frostAmt) {
    if (u_srcComposite < -0.5) {
      return vec4(0.0);
    }
    vec4 centerCol = sampleBackdropRGBA(uv);
    if (frostAmt <= 0.01) return centerCol;

    // Real GPU Frosted Glass Diffusion (Golden-Angle Fermat Spiral Blur)
    vec2 texel = 1.0 / u_resolution;
    float radius = frostAmt * 40.0;
    
    vec4 accumCol = centerCol * 0.20;
    float totalW = 0.20;

    for (int i = 1; i <= 10; i++) {
      float fi = float(i);
      float r = sqrt(fi / 10.0) * radius;
      float theta = fi * 2.3999632;
      vec2 offset = vec2(cos(theta), sin(theta)) * r * texel;
      
      float w = exp(-0.5 * (r * r) / max(radius * radius * 0.4, 1.0));
      accumCol += sampleBackdropRGBA(uv + offset) * w;
      totalW += w;
    }

    return accumCol / totalW;
  }

  vec4 renderSingleGlassLens(vec2 screenPx, vec4 rect, float radius, bool isThumb, out float outBaseAlpha) {
    outBaseAlpha = 1.0;
    vec2 center = rect.xy + rect.zw * 0.5;
    vec2 localPx = screenPx - center;
    vec2 halfSize = rect.zw * 0.5;

    // Interactive 3D Perspective Raycast projection for tilted surfaces
    if (!isThumb && u_tilt.w > 0.5) {
      float d = u_tilt.w;
      float rx = u_tilt.x;
      float ry = u_tilt.y;
      float sc = max(u_tilt.z, 0.001);

      float cosX = cos(rx), sinX = sin(rx);
      float cosY = cos(ry), sinY = sin(ry);

      // Plane normal in CSS 3D camera coordinates (Rotate around Y then around X)
      vec3 N = vec3(sinY, -cosY * sinX, cosY * cosX);

      // WebGL localPx has Y up, CSS 3D camera has Y down
      vec3 V = vec3(localPx.x, -localPx.y, -d);
      float denom = dot(V, N);
      if (abs(denom) > 1e-5) {
        float tHit = (-d * N.z) / denom;
        vec3 P = vec3(tHit * V.x, tHit * V.y, d * (1.0 - tHit));

        // Inverse RotateX (by -rx)
        vec3 P1 = vec3(P.x, P.y * cosX + P.z * sinX, -P.y * sinX + P.z * cosX);
        // Inverse RotateY (by -ry)
        vec3 P0 = vec3(P1.x * cosY - P1.z * sinY, P1.y, P1.x * sinY + P1.z * cosY);

        // Scale and convert back to WebGL localPx (Y up)
        localPx = vec2(P0.x, -P0.y) / sc;
      }
    }

    float coverage = 0.0;
    vec2 norm = vec2(0.0);
    float distIn = 0.0;

    if (u_isText > 0.5) {
      vec2 textUV = (screenPx - rect.xy) / rect.zw;
      if (textUV.x < 0.0 || textUV.x > 1.0 || textUV.y < 0.0 || textUV.y > 1.0) {
        return vec4(0.0);
      }
      vec2 maskUV = vec2(textUV.x, 1.0 - textUV.y);
      vec4 tData = texture(u_textMask, maskUV);
      coverage = tData.a;
      if (coverage <= 0.005) return vec4(0.0);

      distIn = tData.r * 32.0;

      // 32-bit floating point continuous normal from GPU hardware bilinear central difference
      vec2 texel = 1.0 / rect.zw;
      vec2 step = texel * 1.5;
      float d_r  = texture(u_textMask, maskUV + vec2(step.x, 0.0)).r;
      float d_l  = texture(u_textMask, maskUV - vec2(step.x, 0.0)).r;
      float d_t  = texture(u_textMask, maskUV + vec2(0.0, step.y)).r;
      float d_b  = texture(u_textMask, maskUV - vec2(0.0, step.y)).r;
      float d_tr = texture(u_textMask, maskUV + vec2(step.x, step.y)).r;
      float d_tl = texture(u_textMask, maskUV + vec2(-step.x, step.y)).r;
      float d_br = texture(u_textMask, maskUV + vec2(step.x, -step.y)).r;
      float d_bl = texture(u_textMask, maskUV + vec2(-step.x, -step.y)).r;

      float dx = -( (d_tr + 2.0 * d_r + d_br) - (d_tl + 2.0 * d_l + d_bl) );
      float dy = -( (d_tr + 2.0 * d_t + d_tl) - (d_br + 2.0 * d_b + d_bl) );

      norm = vec2(dx, dy);
      float nLen = length(norm);
      if (nLen > 1e-4) norm /= nLen;
      else norm = vec2(0.0);

      // Smooth 3D dome profile: 2D normal tilt smoothly decays to 0 at the top of the bevel/apex,
      // completely eliminating medial axis crease lines, harsh step cliffs, and rectangular offset cutouts!
      float bVal = max(u_bevelWidth, 0.5);
      float strokeRad = max(bVal * 1.2, 4.0);
      float domeTilt = cos(clamp(distIn / strokeRad, 0.0, 1.0) * 1.5707963);
      norm *= domeTilt;
    } else if (isThumb) {
      float sdf = length(localPx) - radius;
      coverage = 1.0 - smoothstep(-0.75, 0.75, sdf);
      if (coverage <= 0.0) return vec4(0.0);
      float rLen = length(localPx);
      norm = rLen > 1e-4 ? localPx / rLen : vec2(0.0, 1.0);
      distIn = -sdf;
    } else {
      float effRad = min(radius, min(halfSize.x, halfSize.y));
      float sdf = evalLensSDF(localPx, halfSize, effRad);
      coverage = 1.0 - smoothstep(-0.75, 0.75, sdf);
      if (coverage <= 0.0) return vec4(0.0);

      // Analytical Normal from smooth SDF for outer border & bevel
      float eps = 1.0;
      float dx = evalLensSDF(localPx + vec2(eps, 0.0), halfSize, effRad) -
                 evalLensSDF(localPx - vec2(eps, 0.0), halfSize, effRad);
      float dy = evalLensSDF(localPx + vec2(0.0, eps), halfSize, effRad) -
                 evalLensSDF(localPx - vec2(0.0, eps), halfSize, effRad);
      float gLen = length(vec2(dx, dy));
      norm = gLen > 1e-4 ? vec2(dx, dy) / gLen : vec2(0.0);

      distIn = -sdf;
    }

    bool isFullBleed = (!isThumb && u_isText < 0.5 && radius <= 0.01 && u_bevelWidth <= 0.01);
    if (isFullBleed) {
      coverage = 1.0;
    }

    // 1. Edge Bevel Refraction strictly on perimeter (distIn < bWidthVal)
    float bWidthVal = max(u_bevelWidth, 0.5);
    float bevelSlope = 0.0;
    if (u_bevelWidth > 0.01 && distIn < bWidthVal) {
      float t = distIn / bWidthVal;
      bevelSlope = (1.0 - t) / max(sqrt(max(1.0 - (1.0 - t) * (1.0 - t), 0.001)), 0.15) * clamp(u_bevelWidth, 0.0, 1.0);
    }
    float edgeTaper = isFullBleed ? 1.0 : smoothstep(0.0, 1.8, distIn);
    float thicknessScale = 0.35 + (u_thickness * 0.01) * 1.3;
    float bevelRefr = (u_refraction * 0.001) * thicknessScale;
    vec2 dispBevel = norm * (bevelSlope * 0.85 * bevelRefr);
    if (u_isText > 0.5) {
      float bRad = max(u_bevelWidth * 1.2, 4.0);
      float t = clamp(distIn / bRad, 0.0, 1.0);
      bevelSlope = (1.0 - t) / max(sqrt(max(1.0 - (1.0 - t) * (1.0 - t), 0.001)), 0.2) * clamp(u_bevelWidth * 0.4 + 0.6, 0.0, 1.5);
      dispBevel = norm * (bevelSlope * 0.85 * bevelRefr);
    } else if (u_isAudioDeck > 0.5) {
      // Subtle molded-glass refraction along the outer Boolean union arc of the transport buttons
      float s = halfSize.x / 240.0;
      vec2 pPlay = localPx - vec2(0.0, -halfSize.y);
      vec2 pPrev = localPx - vec2(-64.0 * s, -halfSize.y);
      vec2 pNext = localPx - vec2(64.0 * s, -halfSize.y);
      float dPlay = length(pPlay) - 40.0 * s;
      float dPrev = length(pPrev) - 28.0 * s;
      float dNext = length(pNext) - 28.0 * s;
      float dSec = min(dPrev, dNext);
      vec2 nPlay = length(pPlay) > 1e-4 ? pPlay / length(pPlay) : vec2(0.0, 1.0);
      vec2 nSec = dPrev < dNext
        ? (length(pPrev) > 1e-4 ? pPrev / length(pPrev) : vec2(0.0, 1.0))
        : (length(pNext) > 1e-4 ? pNext / length(pNext) : vec2(0.0, 1.0));
      float innerTransition = smoothstep(1.5 * s, bWidthVal, distIn);
      float playMask = smoothstep(1.0 * s, 5.0 * s, distIn + dPlay) * smoothstep(0.0, 4.0 * s, dSec) * innerTransition;
      float secMask = smoothstep(1.0 * s, 5.0 * s, distIn + dSec) * smoothstep(0.0, 4.0 * s, dPlay) * innerTransition;
      float playEdge = smoothstep(-1.0 * s, 1.0 * s, -dPlay) * exp(-max(-dPlay, 0.0) / (3.2 * s)) * playMask;
      float secEdge = smoothstep(-1.0 * s, 1.0 * s, -dSec) * exp(-max(-dSec, 0.0) / (2.8 * s)) * secMask;
      dispBevel += (nPlay * playEdge * 0.45 + nSec * secEdge * 0.35) * bevelRefr;
    } else if (u_switchThumb.z > 0.5 && u_switchThumb.w > 0.5) {
      vec2 pThumb = localPx - u_switchThumb.xy;
      vec2 halfThumb = u_switchThumb.zw;
      float capRad = min(halfThumb.x, halfThumb.y);
      float segHalf = max(halfThumb.x - capRad, 0.0);
      vec2 qExact = vec2(pThumb.x - clamp(pThumb.x, -segHalf, segHalf), pThumb.y);
      float dThumb = length(qExact) - capRad;
      if (dThumb < 2.0) {
        vec2 pNorm = qExact / max(capRad, 1.0);
        float r2 = clamp(dot(pNorm, pNorm), 0.0, 1.0);
        float thumbTaper = smoothstep(-0.75, 0.75, -dThumb);
        float thumbBevel = pow(r2, mix(2.0, 0.8, clamp(u_bevelWidth / 15.0, 0.0, 1.0)));
        dispBevel += pNorm * (thumbBevel * 0.65 * bevelRefr * thumbTaper);
      }
    }
    float contourFactor = (1.0 - smoothstep(0.0, bWidthVal * 1.25, distIn)) * clamp(u_bevelWidth, 0.0, 1.0);

    // 2. Liquid Surface & Dome Refraction across element body (100% continuous, zero creases, zero ovals)
    float btnHeight = max(halfSize.y * 2.0, 1.0);
    float frostVal = u_frost * 0.01;
    float fluidT = u_time * (u_fluidSpeed * 0.01);
    float fluidSc = 0.40 + u_fluidScale * 0.04;

    vec2 localMouse = isThumb ? (u_mousePos - u_switchThumb.xy) : u_mousePos;
    vec2 localClick = isThumb ? (u_clickPos - u_switchThumb.xy) : u_clickPos;
    vec2 pPhys = (localPx / btnHeight) * 1.15;
    vec2 mouseNorm = (localMouse / btnHeight) * 1.15;
    vec2 clickNorm = (localClick / btnHeight) * 1.15;
    float fluidPull = u_hoverStrength * (u_lightTrack * 0.01);
    float hoverGlow = u_hoverStrength;
    float clickAmt = u_clickWave * 0.01;
    float clickDt = u_time - u_clickTime;

    // Physical surface coordinate on the button (unrefracted by glass)
    vec2 pSurf = (localPx / btnHeight) * fluidSc;
    vec2 pSurf_warped = warpFluid(pSurf, pPhys, mouseNorm, fluidPull, clickNorm, clickDt, clickAmt);

    // Dynamic 2D isotropic fluid gradient refraction: wave crests naturally refract light in 2D
    float epsF = 0.04;
    float gradFrost = max(frostVal, 0.28);
    float fDx = getCausticWave(pSurf_warped + vec2(epsF, 0.0), fluidT, gradFrost, 0.0) -
                getCausticWave(pSurf_warped - vec2(epsF, 0.0), fluidT, gradFrost, 0.0);
    float fDy = getCausticWave(pSurf_warped + vec2(0.0, epsF), fluidT, gradFrost, 0.0) -
                getCausticWave(pSurf_warped - vec2(0.0, epsF), fluidT, gradFrost, 0.0);
    vec2 fluidGrad = vec2(fDx, fDy) / (2.0 * epsF);
    fluidGrad /= (1.0 + length(fluidGrad) * 0.22);

    // Smooth exponential rim aura decay: tight, seamless falloff hugging the bevel chamfer
    // Tightly confined to the bevel edge, with delicate exponential fade onto the immediate perimeter (2-4px)
    float rimDist = max(distIn - bWidthVal, 0.0);
    float auraWidth = max(u_fluidAuraWidth, 1.0);
    float auraDecay = exp(-rimDist / max(auraWidth * 0.65, 0.75)) * (1.0 - smoothstep(0.0, auraWidth * 2.0, rimDist));
    float fluidPresence = max(contourFactor, auraDecay);

    // Liquid refraction ripples are focused strictly where fluid is present (bevel + aura)
    // The central core remains 100% pure optical dome magnification without soapy fluid turbulence!
    float centerFluidFactor = clamp(u_fluidCenter * 0.01, 0.0, 1.0);
    float refrFluidWeight = mix(centerFluidFactor, 1.0, fluidPresence);

    float fluidBend = (u_refraction * 0.0004) * (0.35 + (u_thickness * 0.01) * 0.95);
    vec2 dispFluid = fluidGrad * (fluidBend * refrFluidWeight);

    // Gentle isotropic convex glass magnification (smooth C-infinity dome profile)
    vec2 dispDome = vec2(0.0);
    float domeBend = (u_thickness * 0.00015) * (u_refraction * 0.01);
    if (u_isText > 0.5) {
      dispDome = -norm * (domeBend * 3.5);
    } else {
      vec2 pIso = localPx / (halfSize.y * 1.5);
      float domeProfile = 1.0 / (1.0 + dot(pIso, pIso) * 0.35);
      dispDome = -pIso * (domeProfile * domeBend);
    }

    // Total displacement: strictly tapered to zero at boundary
    vec2 disp = (dispBevel + dispFluid + dispDome) * edgeTaper;

    // Prismatic dispersion spread factor on the bevel chamfer and perimeter
    float dispSpread = (u_dispersion * 0.01) * (contourFactor * 0.85 + 0.15);

    // 3. Chromatic Background Refraction (smooth spectral split without negative delta)
    vec4 bgSample = sampleFrostedRGBA(v_uv - disp, frostVal);
    vec3 bgSpectral = bgSample.rgb;
    float bgAlpha = bgSample.a;

    if (dispSpread > 0.0005 && bgAlpha > 0.001) {
      vec2 dR = disp * (1.0 - dispSpread * 0.85);
      vec2 dY = disp * (1.0 - dispSpread * 0.40);
      vec2 dC = disp * (1.0 + dispSpread * 0.40);
      vec2 dB = disp * (1.0 + dispSpread * 0.85);

      vec4 sR_bg = sampleFrostedRGBA(v_uv - dR, frostVal);
      vec4 sY_bg = sampleFrostedRGBA(v_uv - dY, frostVal);
      vec4 sC_bg = sampleFrostedRGBA(v_uv - dC, frostVal);
      vec4 sB_bg = sampleFrostedRGBA(v_uv - dB, frostVal);

      float rEdge = sR_bg.r * 0.60 + sY_bg.r * 0.40;
      float gEdge = sY_bg.g * 0.35 + bgSample.g * 0.30 + sC_bg.g * 0.35;
      float bEdge = sC_bg.b * 0.40 + sB_bg.b * 0.60;
      bgSpectral = vec3(rEdge, gEdge, bEdge);
      bgAlpha = (sR_bg.a + sY_bg.a + bgSample.a + sC_bg.a + sB_bg.a) * 0.20;
    }

    vec2 hitPxG = (v_uv - (dispBevel + dispDome + dispFluid * 0.25) * edgeTaper) * u_resolution;

    // Interactive fluid coordinate for the element body
    vec2 pG_raw = (hitPxG - center) / btnHeight * fluidSc;
    vec2 pG_warped = warpFluid(pG_raw, pPhys, mouseNorm, fluidPull, clickNorm, clickDt, clickAmt);
    
    // Pure fluid caustic field
    float fG_body = getCausticWave(pG_warped, fluidT, frostVal, 0.0);

    // Dynamic polar border beam orbiting the perimeter (for buttons and prompt box)
    float beamSpeed = u_fluidSpeed * 0.015;
    float aspect = halfSize.x / max(halfSize.y, 1.0);
    float theta = atan(localPx.y * aspect, localPx.x);
    float beamPhase = theta - u_time * beamSpeed;

    // Smooth traveling wave along the rim
    // Dynamic comet crest that sweeps along the border beam
    float cosB = cos(beamPhase);
    float beamHead = pow(clamp(cosB * 0.5 + 0.5, 0.0, 1.0), 3.5);
    float beamGlow = pow(clamp(cosB * 0.5 + 0.5, 0.0, 1.0), 1.8) * 0.35;
    float beamProfile = beamHead * 1.5 + beamGlow;
    float flowAmt = clamp(u_auroraFlow * 0.01, 0.0, 1.0);
    float flowMod = mix(1.0, beamProfile * 1.4 + 0.08, flowAmt);

    // Dynamic rainbow polar aurora chromatic phase (border beam style)
    // Seamless 2pi-periodic spectrum without branch-cut seams across the negative X axis
    vec3 polarRainbow = 0.55 + 0.45 * cos(beamPhase + vec3(0.0, 2.0944, 4.1888));
    vec3 auroraColor = polarRainbow;

    if (u_isText > 0.5) {
      // Smooth continuous spectral gradient across the word with slow organic breathing drift
      float xSpan = (localPx.x / max(halfSize.x, 1.0)) * 0.5 + 0.5;
      float slowDrift = u_time * (u_fluidSpeed * 0.0035);
      float textPhase = xSpan * 3.14159265 * 1.35 + slowDrift;
      auroraColor = 0.55 + 0.45 * cos(textPhase + vec3(0.0, 2.0944, 4.1888));

      // Organic liquid caustic shimmer: gentle luminous wave breathing through the living fluid
      float waveShimmer = 0.82 + 0.28 * cos(xSpan * 4.71239 - u_time * (u_fluidSpeed * 0.008));
      flowMod = mix(1.0, waveShimmer * 1.25, flowAmt);
    }

    // Edge fluid mask (confined to bevel & tight edge aura; Center Clarity drives pure colorless refraction on panels)
    float edgeFluidMask = fluidPresence * flowMod;
    float fluidMask = u_isText > 0.5 ? mix(centerFluidFactor, 1.0, edgeFluidMask) : edgeFluidMask;

    float dispFactor = clamp(u_dispersion * 0.01, 0.0, 1.0);
    vec3 causticTint = mix(vec3(1.0), auroraColor, dispFactor);

    // Fluid illumination on the glass rim
    float fluidGlow = getFluidExcitation(pPhys, mouseNorm, hoverGlow, u_hoverBright, clickNorm, clickDt, clickAmt);
    if (u_isText > 0.5 && hoverGlow > 0.001) {
      // For typography: bathe the entire word in luminous caustic glow, with gentle focus on the cursor
      float xDist = abs(pPhys.x - mouseNorm.x);
      float textHoverFalloff = exp(-xDist * 0.5);
      float wordAmbientHover = hoverGlow * (u_hoverBright * 0.01) * 0.45;
      fluidGlow = max(fluidGlow, wordAmbientHover * (0.60 + 0.40 * textHoverFalloff));
    }
    float fluidEdgeFade = isFullBleed ? 1.0 : smoothstep(0.0, 1.8, distIn);
    float causticBrightScale = (u_fluidBright * 0.01) + fluidGlow;
    float totalFluidFactor = causticBrightScale * fluidEdgeFade * fluidMask;

    // Caustic highlight: monochromatic wave modulated by iridescent aurora tint
    vec3 causticEmission = causticTint * (fG_body * totalFluidFactor * edgeTaper);
    if (dispSpread > 0.0005) {
      vec3 prismAccent = 0.55 + 0.45 * cos(beamPhase * 2.0 + vec3(0.0, 2.0944, 4.1888));
      causticEmission += (prismAccent - 0.45) * (fG_body * totalFluidFactor * edgeTaper * clamp(u_dispersion * 0.012, 0.0, 1.0) * (1.0 + contourFactor * 1.5));
    }

    // Smoked Glass Absorption Tint (obsidian glass)
    float absorptionScale = 0.5 + (u_thickness * 0.01) * 0.8;
    float darkFactor = clamp((u_darkness * 0.01) * absorptionScale, 0.0, 0.95);
    float bevelThickness = 1.0 - bevelSlope * 0.35;
    float darkAtten = darkFactor * bevelThickness * 0.85;
    vec3 obsidianTint = u_bgColor * 0.45;

    // Clean, crisp achromatic specular gleam strictly on the contour facing light
    vec2 lightDir2D = vec2(cos(u_lightAngle), sin(u_lightAngle));
    float lightAlign = dot(norm, lightDir2D);

    float textFade = u_isText > 0.5 ? smoothstep(0.08, 0.85, coverage) : 1.0;
    float bevelPeak = smoothstep(0.0, 1.0, distIn) * (1.0 - smoothstep(1.0, bWidthVal + 1.2, distIn)) * textFade;
    float mainGleam = pow(clamp(lightAlign, 0.0, 1.0), 16.0) * bevelPeak * (u_sheen * 0.01) * 1.5;
    float backGleam = pow(clamp(-lightAlign, 0.0, 1.0), 8.0) * bevelPeak * (u_rim * 0.01) * 0.7;
    float edgeRim = pow(clamp(1.0 - distIn / 2.5, 0.0, 1.0), 2.0) * edgeTaper * (0.35 + 0.5 * clamp(lightAlign * 0.5 + 0.5, 0.0, 1.0)) * (u_rim * 0.01) * 0.85 * textFade;

    if (u_isText > 0.5) {
      // Single continuous physical glass bevel highlight:
      // Organic exponential profile hugging the outer perimeter with zero double-contours or square cutouts
      float gleamWidth = max(u_bevelWidth * 1.4, 2.4);
      float gleamFalloff = exp(-distIn / gleamWidth) * edgeTaper * textFade;
      mainGleam = pow(clamp(lightAlign, 0.0, 1.0), 14.0) * gleamFalloff * (u_sheen * 0.01) * 1.8;
      backGleam = pow(clamp(-lightAlign, 0.0, 1.0), 7.0) * gleamFalloff * (u_rim * 0.01) * 0.75;
      edgeRim = pow(clamp(1.0 - distIn / max(u_bevelWidth * 1.6, 2.8), 0.0, 1.0), 1.6) * edgeTaper *
                (0.35 + 0.55 * clamp(lightAlign * 0.5 + 0.5, 0.0, 1.0)) * (u_rim * 0.01) * 0.85 * textFade;
    }

    // Prismatic chromatic sheen on the bevel gleam
    float prismAngle = dot(vec2(-norm.y, norm.x), lightDir2D);
    vec3 gleamColor = vec3(1.0);
    if (u_dispersion > 1.0) {
      float gleamDisp = (u_dispersion * 0.01) * 0.55;
      gleamColor = vec3(
        1.0 + prismAngle * gleamDisp * 0.65,
        1.0 - abs(prismAngle) * gleamDisp * 0.35,
        1.0 - prismAngle * gleamDisp * 0.65
      );
    }

    vec3 lensCol = vec3(0.0);
    if (u_srcComposite < -0.5 || u_srcComposite > 1.5) {
      float domTransparency = 1.0 - bgAlpha;
      float absorbAlpha = darkAtten * 0.75;
      outBaseAlpha = clamp(bgAlpha + absorbAlpha * domTransparency, 0.0, 1.0);

      vec3 baseCol = bgSpectral * (1.0 - absorbAlpha) + (u_bgColor * 0.35) * (absorbAlpha * domTransparency);
      vec3 opticalEmit = causticEmission * (1.0 - darkAtten * 0.65);

      if (u_isText > 0.5) {
        float bRad = max(u_bevelWidth * 1.2, 4.0);
        float strokeDome = cos(clamp(distIn / bRad, 0.0, 1.0) * 1.5707963);
        float glyphFresnel = (0.045 + 0.095 * strokeDome) * (0.45 + (u_refraction * 0.01) * 0.55) * (0.45 + frostVal * 0.55) * (1.0 - darkAtten * 0.7) * textFade;
        opticalEmit += mix(vec3(1.0), auroraColor, dispFactor * 0.40) * (glyphFresnel * domTransparency);
      } else if (!isFullBleed) {
        float bevelFresnel = contourFactor * (0.04 + (u_refraction * 0.01) * 0.06) * (0.5 + (u_thickness * 0.01) * 0.5) * edgeTaper;
        float frostVeil = (frostVal * 0.03 + (u_sheen * 0.01) * 0.012) * (1.0 - darkAtten * 0.7) * edgeTaper;
        opticalEmit += (vec3(bevelFresnel) * gleamColor + vec3(frostVeil)) * domTransparency;
      }

      lensCol = baseCol + opticalEmit + (mainGleam + backGleam) * gleamColor + vec3(edgeRim);
    } else {
      outBaseAlpha = 1.0;
      vec3 baseSample = bgSpectral + causticEmission;
      lensCol = mix(baseSample, obsidianTint, darkAtten);
      lensCol += (mainGleam + backGleam) * gleamColor + vec3(edgeRim);
    }

    if (u_isAudioDeck > 0.5) {
      // Convex molded-glass dome relief along the mutual Boolean union boundary of the transport buttons
      float s = halfSize.x / 240.0;
      vec2 pPlay = localPx - vec2(0.0, -halfSize.y);
      vec2 pPrev = localPx - vec2(-64.0 * s, -halfSize.y);
      vec2 pNext = localPx - vec2(64.0 * s, -halfSize.y);
      float rPlay = length(pPlay);
      float rPrev = length(pPrev);
      float rNext = length(pNext);
      float dPlay = rPlay - 40.0 * s;
      float dPrev = rPrev - 28.0 * s;
      float dNext = rNext - 28.0 * s;
      float dSec = min(dPrev, dNext);

      vec2 nPlay = rPlay > 1e-4 ? pPlay / rPlay : vec2(0.0, 1.0);
      vec2 nSec = dPrev < dNext
        ? (rPrev > 1e-4 ? pPrev / rPrev : vec2(0.0, 1.0))
        : (rNext > 1e-4 ? pNext / rNext : vec2(0.0, 1.0));

      float innerTransition = smoothstep(1.5 * s, bWidthVal, distIn);
      float playMask = smoothstep(1.0 * s, 5.0 * s, distIn + dPlay) * smoothstep(0.0, 4.0 * s, dSec) * innerTransition;
      float secMask = smoothstep(1.0 * s, 5.0 * s, distIn + dSec) * smoothstep(0.0, 4.0 * s, dPlay) * innerTransition;
      float distPlay = -dPlay;
      float distSec = -dSec;
      float playTaper = smoothstep(-0.8 * s, 0.8 * s, distPlay) * clamp(rPlay / (40.0 * s), 0.0, 1.0);
      float secTaper = smoothstep(-0.8 * s, 0.8 * s, distSec) * clamp(min(rPrev, rNext) / (28.0 * s), 0.0, 1.0);

      float playSheenProf = playTaper * (1.0 - smoothstep(1.0 * s, bWidthVal + 1.2 * s, max(distPlay, 0.0))) * playMask;
      float secSheenProf = secTaper * (1.0 - smoothstep(1.0 * s, bWidthVal * 0.85 + 1.2 * s, max(distSec, 0.0))) * secMask;
      float playRimProf = playTaper * pow(clamp(1.0 - max(distPlay, 0.0) / (2.5 * s), 0.0, 1.0), 2.0) * playMask;
      float secRimProf = secTaper * pow(clamp(1.0 - max(distSec, 0.0) / (2.2 * s), 0.0, 1.0), 2.0) * secMask;

      float alignPlay = dot(nPlay, lightDir2D);
      float alignSec = dot(nSec, lightDir2D);

      float playGleam = (pow(clamp(alignPlay, 0.0, 1.0), 8.0) * (u_sheen * 0.01) * 0.85 +
                         pow(clamp(-alignPlay, 0.0, 1.0), 6.0) * (u_rim * 0.01) * 0.35) * playSheenProf;
      float secGleam = (pow(clamp(alignSec, 0.0, 1.0), 8.0) * (u_sheen * 0.01) * 0.72 +
                        pow(clamp(-alignSec, 0.0, 1.0), 6.0) * (u_rim * 0.01) * 0.28) * secSheenProf;

      float playEdgeRim = playRimProf * (0.25 + 0.55 * clamp(alignPlay * 0.5 + 0.5, 0.0, 1.0)) * (u_rim * 0.01) * 0.48;
      float secEdgeRim = secRimProf * (0.22 + 0.50 * clamp(alignSec * 0.5 + 0.5, 0.0, 1.0)) * (u_rim * 0.01) * 0.40;

      vec2 nDome = dPlay < dSec ? nPlay : nSec;
      float domePrism = dot(vec2(-nDome.y, nDome.x), lightDir2D);
      vec3 domeGleamColor = vec3(1.0);
      if (u_dispersion > 1.0) {
        float gDisp = (u_dispersion * 0.01) * 0.55;
        domeGleamColor = vec3(
          1.0 + domePrism * gDisp * 0.65,
          1.0 - abs(domePrism) * gDisp * 0.35,
          1.0 - domePrism * gDisp * 0.65
        );
      }

      lensCol += (playGleam + secGleam) * domeGleamColor + vec3(playEdgeRim + secEdgeRim);
    }

    return vec4(lensCol, coverage);
  }

  vec4 renderGlassLens(vec2 screenPx, vec4 rect, float radius) {
    float baseAlpha = 1.0;
    vec4 lens = renderSingleGlassLens(screenPx, rect, radius, false, baseAlpha);
    if (u_switchThumb.z > 0.5 && u_switchThumb.w > 0.5 && lens.a > 0.0) {
      vec2 trackCenter = rect.xy + rect.zw * 0.5;
      vec2 thumbCenter = trackCenter + u_switchThumb.xy;
      vec2 halfThumb = u_switchThumb.zw;
      float capRad = min(halfThumb.x, halfThumb.y);
      float segHalf = max(halfThumb.x - capRad, 0.0);
      vec2 pThumb = screenPx - thumbCenter;
      vec2 qExact = vec2(pThumb.x - clamp(pThumb.x, -segHalf, segHalf), pThumb.y);
      float dThumb = length(qExact) - capRad;
      if (dThumb <= 2.0) {
        float distThumb = -dThumb;
        float thumbTaper = smoothstep(-0.75, 0.75, distThumb);

        // Normalized radial coordinates from capsule medial axis: r in [0, 1], r2 = r^2 in [0, 1]
        vec2 pNorm = qExact / max(capRad, 1.0);
        float r2 = clamp(dot(pNorm, pNorm), 0.0, 1.0);
        vec2 nThumb = length(qExact) > 1e-4 ? qExact / length(qExact) : vec2(0.0, 1.0);

        float frostVal = u_frost * 0.01;
        float sheenAmt = u_sheen * 0.01;
        float rimAmt = u_rim * 0.01;

        // Smooth C-infinity bevel cushion: flatter central plateau, gentler bevel closer to the perimeter
        float domeExp = mix(1.85, 0.85, clamp(u_bevelWidth / 15.0, 0.0, 1.0));
        float smoothDome = pow(r2, domeExp);
        float softEdge = pow(r2, 4.8);

        vec2 lightDir2D = vec2(cos(u_lightAngle), sin(u_lightAngle));
        float alignSmooth = dot(pNorm, lightDir2D);
        float alignEdge = dot(nThumb, lightDir2D);

        // Delicate 3D bevel lighting (less bulging/puffy, more refined flat-topped glass lens)
        float darkFade = 1.0 - clamp(u_darkness * 0.01, 0.0, 0.9);
        float primaryGlow = pow(clamp(alignSmooth * 0.5 + 0.5, 0.0, 1.0), 2.2) * sheenAmt * 0.28;
        float counterGlow = pow(clamp(-alignSmooth * 0.5 + 0.5, 0.0, 1.0), 2.4) * rimAmt * 0.20;
        float ambientDome = (sheenAmt * 0.09 + rimAmt * 0.09 + frostVal * 0.04) * darkFade;
        // Soft achromatic frosted glass base fill so the interior is evenly translucent
        float innerTranslucentFill = (0.05 + frostVal * 0.07 + sheenAmt * 0.04) * darkFade;
        float domeCushion = (primaryGlow + counterGlow + ambientDome) * smoothDome + innerTranslucentFill;

        // Delicate outer glass rim at r -> 1
        float dirRim = 0.45 + 0.55 * max(pow(clamp(alignEdge * 0.5 + 0.5, 0.0, 1.0), 2.2),
                                         pow(clamp(-alignEdge * 0.5 + 0.5, 0.0, 1.0), 2.2) * 0.85);
        float edgeHighlight = softEdge * dirRim * (rimAmt * 0.24 + sheenAmt * 0.12);

        // Subtle chromatic dispersion flare on the bevel (driven by Dispersion slider)
        float domePrism = dot(vec2(-pNorm.y, pNorm.x), lightDir2D);
        vec3 domeGleamColor = vec3(1.0);
        if (u_dispersion > 1.0) {
          float gDisp = (u_dispersion * 0.01) * 0.25;
          domeGleamColor = vec3(
            1.0 + domePrism * gDisp * 0.50,
            1.0 - abs(domePrism) * gDisp * 0.22,
            1.0 - domePrism * gDisp * 0.50
          );
        }

        // Purely additive optical glass dome over the transparent refracted capsule (zero opaque darkening!)
        lens.rgb += ((domeCushion + edgeHighlight) * domeGleamColor) * thumbTaper;
      }
    }
    if (u_srcComposite < -0.5 || u_srcComposite > 1.5) {
      float coverage = lens.a;
      vec3 clampedRGB = clamp(lens.rgb, 0.0, 1.0);
      float lightPeak = max(clampedRGB.r, max(clampedRGB.g, clampedRGB.b));
      float finalAlpha = clamp(baseAlpha + lightPeak * (1.0 - baseAlpha), 0.0, 1.0) * coverage;
      return vec4(clampedRGB * coverage, finalAlpha);
    }
    return vec4(lens.rgb * lens.a, lens.a);
  }

  void main() {
    if (u_useBackdrop > 0.5) {
      float a = texture(u_src, vec2(v_uv.x, 1.0 - v_uv.y)).a;
      fragColor = vec4(vec3(a), a);
      return;
    }
    vec2 screenPx = v_uv * u_resolution;
    fragColor = renderGlassLens(screenPx, u_rect, u_radius);
  }
`;function Cg(t,e,n){let a=t.createShader(e);return t.shaderSource(a,n),t.compileShader(a),t.getShaderParameter(a,t.COMPILE_STATUS)||console.error("TactileGlassEngine: Shader compile error",t.getShaderInfoLog(a)),a}function X1(t){let e=t.createProgram();return t.attachShader(e,Cg(t,t.VERTEX_SHADER,H1)),t.attachShader(e,Cg(t,t.FRAGMENT_SHADER,G1)),t.linkProgram(e),t.getProgramParameter(e,t.LINK_STATUS)||console.error("TactileGlassEngine: Program link error",t.getProgramInfoLog(e)),e}function Mg(t){let e=t.trim();if(!e||e==="transparent")return null;if(e.startsWith("#")){let a=e.slice(1);if(a.length===3)return[parseInt(a[0]+a[0],16)/255,parseInt(a[1]+a[1],16)/255,parseInt(a[2]+a[2],16)/255];if(a.length>=6)return[parseInt(a.slice(0,2),16)/255,parseInt(a.slice(2,4),16)/255,parseInt(a.slice(4,6),16)/255]}let n=e.match(/rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/i);return n?(n[4]!==void 0?parseFloat(n[4]):1)<=.01?null:[Math.min(255,Math.max(0,parseFloat(n[1])))/255,Math.min(255,Math.max(0,parseFloat(n[2])))/255,Math.min(255,Math.max(0,parseFloat(n[3])))/255]:null}function Y1(t){if(typeof window<"u"&&typeof document<"u"){let e=t?.parentElement||document.body;for(;e;){let i=window.getComputedStyle(e).backgroundColor,l=Mg(i);if(l)return l;e=e.parentElement}let n=window.getComputedStyle(document.documentElement).getPropertyValue("--bg-canvas"),a=Mg(n);if(a)return a}return[0,0,0]}function kg(t,e,n,a,i){let l=0;n[0]=0,a[0]=-1/0,a[1]=1/0;for(let r=1;r<i;r++){let o=(t[r]+r*r-(t[n[l]]+n[l]*n[l]))/(2*r-2*n[l]);for(;o<=a[l];)l--,o=(t[r]+r*r-(t[n[l]]+n[l]*n[l]))/(2*r-2*n[l]);l++,n[l]=r,a[l]=o,a[l+1]=1/0}l=0;for(let r=0;r<i;r++){for(;a[l+1]<r;)l++;e[r]=(r-n[l])*(r-n[l])+t[n[l]]}}function q1(t,e,n){let a=new Float32Array(e*n),i=Math.max(e,n),l=new Float32Array(i),r=new Int32Array(i),o=new Float32Array(i+1);for(let s=0;s<e;s++){for(let c=0;c<n;c++)l[c]=t[c*e+s]?1e9:0;kg(l,l,r,o,n);for(let c=0;c<n;c++)a[c*e+s]=l[c]}for(let s=0;s<n;s++){let c=s*e;for(let m=0;m<e;m++)l[m]=a[c+m];kg(l,l,r,o,e);for(let m=0;m<e;m++)a[c+m]=Math.sqrt(l[m])}return a}function V1(t,e,n,a,i,l,r,o){t.clearRect(0,0,e,n),t.font=i,"letterSpacing"in t&&(t.letterSpacing=l&&l!=="normal"?l:"0px"),t.textBaseline="alphabetic",t.textAlign="left",t.fillStyle="#ffffff",t.fillText(a,r,o);let s=t.getImageData(0,0,e,n).data,c=e*n,m=new Uint8Array(c);for(let u=0;u<c;u++)m[u]=s[u*4+3]>=128?1:0;let p=q1(m,e,n),d=new Float32Array(c);for(let u=0;u<c;u++){let g=p[u],v=s[u*4+3];v===0?d[u]=0:g<=2?d[u]=Math.max(0,g-1+v/255):d[u]=g}let h=new Float32Array(c),x=new Float32Array(c),T=6/16,E=4/16,f=1/16;for(let u=0;u<n;u++){let g=u*e;for(let v=0;v<e;v++){let S=Math.max(0,v-2),_=Math.max(0,v-1),w=Math.min(e-1,v+1),b=Math.min(e-1,v+2);h[g+v]=d[g+v]*T+(d[g+_]+d[g+w])*E+(d[g+S]+d[g+b])*f}}for(let u=0;u<n;u++){let g=u*e,v=Math.max(0,u-2)*e,S=Math.max(0,u-1)*e,_=Math.min(n-1,u+1)*e,w=Math.min(n-1,u+2)*e;for(let b=0;b<e;b++)x[g+b]=h[g+b]*T+(h[S+b]+h[_+b])*E+(h[v+b]+h[w+b])*f}for(let u=0;u<c;u++){let g=u*4;s[g+3]===0?(s[g]=0,s[g+1]=0,s[g+2]=0,s[g+3]=0):(s[g]=Math.min(255,Math.round(x[u]*8)),s[g+1]=0,s[g+2]=0)}return s}var jc=class{constructor(){z(this,"glCanvas",null),z(this,"gl",null),z(this,"prog",null),z(this,"quadBuf",null),z(this,"bgTexture",null),z(this,"compositeCanvas",null),z(this,"compositeCtx",null),z(this,"compositeTexture",null),z(this,"textMaskCanvas",null),z(this,"textMaskCtx",null),z(this,"textMaskTextures",new Map),z(this,"uSrc",null),z(this,"uSrcComposite",null),z(this,"uTextMask",null),z(this,"uIsText",null),z(this,"uResolution",null),z(this,"uRect",null),z(this,"uRadius",null),z(this,"uUseBackdrop",null),z(this,"uTilt",null),z(this,"uBgColor",null),z(this,"uRefraction",null),z(this,"uThickness",null),z(this,"uBevelWidth",null),z(this,"uFrost",null),z(this,"uDispersion",null),z(this,"uSheen",null),z(this,"uLightAngle",null),z(this,"uDarkness",null),z(this,"uRim",null),z(this,"uTime",null),z(this,"uFluidBright",null),z(this,"uFluidSpeed",null),z(this,"uFluidScale",null),z(this,"uFluidAuraWidth",null),z(this,"uFluidCenter",null),z(this,"uAuroraFlow",null),z(this,"uMousePos",null),z(this,"uHoverStrength",null),z(this,"uLightTrack",null),z(this,"uHoverBright",null),z(this,"uClickPos",null),z(this,"uClickTime",null),z(this,"uClickWave",null),z(this,"uIsAudioDeck",null),z(this,"uSwitchThumb",null),z(this,"instances",new Map),z(this,"animId",null),z(this,"startTime",performance.now()),z(this,"isTabVisible",!0),z(this,"handleVisibilityChange",()=>{this.isTabVisible=!document.hidden,this.isTabVisible?this.instances.size>0&&!this.animId&&this.startLoop():this.stopLoop()}),typeof window<"u"&&document.addEventListener("visibilitychange",this.handleVisibilityChange)}initGL(){if(this.gl)return!0;if(typeof window>"u")return!1;this.glCanvas=document.createElement("canvas"),this.glCanvas.width=512,this.glCanvas.height=256;let e=this.glCanvas.getContext("webgl2",{alpha:!0,antialias:!1,powerPreference:"high-performance"});if(!e)return!1;this.gl=e,this.prog=X1(e),this.quadBuf=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,this.quadBuf),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);let n=e.getAttribLocation(this.prog,"a_pos");return e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0),this.uSrc=e.getUniformLocation(this.prog,"u_src"),this.uSrcComposite=e.getUniformLocation(this.prog,"u_srcComposite"),this.uTextMask=e.getUniformLocation(this.prog,"u_textMask"),this.uIsText=e.getUniformLocation(this.prog,"u_isText"),this.uResolution=e.getUniformLocation(this.prog,"u_resolution"),this.uRect=e.getUniformLocation(this.prog,"u_rect"),this.uRadius=e.getUniformLocation(this.prog,"u_radius"),this.uUseBackdrop=e.getUniformLocation(this.prog,"u_useBackdrop"),this.uTilt=e.getUniformLocation(this.prog,"u_tilt"),this.uBgColor=e.getUniformLocation(this.prog,"u_bgColor"),this.uRefraction=e.getUniformLocation(this.prog,"u_refraction"),this.uThickness=e.getUniformLocation(this.prog,"u_thickness"),this.uBevelWidth=e.getUniformLocation(this.prog,"u_bevelWidth"),this.uFrost=e.getUniformLocation(this.prog,"u_frost"),this.uDispersion=e.getUniformLocation(this.prog,"u_dispersion"),this.uSheen=e.getUniformLocation(this.prog,"u_sheen"),this.uLightAngle=e.getUniformLocation(this.prog,"u_lightAngle"),this.uDarkness=e.getUniformLocation(this.prog,"u_darkness"),this.uRim=e.getUniformLocation(this.prog,"u_rim"),this.uTime=e.getUniformLocation(this.prog,"u_time"),this.uFluidBright=e.getUniformLocation(this.prog,"u_fluidBright"),this.uFluidSpeed=e.getUniformLocation(this.prog,"u_fluidSpeed"),this.uFluidScale=e.getUniformLocation(this.prog,"u_fluidScale"),this.uFluidAuraWidth=e.getUniformLocation(this.prog,"u_fluidAuraWidth"),this.uFluidCenter=e.getUniformLocation(this.prog,"u_fluidCenter"),this.uAuroraFlow=e.getUniformLocation(this.prog,"u_auroraFlow"),this.uMousePos=e.getUniformLocation(this.prog,"u_mousePos"),this.uHoverStrength=e.getUniformLocation(this.prog,"u_hoverStrength"),this.uLightTrack=e.getUniformLocation(this.prog,"u_lightTrack"),this.uHoverBright=e.getUniformLocation(this.prog,"u_hoverBright"),this.uClickPos=e.getUniformLocation(this.prog,"u_clickPos"),this.uClickTime=e.getUniformLocation(this.prog,"u_clickTime"),this.uClickWave=e.getUniformLocation(this.prog,"u_clickWave"),this.uIsAudioDeck=e.getUniformLocation(this.prog,"u_isAudioDeck"),this.uSwitchThumb=e.getUniformLocation(this.prog,"u_switchThumb"),this.bgTexture=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.bgTexture),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([0,0,0,0])),!0}register(e){this.instances.set(e.id,e),this.gl||this.initGL(),this.instances.size===1&&this.startLoop()}unregister(e){this.instances.delete(e);let n=this.textMaskTextures.get(e);n&&this.gl&&this.gl.deleteTexture(n.tex),this.textMaskTextures.delete(e),this.instances.size===0&&this.stopLoop()}startLoop(){if(this.animId!==null)return;let e=()=>{this.renderFrame(),this.instances.size>0&&this.isTabVisible?this.animId=requestAnimationFrame(e):this.animId=null};this.animId=requestAnimationFrame(e)}stopLoop(){this.animId!==null&&(cancelAnimationFrame(this.animId),this.animId=null)}getTime(){return(performance.now()-this.startTime)*.001}renderFrame(){let e=this.gl,n=this.glCanvas,a=this.prog;if(!e||!n||!a)return;let i=this.getTime(),l=new Map;this.instances.forEach(o=>{o.visible&&l.set(o,o.canvas.getBoundingClientRect())});let r=Array.from(this.instances.values()).sort((o,s)=>{let c=o.canvas.parentElement,m=s.canvas.parentElement;if(c&&c.contains(s.canvas))return-1;if(m&&m.contains(o.canvas))return 1;let p=o.canvas.width*o.canvas.height,d=s.canvas.width*s.canvas.height;return p!==d?d-p:0});r.forEach((o,s)=>{var c;if(!o.visible)return;let{canvas:m,ctx:p}=o,d=m.width,h=m.height;if(d<=0||h<=0)return;(n.width<d||n.height<h)&&(n.width=Math.max(n.width,d),n.height=Math.max(n.height,h)),e.viewport(0,0,d,h),e.useProgram(a);let x=Math.min(window.devicePixelRatio||1,2),T=l.get(o)||m.getBoundingClientRect(),E=d*h,f;for(let F=s-1;F>=0;F--){let q=r[F];if(!q.visible||q.canvas.width<=0||q.canvas.height<=0)continue;if((c=q.canvas.parentElement)!=null&&c.contains(m)){f=q;break}let k=l.get(q),j=q.canvas.width*q.canvas.height;if(k&&j>E*1.5&&T.right>k.left&&T.left<k.right&&T.bottom>k.top&&T.top<k.bottom){f=q;break}}if(e.activeTexture(e.TEXTURE0),f&&f.canvas.width>0&&f.canvas.height>0)if(this.compositeCanvas||(this.compositeCanvas=document.createElement("canvas"),this.compositeCtx=this.compositeCanvas.getContext("2d"),this.compositeTexture=e.createTexture()),(this.compositeCanvas.width!==d||this.compositeCanvas.height!==h)&&(this.compositeCanvas.width=d,this.compositeCanvas.height=h),this.compositeCtx&&this.compositeTexture){let F=l.get(f)||f.canvas.getBoundingClientRect(),q=Math.round((T.left-F.left)*x),k=Math.round((T.top-F.top)*x);this.compositeCtx.clearRect(0,0,d,h),this.compositeCtx.drawImage(f.canvas,q,k,d,h,0,0,d,h),e.bindTexture(e.TEXTURE_2D,this.compositeTexture),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,this.compositeCanvas),this.uSrcComposite&&e.uniform1f(this.uSrcComposite,2)}else e.bindTexture(e.TEXTURE_2D,this.bgTexture),this.uSrcComposite&&e.uniform1f(this.uSrcComposite,-1);else e.bindTexture(e.TEXTURE_2D,this.bgTexture),this.uSrcComposite&&e.uniform1f(this.uSrcComposite,-1);this.uSrc&&e.uniform1i(this.uSrc,0),o.curHover+=(o.targetHover-o.curHover)*.12,o.curMouseX+=(o.targetMouseX-o.curMouseX)*.14,o.curMouseY+=(o.targetMouseY-o.curMouseY)*.14;let u=o.getParams();if(!o.textMask&&!o.isAudioDeck){let F=u.frost>1?Math.round(u.frost*.25*10)/10:0,q=F>0?`blur(${F}px)`:"";m.style.backdropFilter!==q&&(m.style.backdropFilter=q,m.style.webkitBackdropFilter=q)}let g=Y1(m);this.uBgColor&&e.uniform3f(this.uBgColor,g[0],g[1],g[2]);let v=o.getRect?o.getRect():null,S=v?v[0]:0,_=v?v[1]:0,w=v?v[2]:d,b=v?v[3]:h;if(e.uniform2f(this.uResolution,d,h),e.uniform4f(this.uRect,S,_,w,b),e.uniform1f(this.uRadius,u.radius??b*.5),e.uniform1f(this.uUseBackdrop,0),this.uIsAudioDeck&&e.uniform1f(this.uIsAudioDeck,o.isAudioDeck?1:0),this.uSwitchThumb){let F=o.getSwitchThumb?o.getSwitchThumb():null;if(F){let q=F[2],k=F.length>=4?F[3]:F[2];e.uniform4f(this.uSwitchThumb,F[0],F[1],q,k)}else e.uniform4f(this.uSwitchThumb,0,0,0,0)}if(o.textMask){this.textMaskCanvas||(this.textMaskCanvas=document.createElement("canvas"),this.textMaskCtx=this.textMaskCanvas.getContext("2d",{willReadFrequently:!0}));let F=o.textFont||`800 ${Math.round(h*.72)}px sans-serif`,q=o.textLetterSpacing||"normal",k=`${o.textMask}_${d}_${h}_${F}_${q}`,j=this.textMaskTextures.get(o.id);if(j||(j={tex:e.createTexture(),key:""},this.textMaskTextures.set(o.id,j)),j.key!==k&&this.textMaskCtx){j.key=k,(this.textMaskCanvas.width!==d||this.textMaskCanvas.height!==h)&&(this.textMaskCanvas.width=d,this.textMaskCanvas.height=h),this.textMaskCtx.font=F,"letterSpacing"in this.textMaskCtx&&(this.textMaskCtx.letterSpacing=q!=="normal"?q:"0px");let L=this.textMaskCtx.measureText(o.textMask),Nt=L.actualBoundingBoxLeft??0,Re=L.actualBoundingBoxRight??L.width,A=L.actualBoundingBoxAscent??h*.36,ot=L.actualBoundingBoxDescent??h*.1,Xe=Math.round(d*.5-(Re-Nt)*.5),ue=Math.round(h*.5+(A-ot)*.5),bt=V1(this.textMaskCtx,d,h,o.textMask,F,q,Xe,ue);e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,j.tex),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,d,h,0,e.RGBA,e.UNSIGNED_BYTE,bt)}else e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,j.tex);this.uTextMask&&e.uniform1i(this.uTextMask,1),this.uIsText&&e.uniform1f(this.uIsText,1)}else this.uIsText&&e.uniform1f(this.uIsText,0);if(o.tilt&&(Math.abs(o.tilt.rotX)>.001||Math.abs(o.tilt.rotY)>.001||Math.abs(o.tilt.scale-1)>.001)){let F=o.tilt.rotX*Math.PI/180,q=o.tilt.rotY*Math.PI/180,k=o.tilt.scale||1,j=(o.tilt.focalLength||1e3)*x;this.uTilt&&e.uniform4f(this.uTilt,F,q,k,j)}else this.uTilt&&e.uniform4f(this.uTilt,0,0,1,0);e.uniform1f(this.uTime,i),e.uniform1f(this.uRefraction,u.refraction),e.uniform1f(this.uThickness,u.thickness),e.uniform1f(this.uBevelWidth,u.bevelWidth*x),e.uniform1f(this.uFrost,u.frost),e.uniform1f(this.uDispersion,u.dispersion),e.uniform1f(this.uSheen,u.sheen);let N=u.lightAngle??u.angle??24;e.uniform1f(this.uLightAngle,N*Math.PI/180),e.uniform1f(this.uDarkness,u.darkness),e.uniform1f(this.uRim,u.rim);let B=u.causticBright??u.fluidBright,_t=u.causticSpeed??u.fluidSpeed,te=u.causticScale??u.fluidScale;e.uniform1f(this.uFluidBright,B),e.uniform1f(this.uFluidSpeed,_t),e.uniform1f(this.uFluidScale,te),e.uniform1f(this.uFluidAuraWidth,(u.fluidAuraWidth??4)*x),e.uniform1f(this.uFluidCenter,u.fluidCenter??0),e.uniform1f(this.uAuroraFlow,u.auroraFlow??75),e.uniform2f(this.uMousePos,o.curMouseX,o.curMouseY),e.uniform1f(this.uHoverStrength,o.curHover),e.uniform1f(this.uLightTrack,u.lightTrack),e.uniform1f(this.uHoverBright,u.hoverBright),e.uniform2f(this.uClickPos,o.clickPos[0],o.clickPos[1]),e.uniform1f(this.uClickTime,o.clickTime),e.uniform1f(this.uClickWave,u.clickWave),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLES,0,6),p.clearRect(0,0,d,h),p.drawImage(n,0,n.height-h,d,h,0,0,d,h)})}teardown(){this.stopLoop(),this.gl&&this.prog&&(this.textMaskTextures.forEach(e=>{var n;(n=this.gl)==null||n.deleteTexture(e.tex)}),this.textMaskTextures.clear(),this.gl.deleteProgram(this.prog),this.quadBuf&&this.gl.deleteBuffer(this.quadBuf),this.bgTexture&&this.gl.deleteTexture(this.bgTexture),this.compositeTexture&&this.gl.deleteTexture(this.compositeTexture),this.gl=null,this.prog=null,this.compositeTexture=null,this.compositeCanvas=null,this.compositeCtx=null),typeof window<"u"&&document.removeEventListener("visibilitychange",this.handleVisibilityChange)}},Vc=null;function zg(){return Vc||(Vc=new jc),Vc}var Rg=({children:t,refraction:e,thickness:n,bevelWidth:a,frost:i,dispersion:l,sheen:r,lightAngle:o,darkness:s,rim:c,fluidBrightness:m,fluidSpeed:p,fluidScale:d,fluidAuraWidth:h,fluidCenter:x,auroraFlow:T,causticBrightness:E,causticSpeed:f,causticScale:u,hoverBrightness:g,trackCursorLight:v=!0,lightTrackingStrength:S,clickShockwave:_=!0,shockwaveStrength:w,overlayZIndex:b=2,className:N="",style:B,..._t})=>{let te=(0,kt.useId)(),F=(0,kt.useRef)(null),q=(0,kt.useRef)(null),k=Mt,j=(0,kt.useRef)({radius:20,refraction:e??k.refraction,thickness:n??k.thickness,bevelWidth:a??k.bevelWidth,frost:i??k.frost,dispersion:l??k.dispersion,sheen:r??k.sheen,lightAngle:o??k.lightAngle,darkness:s??k.darkness,rim:c??k.rim,fluidBright:m??k.fluidBright,fluidSpeed:p??k.fluidSpeed,fluidScale:d??k.fluidScale,fluidAuraWidth:h??k.fluidAuraWidth,fluidCenter:x??k.fluidCenter,auroraFlow:T??k.auroraFlow,hoverBright:g??k.hoverBright,lightTrack:v?S??k.lightTrack:0,clickWave:_?w??k.clickWave:0});return(0,kt.useEffect)(()=>{j.current={...j.current,refraction:e??k.refraction,thickness:n??k.thickness,bevelWidth:a??k.bevelWidth,frost:i??k.frost,dispersion:l??k.dispersion,sheen:r??k.sheen,lightAngle:o??k.lightAngle,darkness:s??k.darkness,rim:c??k.rim,fluidBright:E??m??k.fluidBright,fluidSpeed:f??p??k.fluidSpeed,fluidScale:u??d??k.fluidScale,fluidAuraWidth:h??k.fluidAuraWidth,fluidCenter:x??k.fluidCenter,auroraFlow:T??k.auroraFlow,causticBright:E??m??k.fluidBright,causticSpeed:f??p??k.fluidSpeed,causticScale:u??d??k.fluidScale,hoverBright:g??k.hoverBright,lightTrack:v?S??k.lightTrack:0,clickWave:_?w??k.clickWave:0}},[e,n,a,i,l,r,o,s,c,m,p,d,h,x,T,E,f,u,g,v,S,_,w]),(0,kt.useEffect)(()=>{let L=F.current,Nt=q.current;if(!L||!Nt)return;let Re=Nt.getContext("2d",{alpha:!0});if(!Re)return;let A=zg(),ot={id:te,canvas:Nt,ctx:Re,getParams:()=>{if(!L)return j.current;let st=Math.min(window.devicePixelRatio||1,2),gt=window.getComputedStyle(L),Q=parseFloat(gt.borderRadius),ut=Math.min(L.offsetWidth,L.offsetHeight)*.5*st,jt=!isNaN(Q)&&Q>=0?Q*st:ut;return j.current.radius=Math.min(jt,ut),j.current},getSwitchThumb:()=>{if(!L)return null;let st=L.querySelector(".switch-thumb, [data-switch-thumb], .tabs-indicator, [data-tabs-indicator]");if(!st)return null;let gt=Math.min(window.devicePixelRatio||1,2),Q=L.getBoundingClientRect(),ut=st.getBoundingClientRect();if(ut.width<=0||ut.height<=0)return null;let jt=(ut.left+ut.width*.5-(Q.left+Q.width*.5))*gt,Go=(Q.top+Q.height*.5-(ut.top+ut.height*.5))*gt,jl=ut.width*.5*gt,ap=ut.height*.5*gt;return[jt,Go,jl,ap]},curHover:0,targetHover:0,curMouseX:0,curMouseY:0,targetMouseX:0,targetMouseY:0,clickPos:[-999,-999],clickTime:-999,visible:!0},Xe=()=>{let st=Math.min(window.devicePixelRatio||1,2),gt=Math.round(L.offsetWidth*st),Q=Math.round(L.offsetHeight*st);(Nt.width!==gt||Nt.height!==Q)&&(Nt.width=gt,Nt.height=Q)};Xe();let ue=null;typeof ResizeObserver<"u"&&(ue=new ResizeObserver(()=>Xe()),ue.observe(L));let bt=null;typeof IntersectionObserver<"u"&&(bt=new IntersectionObserver(([st])=>{ot.visible=st.isIntersecting}),bt.observe(L));let mt=st=>{let gt=L.getBoundingClientRect(),Q=gt.left+gt.width*.5,ut=gt.top+gt.height*.5,jt=Math.min(window.devicePixelRatio||1,2);ot.targetMouseX=(st.clientX-Q)*jt,ot.targetMouseY=(ut-st.clientY)*jt},yt=st=>{ot.targetHover=1,mt(st)},Ne=st=>{ot.targetHover=1,mt(st)},_n=()=>{ot.targetHover=0},ct=st=>{mt(st),ot.clickPos=[ot.targetMouseX,ot.targetMouseY],ot.clickTime=A.getTime()};return L.addEventListener("pointerenter",yt),L.addEventListener("pointermove",Ne),L.addEventListener("pointerleave",_n),L.addEventListener("pointerdown",ct),A.register(ot),()=>{A.unregister(te),L.removeEventListener("pointerenter",yt),L.removeEventListener("pointermove",Ne),L.removeEventListener("pointerleave",_n),L.removeEventListener("pointerdown",ct),ue&&ue.disconnect(),bt&&bt.disconnect()}},[te]),(0,Tn.jsxs)("div",{ref:F,className:`tactile-glass-fx ${N}`.trim(),style:{position:"relative",display:"inline-flex",overflow:"hidden",WebkitTapHighlightColor:"transparent",...B},..._t,children:[(0,Tn.jsx)("canvas",{ref:q,"aria-hidden":"true",style:{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none",borderRadius:"inherit",zIndex:b}}),(0,Tn.jsx)("div",{style:{position:"relative",zIndex:b+1,width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center"},children:t})]})},j1=({children:t,size:e="xl",shape:n="pill",className:a="",refraction:i=Mt.refraction,thickness:l=Mt.thickness,bevelWidth:r=Mt.bevelWidth,frost:o=Mt.frost,dispersion:s=Mt.dispersion,sheen:c=Mt.sheen,lightAngle:m=Mt.lightAngle,darkness:p=Mt.darkness,rim:d=Mt.rim,fluidBrightness:h=Mt.fluidBright,fluidSpeed:x=Mt.fluidSpeed,fluidScale:T=Mt.fluidScale,fluidAuraWidth:E=Mt.fluidAuraWidth,fluidCenter:f=Mt.fluidCenter,auroraFlow:u=Mt.auroraFlow,causticBrightness:g,causticSpeed:v,causticScale:S,fluidDispersion:_,hoverBrightness:w=Mt.hoverBright,trackCursorLight:b=!0,lightTrackingStrength:N=Mt.lightTrack,clickShockwave:B=!0,shockwaveStrength:_t=Mt.clickWave,onClick:te,...F})=>{let q=(0,kt.useId)(),k=(0,kt.useRef)(null),j=(0,kt.useRef)(null),L=_!==void 0?_:s,Nt=(0,kt.useRef)({radius:20,refraction:i,thickness:l,bevelWidth:r,frost:o,dispersion:L,sheen:c,lightAngle:m,darkness:p,rim:d,fluidBright:h,fluidSpeed:x,fluidScale:T,fluidAuraWidth:E,fluidCenter:f,auroraFlow:u,hoverBright:w,lightTrack:b?N:0,clickWave:B?_t:0});(0,kt.useEffect)(()=>{Nt.current={...Nt.current,refraction:i,thickness:l,bevelWidth:r,frost:o,dispersion:L,sheen:c,lightAngle:m,darkness:p,rim:d,fluidBright:g??h,fluidSpeed:v??x,fluidScale:S??T,fluidAuraWidth:E,fluidCenter:f,auroraFlow:u,causticBright:g??h,causticSpeed:v??x,causticScale:S??T,hoverBright:w,lightTrack:b?N:0,clickWave:B?_t:0}},[i,l,r,o,L,c,m,p,d,h,x,T,E,f,u,g,v,S,w,b,N,B,_t]),(0,kt.useEffect)(()=>{let A=k.current,ot=j.current;if(!A||!ot)return;let Xe=ot.getContext("2d",{alpha:!0});if(!Xe)return;let ue=zg(),bt={id:q,canvas:ot,ctx:Xe,getParams:()=>{let Q=ot.height;return Nt.current.radius=Q*.5,Nt.current},curHover:0,targetHover:0,curMouseX:0,curMouseY:0,targetMouseX:0,targetMouseY:0,clickPos:[-999,-999],clickTime:-999,visible:!0},mt=()=>{let Q=Math.min(window.devicePixelRatio||1,2),ut=Math.round(A.offsetWidth*Q),jt=Math.round(A.offsetHeight*Q);(ot.width!==ut||ot.height!==jt)&&(ot.width=ut,ot.height=jt)};mt();let yt=new ResizeObserver(mt);yt.observe(A);let Ne=Q=>{let ut=A.getBoundingClientRect(),jt=ut.left+ut.width*.5,Go=ut.top+ut.height*.5,jl=Math.min(window.devicePixelRatio||1,2);bt.targetMouseX=(Q.clientX-jt)*jl,bt.targetMouseY=(Go-Q.clientY)*jl},_n=Q=>{bt.targetHover=1,Ne(Q)},ct=Q=>{bt.targetHover=1,Ne(Q)},st=()=>{bt.targetHover=0},gt=Q=>{Ne(Q),bt.clickPos=[bt.targetMouseX,bt.targetMouseY],bt.clickTime=ue.getTime()};return A.addEventListener("pointerenter",_n),A.addEventListener("pointermove",ct),A.addEventListener("pointerleave",st),A.addEventListener("pointerdown",gt),ue.register(bt),()=>{ue.unregister(q),yt.disconnect(),A.removeEventListener("pointerenter",_n),A.removeEventListener("pointermove",ct),A.removeEventListener("pointerleave",st),A.removeEventListener("pointerdown",gt)}},[q]);let Re=n==="circle";return(0,Tn.jsxs)("button",{ref:k,type:"button",onClick:te,className:`tactile-btn ${Re?"btn-circle":""} ${a}`.trim(),...F,children:[(0,Tn.jsx)("canvas",{ref:j,"aria-hidden":"true",style:{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none",borderRadius:"inherit",zIndex:0}}),(0,Tn.jsx)("span",{className:"btn-label",style:{position:"relative",zIndex:1,display:"inline-flex",alignItems:"center",justifyContent:"center",gap:Re?0:"var(--space-12)"},children:t})]})},Ng=j1;var Hl=Wt(Na(),1),Di=Wt(Be(),1);function Bg(t){var e,n,a="";if(typeof t=="string"||typeof t=="number")a+=t;else if(typeof t=="object")if(Array.isArray(t)){var i=t.length;for(e=0;e<i;e++)t[e]&&(n=Bg(t[e]))&&(a&&(a+=" "),a+=n)}else for(n in t)t[n]&&(a&&(a+=" "),a+=n);return a}function Bo(){for(var t,e,n=0,a="",i=arguments.length;n<i;n++)(t=arguments[n])&&(e=Bg(t))&&(a&&(a+=" "),a+=e);return a}var Q1=(t,e)=>{let n=new Array(t.length+e.length);for(let a=0;a<t.length;a++)n[a]=t[a];for(let a=0;a<e.length;a++)n[t.length+a]=e[a];return n},Z1=(t,e)=>({classGroupId:t,validator:e}),Lg=(t=new Map,e=null,n)=>({nextPart:t,validators:e,classGroupId:n});var Dg=[],F1="arbitrary..",W1=t=>{let e=J1(t),{conflictingClassGroups:n,conflictingClassGroupModifiers:a}=t;return{getClassGroupId:r=>{if(r.startsWith("[")&&r.endsWith("]"))return K1(r);let o=r.split("-"),s=o[0]===""&&o.length>1?1:0;return Hg(o,s,e)},getConflictingClassGroupIds:(r,o)=>{if(o){let s=a[r],c=n[r];return s?c?Q1(c,s):s:c||Dg}return n[r]||Dg}}},Hg=(t,e,n)=>{if(t.length-e===0)return n.classGroupId;let i=t[e],l=n.nextPart.get(i);if(l){let c=Hg(t,e+1,l);if(c)return c}let r=n.validators;if(r===null)return;let o=e===0?t.join("-"):t.slice(e).join("-"),s=r.length;for(let c=0;c<s;c++){let m=r[c];if(m.validator(o))return m.classGroupId}},K1=t=>t.slice(1,-1).indexOf(":")===-1?void 0:(()=>{let e=t.slice(1,-1),n=e.indexOf(":"),a=e.slice(0,n);return a?F1+a:void 0})(),J1=t=>{let{theme:e,classGroups:n}=t;return P1(n,e)},P1=(t,e)=>{let n=Lg();for(let a in t){let i=t[a];Zc(i,n,a,e)}return n},Zc=(t,e,n,a)=>{let i=t.length;for(let l=0;l<i;l++){let r=t[l];I1(r,e,n,a)}},I1=(t,e,n,a)=>{if(typeof t=="string"){$1(t,e,n);return}if(typeof t=="function"){ty(t,e,n,a);return}ey(t,e,n,a)},$1=(t,e,n)=>{let a=t===""?e:Gg(e,t);a.classGroupId=n},ty=(t,e,n,a)=>{if(ny(t)){Zc(t(a),e,n,a);return}e.validators===null&&(e.validators=[]),e.validators.push(Z1(n,t))},ey=(t,e,n,a)=>{let i=Object.entries(t),l=i.length;for(let r=0;r<l;r++){let[o,s]=i[r];Zc(s,Gg(e,o),n,a)}},Gg=(t,e)=>{let n=t,a=e.split("-"),i=a.length;for(let l=0;l<i;l++){let r=a[l],o=n.nextPart.get(r);o||(o=Lg(),n.nextPart.set(r,o)),n=o}return n},ny=t=>"isThemeGetter"in t&&t.isThemeGetter===!0,ay=t=>{if(t<1)return{get:()=>{},set:()=>{}};let e=0,n=Object.create(null),a=Object.create(null),i=(l,r)=>{n[l]=r,e++,e>t&&(e=0,a=n,n=Object.create(null))};return{get(l){let r=n[l];if(r!==void 0)return r;if((r=a[l])!==void 0)return i(l,r),r},set(l,r){l in n?n[l]=r:i(l,r)}}};var iy=[],Og=(t,e,n,a,i)=>({modifiers:t,hasImportantModifier:e,baseClassName:n,maybePostfixModifierPosition:a,isExternal:i}),ly=t=>{let{prefix:e,experimentalParseClassName:n}=t,a=i=>{let l=[],r=0,o=0,s=0,c,m=i.length;for(let E=0;E<m;E++){let f=i[E];if(r===0&&o===0){if(f===":"){l.push(i.slice(s,E)),s=E+1;continue}if(f==="/"){c=E;continue}}if(f==="[")r++;else if(f==="]")r--;else if(f==="(")o++;else if(f===")")o--;else if(f==="\\")E++;else if(f==='"'||f==="'")for(;++E<m;){let u=i[E];if(u==="\\")E++;else if(u===f)break}}let p=l.length===0?i:i.slice(s),d=p,h=!1;p.endsWith("!")?(d=p.slice(0,-1),h=!0):p.startsWith("!")&&(d=p.slice(1),h=!0);let x=h&&p.startsWith("!")?1:0,T=c&&c>s?c-s-x:void 0;return Og(l,h,d,T)};if(e){let i=e+":",l=a;a=r=>r.startsWith(i)?l(r.slice(i.length)):Og(iy,!1,r,void 0,!0)}if(n){let i=a;a=l=>n({className:l,parseClassName:i})}return a},ry=t=>{let e=new Map;return t.orderSensitiveModifiers.forEach((n,a)=>{e.set(n,1e6+a)}),n=>{let a=[],i=[];for(let l=0;l<n.length;l++){let r=n[l],o=r[0]==="[",s=e.has(r);o||s?(i.length>0&&(i.sort(),a.push(...i),i=[]),a.push(r)):i.push(r)}return i.length>0&&(i.sort(),a.push(...i)),a}},oy=t=>({cache:ay(t.cacheSize),parseClassName:ly(t),sortModifiers:ry(t),postfixLookupClassGroupIds:sy(t),...W1(t)}),sy=t=>{let e=Object.create(null),n=t.postfixLookupClassGroups;if(n)for(let a=0;a<n.length;a++)e[n[a]]=!0;return e},uy=/\s+/,cy=(t,e)=>{let{parseClassName:n,getClassGroupId:a,getConflictingClassGroupIds:i,sortModifiers:l,postfixLookupClassGroupIds:r}=e,o=[],s=t.trim().split(uy),c="";for(let m=s.length-1;m>=0;m-=1){let p=s[m],{isExternal:d,modifiers:h,hasImportantModifier:x,baseClassName:T,maybePostfixModifierPosition:E}=n(p);if(d){c=p+(c.length>0?" "+c:c);continue}let f=!!E,u;if(f){let w=T.substring(0,E);u=a(w);let b=u&&r[u]?a(T):void 0;b&&b!==u&&(u=b,f=!1)}else u=a(T);if(!u){if(!f){c=p+(c.length>0?" "+c:c);continue}if(u=a(T),!u){c=p+(c.length>0?" "+c:c);continue}f=!1}let g=h.length===0?"":h.length===1?h[0]:l(h).join(":"),v=x?g+"!":g,S=v+u;if(o.indexOf(S)>-1)continue;o.push(S);let _=i(u,f);for(let w=0;w<_.length;++w){let b=_[w];o.push(v+b)}c=p+(c.length>0?" "+c:c)}return c},dy=(...t)=>{let e=0,n,a,i="";for(;e<t.length;)(n=t[e++])&&(a=Xg(n))&&(i&&(i+=" "),i+=a);return i},Xg=t=>{if(typeof t=="string")return t;let e,n="";for(let a=0;a<t.length;a++)t[a]&&(e=Xg(t[a]))&&(n&&(n+=" "),n+=e);return n},fy=(t,...e)=>{let n,a,i,l,r=s=>{let c=e.reduce((m,p)=>p(m),t());return n=oy(c),a=n.cache.get,i=n.cache.set,l=o,o(s)},o=s=>{let c=a(s);if(c)return c;let m=cy(s,n);return i(s,m),m};return l=r,(...s)=>l(dy(...s))},hy=[],zt=t=>{let e=n=>n[t]||hy;return e.isThemeGetter=!0,e.themeKey=t,e},Yg=/^\[(?:(\w[\w-]*):)?(.+)\]$/i,qg=/^\((?:(\w[\w-]*):)?(.+)\)$/i,my=/^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/,gy=/^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/,py=/\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/,vy=/^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/,Vg=/^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i,by=/^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i,yy=/^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/,xy=/^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/,na=t=>my.test(t),U=t=>!!t&&!Number.isNaN(Number(t)),an=t=>!!t&&Number.isInteger(Number(t)),Qc=t=>t.endsWith("%")&&U(t.slice(0,-1)),Sn=t=>gy.test(t),jg=()=>!0,Ty=t=>(py.test(t)||vy.test(t))&&!Vg.test(t),Sy=t=>by.test(t)&&!Vg.test(t),Fc=()=>!1,wy=t=>yy.test(t),_y=t=>xy.test(t),Ey=t=>!C(t)&&!M(t),Ay=t=>t.startsWith("@container")&&(t[10]==="/"&&t[11]!==void 0||t[11]==="s"&&t[16]!==void 0&&t.startsWith("-size/",10)||t[11]==="n"&&t[18]!==void 0&&t.startsWith("-normal/",10)),Cy=t=>wn(t,Fg,Fc),C=t=>Yg.test(t),Ba=t=>wn(t,Wg,Ty),My=t=>wn(t,Kg,Sy),ky=t=>wn(t,Gy,U),zy=t=>wn(t,Pg,jg),Ry=t=>wn(t,Jg,Fc),Ny=t=>wn(t,Qg,Fc),By=t=>wn(t,Zg,_y),Do=t=>wn(t,Ig,wy),M=t=>qg.test(t),Bi=t=>aa(t,Wg),Dy=t=>aa(t,Kg,!0),Oy=t=>aa(t,Jg),Ug=t=>aa(t,Qg),Uy=t=>aa(t,Fg),Ly=t=>aa(t,Zg),Oo=t=>aa(t,Ig,!0),Hy=t=>aa(t,Pg,!0),wn=(t,e,n)=>{let a=Yg.exec(t);return a?a[1]?e(a[1]):n(a[2]):!1},aa=(t,e,n=!1)=>{let a=qg.exec(t);return a?a[1]?e(a[1]):n:!1},Qg=t=>t==="position"||t==="percentage",Zg=t=>t==="image"||t==="url",Fg=t=>t==="length"||t==="size"||t==="bg-size",Wg=t=>t==="length",Kg=t=>t!=="color",Gy=t=>t==="number",Jg=t=>t==="family-name",Pg=t=>t==="number"||t==="weight",Ig=t=>t==="shadow";var Xy=()=>{let t=zt("color"),e=zt("font"),n=zt("text"),a=zt("font-weight"),i=zt("tracking"),l=zt("leading"),r=zt("breakpoint"),o=zt("container"),s=zt("spacing"),c=zt("radius"),m=zt("shadow"),p=zt("inset-shadow"),d=zt("text-shadow"),h=zt("drop-shadow"),x=zt("blur"),T=zt("perspective"),E=zt("aspect"),f=zt("ease"),u=zt("animate"),g=()=>["auto","avoid","all","avoid-page","page","left","right","column"],v=()=>["center","top","bottom","left","right","top-left","left-top","top-right","right-top","bottom-right","right-bottom","bottom-left","left-bottom"],S=()=>[...v(),M,C],_=()=>["auto","hidden","clip","visible","scroll"],w=()=>["auto","contain","none"],b=()=>[M,C,s],N=()=>[na,"full","auto",...b()],B=()=>[an,"none","subgrid",M,C],_t=()=>["auto",{span:["full",an,M,C]},an,M,C],te=()=>[an,"auto",M,C],F=()=>["auto","min","max","fr",U,M,C],q=()=>["start","end","center","between","around","evenly","stretch","baseline","center-safe","end-safe"],k=()=>["start","end","center","stretch","center-safe","end-safe"],j=()=>["auto",...b()],L=()=>[na,"auto","full","dvw","dvh","lvw","lvh","svw","svh","min","max","fit",...b()],Nt=()=>[o,na,"screen","full","dvw","lvw","svw","min","max","fit",...b()],Re=()=>[na,"screen","full","lh","dvh","lvh","svh","min","max","fit",...b()],A=()=>[t,M,C],ot=()=>[...v(),Ug,Ny,{position:[M,C]}],Xe=()=>["no-repeat",{repeat:["","x","y","space","round"]}],ue=()=>["auto","cover","contain",Uy,Cy,{size:[M,C]}],bt=()=>[Qc,Bi,Ba],mt=()=>["","none","full",c,M,C],yt=()=>["",U,Bi,Ba],Ne=()=>["solid","dashed","dotted","double"],_n=()=>["normal","multiply","screen","overlay","darken","lighten","color-dodge","color-burn","hard-light","soft-light","difference","exclusion","hue","saturation","color","luminosity"],ct=()=>[U,Qc,Dy,My],st=()=>["","none",x,M,C],gt=()=>["none",U,M,C],Q=()=>["none",U,M,C],ut=()=>[U,M,C],jt=()=>[na,"full",...b()];return{cacheSize:500,theme:{animate:["spin","ping","pulse","bounce"],aspect:["video"],blur:[Sn],breakpoint:[Sn],color:[jg],container:[Sn],"drop-shadow":[Sn],ease:["in","out","in-out"],font:[Ey],"font-weight":["thin","extralight","light","normal","medium","semibold","bold","extrabold","black"],"inset-shadow":[Sn],leading:["none","tight","snug","normal","relaxed","loose"],perspective:["dramatic","near","normal","midrange","distant","none"],radius:[Sn],shadow:[Sn],spacing:["px",U],text:[Sn],"text-shadow":[Sn],tracking:["tighter","tight","normal","wide","wider","widest"]},classGroups:{aspect:[{aspect:["auto","square",na,C,M,E]}],container:["container"],"container-type":[{"@container":["","normal","size",M,C]}],"container-named":[Ay],columns:[{columns:[U,"auto",C,M,o]}],"break-after":[{"break-after":g()}],"break-before":[{"break-before":g()}],"break-inside":[{"break-inside":["auto","avoid","avoid-page","avoid-column"]}],"box-decoration":[{"box-decoration":["slice","clone"]}],box:[{box:["border","content"]}],display:["block","inline-block","inline","flex","inline-flex","table","inline-table","table-caption","table-cell","table-column","table-column-group","table-footer-group","table-header-group","table-row-group","table-row","flow-root","grid","inline-grid","contents","list-item","hidden"],sr:["sr-only"],"not-sr":["not-sr-only"],float:[{float:["right","left","none","start","end"]}],clear:[{clear:["left","right","both","none","start","end"]}],isolation:["isolate","isolation-auto"],contain:[{contain:["none","content","strict",M,C]}],"contain-size":[{contain:["size","inline-size"]}],"contain-layout":["contain-layout"],"contain-paint":["contain-paint"],"contain-style":["contain-style"],"object-fit":[{object:["contain","cover","fill","none","scale-down"]}],"object-position":[{object:S()}],overflow:[{overflow:_()}],"overflow-x":[{"overflow-x":_()}],"overflow-y":[{"overflow-y":_()}],overscroll:[{overscroll:w()}],"overscroll-x":[{"overscroll-x":w()}],"overscroll-y":[{"overscroll-y":w()}],position:["static","fixed","absolute","relative","sticky"],inset:[{inset:N()}],"inset-x":[{"inset-x":N()}],"inset-y":[{"inset-y":N()}],start:[{"inset-s":N(),start:N()}],end:[{"inset-e":N(),end:N()}],"inset-bs":[{"inset-bs":N()}],"inset-be":[{"inset-be":N()}],top:[{top:N()}],right:[{right:N()}],bottom:[{bottom:N()}],left:[{left:N()}],visibility:["visible","invisible","collapse"],z:[{z:[an,"auto",M,C]}],basis:[{basis:[na,"full","auto",o,...b()]}],"flex-direction":[{flex:["row","row-reverse","col","col-reverse"]}],"flex-wrap":[{flex:["nowrap","wrap","wrap-reverse"]}],flex:[{flex:[U,na,"auto","initial","none",M,C]}],grow:[{grow:["",U,M,C]}],shrink:[{shrink:["",U,M,C]}],order:[{order:[an,"first","last","none",M,C]}],"grid-cols":[{"grid-cols":B()}],"col-start-end":[{col:_t()}],"col-start":[{"col-start":te()}],"col-end":[{"col-end":te()}],"grid-rows":[{"grid-rows":B()}],"row-start-end":[{row:_t()}],"row-start":[{"row-start":te()}],"row-end":[{"row-end":te()}],"grid-flow":[{"grid-flow":["row","col","dense","row-dense","col-dense"]}],"auto-cols":[{"auto-cols":F()}],"auto-rows":[{"auto-rows":F()}],gap:[{gap:b()}],"gap-x":[{"gap-x":b()}],"gap-y":[{"gap-y":b()}],"justify-content":[{justify:[...q(),"normal"]}],"justify-items":[{"justify-items":[...k(),"normal"]}],"justify-self":[{"justify-self":["auto",...k()]}],"align-content":[{content:["normal",...q()]}],"align-items":[{items:[...k(),{baseline:["","last"]}]}],"align-self":[{self:["auto",...k(),{baseline:["","last"]}]}],"place-content":[{"place-content":q()}],"place-items":[{"place-items":[...k(),"baseline"]}],"place-self":[{"place-self":["auto",...k()]}],p:[{p:b()}],px:[{px:b()}],py:[{py:b()}],ps:[{ps:b()}],pe:[{pe:b()}],pbs:[{pbs:b()}],pbe:[{pbe:b()}],pt:[{pt:b()}],pr:[{pr:b()}],pb:[{pb:b()}],pl:[{pl:b()}],m:[{m:j()}],mx:[{mx:j()}],my:[{my:j()}],ms:[{ms:j()}],me:[{me:j()}],mbs:[{mbs:j()}],mbe:[{mbe:j()}],mt:[{mt:j()}],mr:[{mr:j()}],mb:[{mb:j()}],ml:[{ml:j()}],"space-x":[{"space-x":b()}],"space-x-reverse":["space-x-reverse"],"space-y":[{"space-y":b()}],"space-y-reverse":["space-y-reverse"],size:[{size:L()}],"inline-size":[{inline:["auto",...Nt()]}],"min-inline-size":[{"min-inline":["auto",...Nt()]}],"max-inline-size":[{"max-inline":["none",...Nt()]}],"block-size":[{block:["auto",...Re()]}],"min-block-size":[{"min-block":["auto",...Re()]}],"max-block-size":[{"max-block":["none",...Re()]}],w:[{w:[o,"screen",...L()]}],"min-w":[{"min-w":[o,"screen","none",...L()]}],"max-w":[{"max-w":[o,"screen","none","prose",{screen:[r]},...L()]}],h:[{h:["screen","lh",...L()]}],"min-h":[{"min-h":["screen","lh","none",...L()]}],"max-h":[{"max-h":["screen","lh","none",...L()]}],"font-size":[{text:["base",n,Bi,Ba]}],"font-smoothing":["antialiased","subpixel-antialiased"],"font-style":["italic","not-italic"],"font-weight":[{font:[a,Hy,zy]}],"font-stretch":[{"font-stretch":["ultra-condensed","extra-condensed","condensed","semi-condensed","normal","semi-expanded","expanded","extra-expanded","ultra-expanded",Qc,M,C]}],"font-family":[{font:[Oy,Ry,e]}],"font-features":[{"font-features":[M,C]}],"fvn-normal":["normal-nums"],"fvn-ordinal":["ordinal"],"fvn-slashed-zero":["slashed-zero"],"fvn-figure":["lining-nums","oldstyle-nums"],"fvn-spacing":["proportional-nums","tabular-nums"],"fvn-fraction":["diagonal-fractions","stacked-fractions"],tracking:[{tracking:[i,M,C]}],"line-clamp":[{"line-clamp":[U,"none",M,C]}],leading:[{leading:["none",l,...b()]}],"list-image":[{"list-image":["none",M,C]}],"list-style-position":[{list:["inside","outside"]}],"list-style-type":[{list:["disc","decimal","none",M,C]}],"text-alignment":[{text:["left","center","right","justify","start","end"]}],"placeholder-color":[{placeholder:A()}],"text-color":[{text:A()}],"text-decoration":["underline","overline","line-through","no-underline"],"text-decoration-style":[{decoration:[...Ne(),"wavy"]}],"text-decoration-thickness":[{decoration:[U,"from-font","auto",Bi,Ug,Ba]}],"text-decoration-color":[{decoration:A()}],"underline-offset":[{"underline-offset":[U,"auto",M,C]}],"text-transform":["uppercase","lowercase","capitalize","normal-case"],"text-overflow":["text-ellipsis","text-clip"],truncate:["truncate"],"text-wrap":[{text:["wrap","nowrap","balance","pretty"]}],indent:[{indent:b()}],"tab-size":[{tab:[an,M,C]}],"vertical-align":[{align:["baseline","top","middle","bottom","text-top","text-bottom","sub","super",M,C]}],whitespace:[{whitespace:["normal","nowrap","pre","pre-line","pre-wrap","break-spaces"]}],break:[{break:["normal","words","all","keep"]}],wrap:[{wrap:["break-word","anywhere","normal"]}],hyphens:[{hyphens:["none","manual","auto"]}],content:[{content:["none",M,C]}],"bg-attachment":[{bg:["fixed","local","scroll"]}],"bg-clip":[{"bg-clip":["border","padding","content","text"]}],"bg-origin":[{"bg-origin":["border","padding","content"]}],"bg-position":[{bg:ot()}],"bg-repeat":[{bg:Xe()}],"bg-size":[{bg:ue()}],"bg-image":[{bg:["none",{linear:[{to:["t","tr","r","br","b","bl","l","tl"]},an,M,C],radial:["",M,C],conic:["",an,M,C]},Ly,By]}],"bg-color":[{bg:A()}],"gradient-from-pos":[{from:bt()}],"gradient-via-pos":[{via:bt()}],"gradient-to-pos":[{to:bt()}],"gradient-from":[{from:A()}],"gradient-via":[{via:A()}],"gradient-to":[{to:A()}],rounded:[{rounded:mt()}],"rounded-s":[{"rounded-s":mt()}],"rounded-e":[{"rounded-e":mt()}],"rounded-t":[{"rounded-t":mt()}],"rounded-r":[{"rounded-r":mt()}],"rounded-b":[{"rounded-b":mt()}],"rounded-l":[{"rounded-l":mt()}],"rounded-ss":[{"rounded-ss":mt()}],"rounded-se":[{"rounded-se":mt()}],"rounded-ee":[{"rounded-ee":mt()}],"rounded-es":[{"rounded-es":mt()}],"rounded-tl":[{"rounded-tl":mt()}],"rounded-tr":[{"rounded-tr":mt()}],"rounded-br":[{"rounded-br":mt()}],"rounded-bl":[{"rounded-bl":mt()}],"border-w":[{border:yt()}],"border-w-x":[{"border-x":yt()}],"border-w-y":[{"border-y":yt()}],"border-w-s":[{"border-s":yt()}],"border-w-e":[{"border-e":yt()}],"border-w-bs":[{"border-bs":yt()}],"border-w-be":[{"border-be":yt()}],"border-w-t":[{"border-t":yt()}],"border-w-r":[{"border-r":yt()}],"border-w-b":[{"border-b":yt()}],"border-w-l":[{"border-l":yt()}],"divide-x":[{"divide-x":yt()}],"divide-x-reverse":["divide-x-reverse"],"divide-y":[{"divide-y":yt()}],"divide-y-reverse":["divide-y-reverse"],"border-style":[{border:[...Ne(),"hidden","none"]}],"divide-style":[{divide:[...Ne(),"hidden","none"]}],"border-color":[{border:A()}],"border-color-x":[{"border-x":A()}],"border-color-y":[{"border-y":A()}],"border-color-s":[{"border-s":A()}],"border-color-e":[{"border-e":A()}],"border-color-bs":[{"border-bs":A()}],"border-color-be":[{"border-be":A()}],"border-color-t":[{"border-t":A()}],"border-color-r":[{"border-r":A()}],"border-color-b":[{"border-b":A()}],"border-color-l":[{"border-l":A()}],"divide-color":[{divide:A()}],"outline-style":[{outline:[...Ne(),"none","hidden"]}],"outline-offset":[{"outline-offset":[U,M,C]}],"outline-w":[{outline:["",U,Bi,Ba]}],"outline-color":[{outline:A()}],shadow:[{shadow:["","inner","none",m,Oo,Do]}],"shadow-color":[{shadow:A()}],"inset-shadow":[{"inset-shadow":["none",p,Oo,Do]}],"inset-shadow-color":[{"inset-shadow":A()}],"ring-w":[{ring:yt()}],"ring-w-inset":["ring-inset"],"ring-color":[{ring:A()}],"ring-offset-w":[{"ring-offset":[U,Ba]}],"ring-offset-color":[{"ring-offset":A()}],"inset-ring-w":[{"inset-ring":yt()}],"inset-ring-color":[{"inset-ring":A()}],"text-shadow":[{"text-shadow":["none",d,Oo,Do]}],"text-shadow-color":[{"text-shadow":A()}],opacity:[{opacity:[U,M,C]}],"mix-blend":[{"mix-blend":[..._n(),"plus-darker","plus-lighter"]}],"bg-blend":[{"bg-blend":_n()}],"mask-clip":[{"mask-clip":["border","padding","content","fill","stroke","view"]},"mask-no-clip"],"mask-composite":[{mask:["add","subtract","intersect","exclude"]}],"mask-image-linear-pos":[{"mask-linear":[U,M,C]}],"mask-image-linear-from-pos":[{"mask-linear-from":ct()}],"mask-image-linear-to-pos":[{"mask-linear-to":ct()}],"mask-image-linear-from-color":[{"mask-linear-from":A()}],"mask-image-linear-to-color":[{"mask-linear-to":A()}],"mask-image-t-from-pos":[{"mask-t-from":ct()}],"mask-image-t-to-pos":[{"mask-t-to":ct()}],"mask-image-t-from-color":[{"mask-t-from":A()}],"mask-image-t-to-color":[{"mask-t-to":A()}],"mask-image-r-from-pos":[{"mask-r-from":ct()}],"mask-image-r-to-pos":[{"mask-r-to":ct()}],"mask-image-r-from-color":[{"mask-r-from":A()}],"mask-image-r-to-color":[{"mask-r-to":A()}],"mask-image-b-from-pos":[{"mask-b-from":ct()}],"mask-image-b-to-pos":[{"mask-b-to":ct()}],"mask-image-b-from-color":[{"mask-b-from":A()}],"mask-image-b-to-color":[{"mask-b-to":A()}],"mask-image-l-from-pos":[{"mask-l-from":ct()}],"mask-image-l-to-pos":[{"mask-l-to":ct()}],"mask-image-l-from-color":[{"mask-l-from":A()}],"mask-image-l-to-color":[{"mask-l-to":A()}],"mask-image-x-from-pos":[{"mask-x-from":ct()}],"mask-image-x-to-pos":[{"mask-x-to":ct()}],"mask-image-x-from-color":[{"mask-x-from":A()}],"mask-image-x-to-color":[{"mask-x-to":A()}],"mask-image-y-from-pos":[{"mask-y-from":ct()}],"mask-image-y-to-pos":[{"mask-y-to":ct()}],"mask-image-y-from-color":[{"mask-y-from":A()}],"mask-image-y-to-color":[{"mask-y-to":A()}],"mask-image-radial":[{"mask-radial":[M,C]}],"mask-image-radial-from-pos":[{"mask-radial-from":ct()}],"mask-image-radial-to-pos":[{"mask-radial-to":ct()}],"mask-image-radial-from-color":[{"mask-radial-from":A()}],"mask-image-radial-to-color":[{"mask-radial-to":A()}],"mask-image-radial-shape":[{mask:["circle","ellipse"]}],"mask-image-radial-size":[{"mask-radial":[{closest:["side","corner"],farthest:["side","corner"]}]}],"mask-image-radial-pos":[{"mask-radial-at":S()}],"mask-image-conic-pos":[{"mask-conic":[U,M,C]}],"mask-image-conic-from-pos":[{"mask-conic-from":ct()}],"mask-image-conic-to-pos":[{"mask-conic-to":ct()}],"mask-image-conic-from-color":[{"mask-conic-from":A()}],"mask-image-conic-to-color":[{"mask-conic-to":A()}],"mask-mode":[{mask:["alpha","luminance","match"]}],"mask-origin":[{"mask-origin":["border","padding","content","fill","stroke","view"]}],"mask-position":[{mask:ot()}],"mask-repeat":[{mask:Xe()}],"mask-size":[{mask:ue()}],"mask-type":[{"mask-type":["alpha","luminance"]}],"mask-image":[{mask:["none",M,C]}],filter:[{filter:["","none",M,C]}],blur:[{blur:st()}],brightness:[{brightness:[U,M,C]}],contrast:[{contrast:[U,M,C]}],"drop-shadow":[{"drop-shadow":["","none",h,Oo,Do]}],"drop-shadow-color":[{"drop-shadow":A()}],grayscale:[{grayscale:["",U,M,C]}],"hue-rotate":[{"hue-rotate":[U,M,C]}],invert:[{invert:["",U,M,C]}],saturate:[{saturate:[U,M,C]}],sepia:[{sepia:["",U,M,C]}],"backdrop-filter":[{"backdrop-filter":["","none",M,C]}],"backdrop-blur":[{"backdrop-blur":st()}],"backdrop-brightness":[{"backdrop-brightness":[U,M,C]}],"backdrop-contrast":[{"backdrop-contrast":[U,M,C]}],"backdrop-grayscale":[{"backdrop-grayscale":["",U,M,C]}],"backdrop-hue-rotate":[{"backdrop-hue-rotate":[U,M,C]}],"backdrop-invert":[{"backdrop-invert":["",U,M,C]}],"backdrop-opacity":[{"backdrop-opacity":[U,M,C]}],"backdrop-saturate":[{"backdrop-saturate":[U,M,C]}],"backdrop-sepia":[{"backdrop-sepia":["",U,M,C]}],"border-collapse":[{border:["collapse","separate"]}],"border-spacing":[{"border-spacing":b()}],"border-spacing-x":[{"border-spacing-x":b()}],"border-spacing-y":[{"border-spacing-y":b()}],"table-layout":[{table:["auto","fixed"]}],caption:[{caption:["top","bottom"]}],transition:[{transition:["","all","colors","opacity","shadow","transform","none",M,C]}],"transition-behavior":[{transition:["normal","discrete"]}],duration:[{duration:[U,"initial",M,C]}],ease:[{ease:["linear","initial",f,M,C]}],delay:[{delay:[U,M,C]}],animate:[{animate:["none",u,M,C]}],backface:[{backface:["hidden","visible"]}],perspective:[{perspective:[T,M,C]}],"perspective-origin":[{"perspective-origin":S()}],rotate:[{rotate:gt()}],"rotate-x":[{"rotate-x":gt()}],"rotate-y":[{"rotate-y":gt()}],"rotate-z":[{"rotate-z":gt()}],scale:[{scale:Q()}],"scale-x":[{"scale-x":Q()}],"scale-y":[{"scale-y":Q()}],"scale-z":[{"scale-z":Q()}],"scale-3d":["scale-3d"],skew:[{skew:ut()}],"skew-x":[{"skew-x":ut()}],"skew-y":[{"skew-y":ut()}],transform:[{transform:[M,C,"","none","gpu","cpu"]}],"transform-origin":[{origin:S()}],"transform-style":[{transform:["3d","flat"]}],"transform-box":[{transform:["content","border","fill","stroke","view"]}],translate:[{translate:jt()}],"translate-x":[{"translate-x":jt()}],"translate-y":[{"translate-y":jt()}],"translate-z":[{"translate-z":jt()}],"translate-none":["translate-none"],"translate-3d":["translate-3d"],zoom:[{zoom:[an,M,C]}],accent:[{accent:A()}],appearance:[{appearance:["none","auto"]}],"caret-color":[{caret:A()}],"color-scheme":[{scheme:["normal","dark","light","light-dark","only-dark","only-light"]}],cursor:[{cursor:["auto","default","pointer","wait","text","move","help","not-allowed","none","context-menu","progress","cell","crosshair","vertical-text","alias","copy","no-drop","grab","grabbing","all-scroll","col-resize","row-resize","n-resize","e-resize","s-resize","w-resize","ne-resize","nw-resize","se-resize","sw-resize","ew-resize","ns-resize","nesw-resize","nwse-resize","zoom-in","zoom-out",M,C]}],"field-sizing":[{"field-sizing":["fixed","content"]}],"pointer-events":[{"pointer-events":["auto","none"]}],resize:[{resize:["none","","y","x"]}],"scroll-behavior":[{scroll:["auto","smooth"]}],"scrollbar-thumb-color":[{"scrollbar-thumb":A()}],"scrollbar-track-color":[{"scrollbar-track":A()}],"scrollbar-gutter":[{"scrollbar-gutter":["auto","stable","both"]}],"scrollbar-w":[{scrollbar:["auto","thin","none"]}],"scroll-m":[{"scroll-m":b()}],"scroll-mx":[{"scroll-mx":b()}],"scroll-my":[{"scroll-my":b()}],"scroll-ms":[{"scroll-ms":b()}],"scroll-me":[{"scroll-me":b()}],"scroll-mbs":[{"scroll-mbs":b()}],"scroll-mbe":[{"scroll-mbe":b()}],"scroll-mt":[{"scroll-mt":b()}],"scroll-mr":[{"scroll-mr":b()}],"scroll-mb":[{"scroll-mb":b()}],"scroll-ml":[{"scroll-ml":b()}],"scroll-p":[{"scroll-p":b()}],"scroll-px":[{"scroll-px":b()}],"scroll-py":[{"scroll-py":b()}],"scroll-ps":[{"scroll-ps":b()}],"scroll-pe":[{"scroll-pe":b()}],"scroll-pbs":[{"scroll-pbs":b()}],"scroll-pbe":[{"scroll-pbe":b()}],"scroll-pt":[{"scroll-pt":b()}],"scroll-pr":[{"scroll-pr":b()}],"scroll-pb":[{"scroll-pb":b()}],"scroll-pl":[{"scroll-pl":b()}],"snap-align":[{snap:["start","end","center","align-none"]}],"snap-stop":[{snap:["normal","always"]}],"snap-type":[{snap:["none","x","y","both"]}],"snap-strictness":[{snap:["mandatory","proximity"]}],touch:[{touch:["auto","none","manipulation"]}],"touch-x":[{"touch-pan":["x","left","right"]}],"touch-y":[{"touch-pan":["y","up","down"]}],"touch-pz":["touch-pinch-zoom"],select:[{select:["none","text","all","auto"]}],"will-change":[{"will-change":["auto","scroll","contents","transform",M,C]}],fill:[{fill:["none",...A()]}],"stroke-w":[{stroke:[U,Bi,Ba,ky]}],stroke:[{stroke:["none",...A()]}],"forced-color-adjust":[{"forced-color-adjust":["auto","none"]}]},conflictingClassGroups:{"container-named":["container-type"],overflow:["overflow-x","overflow-y"],overscroll:["overscroll-x","overscroll-y"],inset:["inset-x","inset-y","inset-bs","inset-be","start","end","top","right","bottom","left"],"inset-x":["start","end","right","left"],"inset-y":["inset-bs","inset-be","top","bottom"],flex:["basis","grow","shrink"],gap:["gap-x","gap-y"],"place-content":["align-content","justify-content"],"place-items":["align-items","justify-items"],"place-self":["align-self","justify-self"],p:["px","py","ps","pe","pbs","pbe","pt","pr","pb","pl"],px:["ps","pe","pr","pl"],py:["pbs","pbe","pt","pb"],m:["mx","my","ms","me","mbs","mbe","mt","mr","mb","ml"],mx:["ms","me","mr","ml"],my:["mbs","mbe","mt","mb"],size:["w","h"],"font-size":["leading"],"fvn-normal":["fvn-ordinal","fvn-slashed-zero","fvn-figure","fvn-spacing","fvn-fraction"],"fvn-ordinal":["fvn-normal"],"fvn-slashed-zero":["fvn-normal"],"fvn-figure":["fvn-normal"],"fvn-spacing":["fvn-normal"],"fvn-fraction":["fvn-normal"],"line-clamp":["display","overflow"],truncate:["text-overflow","overflow","overflow-x","overflow-y","whitespace"],sr:["not-sr","position","size","w","h","p","px","py","ps","pe","pbs","pbe","pt","pr","pb","pl","m","mx","my","ms","me","mbs","mbe","mt","mr","mb","ml","overflow","overflow-x","overflow-y","whitespace"],"not-sr":["sr"],rounded:["rounded-s","rounded-e","rounded-t","rounded-r","rounded-b","rounded-l","rounded-ss","rounded-se","rounded-ee","rounded-es","rounded-tl","rounded-tr","rounded-br","rounded-bl"],"rounded-s":["rounded-ss","rounded-es"],"rounded-e":["rounded-se","rounded-ee"],"rounded-t":["rounded-tl","rounded-tr"],"rounded-r":["rounded-tr","rounded-br"],"rounded-b":["rounded-br","rounded-bl"],"rounded-l":["rounded-tl","rounded-bl"],"border-spacing":["border-spacing-x","border-spacing-y"],"border-w":["border-w-x","border-w-y","border-w-s","border-w-e","border-w-bs","border-w-be","border-w-t","border-w-r","border-w-b","border-w-l"],"border-w-x":["border-w-s","border-w-e","border-w-r","border-w-l"],"border-w-y":["border-w-bs","border-w-be","border-w-t","border-w-b"],"border-color":["border-color-x","border-color-y","border-color-s","border-color-e","border-color-bs","border-color-be","border-color-t","border-color-r","border-color-b","border-color-l"],"border-color-x":["border-color-s","border-color-e","border-color-r","border-color-l"],"border-color-y":["border-color-bs","border-color-be","border-color-t","border-color-b"],"mask-image-x-from-pos":["mask-image-r-from-pos","mask-image-l-from-pos"],"mask-image-x-to-pos":["mask-image-r-to-pos","mask-image-l-to-pos"],"mask-image-x-from-color":["mask-image-r-from-color","mask-image-l-from-color"],"mask-image-x-to-color":["mask-image-r-to-color","mask-image-l-to-color"],"mask-image-y-from-pos":["mask-image-t-from-pos","mask-image-b-from-pos"],"mask-image-y-to-pos":["mask-image-t-to-pos","mask-image-b-to-pos"],"mask-image-y-from-color":["mask-image-t-from-color","mask-image-b-from-color"],"mask-image-y-to-color":["mask-image-t-to-color","mask-image-b-to-color"],translate:["translate-x","translate-y","translate-none"],"translate-none":["translate","translate-x","translate-y","translate-z","translate-3d"],"translate-x":["translate-none"],"translate-y":["translate-none"],"translate-z":["translate-none"],"translate-3d":["translate-none"],"scroll-m":["scroll-mx","scroll-my","scroll-ms","scroll-me","scroll-mbs","scroll-mbe","scroll-mt","scroll-mr","scroll-mb","scroll-ml"],"scroll-mx":["scroll-ms","scroll-me","scroll-mr","scroll-ml"],"scroll-my":["scroll-mbs","scroll-mbe","scroll-mt","scroll-mb"],"scroll-p":["scroll-px","scroll-py","scroll-ps","scroll-pe","scroll-pbs","scroll-pbe","scroll-pt","scroll-pr","scroll-pb","scroll-pl"],"scroll-px":["scroll-ps","scroll-pe","scroll-pr","scroll-pl"],"scroll-py":["scroll-pbs","scroll-pbe","scroll-pt","scroll-pb"],contain:["contain-size","contain-layout","contain-paint","contain-style"],"contain-size":["contain"],"contain-layout":["contain"],"contain-paint":["contain"],"contain-style":["contain"],touch:["touch-x","touch-y","touch-pz"],"touch-x":["touch"],"touch-y":["touch"],"touch-pz":["touch"]},conflictingClassGroupModifiers:{"font-size":["leading"]},postfixLookupClassGroups:["container-type"],orderSensitiveModifiers:["*","**","after","backdrop","before","details-content","file","first-letter","first-line","marker","placeholder","selection"]}};var $g=fy(Xy);function Rt(...t){return $g(Bo(t))}var Uo=Wt(Be(),1),Yy="(prefers-reduced-motion: reduce)";function ia(){let[t,e]=Uo.useState(!1);return Uo.useEffect(()=>{if(typeof window>"u"||typeof window.matchMedia!="function")return;let n=window.matchMedia(Yy),a=()=>{e(n.matches)};return a(),typeof n.addEventListener=="function"?(n.addEventListener("change",a),()=>n.removeEventListener("change",a)):(n.addListener(a),()=>n.removeListener(a))},[]),t}var Wc=Di.forwardRef(({className:t,checked:e,defaultChecked:n=!1,onCheckedChange:a,size:i="md",activeColor:l,disabled:r,...o},s)=>{let c=ia(),[m,p]=Di.useState(n),d=e??m,h=Di.useCallback(()=>{if(r)return;let u=!d;e===void 0&&p(u),a?.(u)},[d,e,a,r]),x={sm:{track:"h-5 w-9",thumb:"size-3.5",translate:"translate-x-4"},md:{track:"h-6 w-11",thumb:"size-4.5",translate:"translate-x-5"},lg:{track:"h-7 w-[3.25rem]",thumb:"size-5.5",translate:"translate-x-6"}},{track:T,thumb:E,translate:f}=x[i];return(0,Hl.jsxs)("button",{ref:s,role:"switch",type:"button","aria-checked":d,disabled:r,className:Rt("relative inline-flex shrink-0 cursor-pointer items-center rounded-full border p-0.5 backdrop-blur-sm",c?"":"transition-[background-color,border-color,box-shadow] duration-300",d?"border-[var(--color-accent)]/30 bg-[var(--color-accent)]/80 shadow-[0_0_0_1px_rgb(255_255_255_/_0.15)_inset]":"border-black/15 bg-neutral-200/80 shadow-[inset_0_1px_3px_rgb(0_0_0_/_0.1)] dark:border-white/10 dark:bg-white/10",r&&"pointer-events-none opacity-50",T,t),style:d&&l?{backgroundColor:l}:void 0,onClick:h,...o,children:[(0,Hl.jsx)("span",{"aria-hidden":"true",className:Rt("absolute inset-0 rounded-full",c?"":"transition-opacity duration-300",d?"opacity-100":"opacity-0"),style:{background:l?`linear-gradient(135deg, ${l}, ${l}88)`:"linear-gradient(135deg, var(--color-accent), var(--color-accent) / 0.5)"}}),(0,Hl.jsx)("span",{"aria-hidden":"true",className:Rt("relative z-[1] rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0_/_0.2),0_0_0_0.5px_rgb(0_0_0_/_0.08)]",c?"":"transition-transform duration-300 ease-out",d?f:"translate-x-0",E)})]})});Wc.displayName="GlassToggle";var Gl=Wt(Na(),1),se=Wt(Be(),1);var Kc=se.forwardRef(({className:t,items:e,activeId:n,defaultActiveId:a,onTabChange:i,variant:l="glass",size:r="md",...o},s)=>{let c=ia(),[m,p]=se.useState(a??e[0]?.id??""),d=n??m,h=se.useRef(new Map),x=se.useRef(null),[T,E]=se.useState({}),f=se.useCallback(()=>{let _=h.current.get(d),w=x.current;if(!_||!w)return;let b=w.getBoundingClientRect(),N=_.getBoundingClientRect();E({left:N.left-b.left,top:l==="underline"?void 0:N.top-b.top,bottom:l==="underline"?0:void 0,width:N.width,height:l==="underline"?2:N.height})},[d,l]);se.useEffect(()=>{f()},[f]),se.useEffect(()=>{let _=x.current;if(!_)return;let w=new ResizeObserver(()=>f());return w.observe(_),()=>w.disconnect()},[f]);let u=_=>{n||p(_),i?.(_)},g={sm:"text-xs px-2.5 py-1",md:"text-sm px-3.5 py-1.5",lg:"text-base px-5 py-2"},v={glass:Rt("rounded-lg","border border-white/20 [border-top-color:var(--glass-refraction-top)]","bg-[var(--glass-4-surface)]","backdrop-blur-xl backdrop-saturate-[180%]","shadow-[0_0_0_1px_rgb(255_255_255_/_0.1)_inset,var(--shadow-glass-sm)]","dark:border-white/[0.12] dark:[border-top-color:rgb(255_255_255_/_0.18)]","dark:shadow-[0_0_0_1px_rgb(255_255_255_/_0.06)_inset,0_2px_8px_rgb(0_0_0_/_0.3)]"),solid:"rounded-lg bg-neutral-900 dark:bg-neutral-100 shadow-sm",underline:"bg-neutral-900 dark:bg-neutral-100 rounded-full"},S=se.useCallback(_=>{if(x.current=_,typeof s=="function"){s(_);return}s&&(s.current=_)},[s]);return(0,Gl.jsxs)("div",{ref:S,role:"tablist",className:Rt("relative inline-flex items-center gap-0.5 rounded-xl p-1","border border-white/10 bg-[var(--glass-2-surface)] backdrop-blur-xl","shadow-[0_0_0_1px_rgb(255_255_255_/_0.04)_inset,var(--shadow-soft)]","dark:border-white/[0.06]",l==="underline"&&"rounded-none border-0 border-b border-white/10 bg-transparent p-0 backdrop-blur-none shadow-none dark:border-white/[0.08]",t),...o,children:[(0,Gl.jsx)("div",{"aria-hidden":"true",className:Rt("absolute transition-all ease-out",c?"duration-0":"duration-300",v[l]),style:T}),e.map(_=>(0,Gl.jsx)("button",{ref:w=>{w?h.current.set(_.id,w):h.current.delete(_.id)},role:"tab",type:"button","aria-selected":d===_.id,disabled:_.disabled,className:Rt("relative z-[1] whitespace-nowrap font-medium transition-colors duration-200",g[r],d===_.id?l==="solid"?"text-white dark:text-neutral-950":"text-foreground":"text-foreground/50 hover:text-foreground/80",_.disabled&&"pointer-events-none opacity-40"),onClick:()=>u(_.id),children:_.label},_.id))]})});Kc.displayName="MorphingTabs";var Xl=Wt(Na(),1),la=Wt(Be(),1);var Jc=la.forwardRef(({className:t,children:e,rippleColor:n,variant:a="default",size:i="md",onClick:l,...r},o)=>{let s=ia(),[c,m]=la.useState([]),p=la.useRef(0),d=la.useCallback(f=>{if(!s){let u=f.currentTarget.getBoundingClientRect(),g=f.clientX-u.left,v=f.clientY-u.top,S=++p.current;m(_=>[..._,{id:S,x:g,y:v}]),setTimeout(()=>{m(_=>_.filter(w=>w.id!==S))},600)}l?.(f)},[l,s]),x=n??{default:"rgba(255, 255, 255, 0.4)",glass:"rgba(0, 0, 0, 0.12)",frosted:"rgba(0, 0, 0, 0.1)",outline:"rgba(0, 0, 0, 0.1)"}[a]??"rgba(255, 255, 255, 0.4)",T={default:"border border-black/10 bg-neutral-900 text-white shadow-[0_12px_26px_-16px_rgb(2_6_23_/_0.65)] hover:bg-neutral-800 dark:border-white/15 dark:bg-neutral-100 dark:text-neutral-950 dark:shadow-[0_10px_24px_-14px_rgb(255_255_255_/_0.28)] dark:hover:bg-white",glass:"border border-white/20 [border-top-color:var(--glass-refraction-top)] bg-white/50 text-[var(--color-foreground)] backdrop-blur-xl backdrop-saturate-[180%] shadow-[0_0_0_1px_rgb(255_255_255_/_0.4)_inset,0_10px_22px_-14px_rgb(15_23_42_/_0.18)] hover:bg-white/60 dark:border-white/[0.12] dark:bg-[linear-gradient(155deg,rgb(255_255_255_/_0.1),rgb(255_255_255_/_0.04))] dark:shadow-[0_0_0_1px_rgb(255_255_255_/_0.08)_inset,0_8px_20px_-12px_rgb(0_0_0_/_0.5)] dark:hover:bg-[linear-gradient(155deg,rgb(255_255_255_/_0.14),rgb(255_255_255_/_0.06))]",frosted:"border border-white/30 [border-top-color:var(--glass-refraction-top)] bg-white/70 text-[var(--color-foreground)] backdrop-blur-[40px] backdrop-saturate-[200%] shadow-[0_0_0_1px_rgb(255_255_255_/_0.5)_inset,0_0_16px_rgb(255_255_255_/_0.15)_inset,0_10px_22px_-14px_rgb(15_23_42_/_0.22)] hover:bg-white/80 dark:border-white/[0.16] dark:bg-[linear-gradient(155deg,rgb(255_255_255_/_0.16),rgb(255_255_255_/_0.06))] dark:shadow-[0_0_0_1px_rgb(255_255_255_/_0.1)_inset,0_0_16px_rgb(255_255_255_/_0.04)_inset,0_8px_20px_-12px_rgb(0_0_0_/_0.5)] dark:hover:bg-[linear-gradient(155deg,rgb(255_255_255_/_0.2),rgb(255_255_255_/_0.08))]",outline:"border border-[var(--color-border)] bg-transparent text-[var(--color-foreground)] shadow-sm hover:bg-[var(--glass-1-surface)] dark:border-white/15 dark:hover:bg-white/[0.06]"},E={sm:"h-8 px-3 text-xs",md:"h-10 px-4 text-sm",lg:"h-12 px-6 text-base"};return(0,Xl.jsxs)("button",{ref:o,type:"button",className:Rt("relative inline-flex items-center justify-center overflow-hidden rounded-lg font-medium transition-colors duration-200",T[a],E[i],t),onClick:d,...r,children:[(0,Xl.jsx)("span",{className:"relative z-[1]",children:e}),c.map(f=>(0,Xl.jsx)("span",{"aria-hidden":"true",className:"pointer-events-none absolute h-full w-full animate-ripple-press motion-reduce:hidden",style:{left:f.x,top:f.y,background:`radial-gradient(circle, ${x} 10%, transparent 70%)`}},f.id))]})});Jc.displayName="RippleButton";var Vl=Wt(Na(),1),ra=Wt(Be(),1);var Yl=Wt(Na(),1),ql=Wt(Be(),1);var tp=t=>typeof t=="boolean"?`${t}`:t===0?"0":t,ep=Bo,Pc=(t,e)=>n=>{var a;if(e?.variants==null)return ep(t,n?.class,n?.className);let{variants:i,defaultVariants:l}=e,r=Object.keys(i).map(c=>{let m=n?.[c],p=l?.[c];if(m===null)return null;let d=tp(m)||tp(p);return i[c][d]}),o=n&&Object.entries(n).reduce((c,m)=>{let[p,d]=m;return d===void 0||(c[p]=d),c},{}),s=e==null||(a=e.compoundVariants)===null||a===void 0?void 0:a.reduce((c,m)=>{let{class:p,className:d,...h}=m;return Object.entries(h).every(x=>{let[T,E]=x;return Array.isArray(E)?E.includes({...l,...o}[T]):{...l,...o}[T]===E})?[...c,p,d]:c},[]);return ep(t,r,s,n?.class,n?.className)};var qy=Pc("relative rounded-2xl border [border-color:var(--glass-border)] [border-top-color:var(--glass-refraction-top)] bg-[var(--glass-3-surface)] [backdrop-filter:saturate(var(--glass-saturate))_blur(var(--glass-3-blur))] [-webkit-backdrop-filter:saturate(var(--glass-saturate))_blur(var(--glass-3-blur))] shadow-[var(--glass-3-shadow)] transition-[transform,box-shadow,backdrop-filter,background-color] duration-normal ease-standard hover:-translate-y-0.5 hover:bg-[var(--glass-4-surface)] hover:[backdrop-filter:saturate(var(--glass-saturate))_blur(var(--glass-4-blur))] hover:[-webkit-backdrop-filter:saturate(var(--glass-saturate))_blur(var(--glass-4-blur))] hover:shadow-[var(--glass-4-shadow)] motion-reduce:transition-none motion-reduce:transform-none motion-reduce:hover:translate-y-0",{variants:{size:{sm:"p-4",md:"p-6",lg:"p-8"}},defaultVariants:{size:"md"}}),Ic=Pc("",{variants:{size:{sm:"space-y-1",md:"space-y-1.5",lg:"space-y-2"}},defaultVariants:{size:"md"}}),$c=ql.forwardRef(({className:t,size:e,...n},a)=>(0,Yl.jsx)("div",{ref:a,className:Rt(qy({size:e}),t),...n}));$c.displayName="GlassCard";var Vy=ql.forwardRef(({className:t,size:e,...n},a)=>(0,Yl.jsx)("div",{ref:a,className:Rt(Ic({size:e}),t),...n}));Vy.displayName="GlassCardHeader";var jy=ql.forwardRef(({className:t,size:e,...n},a)=>(0,Yl.jsx)("div",{ref:a,className:Rt(Ic({size:e}),t),...n}));jy.displayName="GlassCardContent";var Qy=ql.forwardRef(({className:t,size:e,...n},a)=>(0,Yl.jsx)("div",{ref:a,className:Rt(Ic({size:e}),t),...n}));Qy.displayName="GlassCardFooter";var td=ra.forwardRef(({className:t,children:e,onMouseMove:n,onMouseLeave:a,spotlightClassName:i,...l},r)=>{let o=ia(),s=ra.useRef(null),c=ra.useCallback(d=>{if(s.current=d,typeof r=="function"){r(d);return}r&&(r.current=d)},[r]),m=ra.useCallback(d=>{if(!o&&s.current){let h=s.current.getBoundingClientRect(),x=d.clientX-h.left,T=d.clientY-h.top;s.current.style.setProperty("--spot-x",`${x.toFixed(2)}px`),s.current.style.setProperty("--spot-y",`${T.toFixed(2)}px`),s.current.dataset.spotlightActive="true"}n?.(d)},[n,o]),p=ra.useCallback(d=>{s.current&&(s.current.dataset.spotlightActive="false"),a?.(d)},[a]);return(0,Vl.jsxs)($c,{ref:c,className:Rt("group overflow-hidden",t),"data-spotlight-active":"false",onMouseMove:m,onMouseLeave:p,...l,children:[(0,Vl.jsx)("span",{"aria-hidden":"true","data-slot":"spotlight-overlay",className:Rt("pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-fast ease-standard [background:radial-gradient(220px_circle_at_var(--spot-x,_50%)_var(--spot-y,_50%),rgb(255_255_255_/_0.3),transparent_70%)] group-hover:opacity-100 motion-reduce:hidden motion-reduce:transition-none",i)}),(0,Vl.jsx)("div",{className:"relative z-[1]",children:e})]})});td.displayName="SpotlightCard";function Zy(){document.getElementById("searchBtn").click()}function Fy(){return(0,V.useEffect)(()=>{document.getElementById("searchBtn").hidden=!0},[]),V.default.createElement(Ng,{className:"native-tactile",type:"button","aria-label":"Find an entry",onClick:Zy,clickShockwave:!0,trackCursorLight:!0},"\u2315 Find")}function Wy(){let t=document.getElementById("optics"),[e,n]=(0,V.useState)(t.checked);return(0,V.useEffect)(()=>{t.closest("label").hidden=!0},[t]),V.default.createElement("div",{className:"glin-row"},V.default.createElement("span",{id:"glin-optics-label"},"Live optical lens"),V.default.createElement(Wc,{"aria-labelledby":"glin-optics-label",className:"glin-optics",checked:e,onCheckedChange:a=>{t.checked=a,t.dispatchEvent(new Event("change",{bubbles:!0})),n(a)}}))}function Ky(){let t=document.getElementById("views"),e=[...t.children].map(r=>({id:r.id.slice(5),label:r.textContent})),[n,a]=(0,V.useState)(()=>e.find(r=>document.getElementById("view-"+r.id).classList.contains("active"))?.id||"atlas"),i=r=>document.getElementById("view-"+r).click();(0,V.useEffect)(()=>{let r=o=>a(o.detail);return document.addEventListener("atlas-view",r),t.hidden=!0,()=>{document.removeEventListener("atlas-view",r),t.hidden=!1}},[t]);function l(r){if(!["ArrowLeft","ArrowRight","Home","End"].includes(r.key))return;let o=[...r.currentTarget.querySelectorAll("[role=tab]")],s=o.indexOf(document.activeElement);if(s<0)return;r.preventDefault();let c=r.key==="Home"?0:r.key==="End"?o.length-1:(s+(r.key==="ArrowLeft"?-1:1)+o.length)%o.length;o[c].focus(),i(e[c].id)}return(0,V.useEffect)(()=>{document.querySelectorAll("#motion-tabs [role=tab]").forEach((r,o)=>{r.tabIndex=e[o].id===n?0:-1,r.id="morph-"+e[o].id,r.setAttribute("aria-controls",e[o].id);let s=document.getElementById(e[o].id);s.setAttribute("role","tabpanel"),s.setAttribute("aria-labelledby",r.id)})},[n]),V.default.createElement(Kc,{"aria-label":"Atlas views",variant:"glass",className:"glin-tabs",items:e,activeId:n,onTabChange:i,onKeyDown:l})}function Jy(){let t=document.getElementById("labBtn");return(0,V.useEffect)(()=>(t.hidden=!0,()=>{t.hidden=!1}),[t]),V.default.createElement(Jc,{variant:"glass",className:"glin-ripple",rippleColor:"#67e8f9",onClick:()=>t.click()},"Optics lab")}function Py(){return V.default.createElement(Rg,{className:"mark-optics","aria-hidden":"true",dispersion:28,sheen:30,fluidBrightness:18},V.default.createElement("span",{className:"atlas-seal","aria-hidden":"true"}))}function Iy(){let[t,e]=(0,V.useState)(null);return(0,V.useEffect)(()=>{let n=a=>e(a.detail);return document.addEventListener("atlas-spotlight",n),()=>document.removeEventListener("atlas-spotlight",n)},[]),(0,V.useEffect)(()=>{document.getElementById("cardHero").hidden=!!t},[t]),t?V.default.createElement(td,{className:"spot-card live-spot-card"},V.default.createElement("p",{className:"eyebrow seal-lockup"},V.default.createElement("span",{className:"atlas-seal","aria-hidden":"true"}),t.cat),V.default.createElement("span",{className:"hero-sigil"},t.symbol),V.default.createElement("h2",null,t.title),V.default.createElement("p",{className:"hero-state"},t.state)):null}var np=matchMedia("(prefers-reduced-motion: reduce)"),Oi=null,Lo=null;function Ho(){let t=np.matches||document.getElementById("motion").checked||!document.getElementById("optics").checked||document.getElementById("engine").textContent!=="WebGL2 optics";t&&Oi&&(Oi.unmount(),Oi=null,document.getElementById("searchBtn").hidden=!1,Lo.unmount(),Lo=null,document.getElementById("base-emblem").hidden=!1),!t&&!Oi&&(Oi=(0,Da.createRoot)(document.getElementById("tactile-mount")),Oi.render(V.default.createElement(Fy,null)),Lo=(0,Da.createRoot)(document.getElementById("optical-emblem")),Lo.render(V.default.createElement(Py,null)),document.getElementById("base-emblem").hidden=!0)}(0,Da.createRoot)(document.getElementById("glin-mount")).render(V.default.createElement(Wy,null));(0,Da.createRoot)(document.getElementById("motion-tabs")).render(V.default.createElement(Ky,null));(0,Da.createRoot)(document.getElementById("lab-mount")).render(V.default.createElement(Jy,null));(0,Da.createRoot)(document.getElementById("spotlightMount")).render(V.default.createElement(Iy,null));np.addEventListener("change",Ho);for(let t of["optics","motion"])document.getElementById(t).addEventListener("change",Ho);new MutationObserver(Ho).observe(document.getElementById("engine"),{childList:!0});document.getElementById("find").addEventListener("close",()=>{document.getElementById("searchBtn").hidden&&document.activeElement===document.body&&document.querySelector("#tactile-mount button")?.focus()});Ho();})();
