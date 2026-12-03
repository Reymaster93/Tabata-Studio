'use strict';

function createWorkoutMusic(choice, enabled, getPosition, report) {
  let context, output, source, pending, loadedTrack, buffer;
  let generation = 0;
  let quiet = false;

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

  async function prepare() {
    if (!enabled.checked) return;
    if (!context) {
      try {
        if (navigator.audioSession) navigator.audioSession.type = 'playback';
      } catch { /* Some browsers manage the audio session automatically. */ }
      context = new AudioContext();
      output = context.createGain();
      output.connect(context.destination);
      duck(quiet);
    }
    const track = choice.value;
    if (loadedTrack !== track || !pending) {
      loadedTrack = track;
      buffer = null;
      pending = fetch('audio/music/' + track + '.mp3')
        .then(response => {
          if (!response.ok) throw Error('Music unavailable');
          return response.arrayBuffer();
        })
        .then(bytes => context.decodeAudioData(bytes))
        .then(decoded => { if (loadedTrack === track) buffer = decoded; })
        .catch(error => { if (loadedTrack === track) pending = null; throw error; });
    }
    await Promise.all([context.resume(), pending]);
  }

  async function sync() {
    stop();
    if (!enabled.checked) return;
    const version = generation;
    try {
      await prepare();
      if (version !== generation || !buffer) return;
      const position = getPosition();
      if (position === null) return;
      source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopEnd = 30;
      source.connect(output);
      source.start(0, position % 30);
    } catch {
      if (version === generation) report();
    }
  }

  return { sync, stop, duck };
}
