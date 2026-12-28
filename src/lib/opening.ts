import { createFrames } from "./frames";
import { clamp, seg } from "./motion";

/**
 * Plays a video whose left half is the picture, over the sky color, and whose right half is its transparency.
 * The sky is taken back out on the canvas, so no edge shows if the browser decodes that color slightly off. The browser decodes it in hardware, so it keeps the pace of the screen, and it sits on any color.
 */
const VERTEX = "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}";
const FRAGMENT = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform float fade;
const vec3 sky=vec3(.749,.827,.953);
void main(){float x=clamp(v.x*.5,.001,.499);float a=texture2D(t,vec2(x+.5,v.y)).g;vec3 c=texture2D(t,vec2(x,v.y)).rgb;
gl_FragColor=vec4(max(c-(1.-a)*sky,0.),a)*smoothstep(0.,.04,a)*smoothstep(0.,fade,v.y)*smoothstep(0.,.06,v.x);}`;

export type Opening = { /** Calls back when the picture starts to move. */ play: (onMove: () => void) => Promise<void>; stop: () => void };

/** Resolves once the whole video is here and its first picture is on the canvas. */
export async function loadOpening(canvas: HTMLCanvasElement, video: HTMLVideoElement, url: string, fade: number): Promise<Opening> {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) throw new Error("no webgl");
  const program = gl.createProgram()!;
  for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("shader");
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  gl.uniform1f(gl.getUniformLocation(program, "fade"), Math.max(fade, 0.0001));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]])
    gl.texParameteri(gl.TEXTURE_2D, k, value);

  const draw = () => {
    if (video.readyState < 2) return;
    if (canvas.width !== video.videoHeight) {
      canvas.width = canvas.height = video.videoHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // held in memory before it starts, so the network cannot make it pause halfway
  const reply = await fetch(url);
  if (!reply.ok) throw new Error(String(reply.status));
  const local = URL.createObjectURL(new Blob([await reply.arrayBuffer()], { type: "video/mp4" }));
  let raf = 0, stopped = false;
  const stop = () => {
    stopped = true;
    cancelAnimationFrame(raf);
    video.pause();
    URL.revokeObjectURL(local);
  };
  await new Promise<void>((ok, no) => {
    video.onloadeddata = () => ok();
    video.onerror = () => no(new Error("video"));
    video.src = local;
    video.load();
  });
  // some browsers hand over an empty picture at first: the spine crosses this point, so it must be solid
  const dot = new Uint8Array(4);
  for (let i = 0; ; i++) {
    draw();
    gl.readPixels(Math.round(canvas.width * 0.45), Math.round(canvas.height * 0.5), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot);
    if (dot[3] > 200) break;
    if (stopped || i > 15) {
      stop();
      throw new Error("empty video");
    }
    await new Promise((ok) => window.setTimeout(ok, 60));
  }

  return {
    stop,
    play: (onMove) =>
      new Promise<void>((ok, no) => {
        let at = -1;
        const tick = () => {
          if (stopped) return;
          if (video.currentTime !== at) {
            if (at >= 0) onMove();
            at = video.currentTime;
            draw();
          }
          if (video.ended) return ok();
          raf = requestAnimationFrame(tick);
        };
        video.play().then(() => (raf = requestAnimationFrame(tick)), no);
      }),
  };
}

/** The same opening from separate pictures, for a browser that will not play the video by itself (battery saver, for one). */
export async function loadFrames(canvas: HTMLCanvasElement, url: string, [count, first, last]: [number, number, number], fade: number, ms: number): Promise<Opening> {
  // a canvas that already served the video cannot change to plain drawing
  const plain = canvas.cloneNode() as HTMLCanvasElement;
  plain.style.display = "";
  canvas.style.display = "none";
  canvas.after(plain);
  const ctx = plain.getContext("2d")!;
  const film = createFrames(url, count, () => undefined);
  const born = performance.now();
  let raf = 0;
  const show = (i: number) => {
    const im = film.at(i);
    if (!im) return false;
    const n = film.width(im);
    if (plain.width !== n) plain.width = plain.height = n;
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(im, 0, 0);
    if (fade) {
      const g = ctx.createLinearGradient(0, 0, 0, n * fade);
      g.addColorStop(0, "#000");
      g.addColorStop(1, "transparent");
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, n, n * fade);
    }
    return true;
  };
  await new Promise<void>((ok, no) => {
    const wait = () => {
      const late = performance.now() - born > 4000;
      if (show(first) && (film.complete() || late)) return ok();
      if (late) {
        film.stop();
        return no(new Error("frames"));
      }
      raf = requestAnimationFrame(wait);
    };
    wait();
  });
  return {
    stop() {
      cancelAnimationFrame(raf);
      film.stop();
    },
    play: (onMove) =>
      new Promise<void>((ok) => {
        const start = performance.now();
        onMove();
        const tick = (now: number) => {
          const t = clamp((now - start) / ms, 0, 1);
          show(Math.round(first + seg(t, 0, 1) * (last - first)));
          if (t < 1) raf = requestAnimationFrame(tick);
          else ok();
        };
        raf = requestAnimationFrame(tick);
      }),
  };
}
