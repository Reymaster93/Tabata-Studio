'use strict';

function createTimerAudio(player, soundOption, voiceOption, status) {
  let playbackVersion = 0;
  let playingVoice = false;

  function stop() {
    playbackVersion++;
    playingVoice = false;
    player.pause();
  }

  async function play(kind = 'work', exercise) {
    stop();
    const version = playbackVersion;
    playingVoice = voiceOption.checked && Boolean(exercise);
    const signal = soundOption.checked;
    if (!playingVoice && !signal) return;

    const name = playingVoice && exercise.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const source = playingVoice
      ? `audio/voice/${name}${signal ? '-segnale' : ''}.mp3?v=7`
      : `audio/${kind}.wav`;
    try {
      // Reuse the media element that was started by a tap on iOS.
      if (player.getAttribute('src') === source) player.currentTime = 0;
      else player.src = source;
      await player.play();
      if (version === playbackVersion) status.textContent = '';
    } catch (error) {
      if (version !== playbackVersion) return;
      status.textContent = error.name === 'NotAllowedError'
        ? 'Tocca «Prova audio» per attivare la riproduzione.'
        : 'Audio non disponibile. Riprova con «Prova audio».';
    }
  }

  function stopVoice() {
    if (playingVoice) stop();
  }

  function stopSignal() {
    if (!playingVoice) stop();
  }

  return { play, stop, stopVoice, stopSignal };
}
