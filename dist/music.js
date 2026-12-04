'use strict';

function createWorkoutMusic(enabled, getPosition, report) {
  const tracks = ['voltaic', 'enter-the-party'];
  const clipSeconds = 30;
  let first = 0, cycles = 0, source;
  let previousFirst;
  const storageKey = 'tabata-studio.first-music-track';
  let context, output, loading;
  let generation = 0, quiet = false;

  function shuffle(count) {
    cycles = count;
    try { previousFirst = localStorage.getItem(storageKey) || previousFirst; } catch {}
    const previous = tracks.indexOf(previousFirst);
    first = previous < 0 ? Math.floor(Math.random() * tracks.length) : (previous + 1) % tracks.length;
  }

  function titleAt(seconds) {
    return ['Voltaic', 'Enter the Party'][(first + Math.floor(seconds / clipSeconds)) % tracks.length];
  }

  function stop() {
    generation++;
    if (source) {
      source.stop();
      source.disconnect();
      source = null;
    }
  }

  function duck(value) {
    quiet = value;
    if (output) output.gain.setTargetAtTime(value ? 0.18 : 0.65, context.currentTime, 0.06);
  }

  async function sync() {
    stop();
    if (!enabled.checked) return;
    const version = generation;
    try {
      if (!context) {
        try {
          if (navigator.audioSession) navigator.audioSession.type = 'playback';
        } catch { /* The browser may manage its own audio session. */ }
        context = new AudioContext();
        output = context.createGain();
        output.connect(context.destination);
        duck(quiet);
      }
      if (!loading) {
        loading = Promise.all(tracks.map(async track => {
          const response = await fetch('audio/music/' + track + '.mp3');
          if (!response.ok) throw Error('Music unavailable');
          return context.decodeAudioData(await response.arrayBuffer());
        })).then(buffers => {
          const frames = context.sampleRate * clipSeconds;
          const channels = Math.max(...buffers.map(buffer => buffer.numberOfChannels));
          const mix = context.createBuffer(channels, frames * buffers.length, context.sampleRate);
          buffers.forEach((buffer, index) => {
            for (let channel = 0; channel < channels; channel++) {
              const samples = buffer.getChannelData(Math.min(channel, buffer.numberOfChannels - 1));
              mix.copyToChannel(samples.subarray(0, frames), channel, index * frames);
            }
          });
          return mix;
        }).catch(error => {
          loading = null;
          throw error;
        });
      }
      const [mix] = await Promise.all([loading, context.resume()]);
      if (version !== generation) return;
      const position = getPosition();
      if (position === null) return;
      const remaining = cycles * clipSeconds - position;
      if (remaining <= 0) return;
      source = context.createBufferSource();
      source.buffer = mix;
      source.loop = true;
      source.connect(output);
      source.start(0, (first * clipSeconds + position) % mix.duration, remaining);
      if (previousFirst !== tracks[first]) {
        previousFirst = tracks[first];
        try { localStorage.setItem(storageKey, previousFirst); } catch {}
      }
    } catch {
      if (version === generation) { stop(); report(); }
    }
  }

  return { sync, stop, duck, shuffle, titleAt };
}
