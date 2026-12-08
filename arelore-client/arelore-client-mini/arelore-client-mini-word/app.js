const { BOOKS, DEFAULT_BOOK_ID } = require('./utils/mock');
const storage = require('./utils/storage');
const preference = require('./utils/preference');
const share = require('./utils/share');
const innerAudio = require('./utils/innerAudio');

App({
  onLaunch() {
    const bookId = storage.getBookId();
    const valid = BOOKS.some((item) => item.id === bookId);
    if (!valid) {
      storage.setBookId(DEFAULT_BOOK_ID);
    }

    // 正式版：打开转发 / 朋友圈（否则右上角菜单一直灰）
    share.enableShareMenus();

    // 手机端无「恢复声音」菜单项；启动即强制外放，避免 iOS 静音键导致全哑
    innerAudio.configureInnerAudioOptions();

    // 登录态下预同步背词偏好，学习页/设置页可直接读本地
    preference.syncPreference().catch(() => {});
  },

  onShow() {
    share.enableShareMenus();
    // 从后台回前台时微信可能重置音频策略，再设一次
    innerAudio.configureInnerAudioOptions();
  }
});
