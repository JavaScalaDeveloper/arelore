/**
 * 与 mini-cert / user 服务环境约定对齐：
 *   dev/pre → http://localhost:8081/api（本机联调，须 bash start.sh）
 *   test    → http://test.arelore.com:8281/api（测试机，开发者工具可关域名校验）
 *   prd     → https://www.arelore.com/api（正式/体验；Nginx HTTPS 反代到本机 8081）
 *   prd 兜底 → http://www.arelore.com:8081/api（仅开发者工具可关域名校验时生效）
 *
 * 解析优先级（高 → 低）：
 *   1. Storage miniApiBaseUrl（完整地址）
 *   2. Storage miniApiEnv（prd|pre|test|dev）
 *   3. utils/env.local.js（由 ./start.sh [env] 生成）
 *   4. 默认 prd
 */
const API_BY_ENV = {
  prd: 'https://www.arelore.com/api',
  pre: 'http://localhost:8081/api',
  test: 'http://test.arelore.com:8281/api',
  dev: 'http://localhost:8081/api'
};

/** HTTPS 失败时的 HTTP 直连兜底（体验版/正式版通常不可用，仅开发调试） */
const PRD_FALLBACK_API = 'http://www.arelore.com:8081/api';

const DEFAULT_ENV = 'prd';

function loadFileEnv() {
  try {
    // start.sh 生成；不存在时 require 会抛错
    // eslint-disable-next-line import/no-unresolved, global-require
    return require('./env.local.js') || {};
  } catch (e) {
    return {};
  }
}

function normalizeBase(url) {
  return String(url || '').replace(/\/$/, '');
}

function getActiveEnv() {
  const storageEnv = String(wx.getStorageSync('miniApiEnv') || '').toLowerCase();
  if (storageEnv && API_BY_ENV[storageEnv]) {
    return storageEnv;
  }
  const file = loadFileEnv();
  const fileEnv = String(file.env || '').toLowerCase();
  if (fileEnv && API_BY_ENV[fileEnv]) {
    return fileEnv;
  }
  return DEFAULT_ENV;
}

function getApiBaseUrl() {
  const override = wx.getStorageSync('miniApiBaseUrl');
  if (override) {
    return normalizeBase(override);
  }
  const storageEnv = String(wx.getStorageSync('miniApiEnv') || '').toLowerCase();
  if (storageEnv && API_BY_ENV[storageEnv]) {
    return API_BY_ENV[storageEnv];
  }
  const file = loadFileEnv();
  if (file.apiBaseUrl) {
    return normalizeBase(file.apiBaseUrl);
  }
  const fileEnv = String(file.env || '').toLowerCase();
  if (fileEnv && API_BY_ENV[fileEnv]) {
    return API_BY_ENV[fileEnv];
  }
  return API_BY_ENV[DEFAULT_ENV];
}

/**
 * 生产 HTTPS 失败时的 HTTP 兜底。
 * 仅当当前基址是 www.arelore.com 的 HTTPS（无端口）时返回。
 */
function getPrdFallbackApiBaseUrl(primaryBaseUrl) {
  const primary = normalizeBase(primaryBaseUrl || getApiBaseUrl());
  const prdHttps = normalizeBase(API_BY_ENV.prd);
  if (primary === prdHttps || /^https:\/\/www\.arelore\.com(\/|$)/i.test(primary)) {
    return normalizeBase(PRD_FALLBACK_API);
  }
  return '';
}

module.exports = {
  getApiBaseUrl,
  getPrdFallbackApiBaseUrl,
  getActiveEnv,
  API_BY_ENV,
  PRD_FALLBACK_API,
  DEFAULT_ENV
};
