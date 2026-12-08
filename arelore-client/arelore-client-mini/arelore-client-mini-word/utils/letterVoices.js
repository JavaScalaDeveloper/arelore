/**
 * 字母拼读音色包。
 * - jenny：打进小程序包（正式版不依赖外网也能拼读）
 * - guy/sonia/ryan：走 https://www.arelore.com/assets（需 downloadFile 合法域名）
 * 词性音频仍走远程同域资源。
 */

const LETTER_VOICE_RANDOM = 'random';

/** 与 web public/assets 对齐的正式资源根 */
const REMOTE_ASSET_BASE = 'https://www.arelore.com/assets';

/** 主包内置音色（控制图音合计 ≤200K） */
const BUNDLED_LETTER_PACK = 'jenny';

const LETTER_VOICES = [
  { id: 'jenny', label: 'Jenny·美女' },
  { id: 'guy', label: 'Guy·美男' },
  { id: 'sonia', label: 'Sonia·英女' },
  { id: 'ryan', label: 'Ryan·英男' }
];

const LETTER_VOICE_IDS = LETTER_VOICES.map((v) => v.id);

function isKnownLetterVoice(id) {
  return LETTER_VOICE_IDS.indexOf(id) >= 0;
}

function normalizeLetterVoice(raw) {
  const value = raw == null ? '' : String(raw).trim();
  if (!value || value === LETTER_VOICE_RANDOM) {
    return LETTER_VOICE_RANDOM;
  }
  return isKnownLetterVoice(value) ? value : LETTER_VOICE_RANDOM;
}

/** 解析本次拼读实际使用的音色包 id（random 则现场抽一个） */
function resolveLetterPackId(letterVoice) {
  const pref = normalizeLetterVoice(letterVoice);
  if (pref !== LETTER_VOICE_RANDOM && isKnownLetterVoice(pref)) {
    return pref;
  }
  if (!LETTER_VOICE_IDS.length) {
    return BUNDLED_LETTER_PACK;
  }
  return LETTER_VOICE_IDS[Math.floor(Math.random() * LETTER_VOICE_IDS.length)];
}

/**
 * InnerAudioContext.src
 * 内置包用本地路径；其余用同域 HTTPS（正式版请确保 downloadFile 含 www.arelore.com）
 */
function localLetterSrc(packId, ch) {
  const c = String(ch || '').toLowerCase();
  if (c < 'a' || c > 'z' || !isKnownLetterVoice(packId)) {
    return '';
  }
  if (packId === BUNDLED_LETTER_PACK) {
    return `/assets/letters/${packId}/${c}.mp3`;
  }
  return `${REMOTE_ASSET_BASE}/letters/${packId}/${c}.mp3`;
}

function letterVoiceLabel(id) {
  const pref = normalizeLetterVoice(id);
  if (pref === LETTER_VOICE_RANDOM) {
    return '随机';
  }
  const found = LETTER_VOICES.find((v) => v.id === pref);
  return found ? found.label : '随机';
}

module.exports = {
  LETTER_VOICE_RANDOM,
  LETTER_VOICES,
  LETTER_VOICE_IDS,
  REMOTE_ASSET_BASE,
  BUNDLED_LETTER_PACK,
  isKnownLetterVoice,
  normalizeLetterVoice,
  resolveLetterPackId,
  localLetterSrc,
  letterVoiceLabel
};
