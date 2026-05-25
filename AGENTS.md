# AGENTS.md

## 项目概览

这是一个纯静态问卷页面，用于收集“西安市鄠邑区居民垃圾分类实施效果调查”数据。项目不依赖构建工具，直接部署到 Vercel、Netlify、Cloudflare Pages、GitHub Pages 等免费静态托管平台即可。

## 文件职责

- `index.html`：页面框架、SEO 元信息、问卷容器。
- `style.css`：页面视觉、响应式布局、表单状态样式。
- `script.js`：题目配置、动态渲染、表单校验、进度显示、数据提交。
- `google-apps-script.gs`：免费 Google 表格收集端脚本，复制到 Google Apps Script 使用。
- `.trae/documents/`：产品和技术文档，可作为需求背景参考。

## 数据收集配置

首选免费方案是 Google 表格：

1. 新建 Google Sheet。
2. 打开“扩展程序 -> Apps Script”。
3. 将 `google-apps-script.gs` 内容复制进去并保存。
4. 部署为 Web 应用，执行身份选择“我”，访问权限选择“任何人”或“任何拥有链接的人”。
5. 复制 Web 应用 URL，填入 `script.js` 的 `COLLECTOR.endpoint`。
6. 保持 `COLLECTOR.type = 'google-script'`。

如果使用 Formspree、Getform、Basin 等表单服务：

1. 将 `COLLECTOR.type` 改为 `'form-data'`。
2. 将服务商提供的提交地址填入 `COLLECTOR.endpoint`。
3. 在服务后台导出 CSV/Excel 统计。

部署前不要让 `COLLECTOR.endpoint` 为空，否则页面只适合本地预览，无法集中收集数据。

## 开发约定

- 保持项目为静态网页，不引入 Node/Vite/React 等构建链，除非用户明确要求。
- 问卷题目优先在 `script.js` 的 `sections` 数组中维护，避免在 HTML 中重复写大量控件。
- 字段名一旦开始正式收集数据，不要随意改名；改名会影响表格列和后续统计。
- 新增必填题时，设置 `required: true`，脚本会自动纳入校验和进度统计。
- 多选题使用数组字段，提交到表格时会自动用英文逗号拼接。
- 不收集姓名、电话、身份证号、精确住址等敏感信息。

## 验收清单

- 页面在手机宽度下无横向滚动，选项点击区域不小于 44px。
- 不填写必填项时，提交会定位到第一道未完成题。
- 填完所有必填项后，提交按钮进入 loading 状态。
- 配置真实 endpoint 后，Google Sheet 或表单后台能看到一条完整记录。
- 正式发放前用 2-3 份测试数据检查字段列、中文内容、多选题格式和导出效果。
