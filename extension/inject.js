(() => {
  "use strict";

  const status = {
    input: false,
    engine: false,
    wasm: false,
    worker: false,
    workerEngine: false,
    inputFrames: 0,
    selectedGamepad: false,
    axisX: null,
    axisY: null,
    cameraFlipped: null,
    workerFrames: 0,
    workerHeadingX: null,
    workerHeadingY: null,
    workerMagnitude: null,
    workerEngaged: false,
    handoffFrames: 0,
    rollback: false,
    rollbackFrames: 0,
  };
  globalThis.__copySimHeadingPatch = status;

  // This function is deliberately self-contained. Its source is also installed
  // inside REBUILT's simulation Worker, where the robot controllers actually run.
  function installTurbopackPatch(scope, patchStatus) {
    const inputVariants = [
      {
        marker:
          "turn:o,intake:l,score:u,outtake:c,climb:f,block:d,stow:h,fieldRelative:el",
        replacement:
          "turn:o,headingX:(globalThis.__copySimHeadingPatch.selectedGamepad=!!S,S?(globalThis.__copySimHeadingPatch.inputFrames++,globalThis.__copySimHeadingPatch.axisX=S.axes[2]??0,globalThis.__copySimHeadingPatch.axisY=S.axes[3]??0,globalThis.__copySimHeadingPatch.axisX):void 0),headingY:S?globalThis.__copySimHeadingPatch.axisY:void 0,intake:l,score:u,outtake:c,climb:f,block:d,stow:h,fieldRelative:el",
      },
      {
        marker:
          "turn:o,intake:c,score:h,outtake:E,climb:U,block:P,stow:D,fieldRelative:T",
        replacement:
          "turn:o,headingX:(globalThis.__copySimHeadingPatch.selectedGamepad=!!Y,Y?(globalThis.__copySimHeadingPatch.inputFrames++,globalThis.__copySimHeadingPatch.axisX=Y.axes[2]??0,globalThis.__copySimHeadingPatch.axisY=Y.axes[3]??0,globalThis.__copySimHeadingPatch.axisX):void 0),headingY:Y?globalThis.__copySimHeadingPatch.axisY:void 0,intake:c,score:h,outtake:E,climb:U,block:P,stow:D,fieldRelative:T",
      },
      {
        marker:
          "turn:o,intake:c,score:h,outtake:R,climb:P,block:U,stow:D,hood:C,fieldRelative:T",
        replacement:
          "turn:o,headingX:(globalThis.__copySimHeadingPatch.selectedGamepad=!!G,G?(globalThis.__copySimHeadingPatch.inputFrames++,globalThis.__copySimHeadingPatch.axisX=G.axes[2]??0,globalThis.__copySimHeadingPatch.axisY=G.axes[3]??0,globalThis.__copySimHeadingPatch.axisX):void 0),headingY:G?globalThis.__copySimHeadingPatch.axisY:void 0,intake:c,score:h,outtake:R,climb:P,block:U,stow:D,hood:C,fieldRelative:T",
      },
    ];

    const engineStart = 't=>{"use strict";';
    const headingHelpers = String.raw`
function __copySimWrap(t){let e=2*Math.PI;return t-=Math.trunc((t+Math.PI)/e)*e,t-=Math.trunc((t-Math.PI)/e)*e,t}
function __copySimReport(i,r,s,a){let n=globalThis.__copySimWorkerDebug;if(!n)return;n.frames++,n.headingX=s,n.headingY=a,n.yaw=i,n.magnitude=r,n.engaged=r>.9;let o=performance.now();o-n.last>250&&(n.last=o,postMessage({t:"__copySimHeadingDebug",debug:{frames:n.frames,headingX:n.headingX,headingY:n.headingY,yaw:n.yaw,magnitude:n.magnitude,engaged:n.engaged,rollbackFrames:n.rollbackFrames??0}}))}
function __copySimHeadingTarget(t,e,i){let h=globalThis.__copySimHeadingAxes,s=h?.active?h.x:e.headingX??0,a=h?.active?h.y:e.headingY??0,r=Math.hypot(s,a);if(__copySimReport(i,r,s,a),!(r>.9))return t.__copySimHeadingEngaged=!1,t.__copySimHeadingError=0,t.__copySimLastStick=void 0,t.__copySimLastYaw=void 0,null;let f=!!h?.flipped!== ("red"===t.alliance),n=__copySimWrap(Math.atan2(-s,-a)+Math.PI+(f?Math.PI:0));return t.__copySimHeadingEngaged?t.__copySimHeadingError+=__copySimWrap(n-t.__copySimLastStick)-__copySimWrap(i-t.__copySimLastYaw):(t.__copySimHeadingEngaged=!0,t.__copySimHeadingError=__copySimWrap(n-i)),Math.abs(t.__copySimHeadingError)>2*Math.PI&&(t.__copySimHeadingError-=2*Math.PI*Math.sign(t.__copySimHeadingError)),t.__copySimLastStick=n,t.__copySimLastYaw=i,__copySimWrap(i+Math.max(-170*Math.PI/180,Math.min(170*Math.PI/180,t.__copySimHeadingError)))}
function __copySimHeadingOmega(t,e,i,s,a){let r=__copySimHeadingTarget(t,e,i);if(null===r)return t.__copySimHeadingPreviousError=void 0,t.__copySimHeadingLastTime=s,0;let n=__copySimWrap(r-i),o=Number.isFinite(t.__copySimHeadingLastTime)?s-t.__copySimHeadingLastTime:0,h=o>0&&o<.25&&Number.isFinite(t.__copySimHeadingPreviousError)?__copySimWrap(n-t.__copySimHeadingPreviousError)/o:0,l=3.5*n+.09*h;return t.__copySimHeadingPreviousError=n,t.__copySimHeadingLastTime=s,Math.max(-a,Math.min(a,l))}
function __copySimHeadingOrTurn(t,e,i,s,a,r){let n=globalThis.__copySimHeadingAxes;return n?.active||null!=e.headingX&&null!=e.headingY?__copySimHeadingOmega(t,e,i,s,a):(__copySimReport(i,0,null,null),r)}
function __copySimWasmTurn(t,e,i,s){if(!e)return s;let a=t.view?.robots?.find(t=>t.id===i);if(!a?.local)return s;let r=globalThis.__copySimHeadingAxes;if(!r?.active&&(null==e.headingX||null==e.headingY))return s;let n=a.quat;if(!n||n.length<4)return s;t.alliance=a.alliance;let o=Math.atan2(2*(n[3]*n[1]-n[0]*n[2]),1-2*(n[1]*n[1]+n[2]*n[2]));if(e.score&&2910===a.team)return t.__copySimHeadingEngaged=!1,t.__copySimHeadingPreviousError=void 0,t.__copySimHeadingLastTime=void 0,__copySimReport(o,0,null,null),s;let h=__copySimHeadingOmega(t,e,o,t.view?.elapsed??0,5.04),l=Math.max(-1,Math.min(1,h/5.04));return 0===l?0:Math.sign(l)*(.12+.88*Math.abs(l))}
function __copySimRollbackInput(t,e){if(!e)return e;let i=t?.sim?.views?.(),s=i?.robots?.find(e=>e.id===t.robot);if(!s)return e;let a=globalThis.__copySimHeadingAxes;if(!a?.active&&(null==e.headingX||null==e.headingY))return e;let r=s.quat;if(!r||r.length<4)return e;t.alliance=s.alliance;let n=Math.atan2(2*(r[3]*r[1]-r[0]*r[2]),1-2*(r[1]*r[1]+r[2]*r[2]));if(e.score&&2910===s.team)return t.__copySimHeadingEngaged=!1,t.__copySimHeadingPreviousError=void 0,t.__copySimHeadingLastTime=void 0,__copySimReport(n,0,null,null),e;let o=__copySimHeadingOmega(t,e,n,i?.elapsed??performance.now()/1e3,5.04),h=Math.max(-1,Math.min(1,o/5.04)),l=0===h?0:Math.sign(h)*(.12+.88*Math.abs(h)),d=globalThis.__copySimWorkerDebug;return d&&(d.rollbackFrames=(d.rollbackFrames??0)+1),{...e,turn:l}}
`;

    const genericVariants = [
      {
        marker:
          "S=(0,n.deadzone)(s.turn)*c.turnRate*n.DRIVER_TURN_SHARE",
        replacement:
          "S=__copySimHeadingOrTurn(this,s,d.heading,i.t,c.turnRate*n.DRIVER_TURN_SHARE,(0,n.deadzone)(s.turn)*c.turnRate*n.DRIVER_TURN_SHARE)",
      },
      {
        marker:
          "I=(0,h.deadzone)(r.turn)*p.turnRate*h.DRIVER_TURN_SHARE",
        replacement:
          "I=__copySimHeadingOrTurn(this,r,u.heading,i.t,p.turnRate*h.DRIVER_TURN_SHARE,(0,h.deadzone)(r.turn)*p.turnRate*h.DRIVER_TURN_SHARE)",
      },
      {
        marker:
          "D=(0,h.deadzone)(r.turn)*p.turnRate*h.DRIVER_TURN_SHARE",
        replacement:
          "D=__copySimHeadingOrTurn(this,r,u.heading,i.t,p.turnRate*h.DRIVER_TURN_SHARE,(0,h.deadzone)(r.turn)*p.turnRate*h.DRIVER_TURN_SHARE)",
      },
    ];

    const reblitzVariants = [
      {
        marker:
          'a&&"teleop"===this.mode&&this.drive.sticks(t.y,-t.x,t.turn);let r=this.drive.periodic(this.pose,s,this.mode);',
        replacement:
          'a&&"teleop"===this.mode&&(this.drive.sticks(t.y,-t.x,!t.score&&"DEFAULT_STATE"===this.wanted&&(globalThis.__copySimHeadingAxes?.active||null!=t.headingX)?0:t.turn),!t.score&&"DEFAULT_STATE"===this.wanted&&(globalThis.__copySimHeadingAxes?.active||null!=t.headingX)&&(()=>{let e=__copySimHeadingTarget(this,t,this.pose.heading);null===e?this.drive.setWanted("TELEOP"):this.drive.setTargetRotationWithLimitedTranslation(e,i.TELEOP.velocityCoefficient)})());let r=this.drive.periodic(this.pose,s,this.mode);',
      },
      {
        marker:
          'a&&"teleop"===this.mode&&this.drive.sticks(t.y,-t.x,t.turn);let n=this.drive.periodic(this.pose,s,this.mode);',
        replacement:
          'a&&"teleop"===this.mode&&(this.drive.sticks(t.y,-t.x,!t.score&&"DEFAULT_STATE"===this.wanted&&(globalThis.__copySimHeadingAxes?.active||null!=t.headingX)?0:t.turn),!t.score&&"DEFAULT_STATE"===this.wanted&&(globalThis.__copySimHeadingAxes?.active||null!=t.headingX)&&(()=>{let e=__copySimHeadingTarget(this,t,this.pose.heading);null===e?this.drive.setWanted("TELEOP"):this.drive.setTargetRotationWithLimitedTranslation(e,i.TELEOP.velocityCoefficient)})());let n=this.drive.periodic(this.pose,s,this.mode);',
      },
    ];

    const acceptMarker =
      'this.drive.acceptTeleopInput(t.y,-t.x,t.turn,"teleop"===this.mode)';
    const acceptReplacement =
      'this.drive.acceptTeleopInput(t.y,-t.x,!t.score&&(globalThis.__copySimHeadingAxes?.active||null!=t.headingX)?0:t.turn,"teleop"===this.mode)';

    const wasmMarker =
      "i[h]=s?.x??0,i[h+1]=s?.y??0,i[h+2]=s?.turn??0,i[h+3]=+!!s?.intake";
    const wasmReplacement =
      "i[h]=s?.x??0,i[h+1]=s?.y??0,i[h+2]=__copySimWasmTurn(this,s,this.ids[e],s?.turn??0),i[h+3]=+!!s?.intake";

    function structuralRollbackVariant(source) {
      const candidates = [
        ...source.matchAll(
          /controls:\(\)=>\{var [A-Za-z_$][\w$]*;let [A-Za-z_$][\w$]*,[A-Za-z_$][\w$]*;return [^{}]*?>>>0\}/g,
        ),
      ];
      const matches = [];
      for (const candidateMatch of candidates) {
        const marker = candidateMatch[0];
        const head = marker.match(
          /^controls:\(\)=>\{var ([A-Za-z_$][\w$]*);let ([A-Za-z_$][\w$]*),([A-Za-z_$][\w$]*);return \1=([A-Za-z_$][\w$]*)\?([A-Za-z_$][\w$]*\.[A-Za-z_$][\w$]*):([A-Za-z_$][\w$]*),\2=\1=>255&Math\.max\(-127,Math\.min\(127,Math\.round\(\(Number\.isFinite\(\1\)\?\1:0\)\*127\)\)\),\3=0,/,
        );
        if (!head) continue;
        const [, input, quantize, flags, held, neutral, liveInput] = head;
        const flagKeys = [
          ["score", 1],
          ["intake", 2],
          ["outtake", 4],
          ["climb", 8],
          ["block", 16],
          ["stow", 32],
          ["hood", 128],
        ];
        if (
          !flagKeys.every(([key, bit]) =>
            marker.includes(`${input}.${key}&&(${flags}|=${bit})`),
          ) ||
          !marker.includes(`!1===${input}.fieldRelative&&(${flags}|=64)`) ||
          !marker.endsWith(
            `(${quantize}(${input}.x)|${quantize}(${input}.y)<<8|${quantize}(${input}.turn)<<16|${flags}<<24)>>>0}`,
          )
        ) {
          continue;
        }

        const before = source.slice(0, candidateMatch.index);
        const sessions = [
          ...before.matchAll(
            /let ([A-Za-z_$][\w$]*)=\{match:[A-Za-z_$][\w$]*\.match,sim:null,predictor:null,robot:-1\}/g,
          ),
        ];
        const session = sessions.at(-1)?.[1];
        if (!session) continue;
        matches.push({
          marker,
          replacement: `controls:()=>{let __copySimInput=__copySimRollbackInput(${session},${held}?${neutral}:${liveInput}),__copySimQuantize=t=>255&Math.max(-127,Math.min(127,Math.round((Number.isFinite(t)?t:0)*127))),__copySimFlags=0;return __copySimInput.score&&(__copySimFlags|=1),__copySimInput.intake&&(__copySimFlags|=2),__copySimInput.outtake&&(__copySimFlags|=4),__copySimInput.climb&&(__copySimFlags|=8),__copySimInput.block&&(__copySimFlags|=16),__copySimInput.stow&&(__copySimFlags|=32),!1===__copySimInput.fieldRelative&&(__copySimFlags|=64),__copySimInput.hood&&(__copySimFlags|=128),(__copySimQuantize(__copySimInput.x)|__copySimQuantize(__copySimInput.y)<<8|__copySimQuantize(__copySimInput.turn)<<16|__copySimFlags<<24)>>>0}`,
        });
      }
      return matches.length === 1 ? matches[0] : null;
    }

    function replaceOnce(source, marker, replacement, label) {
      const first = source.indexOf(marker);
      if (first < 0) throw new Error(`CopySim marker not found: ${label}`);
      if (source.indexOf(marker, first + marker.length) >= 0) {
        throw new Error(`CopySim marker is ambiguous: ${label}`);
      }
      return (
        source.slice(0, first) +
        replacement +
        source.slice(first + marker.length)
      );
    }

    function structuralInputVariant(source) {
      const padMatches = [
        ...source.matchAll(
          /gamepadConnected:!!([A-Za-z_$][\w$]*)/g,
        ),
      ];
      const inputMatches = [
        ...source.matchAll(
          /turn:([A-Za-z_$][\w$]*),((?:[A-Za-z_$][\w$]*:[A-Za-z_$][\w$]*,)*fieldRelative:[A-Za-z_$][\w$]*)/g,
        ),
      ].filter((match) =>
        ["intake", "score", "outtake", "climb", "block", "stow"].every(
          (key) => match[2].includes(`${key}:`),
        ),
      );
      if (padMatches.length !== 1 || inputMatches.length !== 1) return null;
      const pad = padMatches[0][1];
      const turn = inputMatches[0][1];
      const rest = inputMatches[0][2];
      return {
        marker: inputMatches[0][0],
        replacement: `turn:${turn},headingX:(globalThis.__copySimHeadingPatch.selectedGamepad=!!${pad},${pad}?(globalThis.__copySimHeadingPatch.inputFrames++,globalThis.__copySimHeadingPatch.axisX=${pad}.axes[2]??0,globalThis.__copySimHeadingPatch.axisY=${pad}.axes[3]??0,globalThis.__copySimHeadingPatch.axisX):void 0),headingY:${pad}?globalThis.__copySimHeadingPatch.axisY:void 0,${rest}`,
      };
    }

    function patchFactory(factory) {
      let source = Function.prototype.toString.call(factory);
      let patched = source;
      let patchedInput = false;
      let patchedEngine = false;
      let patchedWasm = false;
      let patchedRollback = false;

      try {
        const inputVariant =
          inputVariants.find(({ marker }) => patched.includes(marker)) ??
          structuralInputVariant(patched);
        if (inputVariant) {
          patched = replaceOnce(
            patched,
            inputVariant.marker,
            inputVariant.replacement,
            "controller input",
          );
          patchedInput = true;
          const flips = [...patched.matchAll(/([A-Za-z_$][\w$]*)&&\(([A-Za-z_$][\w$]*)=-\2,([A-Za-z_$][\w$]*)=-\3\)/g)];
          if (flips.length === 1) {
            const [marker, flag, x, y] = flips[0];
            patched = replaceOnce(patched, marker, `(globalThis.__copySimHeadingPatch.cameraFlipped=!!${flag},${flag}&&(${x}=-${x},${y}=-${y}))`, "driver camera orientation");
          }
        }

        const genericVariant = genericVariants.find(({ marker }) =>
          patched.includes(marker),
        );
        const reblitzVariant = reblitzVariants.find(({ marker }) =>
          patched.includes(marker),
        );
        const rollbackVariant = structuralRollbackVariant(patched);
        const hasController =
          patched.startsWith(engineStart) &&
          genericVariant &&
          reblitzVariant &&
          patched.includes(acceptMarker);
        const hasWasm =
          patched.startsWith(engineStart) && patched.includes(wasmMarker);
        const hasRollback = patched.startsWith(engineStart) && rollbackVariant;
        if (hasController || hasWasm || hasRollback) {
          patched = replaceOnce(
            patched,
            engineStart,
            engineStart + headingHelpers,
            "REBUILT engine",
          );
        }
        if (hasController) {
          patched = replaceOnce(
            patched,
            genericVariant.marker,
            genericVariant.replacement,
            "4414/254 generic controller",
          );
          patched = replaceOnce(
            patched,
            reblitzVariant.marker,
            reblitzVariant.replacement,
            "2910 controller",
          );
          patched = replaceOnce(
            patched,
            acceptMarker,
            acceptReplacement,
            "2910 teleop input",
          );
          patchedEngine = true;
        }
        if (hasWasm) {
          patched = replaceOnce(
            patched,
            wasmMarker,
            wasmReplacement,
            "WebAssembly input bridge",
          );
          patchedWasm = true;
        }
        if (hasRollback) {
          patched = replaceOnce(
            patched,
            rollbackVariant.marker,
            rollbackVariant.replacement,
            "multiplayer rollback controls",
          );
          patchedRollback = true;
        }

        if (patched === source) return factory;
        const replacement = (0, eval)(`(${patched})`);
        if (patchedInput) patchStatus.input = true;
        if (patchedEngine) patchStatus.engine = true;
        if (patchedWasm) patchStatus.wasm = true;
        if (patchedRollback) patchStatus.rollback = true;
        return replacement;
      } catch (error) {
        console.error(
          "CopySim could not patch an FRS module; using the original module.",
          error,
        );
        return factory;
      }
    }

    function patchValue(value) {
      if (typeof value === "function") return patchFactory(value);
      if (Array.isArray(value)) return value.map(patchValue);
      return value;
    }

    function wrapTurbopack(target) {
      if (
        (typeof target !== "object" && typeof target !== "function") ||
        target === null ||
        target.__copySimWrapped
      ) {
        return target;
      }
      let downstreamPush =
        typeof target.push === "function"
          ? target.push
          : Array.isArray(target)
            ? Array.prototype.push
            : null;
      if (!downstreamPush) return target;
      Object.defineProperty(target, "__copySimWrapped", { value: true });
      Object.defineProperty(target, "push", {
        configurable: true,
        get() {
          return function (...items) {
            return Reflect.apply(downstreamPush, this, items.map(patchValue));
          };
        },
        set(nextPush) {
          downstreamPush = nextPush;
        },
      });
      return target;
    }

    let turbopackQueue = wrapTurbopack(scope.TURBOPACK ?? []);
    Object.defineProperty(scope, "TURBOPACK", {
      configurable: true,
      get() {
        return turbopackQueue;
      },
      set(nextQueue) {
        turbopackQueue = wrapTurbopack(nextQueue);
      },
    });
  }

  installTurbopackPatch(globalThis, status);

  function showFailure(message) {
    if (document.getElementById("copysim-heading-error")) return;
    const banner = document.createElement("div");
    banner.id = "copysim-heading-error";
    const text = document.createElement("span");
    text.textContent = message;
    const dismiss = document.createElement("button");
    dismiss.type = "button";
    dismiss.textContent = "Dismiss";
    dismiss.setAttribute("aria-label", "Dismiss CopySim notification");
    dismiss.addEventListener("click", () => banner.remove());
    banner.append(text, dismiss);
    Object.assign(banner.style, {
      position: "fixed",
      inset: "0 0 auto 0",
      zIndex: "2147483647",
      padding: "12px",
      background: "#b91c1c",
      color: "white",
      font: "600 14px system-ui",
      textAlign: "center",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "12px",
    });
    Object.assign(dismiss.style, {
      border: "1px solid rgba(255,255,255,.75)",
      borderRadius: "4px",
      padding: "4px 8px",
      background: "transparent",
      color: "white",
      font: "inherit",
      cursor: "pointer",
    });
    document.documentElement.appendChild(banner);
  }

  // REBUILT performs its physics in a classic Web Worker. Wrapping only the
  // rebuilt-sim worker lets its normal bootstrap and chunks load unchanged,
  // while installing the same Turbopack interceptor before those chunks run.
  if (typeof globalThis.Worker === "function") {
    const NativeWorker = globalThis.Worker;
    globalThis.Worker = new Proxy(NativeWorker, {
      construct(Target, args) {
        const [scriptURL, options] = args;
        if (options?.name !== "rebuilt-sim") {
          return Reflect.construct(Target, args);
        }

        const originalURL = new URL(scriptURL, location.href);
        const workerStatus = {
          input: false,
          engine: false,
          wasm: false,
          rollback: false,
        };
        const wrapperSource = `
const __copySimWorkerStatus={input:false,engine:false,wasm:false,rollback:false};
globalThis.__copySimWorkerDebug={frames:0,last:0,rollbackFrames:0};
globalThis.__copySimHeadingAxes={active:false,x:0,y:0,flipped:null};
globalThis.addEventListener("message",event=>{if(event.data?.t!=="__copySimHeadingAxes")return;event.stopImmediatePropagation();let x=Number(event.data.x),y=Number(event.data.y),active=event.data.active!==false&&Number.isFinite(x)&&Number.isFinite(y);globalThis.__copySimHeadingAxes={active,x:Number.isFinite(x)?x:0,y:Number.isFinite(y)?y:0,flipped:typeof event.data.flipped==="boolean"?event.data.flipped:null}},true);
const __copySimWorkerOrigin=${JSON.stringify(originalURL.origin)};
const __copySimNativeImportScripts=globalThis.importScripts.bind(globalThis);
globalThis.importScripts=(...urls)=>__copySimNativeImportScripts(...urls.map(url=>new URL(String(url),__copySimWorkerOrigin+"/").href));
const __copySimNativeFetch=globalThis.fetch.bind(globalThis);
globalThis.fetch=(input,init)=>{if(typeof Request==="function"&&input instanceof Request)return __copySimNativeFetch(input,init);let resolved=input;try{resolved=new URL(String(input),__copySimWorkerOrigin+"/").href}catch{}return __copySimNativeFetch(resolved,init)};
(${installTurbopackPatch.toString()})(globalThis,__copySimWorkerStatus);
importScripts(${JSON.stringify(originalURL.href)});
setTimeout(()=>postMessage({t:"__copySimHeadingPatch",engine:__copySimWorkerStatus.engine,wasm:__copySimWorkerStatus.wasm,rollback:__copySimWorkerStatus.rollback}),0);
`;
        const blobURL = URL.createObjectURL(
          new Blob([wrapperSource], { type: "text/javascript" }),
        );
        const wrappedURL = `${blobURL}${originalURL.hash}`;
        const worker = Reflect.construct(Target, [wrappedURL, options]);
        status.worker = true;

        // FRS rebuilds its input object between readInput() and sendInput(),
        // which discards extension-added fields. Attach the two heading axes at
        // the final page-to-worker boundary so every intermediate FRS transform
        // remains untouched.
        const nativePostMessage = worker.postMessage.bind(worker);
        worker.postMessage = function (message, transferOrOptions) {
          let outgoing = message;
          if (message?.t === "input" && message.input) {
            nativePostMessage({
              t: "__copySimHeadingAxes",
              active: status.selectedGamepad,
              x: status.selectedGamepad ? status.axisX : 0,
              y: status.selectedGamepad ? status.axisY : 0,
              flipped: status.cameraFlipped,
            });
            if (status.selectedGamepad) {
              outgoing = {
                ...message,
                input: {
                  ...message.input,
                  headingX: status.axisX,
                  headingY: status.axisY,
                },
              };
              status.handoffFrames++;
            }
          }
          return arguments.length > 1
            ? nativePostMessage(outgoing, transferOrOptions)
            : nativePostMessage(outgoing);
        };

        worker.addEventListener("message", (event) => {
          if (event.data?.t === "__copySimHeadingPatch") {
            event.stopImmediatePropagation();
            workerStatus.engine = !!event.data.engine;
            workerStatus.wasm = !!event.data.wasm;
            workerStatus.rollback = !!event.data.rollback;
            status.workerEngine = workerStatus.wasm;
            status.rollback = workerStatus.rollback;
            if (status.input && status.workerEngine && status.rollback) {
              console.info(
                "CopySim right-stick heading control is active in the simulation worker.",
              );
            }
            return;
          }
          if (event.data?.t !== "__copySimHeadingDebug") return;
          event.stopImmediatePropagation();
          const debug = event.data.debug;
          status.workerFrames = debug.frames;
          status.workerHeadingX = debug.headingX;
          status.workerHeadingY = debug.headingY;
          status.workerMagnitude = debug.magnitude;
          status.workerEngaged = debug.engaged;
          status.rollbackFrames = debug.rollbackFrames ?? 0;
        });

        setTimeout(() => URL.revokeObjectURL(blobURL), 60_000);
        setTimeout(() => {
          if (status.input && status.workerEngine && status.rollback) return;
          showFailure(
            `CopySim heading control did not load (input: ${status.input ? "yes" : "no"}, worker: ${status.worker ? "yes" : "no"}, worker engine: ${status.workerEngine ? "yes" : "no"}, multiplayer: ${status.rollback ? "yes" : "no"}). Reload once, then update the extension if this remains.`,
          );
        }, 10_000);

        return worker;
      },
    });
  }
})();
