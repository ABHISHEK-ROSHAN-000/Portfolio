
        uniform sampler2D tDiffuse;
        uniform vec2 uResolution;
        uniform float uAsciiPixelSize;
        uniform sampler2D uAsciiTexture;
        uniform vec2 uCharCount;
        uniform float uAsciiContrast;
        uniform float uAsciiBrightness;
        uniform float uAsciiMin;
        uniform float uAsciiMax;

        varying vec2 vUv;

        void main() {
          vec2 normalizedPixelSize = uAsciiPixelSize / uResolution;
          vec2 uvPixel = normalizedPixelSize * floor(vUv / normalizedPixelSize);
          vec4 texColor = texture2D(tDiffuse, uvPixel);

          float luma = dot(vec3(0.2126, 0.7152, 0.0722), texColor.rgb);

          // Remap luminance to use full range between min and max
          luma = (luma - uAsciiMin) / (uAsciiMax - uAsciiMin);
          luma = clamp(luma, 0.0, 1.0);

          luma = luma + uAsciiBrightness;
          luma = (luma - 0.5) * uAsciiContrast + 0.5;
          luma = clamp(luma, 0.0, 1.0);

          vec2 cellUV = fract(vUv / normalizedPixelSize);

          float charIndex = clamp(
            floor(luma * (uCharCount.x - 1.0)),
            0.0,
            uCharCount.x - 1.0
          );

          vec2 asciiUV = vec2(
            (charIndex + cellUV.x) / uCharCount.x,
            cellUV.y
          );

          float character = texture2D(uAsciiTexture, asciiUV).r;

          vec3 finalColor = character * vec3(1.0) * (luma + 0.9);
          float alpha = texColor.a * character;

          gl_FragColor = vec4(finalColor, alpha);
        }
      