uniform float uTime;
uniform float uDeltaTime;
uniform float uFlowFieldInfluence;
uniform float uFlowFieldStrength;
uniform float uFlowFieldFrequency;
uniform float uVisibility;

uniform vec3 uMouse;
uniform float uMouseRadius;
uniform float uMouseStrength;
uniform float uMouseSpeed;

uniform float uOrbiterEnabled;
uniform float uOrbiterRadius;
uniform float uOrbiterSpread;
uniform float uOrbiterSpeed;
uniform float uOrbiterVertical;
uniform float uOrbiterJitter;
uniform float uOrbiterBlend;
uniform vec3  uOrbiterCenter;

uniform sampler2D uBase;

vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
float permute(float x){return floor(mod(((x*34.0)+1.0)*x, 289.0));}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
float taylorInvSqrt(float r){return 1.79284291400159 - 0.85373472095314 * r;}

vec4 grad4(float j, vec4 ip){
  const vec4 ones = vec4(1.0, 1.0, 1.0, -1.0);
  vec4 p,s;

  p.xyz = floor( fract (vec3(j) * ip.xyz) * 7.0) * ip.z - 1.0;
  p.w = 1.5 - dot(abs(p.xyz), ones.xyz);
  s = vec4(lessThan(p, vec4(0.0)));
  p.xyz = p.xyz + (s.xyz*2.0 - 1.0) * s.www; 

  return p;
}

float simplexNoise4d(vec4 v){
  const vec2  C = vec2( 0.138196601125010504,  
                        0.309016994374947451); 

  vec4 i  = floor(v + dot(v, C.yyyy) );
  vec4 x0 = v -   i + dot(i, C.xxxx);

  vec4 i0;

  vec3 isX = step( x0.yzw, x0.xxx );
  vec3 isYZ = step( x0.zww, x0.yyz );

  i0.x = isX.x + isX.y + isX.z;
  i0.yzw = 1.0 - isX;

  i0.y += isYZ.x + isYZ.y;
  i0.zw += 1.0 - isYZ.xy;

  i0.z += isYZ.z;
  i0.w += 1.0 - isYZ.z;

  
  vec4 i3 = clamp( i0, 0.0, 1.0 );
  vec4 i2 = clamp( i0-1.0, 0.0, 1.0 );
  vec4 i1 = clamp( i0-2.0, 0.0, 1.0 );

  
  vec4 x1 = x0 - i1 + 1.0 * C.xxxx;
  vec4 x2 = x0 - i2 + 2.0 * C.xxxx;
  vec4 x3 = x0 - i3 + 3.0 * C.xxxx;
  vec4 x4 = x0 - 1.0 + 4.0 * C.xxxx;

  i = mod(i, 289.0); 
  float j0 = permute( permute( permute( permute(i.w) + i.z) + i.y) + i.x);
  vec4 j1 = permute( permute( permute( permute (
             i.w + vec4(i1.w, i2.w, i3.w, 1.0 ))
           + i.z + vec4(i1.z, i2.z, i3.z, 1.0 ))
           + i.y + vec4(i1.y, i2.y, i3.y, 1.0 ))
           + i.x + vec4(i1.x, i2.x, i3.x, 1.0 ));

  vec4 ip = vec4(1.0/294.0, 1.0/49.0, 1.0/7.0, 0.0) ;

  vec4 p0 = grad4(j0,   ip);
  vec4 p1 = grad4(j1.x, ip);
  vec4 p2 = grad4(j1.y, ip);
  vec4 p3 = grad4(j1.z, ip);
  vec4 p4 = grad4(j1.w, ip);

  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  p4 *= taylorInvSqrt(dot(p4,p4));

  vec3 m0 = max(0.6 - vec3(dot(x0,x0), dot(x1,x1), dot(x2,x2)), 0.0);
  vec2 m1 = max(0.6 - vec2(dot(x3,x3), dot(x4,x4)            ), 0.0);
  m0 = m0 * m0;
  m1 = m1 * m1;
  return 49.0 * ( dot(m0*m0, vec3( dot( p0, x0 ), dot( p1, x1 ), dot( p2, x2 )))
               + dot(m1*m1, vec2( dot( p3, x3 ), dot( p4, x4 ) ) ) ) ;

}
#define PI2 6.283185307179586

vec3 hash3(vec3 p) {
  p = fract(p * vec3(443.897, 441.423, 437.195));
  p += dot(p, p.yxz + 19.19);
  return fract((p.xxy + p.yxx) * p.zyx);
}

void main() {
  float time = uTime * 0.2;
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec4 particle = texture(uParticles, uv);
  vec4 base = texture(uBase, uv);

  bool isOrbiter = false;

  vec3 explodedPos = (hash3(base.xyz) - 0.5) * 6.0;
  vec3 targetPos = mix(explodedPos, base.xyz, 1.);

  float uRepelStrength = clamp(uMouseSpeed, 0.0, uMouseStrength);
  vec3 particlePos = particle.xyz;
  vec3 mousePos = uMouse;
  vec3 dir = normalize(particlePos - mousePos);
  float dist = distance(mousePos, particlePos);
  float repulsionForce = uRepelStrength / (dist * (dist + 1.0));
  vec3 repulsion = dir * repulsionForce * 2.0;
  particle.xyz += repulsion * uRepelStrength;

  if (isOrbiter) {
    vec3 h = hash3(base.xyz);

    vec2 rand2D = hash3(vec3(uv, 0.0)).xy * 2.0 - 1.0;
    vec3 fullscreenPos = vec3(
        rand2D.x * uOrbiterSpread,
        rand2D.y * uOrbiterSpread,
        (h.z - 0.5) * uOrbiterSpread
    );

    float radius = uOrbiterRadius + h.x * uOrbiterSpread;
    float speed  = uOrbiterSpeed  * (0.5 + h.y);
    float angle  = time * speed + h.z * PI2;

    vec3 orbit = vec3(
        cos(angle),
        sin(angle * 0.7) * uOrbiterVertical,
        sin(angle)
    ) * radius;

    vec3 jitter = vec3(
        simplexNoise4d(vec4(fullscreenPos + 0.0, time)),
        simplexNoise4d(vec4(fullscreenPos + 1.0, time)),
        simplexNoise4d(vec4(fullscreenPos + 2.0, time))
    ) * uOrbiterJitter;

    vec3 orbitTarget = fullscreenPos + orbit + jitter + uOrbiterCenter;

    particle.xyz = mix(particle.xyz, orbitTarget, uOrbiterBlend);
    particle.a = 0.0;
  } else {
    if (particle.a >= 1.0) {
      particle.a = mod(particle.a, 1.0);
      particle.xyz = base.xyz;
    } else {
      float strength = simplexNoise4d(vec4(base.xyz, time + 1.0));
      float influence = (uFlowFieldInfluence - 0.5) * (- 2.0);
      strength = smoothstep(influence, 1.0, strength);

      vec3 flowField = vec3(
        simplexNoise4d(vec4(particle.xyz * uFlowFieldFrequency + 0.0, time)),
        simplexNoise4d(vec4(particle.xyz * uFlowFieldFrequency + 1.0, time)),
        simplexNoise4d(vec4(particle.xyz * uFlowFieldFrequency + 2.0, time))
      );
      flowField = normalize(flowField);
      particle.xyz += flowField * uDeltaTime * strength * uFlowFieldStrength;

      vec3 toTarget = targetPos - particle.xyz;
      float springStrength = 2.0;
      float pullStrength = 0.1;
      particle.xyz += toTarget * springStrength * uDeltaTime;
      particle.xyz += toTarget * uDeltaTime * pullStrength;

      particle.a += uDeltaTime * 0.5;
    }
  }

  gl_FragColor = particle;
}