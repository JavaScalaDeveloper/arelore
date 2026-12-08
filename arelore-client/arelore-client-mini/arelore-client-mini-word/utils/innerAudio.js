/**
 * InnerAudio 统一入口。
 *
 * 电脑端「…」菜单里的静音/恢复声音是微信客户端能力，手机端没有同款入口。
 * 手机无声常见原因：iOS 静音拨片、InnerAudio 未强制外放、选项只在启动时设一次后失效。
 * 这里统一：启动/回前台反复 setInnerAudioOption，并用 WebAudio 实现创建实例。
 */

const storage = require('./storage');

function clampVolume(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) {
    return 1;
  }
  return Math.max(0, Math.min(1, v));
}

/**
 * 强制外放：忽略 iOS 静音键，走扬声器。
 * 可在 onLaunch / onShow / 每次建 InnerAudio 前调用。
 */
function configureInnerAudioOptions() {
  if (typeof wx === 'undefined' || !wx.setInnerAudioOption) {
    return;
  }
  try {
    wx.setInnerAudioOption({
      mixWithOther: true,
      obeyMuteSwitch: false,
      speakerOn: true,
      success() {},
      fail() {
        // 低版本基础库可能不认 speakerOn，再退一步只关静音键
        try {
          wx.setInnerAudioOption({
            obeyMuteSwitch: false,
            mixWithOther: true
          });
        } catch (e) {}
      }
    });
  } catch (e) {
    try {
      wx.setInnerAudioOption({ obeyMuteSwitch: false });
    } catch (err) {}
  }
}

function applyVolume(audio, volumePercent) {
  if (!audio) {
    return;
  }
  const pct = volumePercent != null
    ? volumePercent
    : (storage.getPreference().playbackVolume);
  const vol = clampVolume(Number(pct) / 100);
  try {
    audio.volume = vol;
  } catch (e) {}
}

/**
 * 创建用于听词/试听的 InnerAudioContext。
 * useWebAudioImplement：iOS 上更稳，且通常不受静音拨片影响。
 */
function createInnerAudio() {
  configureInnerAudioOptions();
  let audio = null;
  try {
    audio = wx.createInnerAudioContext({ useWebAudioImplement: true });
  } catch (e) {
    audio = wx.createInnerAudioContext();
  }
  if (!audio) {
    return null;
  }
  try {
    audio.obeyMuteSwitch = false;
  } catch (e) {}
  applyVolume(audio);
  return audio;
}

module.exports = {
  configureInnerAudioOptions,
  createInnerAudio,
  applyVolume
};
