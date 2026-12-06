import axios from 'axios';
import { resolveApiBaseUrl } from './apiBaseUrl';
import { clearAuthSession, getAuthToken } from './authSession';

// 创建 axios 实例
const request = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 30000, // 请求超时时间，从10秒增加到30秒
});

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('请求错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    const res = response.data;
    
    // 如果返回的状态码不是 200，说明接口有错误
    if (res.code !== 200) {
      console.error('接口错误:', res.message);
      
      // 如果是未授权，跳转到登录页
      if (res.code === 401 || res.code === 2001) {
        clearAuthSession();
        window.location.href = '/login';
      }
      
      return Promise.reject(new Error(res.message || '请求失败'));
    }
    
    return res;
  },
  (error) => {
    console.error('网络错误:', error);
    
    if (error.response) {
      // 服务器返回错误响应
      const { status, data } = error.response;
      
      if (status === 401) {
        clearAuthSession();
        window.location.href = '/login';
      }
      
      return Promise.reject(data || error);
    } else if (error.request) {
      // 请求已发送但没有收到响应
      console.error('未收到响应，请检查网络连接');
    }
    
    return Promise.reject(error);
  }
);

export default request;
