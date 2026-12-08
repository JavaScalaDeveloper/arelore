const { postWithAuth, shortErrorMessage } = require('../../utils/request');
const { getApiBaseUrl, getActiveEnv } = require('../../utils/config');
const storage = require('../../utils/storage');
const preference = require('../../utils/preference');
const share = require('../../utils/share');
const { GUEST_TRIAL_CARDS } = require('../../utils/mock');

/** 游客首页：功能亮点（审核可先体验，不强制登录） */
const GUEST_FEATURES = [
  {
    id: 'see',
    tag: '看词',
    title: '看词识意',
    desc: '看单词、释义与例句，快速建立记忆'
  },
  {
    id: 'listen',
    tag: '听词',
    title: '听词摸鱼',
    desc: '听发音再拼读字母，适合碎片时间'
  },
  {
    id: 'dictation',
    tag: '听写',
    title: '听写练习',
    desc: '听音点字母拼写，巩固拼写准确度'
  },
  {
    id: 'plan',
    tag: '计划',
    title: '词书与计划',
    desc: '选词书、定每日新学量，登录后云端同步'
  }
];

function mapGuestPreviewWords() {
  return (GUEST_TRIAL_CARDS || []).slice(0, 3).map((item) => ({
    word: item.word,
    phonetic: item.phonetic || '',
    meaning: item.meaning || ''
  }));
}

function mapCurrent(current) {
  if (!current || !current.bookCode) {
    return null;
  }
  const wordCount = current.wordCount || 0;
  const learnedCount = current.learnedCount || 0;
  return {
    code: current.bookCode,
    name: current.bookName || current.bookCode,
    learnTodo: current.learnTodo || 0,
    learnDone: current.learnDone || 0,
    reviewTodo: current.reviewTodo || 0,
    reviewDone: current.reviewDone || 0,
    wordCount,
    learnedCount,
    planDays: current.planDays || 0,
    remainingDays: current.remainingDays != null ? current.remainingDays : 0,
    progressPercent: current.progressPercent != null
      ? current.progressPercent
      : (wordCount <= 0 ? 0 : Math.min(100, Math.round((learnedCount * 100) / wordCount)))
  };
}

Page({
  data: {
    // loading | guest | noBook | networkError | ready
    status: 'loading',
    book: null,
    guestBook: null,
    guestFeatures: GUEST_FEATURES,
    guestPreviewWords: mapGuestPreviewWords(),
    studyModeLabel: preference.modeLabel(storage.STUDY_MODE_SEE_MEANING),
    isListenMode: false,
    networkErrorMessage: '',
    apiBaseUrl: '',
    apiEnv: ''
  },

  onShow() {
    share.enableShareMenus();
    this.refreshPreferenceChip();
    this.refreshHome();
  },

  onShareAppMessage() {
    return share.shareAppMessage();
  },

  onShareTimeline() {
    return share.shareTimeline();
  },

  refreshPreferenceChip() {
    const local = storage.getPreference();
    this.setData({
      studyModeLabel: preference.modeLabel(local.studyMode),
      isListenMode: local.studyMode === storage.STUDY_MODE_LISTEN_SPELL
    });
    preference.syncPreference().then((pref) => {
      this.setData({
        studyModeLabel: preference.modeLabel(pref.studyMode),
        isListenMode: pref.studyMode === storage.STUDY_MODE_LISTEN_SPELL
      });
    }).catch(() => {});
  },

  /** 游客首页：可浏览词书，不强制登录 */
  showGuestHome() {
    const guestBook = storage.getGuestBook();
    this.setData({
      status: 'guest',
      book: null,
      guestBook,
      networkErrorMessage: ''
    });
  },

  refreshHome() {
    const token = storage.getToken();
    if (!token) {
      this.showGuestHome();
      return;
    }

    this.setData({
      status: 'loading',
      networkErrorMessage: '',
      apiBaseUrl: getApiBaseUrl(),
      apiEnv: getActiveEnv()
    });
    postWithAuth('/user/word/book/current', {})
      .then((res) => {
        if (res.code === 401) {
          storage.clearSession();
          this.showGuestHome();
          return;
        }
        if (res.code === -1001 || res.isNetworkError) {
          this.setData({
            status: 'networkError',
            book: null,
            networkErrorMessage: res.message || '网络不通',
            apiBaseUrl: getApiBaseUrl(),
            apiEnv: getActiveEnv()
          });
          return;
        }
        if (res.code !== 200) {
          wx.showToast({ title: res.message || '加载失败', icon: 'none' });
          this.setData({ status: 'noBook', book: null, guestBook: null });
          return;
        }
        const book = mapCurrent(res.data);
        if (!book) {
          // 已登录但未选词书：仍可进词书列表
          this.setData({
            status: 'noBook',
            book: null,
            guestBook: storage.getGuestBook()
          });
          return;
        }
        storage.setBookId(book.code);
        storage.clearGuestBook();
        this.setData({ status: 'ready', book, guestBook: null });
      })
      .catch((err) => {
        this.setData({
          status: 'networkError',
          book: null,
          networkErrorMessage: shortErrorMessage(err, '网络不通，请稍后重试'),
          apiBaseUrl: getApiBaseUrl(),
          apiEnv: getActiveEnv()
        });
      });
  },

  onRetryHome() {
    this.refreshHome();
  },

  onLogin() {
    wx.navigateTo({ url: '/pages/login/index' });
  },

  onTapBook() {
    wx.navigateTo({ url: '/pages/books/index' });
  },

  /** 游客试背：本地样例词，不强制登录 */
  onStartGuestTrial() {
    wx.navigateTo({ url: '/pages/study/index' });
  },

  /** 功能卡片：听词/听写先打开设置切模式，其余进试背或词书 */
  onTapGuestFeature(e) {
    const id = e.currentTarget.dataset.id;
    if (id === 'plan') {
      this.onTapBook();
      return;
    }
    if (id === 'listen') {
      storage.setPreference({ studyMode: storage.STUDY_MODE_LISTEN_SPELL });
      this.refreshPreferenceChip();
      this.onStartGuestTrial();
      return;
    }
    if (id === 'dictation') {
      storage.setPreference({ studyMode: storage.STUDY_MODE_DICTATION });
      this.refreshPreferenceChip();
      this.onStartGuestTrial();
      return;
    }
    storage.setPreference({ studyMode: storage.STUDY_MODE_SEE_MEANING });
    this.refreshPreferenceChip();
    this.onStartGuestTrial();
  },

  onStartStudy() {
    if (!storage.getToken()) {
      this.onStartGuestTrial();
      return;
    }
    if (this.data.status !== 'ready' || !this.data.book) {
      wx.showToast({ title: '请先选择单词本', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/study/index' });
  },

  onOpenSettings() {
    wx.navigateTo({ url: '/pages/settings/index' });
  },

});
