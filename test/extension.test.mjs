import { readFile } from "node:fs/promises";
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";

test("the extension survives Turbopack's queue-to-runtime handoff", async () => {
  const extensionSource = await readFile("extension/inject.js", "utf8");
  const context = vm.createContext({
    console,
    document: {},
    performance,
    postMessage: () => {},
    setTimeout: () => 0,
  });

  vm.runInContext(extensionSource, context);

  let processedChunk = null;
  // The live Turbopack runtime replaces its initial array queue with this
  // object before the REBUILT input and engine chunks arrive.
  context.TURBOPACK = {
    push(chunk) {
      processedChunk = chunk;
    },
  };

  const inputFactory = vm.runInContext(
    '(e=>{function read(){return {input:{x:t,y:r,turn:o,intake:l,score:u,outtake:c,climb:f,block:d,stow:h,fieldRelative:el}}}})',
    context,
  );
  const engineFactory = vm.runInContext(
    `(t=>{"use strict";var e=t.i(2960),i=t.i(1721),s=t.i(2849);
      class C{update(){let S=(0,n.deadzone)(s.turn)*c.turnRate*n.DRIVER_TURN_SHARE}}
      class A{update(){a&&"teleop"===this.mode&&this.drive.sticks(t.y,-t.x,t.turn);let r=this.drive.periodic(this.pose,s,this.mode);this.drive.acceptTeleopInput(t.y,-t.x,t.turn,"teleop"===this.mode)}}
    })`,
    context,
  );
  const halloweenInputFactory = vm.runInContext(
    '(e=>{function read(){return {input:{x:t,y:r,turn:o,intake:c,score:h,outtake:E,climb:U,block:P,stow:D,fieldRelative:T},ui:{gamepadConnected:!!Y}}}})',
    context,
  );
  const halloweenEngineFactory = vm.runInContext(
    `(t=>{"use strict";var e=t.i(2960),i=t.i(1721),s=t.i(2849),a=t.i(49220),n=t.i(93734),h=t.i(40932);
      class M{update(){a&&"teleop"===this.mode&&this.drive.sticks(t.y,-t.x,t.turn);let n=this.drive.periodic(this.pose,s,this.mode);this.drive.acceptTeleopInput(t.y,-t.x,t.turn,"teleop"===this.mode)}}
      class C{update(){let I=(0,h.deadzone)(r.turn)*p.turnRate*h.DRIVER_TURN_SHARE}}
    })`,
    context,
  );
  const bindingsInputFactory = vm.runInContext(
    '(e=>{function read(){return {input:{x:t,y:n,turn:o,intake:c,score:h,outtake:R,climb:P,block:U,stow:D,hood:C,fieldRelative:T},ui:{gamepadConnected:!!G}}}})',
    context,
  );
  const bindingsEngineFactory = vm.runInContext(
    `(t=>{"use strict";var e=t.i(2960),i=t.i(1721),s=t.i(2849),a=t.i(49220),n=t.i(93734),h=t.i(40932);
      class M{update(){a&&"teleop"===this.mode&&this.drive.sticks(t.y,-t.x,t.turn);let n=this.drive.periodic(this.pose,s,this.mode);this.drive.acceptTeleopInput(t.y,-t.x,t.turn,"teleop"===this.mode)}}
      class C{update(){let D=(0,h.deadzone)(r.turn)*p.turnRate*h.DRIVER_TURN_SHARE}}
    })`,
    context,
  );
  const renamedInputFactory = vm.runInContext(
    '(e=>{function read(){let G=globalThis.__copySimTestFlipped,n=1,a=1;G&&(n=-n,a=-a);return {input:{x:t,y:n,turn:o,intake:f,score:A,outtake:M,climb:I,block:L,stow:U,hood:P,fieldRelative:E},ui:{cameraFlip:N,gamepadConnected:!!X}}}globalThis.__copySimTestRead=read})',
    context,
  );
  // The live deployment puts this bridge in a different Turbopack module from
  // the JavaScript robot controllers above.
  const wasmFactory = vm.runInContext(
    `(t=>{"use strict";
      class W{step(t){let e=this.e.exports,i=new Float64Array(e.memory.buffer,e.fs_input(this.p),10*this.ids.length);for(let e=0;e<this.ids.length;e++){let s=t.get(this.ids[e]),h=10*e;i[h]=s?.x??0,i[h+1]=s?.y??0,i[h+2]=s?.turn??0,i[h+3]=+!!s?.intake}}}
      globalThis.__copySimTestWasmTurn=__copySimWasmTurn;
      globalThis.__copySimTestHeadingTarget=__copySimHeadingTarget;
      function rollback(){let h={match:1};let e={match:h.match,sim:null,predictor:null,robot:-1};e=globalThis.__copySimTestSession;let sF=false,sk=globalThis.__copySimTestInput,s={NEUTRAL_INPUT:{x:0,y:0,turn:0}};return({controls:()=>{var t;let e,i;return t=sF?s.NEUTRAL_INPUT:sk,e=t=>255&Math.max(-127,Math.min(127,Math.round((Number.isFinite(t)?t:0)*127))),i=0,t.score&&(i|=1),t.intake&&(i|=2),t.outtake&&(i|=4),t.climb&&(i|=8),t.block&&(i|=16),t.stow&&(i|=32),!1===t.fieldRelative&&(i|=64),t.hood&&(i|=128),(e(t.x)|e(t.y)<<8|e(t.turn)<<16|i<<24)>>>0}}).controls()}
      globalThis.__copySimTestRollback=rollback;
    })`,
    context,
  );
  const beta33RollbackFactory = vm.runInContext(
    `(t=>{"use strict";
      function rollback(){let h={match:1};let e={match:h.match,sim:null,predictor:null,robot:-1};e=globalThis.__copySimTestSession;let tu=false,i={D:{x:0,y:0,turn:0}},ta=globalThis.__copySimTestInput;return({controls:()=>{var t;let e,s;return t=tu?i.D:ta,e=t=>255&Math.max(-127,Math.min(127,Math.round((Number.isFinite(t)?t:0)*127))),s=0,t.score&&(s|=1),t.intake&&(s|=2),t.outtake&&(s|=4),t.climb&&(s|=8),t.block&&(s|=16),t.stow&&(s|=32),!1===t.fieldRelative&&(s|=64),t.hood&&(s|=128),(e(t.x)|e(t.y)<<8|e(t.turn)<<16|s<<24)>>>0}}).controls()}
      globalThis.__copySimTestBeta33Rollback=rollback;
    })`,
    context,
  );

  context.TURBOPACK.push([
    inputFactory,
    engineFactory,
    halloweenInputFactory,
    halloweenEngineFactory,
    bindingsInputFactory,
    bindingsEngineFactory,
    renamedInputFactory,
    wasmFactory,
    beta33RollbackFactory,
  ]);

  assert.equal(context.__copySimHeadingPatch.input, true);
  assert.equal(context.__copySimHeadingPatch.engine, true);
  assert.equal(context.__copySimHeadingPatch.wasm, true);
  assert.equal(context.__copySimHeadingPatch.rollback, true);
  assert.equal(context.__copySimHeadingPatch.worker, false);
  assert.equal(context.__copySimHeadingPatch.workerEngine, false);
  assert.match(
    Function.prototype.toString.call(processedChunk[0]),
    /headingX:\(globalThis\.__copySimHeadingPatch\.selectedGamepad/,
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[1]),
    /function __copySimHeadingTarget/,
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[1]),
    /Math\.atan2\(-s,-a\)\+Math\.PI/,
    "the simulator's intake side must be treated as the robot front",
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[2]),
    /selectedGamepad=!!Y/,
    "the Halloween-build input module must be patched",
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[3]),
    /I=__copySimHeadingOrTurn\(this,r,u\.heading/,
    "the Halloween-build generic controller must be patched",
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[3]),
    /!t\.score&&"DEFAULT_STATE"===this\.wanted/,
    "2910 must yield heading control to its built-in hub aim while scoring",
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[4]),
    /selectedGamepad=!!G/,
    "the configurable-bindings input module must be patched",
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[4]),
    /G\.axes\[2\]/,
    "the updated input module must read the physical Xbox right stick",
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[5]),
    /D=__copySimHeadingOrTurn\(this,r,u\.heading/,
    "the configurable-bindings generic controller must be patched",
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[6]),
    /selectedGamepad=!!X/,
    "a variable-only input minifier update must be detected structurally",
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[6]),
    /X\.axes\[2\]/,
    "the structurally detected controller must use the physical right stick",
  );
  assert.match(Function.prototype.toString.call(processedChunk[6]), /cameraFlipped=!!G/);
  assert.match(
    Function.prototype.toString.call(processedChunk[7]),
    /i\[h\+2\]=__copySimWasmTurn\(this,s,this\.ids\[e\],s\?\.turn\?\?0\)/,
    "the active WebAssembly engine input must receive heading-controlled turn",
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[7]),
    /Math\.atan2\(2\*\(n\[3\]\*n\[1\]-n\[0\]\*n\[2\]\)/,
    "the WebAssembly path must derive heading from the robot quaternion",
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[7]),
    /controls:\(\)=>\{let __copySimInput=__copySimRollbackInput/,
    "multiplayer rollback controls must apply heading before packing network input",
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[8]),
    /function __copySimRollbackInput/,
    "the heading helpers must be installed when rollback moves to its own module",
  );
  assert.match(
    Function.prototype.toString.call(processedChunk[8]),
    /controls:\(\)=>\{let __copySimInput=__copySimRollbackInput\(e,tu\?i\.D:ta\)/,
    "Beta v33 multiplayer controls must be detected despite renamed variables",
  );

  processedChunk[7]({});
  processedChunk[8]({});
  context.__copySimTestFlipped = true;
  processedChunk[6]({});
  try { context.__copySimTestRead(); } catch { /* fixture values are intentionally undefined */ }
  assert.equal(context.__copySimHeadingPatch.cameraFlipped, true);
  context.__copySimHeadingAxes = { active: true, x: -1, y: 0 };
  for (const alliance of ["blue", "red"]) {
    for (const flipped of [false, true]) {
      context.__copySimHeadingAxes.flipped = flipped;
      const target = context.__copySimTestHeadingTarget({ alliance }, {}, 0);
      assert.ok(Math.abs(Math.abs(target) - Math.PI / 2) < 1e-6);
      assert.equal(Math.sign(target), flipped !== (alliance === "red") ? 1 : -1);
    }
  }
  context.__copySimHeadingAxes.flipped = false;
  const localSim = {
    view: {
      elapsed: 0,
      robots: [
        {
          id: 7,
          team: 4414,
          local: true,
          alliance: "blue",
          quat: [0, 0, 0, 1],
        },
      ],
    },
  };
  assert.ok(
    context.__copySimTestWasmTurn(localSim, { turn: 0 }, 7, 0) < -0.9,
    "private heading axes must still control a regular match after input quantization strips custom fields",
  );
  const redSim = {
    view: {
      elapsed: 0,
      robots: [{ ...localSim.view.robots[0], alliance: "red" }],
    },
  };
  assert.ok(
    context.__copySimTestWasmTurn(redSim, { turn: 0 }, 7, 0) > 0.9,
    "the WebAssembly bridge must read the local red alliance before setting intake-front heading",
  );
  assert.equal(
    context.__copySimTestWasmTurn(
      {
        view: {
          elapsed: 0,
          robots: [
            { id: 8, local: false, alliance: "blue", quat: [0, 0, 0, 1] },
          ],
        },
      },
      { turn: 0.37 },
      8,
      0.37,
    ),
    0.37,
    "private heading axes must not change another robot",
  );
  assert.ok(
    context.__copySimTestWasmTurn(
      localSim,
      { turn: 0.42, score: true },
      7,
      0.42,
    ) < -0.9,
    "4414 and other turret robots must retain heading control while scoring",
  );
  assert.equal(
    context.__copySimTestWasmTurn(
      {
        view: {
          elapsed: 0,
          robots: [
            {
              id: 9,
              team: 2910,
              local: true,
              alliance: "blue",
              quat: [0, 0, 0, 1],
            },
          ],
        },
      },
      { turn: 0.42, score: true },
      9,
      0.42,
    ),
    0.42,
    "2910 native hub aiming must retain turn control while scoring",
  );

  context.__copySimTestSession = {
    robot: 7,
    sim: {
      views: () => ({
        elapsed: 0,
        robots: [
          {
            id: 7,
            team: 4414,
            alliance: "blue",
            quat: [0, 0, 0, 1],
          },
        ],
      }),
    },
  };
  context.__copySimWorkerDebug = { rollbackFrames: 0 };
  context.__copySimTestInput = { x: 0, y: 0, turn: 1 };
  const packed = context.__copySimTestRollback();
  const beta33Packed = context.__copySimTestBeta33Rollback();
  const packedTurnByte = (packed >>> 16) & 0xff;
  const packedTurn = (packedTurnByte > 127 ? packedTurnByte - 256 : packedTurnByte) / 127;
  assert.ok(
    packedTurn < -0.9,
    "multiplayer must transmit absolute-heading correction instead of raw velocity turn",
  );
  const beta33TurnByte = (beta33Packed >>> 16) & 0xff;
  const beta33Turn =
    (beta33TurnByte > 127 ? beta33TurnByte - 256 : beta33TurnByte) / 127;
  assert.ok(
    beta33Turn < -0.9,
    "Beta v33 multiplayer must transmit absolute-heading correction",
  );
  assert.equal(context.__copySimWorkerDebug.rollbackFrames, 2);

  context.__copySimTestSession.sim.views = () => ({
    elapsed: 0,
    robots: [
      {
        id: 7,
        team: 2910,
        alliance: "blue",
        quat: [0, 0, 0, 1],
      },
    ],
  });
  context.__copySimTestInput = { x: 0, y: 0, turn: 0.42, score: true };
  const scoringPacked = context.__copySimTestRollback();
  const scoringTurnByte = (scoringPacked >>> 16) & 0xff;
  const scoringTurn =
    (scoringTurnByte > 127 ? scoringTurnByte - 256 : scoringTurnByte) / 127;
  assert.ok(
    Math.abs(scoringTurn - 0.42) < 0.01,
    "2910 multiplayer scoring must retain its native hub-aim turn input",
  );
});

test("the extension manifest is restricted to the real REBUILT origin", async () => {
  const manifest = JSON.parse(await readFile("extension/manifest.json", "utf8"));
  assert.deepEqual(manifest.content_scripts[0].matches, [
    "https://rebuilt.frsim.com/*",
  ]);
  assert.equal(manifest.content_scripts[0].world, "MAIN");
  assert.equal(manifest.content_scripts[0].run_at, "document_start");
  assert.equal(manifest.permissions, undefined);
  assert.equal(manifest.version, "1.0.19");
});

test("the compatibility notification can be dismissed", async () => {
  const extensionSource = await readFile("extension/inject.js", "utf8");
  assert.match(extensionSource, /dismiss\.textContent = "Dismiss"/);
  assert.match(
    extensionSource,
    /dismiss\.addEventListener\("click", \(\) => banner\.remove\(\)\)/,
  );
});

test("the rebuilt simulation Worker is wrapped before it loads", async () => {
  const extensionSource = await readFile("extension/inject.js", "utf8");
  let workerBlob;
  class FakeURL extends URL {
    static createObjectURL(blob) {
      workerBlob = blob;
      return "blob:https://rebuilt.frsim.com/test-worker";
    }
    static revokeObjectURL() {}
  }
  class FakeWorker {
    constructor(url, options) {
      this.url = String(url);
      this.options = options;
    }
    addEventListener() {}
    postMessage(message, transferOrOptions) {
      this.messages ??= [];
      this.messages.push(message);
      this.sent = message;
      this.transferOrOptions = transferOrOptions;
    }
  }
  const context = vm.createContext({
    Blob,
    URL: FakeURL,
    Worker: FakeWorker,
    console,
    document: {},
    location: { href: "https://rebuilt.frsim.com/play" },
    setTimeout: () => 0,
  });

  vm.runInContext(extensionSource, context);
  const worker = new context.Worker(
    "https://rebuilt.frsim.com/worker.js#params=test",
    { name: "rebuilt-sim" },
  );

  assert.equal(context.__copySimHeadingPatch.worker, true);
  assert.match(worker.url, /^blob:/);
  assert.match(worker.url, /#params=test$/);
  const wrapperSource = await workerBlob.text();
  assert.match(
    wrapperSource,
    /new URL\(String\(url\),__copySimWorkerOrigin\+"\/"\)\.href/,
    "root-relative dynamic chunks must be resolved against the REBUILT origin",
  );
  assert.match(
    wrapperSource,
    /resolved=new URL\(String\(input\),__copySimWorkerOrigin\+"\/"\)\.href/,
    "root-relative WebAssembly assets must be fetched from the REBUILT origin",
  );
  assert.match(wrapperSource, /__copySimHeadingAxes/);

  context.__copySimHeadingPatch.selectedGamepad = true;
  context.__copySimHeadingPatch.axisX = -0.99;
  context.__copySimHeadingPatch.axisY = 0.15;
  worker.postMessage({ t: "input", input: { x: 0.25, turn: 0 } });
  assert.deepEqual(
    { ...worker.messages[0] },
    { t: "__copySimHeadingAxes", active: true, x: -0.99, y: 0.15, flipped: null },
  );
  assert.deepEqual(
    { ...worker.sent.input },
    { x: 0.25, turn: 0, headingX: -0.99, headingY: 0.15 },
  );
  assert.equal(context.__copySimHeadingPatch.handoffFrames, 1);
});
