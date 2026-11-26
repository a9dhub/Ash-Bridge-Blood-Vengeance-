// VOICES for Ash Bridge: Ledger of Blood.
// Every spoken line has an id (see art/VOICE_SCRIPT.md). If game/voices/<id>.mp3 exists and its id is listed in VOICE_FILES,
// that recording plays. Otherwise the line is read by the device's built-in text-to-speech, using the settings below.
//   g: 'm' / 'f' voice;  pitch 0..2 (1 = normal);  rate 0.5..2 (1 = normal);  lang: preferred accent ('en-GB', 'en-US')
// Voices are switched off for now. Set this to true to bring back narration and character voices.
window.VOICES_ON = false;
window.VOICE_CAST = {
  NARRATOR: { g: 'm', pitch: 0.8, rate: 0.9, lang: 'en-US' },
  ASH:      { g: 'm', pitch: 0.7, rate: 0.93, lang: 'en-US' },
  DANNY:    { g: 'm', pitch: 1.08, rate: 1.08, lang: 'en-US' },
  SARAH:    { g: 'f', pitch: 1.0, rate: 0.98, lang: 'en-US' },
  MAYA:     { g: 'f', pitch: 1.6, rate: 1.05, lang: 'en-US' },
  VANE:     { g: 'm', pitch: 0.82, rate: 0.86, lang: 'en-GB' },
  KANE:     { g: 'm', pitch: 0.62, rate: 1.0, lang: 'en-US' },
  BRUTUS:   { g: 'm', pitch: 0.35, rate: 0.8 },
  SILAS:    { g: 'm', pitch: 0.55, rate: 0.9, lang: 'en-GB' },
  MARLOWE:  { g: 'm', pitch: 0.6, rate: 0.88 },
  ROOK:     { g: 'm', pitch: 0.95, rate: 0.95 },
  WREN:     { g: 'f', pitch: 0.85, rate: 1.05 },
  PIKE:     { g: 'm', pitch: 0.9, rate: 1.1 },
  POLICE:   { g: 'm', pitch: 1.0, rate: 1.15 },
  THUG:     { g: 'm', pitch: 0.75, rate: 1.05 },
};
// other names a speaker goes by in the dialogue
window.VOICE_ALIAS = { OSWIN: 'PIKE', VOICE: 'THUG', GOON: 'THUG', MERC: 'THUG', GUARD: 'THUG', HITTER: 'THUG' };
// ids of the recordings that exist in game/voices/ (add each one as you drop its .mp3 in)
window.VOICE_FILES = [];
