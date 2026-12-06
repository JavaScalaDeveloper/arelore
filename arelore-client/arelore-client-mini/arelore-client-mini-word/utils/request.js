const { getApiBaseUrl, getPrdFallbackApiBaseUrl } = require('./config');

/** 本会话内：HTTPS 失败后 HTTP 兜底一旦成功，后续请求优先走兜底，避免每次先打挂 HTTPS */
let stickyBaseUrl = '';

/** HTTPS 探测超时（短）：连不上/握手卡住时尽快落到 HTTP 兜底 */
const PRIMARY_PROBE_TIMEOUT_MS = 4000;
/** 正式请求超时 */
const REQUEST_TIMEOUT_MS = 20000;

function isNetworkFail(err) {
  if (!err) {
    return true;
  }
  const msg = String(err.errMsg || err.message || '');
  return /fail|timeout|TIMED_OUT|CONNECTION|ERR_|network|中断|拒绝|unreachable|CONNECTION_REFUSED/i.test(msg)
    || !msg;
}

function networkError(requestUrl, err) {
  const short = '网络不通，请检查后端是否启动、手机/模拟器网络，以及接口域名是否正确';
  return {
    code: -1001,
    message: short,
    isNetworkError: true,
    errMsg: `${short}\n${requestUrl}`,
    requestUrl,
    raw: err || null
  };
}

function rawPost(requestUrl, data, token, timeoutMs) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: requestUrl,
      method: 'POST',
      data: data || {},
      timeout: timeoutMs != null ? timeoutMs : REQUEST_TIMEOUT_MS,
      header: {
        'content-type': 'application/json',
        Authorization: token
      },
      success(res) {
        if (res.statusCode >= 400) {
          reject(networkError(requestUrl, {
            errMsg: `HTTP ${res.statusCode}`,
            statusCode: res.statusCode
          }));
          return;
        }
        resolve(res.data || { code: -1, message: '请求失败', data: null });
      },
      fail(err) {
        reject(networkError(requestUrl, err));
      }
    });
  });
}

/**
 * POST：优先当前配置基址；若为生产 HTTPS 且网络失败/超时，自动用
 * http://www.arelore.com:8081/api 再试一次。
 *
 * 说明：SystemError timeout / ERR_CONNECTION_REFUSED 常见于 HTTPS（443）未配好或未监听；
 * 后续把 HTTP 升级到 HTTPS 后，探测成功即会一直走 HTTPS，不再落到兜底。
 */
function post(path, data) {
  const token = wx.getStorageSync('token') || '';
  const configuredBase = getApiBaseUrl();
  const fallbackBase = getPrdFallbackApiBaseUrl(configuredBase);
  const primaryBase = stickyBaseUrl || configuredBase;
  const primaryUrl = `${primaryBase}${path}`;
  // 还要尝试 HTTPS→HTTP 时，主请求用短超时，避免卡 20s 才兜底
  const willProbeFallback = !!(fallbackBase && fallbackBase !== primaryBase && !stickyBaseUrl);
  const primaryTimeout = willProbeFallback ? PRIMARY_PROBE_TIMEOUT_MS : REQUEST_TIMEOUT_MS;

  return rawPost(primaryUrl, data, token, primaryTimeout).catch((err) => {
    if (!err || !err.isNetworkError) {
      return Promise.reject(err);
    }
    if (!fallbackBase || fallbackBase === primaryBase) {
      return Promise.reject(err);
    }
    const fallbackUrl = `${fallbackBase}${path}`;
    return rawPost(fallbackUrl, data, token, REQUEST_TIMEOUT_MS).then((resp) => {
      stickyBaseUrl = fallbackBase;
      return resp;
    }).catch((fallbackErr) => {
      const merged = networkError(
        `${primaryUrl} → ${fallbackUrl}`,
        (fallbackErr && fallbackErr.raw) || fallbackErr || err
      );
      merged.message = err.message || merged.message;
      return Promise.reject(merged);
    });
  });
}

function postWithAuth(path, data) {
  const token = wx.getStorageSync('token') || '';
  if (!token) {
    return Promise.resolve({ code: 401, message: '未登录或登录已过期', data: null });
  }
  return post(path, data);
}

/** 给页面展示用的短文案（避免 toast/空白页被超长 errMsg 搞坏） */
function shortErrorMessage(err, fallback) {
  if (err && err.isNetworkError && err.message) {
    return err.message;
  }
  if (err && err.message) {
    return String(err.message);
  }
  if (err && err.errMsg) {
    const raw = String(err.errMsg);
    return raw.split('\n')[0] || fallback || '请求失败';
  }
  return fallback || '请求失败';
}

/** 测试用：清空会话内 sticky 兜底 */
function clearStickyApiBaseUrl() {
  stickyBaseUrl = '';
}

module.exports = {
  post,
  postWithAuth,
  isNetworkFail,
  networkError,
  shortErrorMessage,
  clearStickyApiBaseUrl
};
