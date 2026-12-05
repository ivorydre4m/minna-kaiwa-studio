class Pcm16DownsampleProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.targetRate = (options.processorOptions && options.processorOptions.targetRate) || 16000;
    this.sourceRate = sampleRate;
    this.ratio = this.sourceRate / this.targetRate;
    this.buffer = [];
    this.chunkTargetSamples = 1600; // 100ms at 16kHz for crisp, low-latency streaming
    this.remainder = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;
    const channel = input[0];

    let rmsSum = 0;
    for (let i = 0; i < channel.length; i++) {
      rmsSum += channel[i] * channel[i];
    }
    const rms = Math.sqrt(rmsSum / channel.length);

    if (this.ratio <= 1) {
      for (let i = 0; i < channel.length; i++) {
        this.buffer.push(channel[i]);
      }
    } else {
      let idx = this.remainder;
      while (idx < channel.length) {
        const i0 = Math.floor(idx);
        const i1 = Math.min(i0 + 1, channel.length - 1);
        const frac = idx - i0;
        const sample = channel[i0] * (1 - frac) + channel[i1] * frac;
        this.buffer.push(sample);
        idx += this.ratio;
      }
      this.remainder = idx - channel.length;
    }

    if (this.buffer.length >= this.chunkTargetSamples) {
      const slice = this.buffer.splice(0, this.chunkTargetSamples);
      const pcm16 = new Int16Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        const s = Math.max(-1, Math.min(1, slice[i]));
        pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
      this.port.postMessage({ pcm16: pcm16.buffer, rms }, [pcm16.buffer]);
    }

    return true;
  }
}

registerProcessor('pcm16-downsample-processor', Pcm16DownsampleProcessor);
