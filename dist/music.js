'use strict';

function createWorkoutMusic(enabled, getPosition, report) {
  const tracks = ['voltaic', 'enter-the-party'];
  const clipSeconds = 30;
  let playlist = [], sources = [];
  let context, output, loading;
  let generation = 0, quiet = false;

  function shuffle(count) {
    playlist = [];
    while (playlist.length < count) {
      const choices = tracks.filter(track => track !== playlist[playlist.length - 1]);
      playlist.push(choices[Math.floor(Math.random() * choices.length)]);
    }
  }

  function stop() {
    generation++;
    for (const source of sources) {
      source.stop();
      source.disconnect();
    }
    sources = [];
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
          return [track, await context.decodeAudioData(await response.arrayBuffer())];
        })).then(entries => new Map(entries)).catch(error => {
          loading = null;
          throw error;
        });
      }
      const [buffers] = await Promise.all([loading, context.resume()]);
      if (version !== generation) return;
      const position = getPosition();
      if (position === null) return;
      const now = context.currentTime;
      for (let i = Math.floor(position / clipSeconds); i < playlist.length; i++) {
        const delta = i * clipSeconds - position;
        const offset = Math.max(0, -delta);
        const source = context.createBufferSource();
        source.buffer = buffers.get(playlist[i]);
        source.connect(output);
        source.start(now + Math.max(0, delta), offset, clipSeconds - offset);
        sources.push(source);
      }
    } catch {
      if (version === generation) { stop(); report(); }
    }
  }

  return { sync, stop, duck, shuffle };
}
