// Convert RGB to grayscale in place while preserving each pixel's opacity.
export function grayscalePixels(pixels:Uint8ClampedArray) {
  for(let i=0;i<pixels.length;i+=4){
    const gray=Math.round(0.2126*pixels[i]+0.7152*pixels[i+1]+0.0722*pixels[i+2]);
    pixels[i]=gray;
    pixels[i+1]=gray;
    pixels[i+2]=gray;
  }
  return pixels;
}
