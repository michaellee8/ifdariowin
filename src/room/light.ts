import * as T from "three";

// The fixed room is one Blender bake. UV0 addresses the compressed irradiance
// map, UV1 tags lamps and surface finishes, vertex alpha stores roughness.
export function apartmentMaterial(light: T.Texture, wear: T.Texture) {
  light.colorSpace = T.SRGBColorSpace;
  light.flipY = false;
  light.generateMipmaps = false;
  light.minFilter = T.LinearFilter;
  wear.wrapS = wear.wrapT = T.RepeatWrapping;
  return new T.ShaderMaterial({
    uniforms: {
      irradiance: { value: light },
      wear: { value: wear },
      daylight: { value: 1 },
      current: { value: 1 },
      screen: { value: 0 },
      patrol: { value: 0 },
      sweep: { value: 0 },
      siren: { value: 0 },
    },
    vertexShader: `
      attribute vec4 color;
      attribute vec2 uv1;
      varying vec4 paint;
      varying vec2 atlas;
      varying vec3 location;
      varying vec3 surfaceNormal;
      varying vec2 finish;
      void main(){
        location = position;
        surfaceNormal = normal;
        atlas = uv;
        finish = uv1 * 255.0;
        paint = vec4(pow(color.rgb,vec3(2.2)),color.a);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
      }`,
    fragmentShader: `
      uniform sampler2D irradiance;
      uniform sampler2D wear;
      uniform float daylight;
      uniform float current;
      uniform float screen;
      uniform float patrol;
      uniform float sweep;
      uniform float siren;
      varying vec4 paint;
      varying vec2 atlas;
      varying vec3 location;
      varying vec3 surfaceNormal;
      varying vec2 finish;
      void main(){
        vec3 n = normalize(surfaceNormal);
        vec3 p = location;
        vec3 v = normalize(cameraPosition-p);
        vec3 an = abs(n);
        vec2 st = an.z>.7 ? p.xy : (an.y>.7 ? p.xz : p.zy);
        vec3 grain = texture2D(wear,st*1.43).rgb;
        vec3 coarse = texture2D(wear,st*.42 + .17).rgb;
        float plaster = float(finish.y>.5 && finish.y<1.5);
        float wood = float(finish.y>1.5);
        float patina = (.54-grain.r)*(.53+plaster*.52) + (.44-coarse.r)*.65 +
            (.5-grain.g)*.93 + (.54-grain.b)*wood*3.1;
        float tarnish = smoothstep(.49,.9,patina+plaster*.08);
        vec3 base = mix(paint.rgb, vec3(.125,.054,.026),tarnish*.66);
        base *= clamp(1.-patina,.27,1.63);
        vec3 compressed = texture2D(irradiance,atlas).rgb;
        vec3 ambient = compressed*.5/max(1.-compressed,vec3(.045));
        float nearWindow = (1.-smoothstep(.38,1.7,abs(p.x))) * smoothstep(.12,.86,p.y);
        ambient *= 1.-(1.-daylight)*(.26+nearWindow*.55);
        vec3 reflection = reflect(-v,n);
        float gloss = (1.-paint.a)*(1.1-patina);
        float sheen = pow(max(dot(normalize(vec3(.12,1.72,-.12)-p),reflection),0.),10.);
        vec3 shine = vec3(.87,.41,.17)*nearWindow*sheen*gloss*daylight;
        shine += vec3(.085,.19,.27)*gloss*pow(1.-max(0.,dot(n,v)),3.);
        vec3 key = vec3(-.68,.36,.52)-p;
        float spill = .018*screen*(.45+.55*max(dot(n,normalize(key)),0.))/(.015+dot(key,key));
        vec3 color = base*(ambient+vec3(.006,.015,.024)) + shine;
        color += (base+.075)*vec3(.09,1.23,2.06)*spill;
        color += finish.x * paint.rgb;
        color *= current;
        float red = abs(p.x-sweep+.45*p.y);
        color += (base+.03)*patrol*vec3(.96,.057,.018)*(1.-smoothstep(0.,.55,red));
        color += (base+.045)*(vec3(2.,.086,.013)*max(0.,siren)+vec3(.023,.32,2.5)*max(0.,-siren));
        gl_FragColor = vec4(color/(vec3(1.)+color*.43),1.);
        #include <colorspace_fragment>
      }`,
  });
}
