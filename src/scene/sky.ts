import { MirroredRepeatWrapping, Texture, TextureLoader } from 'three';

/** Distant scenery only. The two matching horizons share a bearing as the
 * camera moves between the garden and a closer view of a house. */
export function coast() {
  const loader = new TextureLoader();
  const dayMap = { value: null as Texture | null };
  const nightMap = { value: null as Texture | null };
  const ready = loader.loadAsync('/scene/coast.webp').then((day) => {
    day.wrapS = MirroredRepeatWrapping;
    dayMap.value = day;
  });

  // A visitor exploring in daylight never needs the second panorama.
  let dusk: Promise<void> | undefined;
  function loadDusk() {
    return (dusk ??= loader
      .loadAsync('/scene/dusk.webp')
      .then((night) => {
        night.wrapS = MirroredRepeatWrapping;
        nightMap.value = night;
      })
      .catch(() => {
        // Keep the tour usable with a tinted daytime sky if the request fails.
        dusk = undefined;
      }));
  }
  return { dayMap, nightMap, ready, loadDusk };
}

export const horizon = `
  uniform sampler2D dayMap, nightMap;
  uniform float azimuth, aspect, line;
  uniform bool hasDusk;
  vec3 panorama(vec2 p) {
    vec3 day = texture2D(dayMap,p).rgb;
    vec3 night = hasDusk ? texture2D(nightMap,p).rgb : day * vec3(.18,.25,.46);
    return mix(day,night,dusk);
  }
  vec3 shore(vec2 uv) {
    vec2 p = vec2(.5 + (uv.x-.5)*min(.87,aspect*.54) + azimuth*.6366198,
                  .424 + (uv.y-line)*2.35);
    vec3 photo = panorama(p);
    vec3 dunes = mix(vec3(.64,.68,.384),vec3(.145,.154,.208),dusk);
    float coast = smoothstep(.09,.82,cos(azimuth + (uv.x-.5)*aspect*.53));
    // The inland view looks across fields beyond the windbreak.
    float hill = .42 + sin(p.x*19.)*.027 + sin(p.x*36.)*.017;
    vec3 field = mix(dunes, .62*dunes, smoothstep(.12,.39,p.y));
    vec2 clearSky = vec2(p.x,.435 + max(0.,p.y-hill));
    vec3 sky = panorama(clearSky);
    vec3 inland = mix(field,sky,smoothstep(hill-.035,hill+.01,p.y));
    return mix(inland,mix(dunes,photo,smoothstep(-.08,.065,p.y)),coast);
  }
`;
