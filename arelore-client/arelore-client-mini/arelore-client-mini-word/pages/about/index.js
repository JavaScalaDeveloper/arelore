const share = require('../../utils/share');
const { getAboutInfo } = require('../../utils/about');
const { getActiveEnv } = require('../../utils/config');

Page({
  data: {
    appName: '',
    tagline: '',
    intro: '',
    appBuild: '',
    envLabel: '',
    onlineVersion: '',
    apiEnv: ''
  },

  onLoad() {
    this.refreshAbout();
  },

  onShow() {
    share.enableShareMenus();
    this.refreshAbout();
  },

  onShareAppMessage() {
    return share.shareAppMessage();
  },

  onShareTimeline() {
    return share.shareTimeline();
  },

  refreshAbout() {
    const info = getAboutInfo();
    this.setData({
      appName: info.appName,
      tagline: info.tagline,
      intro: info.intro,
      appBuild: info.appBuild,
      envLabel: info.envLabel,
      onlineVersion: info.onlineVersion,
      apiEnv: getActiveEnv()
    });
  }
});
