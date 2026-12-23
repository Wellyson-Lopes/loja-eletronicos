import{n as e}from"./rolldown-runtime-Dl_DZoUm.js";import{it as t,rt as n}from"./index-BCXGBRj1.js";var r=`
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`,i=`
                uniform float u_time;
                uniform vec2 u_resolution;
                uniform float u_interactive_fidelity;
                varying vec2 vUv;

                mat2 rotate2d(float _angle){
                    return mat2(cos(_angle),-sin(_angle),
                                sin(_angle),cos(_angle));
                }

                void main() {
                    vec2 p = vUv * 2.0 - 1.0;
                    p.x *= u_resolution.x / u_resolution.y;
                    p = rotate2d(0.55) * p;

                    vec3 color = vec3(0.0);
                    float spread = 0.06 * (0.3 + u_interactive_fidelity * 0.7);

                    for(int i = 0; i < 3; i++) {
                        float offset = float(1 - i) * spread;
                        float y = p.y + offset + (sin(p.x * 2.5 - u_time * 1.5) * 0.12);
                        float wave = smoothstep(0.85, 0.99, sin(y * 6.0 + u_time * 2.0) * 0.5 + 0.5);
                        
                        // Modulating color mixing logic for the violet-indigo theme
                        if(i == 0) color.r += wave * 1.2; 
                        if(i == 1) color.g += wave * 0.5; 
                        if(i == 2) color.b += wave * 1.8; 
                    }

                    float vignette = exp(-length(vUv * 2.0 - 1.0) * 0.8);
                    color *= vignette;

                    gl_FragColor = vec4(color, 1.0);
                }
            `,a=n(),o=e(t(),1),s={speed:1,fidelity:.5,scale:1,brightness:1,opacity:1,hue:0,saturation:1};function c(e,t,n){let r=e.createShader(t);if(!r)throw Error(`Unable to create Stream Convergence shader`);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(r)??`Stream Convergence shader compilation failed`);return r}function l({className:e=``,...t}){let n=o.useRef(null),l=o.useRef(null),u=o.useRef({...s,...t});u.current={...s,...t},o.useEffect(()=>{let e=n.current,t=l.current;if(!e||!t)return;let a=t.getContext(`webgl`,{alpha:!0,antialias:!1});if(!a)return;let o=c(a,a.VERTEX_SHADER,r),s=c(a,a.FRAGMENT_SHADER,`precision highp float;
${i}`),d=a.createProgram();if(!d)return;if(a.attachShader(d,o),a.attachShader(d,s),a.linkProgram(d),!a.getProgramParameter(d,a.LINK_STATUS))throw Error(a.getProgramInfoLog(d)??`Stream Convergence program link failed`);a.useProgram(d);let f=a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,f),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),a.STATIC_DRAW);let p=a.getAttribLocation(d,`position`);a.enableVertexAttribArray(p),a.vertexAttribPointer(p,2,a.FLOAT,!1,0,0);let m=a.getUniformLocation(d,`u_time`),h=a.getUniformLocation(d,`u_resolution`),g=a.getUniformLocation(d,`u_interactive_fidelity`),_=0,v=!0,y=()=>{let n=e.getBoundingClientRect(),r=Math.min(window.devicePixelRatio||1,2);t.width=Math.max(1,Math.round(n.width*r)),t.height=Math.max(1,Math.round(n.height*r)),a.viewport(0,0,t.width,t.height),a.uniform2f(h,t.width,t.height)},b=e=>{let t=u.current;a.uniform1f(m,e*3e-4*t.speed),a.uniform1f(g,t.fidelity),a.drawArrays(a.TRIANGLES,0,6),_=v&&!document.hidden?requestAnimationFrame(b):0},x=new ResizeObserver(y),S=new IntersectionObserver(([e])=>{(v=e?.isIntersecting??!0)&&!_&&(_=requestAnimationFrame(b)),!v&&_&&(cancelAnimationFrame(_),_=0)});return x.observe(e),S.observe(e),y(),_=requestAnimationFrame(b),()=>{_&&cancelAnimationFrame(_),x.disconnect(),S.disconnect(),a.deleteBuffer(f),a.deleteShader(o),a.deleteShader(s),a.deleteProgram(d)}},[]);let d=u.current;return a.jsx(`div`,{ref:n,className:`threeui-background stream-convergence${e?` ${e}`:``}`,children:a.jsx(`canvas`,{ref:l,style:{opacity:d.opacity,filter:`hue-rotate(${d.hue}deg) saturate(${d.saturation}) brightness(${d.brightness})`,transform:`scale(${d.scale})`}})})}function u(){return a.jsxs(`div`,{className:`relative isolate h-full w-full`,children:[a.jsx(l,{speed:.5,fidelity:.35,saturation:0,brightness:.9,className:`h-full w-full`}),a.jsx(`div`,{className:`absolute inset-0 bg-[linear-gradient(115deg,var(--color-corrente),#1d8f86_45%,var(--color-cobre))] mix-blend-color`})]})}export{u as default};