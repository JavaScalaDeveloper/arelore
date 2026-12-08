/** 右上角「转发 / 朋友圈 / 复制链接」依赖页面实现分享回调 */

const SHARE_TITLE = '墨鱼背词 - 背单词也能摸鱼';
const SHARE_PATH = '/pages/words/index';

function shareAppMessage() {
  return {
    title: SHARE_TITLE,
    path: SHARE_PATH
  };
}

function shareTimeline() {
  return {
    title: SHARE_TITLE,
    query: ''
  };
}

/** 打开转发与朋友圈菜单（正式版未调时按钮会一直灰） */
function enableShareMenus() {
  try {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  } catch (e) {
    try {
      wx.showShareMenu({ withShareTicket: true });
    } catch (err) {}
  }
}

module.exports = {
  SHARE_TITLE,
  SHARE_PATH,
  shareAppMessage,
  shareTimeline,
  enableShareMenus
};
