import {
  DepthTexture,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type PerspectiveCamera,
  type WebGLRenderer,
} from 'three';
import { coast, horizon } from './sky';
import { horizonLine, span, type Pose } from './camera';

/** A shallow depth of field for the miniature, with soft contact shading
 * from the same depth buffer. The garden is rendered only when the view changes. */
export function lens(renderer: WebGLRenderer, camera: PerspectiveCamera) {
  const target = new WebGLRenderTarget(1, 1, {
    colorSpace: SRGBColorSpace,
    depthTexture: new DepthTexture(1, 1),
    samples: Math.min(4, renderer.capabilities.maxSamples),
  });
  const scene = new Scene();
  const screen = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const sky = coast();
  const uniforms = {
    dayMap: sky.dayMap,
    nightMap: sky.nightMap,
    hasDusk: { value: false },
    azimuth: { value: 0 },
    aspect: { value: 1 },
    line: { value: 0.84 },
    picture: { value: target.texture },
    distanceMap: { value: target.depthTexture },
    pixel: { value: new Vector2() },
    focus: { value: 30 },
    target: { value: new Vector3() },
    pitch: { value: 0 },
    offset: { value: 0 },
    dusk: { value: 0 },
  };
  const pass = new ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main(){
        vUv = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D picture, distanceMap;
      uniform vec2 pixel;
      uniform vec3 target;
      uniform float focus, dusk, pitch, offset;
      ${horizon}
      float depth(vec2 uv) {
        float d = texture2D(distanceMap, uv).r;
        return ${(camera.near * camera.far).toFixed(1)} / (${camera.far.toFixed(1)} - d * ${(camera.far - camera.near).toFixed(1)});
      }
      float relief(float dz, float r) {
        return clamp(dz / r,-1.,1.)*(1.-smoothstep(r, r*4.,abs(dz)));
      }
      void main(){
        float d = depth(vUv);
        vec3 col = texture2D(picture,vUv).rgb;
        float relative = d - focus;
        float far = smoothstep(12.,24.,relative);
        float blur = smoothstep(7.,15.,-relative)*3.2 + far*1.26;
        vec2 unit = vec2(pixel.x/pixel.y,1.)/900.;
        if(blur > .05){
          vec3 blurred = col;
          vec2 direction = vec2(1.,.0);
          for (int i=1;i<13;i++){
            direction = mat2(-.737, -.676, .676, -.737)*direction;
            vec2 off = direction * unit * blur * sqrt(float(i)*.32);
            blurred += texture2D(picture,vUv + off).rgb;
          }
          col = blurred/13.;
        }
        float shade = 0.;
        if(abs(relative) < 12.){
          vec2 dir = vec2(.945,.327);
          for (int i=0; i<9; i++) {
            float r = .053 + float(i)*.045;
            vec2 off = unit * dir * (r * 1117. / d);
            float pos = depth(vUv + off);
            float neg = depth(vUv - off);
            shade += max(0.,relief(d-pos,r*1.47) + relief(d-neg,r*1.47));
            dir = mat2(-.737, -.676, .676, -.737)*dir;
          }
        }
        col *= 1. - min(.51,shade*.067);
        col = sRGBTransferOETF(vec4(col,1.)).rgb;
        // Cool the leaf shadows and keep the highlights honey coloured.
        float luma = dot(col, vec3(.26,.64,.1));
        col = mix(vec3(luma),col,1.07);
        col = (col-.5)*1.062+.494;
        col += vec3(.018,.042,.071)*max(0.,1.-luma*2.45);
        col += (1.-dusk)*vec3(.19,.111,.028) * pow(max(0.,1. - length((vUv-vec2(.04,.76))*vec2(1.16,1.9))), 2.);
        col += vec3(.009,.015,.089)*dusk;
        // Blend the edge of the ground into the landscape, preserving the
        // silhouettes of tree crowns against the horizon.
        if (d > 259.) col = shore(vUv);
        else {
          vec2 xy = vec2((vUv.x-.5 + offset)*aspect, vUv.y-.5)*${span.toFixed(6)}*d;
          float height = target.y + xy.y*cos(pitch) - relative*sin(pitch);
          float forward = target.z - relative*cos(pitch) - xy.y*sin(pitch);
          float radius = length(vec2(target.x + xy.x,forward));
          float foliage = smoothstep(.015,.135,height);
          float dissolve = max(smoothstep(15.,24.,relative),smoothstep(20.,29.,radius));
          if (dissolve>0.) col = mix(col,shore(vUv),dissolve*(1.-foliage));
        }
        float edge = dot(vUv - .5, vUv - .5);
        col *= 1. - smoothstep(.125,.54,edge)*.14;
        float grain = fract(52.982*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
        gl_FragColor=vec4(col + (grain-.5)*.022,1.);
      }`,
  });
  const plane = new Mesh(new PlaneGeometry(2, 2), pass);
  plane.frustumCulled = false;
  scene.add(plane);
  return {
    ready: sky.ready,
    loadDusk: sky.loadDusk,
    resize(w: number, h: number) {
      target.setSize(w, h);
      uniforms.pixel.value.set(1 / w, 1 / h);
    },
    draw(world: Scene, pose: Pose) {
      const { distance, night, pitch, yaw } = pose;
      uniforms.azimuth.value = yaw;
      uniforms.offset.value = pose.shift / (camera.view?.fullWidth || 1);
      uniforms.target.value.set(
        pose.x * Math.cos(yaw) - pose.z * Math.sin(yaw),
        pose.y,
        pose.x * Math.sin(yaw) + pose.z * Math.cos(yaw),
      );
      uniforms.pitch.value = pitch;
      uniforms.aspect.value = camera.aspect;
      uniforms.line.value = horizonLine(pose);
      uniforms.focus.value = distance;
      uniforms.dusk.value = night;
      uniforms.hasDusk.value = !!sky.nightMap.value;
      renderer.setRenderTarget(target);
      renderer.render(world, camera);
      renderer.setRenderTarget(null);
      renderer.render(scene, screen);
    },
    dispose() {
      target.dispose();
      sky.dayMap.value?.dispose();
      sky.nightMap.value?.dispose();
      plane.geometry.dispose();
      pass.dispose();
    },
  };
}
