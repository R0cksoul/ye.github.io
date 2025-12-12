# 前端文件说明

这些文件用于部署到 GitHub Pages。

## 文件列表

- `index.html` - 主页面
- `script.js` - 前端逻辑
- `styles.css` - 样式文件
- `config.js` - API 配置（**重要：部署前需要修改**）

## 部署前配置

### 1. 修改 API 地址

编辑 `config.js`，设置后端 API 地址：

```javascript
// 例如：如果后端部署在 Vercel
window.API_BASE_URL = 'https://your-backend.vercel.app';
```

### 2. 部署到 GitHub Pages

1. 将 `public` 目录下的所有文件复制到仓库根目录
2. 推送到 GitHub
3. 在仓库设置中启用 GitHub Pages

访问地址：`https://r0cksoul.github.io/ye.github.io/`

## 注意事项

- 确保 `config.js` 中的 API 地址指向正确的后端服务器
- 后端服务器需要配置 CORS，允许来自 GitHub Pages 的请求
- 如果遇到跨域问题，检查后端 CORS 配置

