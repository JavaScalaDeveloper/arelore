/**
 * 关于墨鱼背词：介绍文案 + 构建号。
 * 每次发体验版/正式版若需用户核对是否拉到新包，请递增 APP_BUILD。
 */

const APP_NAME = '墨鱼背词';
/** 本地构建号（与微信后台「线上版本号」独立；发版含音频修复时已递增） */
const APP_BUILD = '1.0.3';

const APP_TAGLINE = '背单词也能摸鱼';

const APP_INTRO = [
  '墨鱼背词是一款轻量背单词小程序，支持看词识意、听词摸鱼、听写等多种模式。',
  '可先游客试背与调设置；登录后同步学习进度与背词偏好。',
  '发音支持单词连读、字母拼读与释义朗读；音量可在设置页本机调节。'
].join('\n');

const ENV_LABEL = {
  develop: '开发版',
  trial: '体验版',
  release: '正式版'
};

function getAccountRuntime() {
  let envVersion = '';
  let onlineVersion = '';
  try {
    const info = wx.getAccountInfoSync && wx.getAccountInfoSync();
    const mini = info && info.miniProgram;
    if (mini) {
      envVersion = String(mini.envVersion || '');
      onlineVersion = String(mini.version || '');
    }
  } catch (e) {}
  return {
    envVersion,
    envLabel: ENV_LABEL[envVersion] || (envVersion || '未知'),
    onlineVersion: onlineVersion || (envVersion === 'release' ? '未知' : '（开发/体验版无线上号）')
  };
}

function getAboutInfo() {
  const runtime = getAccountRuntime();
  return {
    appName: APP_NAME,
    tagline: APP_TAGLINE,
    intro: APP_INTRO,
    appBuild: APP_BUILD,
    envLabel: runtime.envLabel,
    onlineVersion: runtime.onlineVersion
  };
}

module.exports = {
  APP_NAME,
  APP_BUILD,
  APP_TAGLINE,
  APP_INTRO,
  getAboutInfo
};
