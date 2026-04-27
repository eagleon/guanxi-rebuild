# Repository Guidelines

## 项目结构与模块组织
本仓库是原生微信小程序。根目录包含应用入口文件：`app.js`、`app.json`、`app.wxss`。页面代码位于 `pages/`，按页面分目录组织，例如 `pages/contact-detail/`、`pages/contact-edit/`、`pages/contact-picker/`。通用逻辑放在 `utils/`，如 `utils/date.js`、`utils/family.js`、`utils/hometown.js`。云函数位于 `cloudfunctions/`。静态资源在 `assets/`。自动化测试放在 `tests/`，结构与源码保持对应，例如 `tests/utils/*.test.js`、`tests/pages/contact-edit/*.test.js`。

## 构建、测试与开发命令
小程序本体没有单独的构建步骤。

- `npm install`：安装本地测试和工具依赖。
- `npm test`：运行 Vitest 测试套件。
- 微信开发者工具：直接打开仓库根目录进行预览、调试和上传。

示例：
```bash
npm install
npm test
```

## 编码风格与命名约定
使用原生 JavaScript、WXML、WXSS，保持与现有代码一致的 2 空格缩进和无分号风格。页面逻辑保留在 `Page({ ... })` 中；可复用的数据处理、关系处理、格式化逻辑优先抽到 `utils/`。页面目录使用小写 kebab-case，如 `contact-detail`；函数名使用 camelCase，如 `loadFollowReminderOptions`；数据字段名使用语义明确的 snake_case 或既有字段名，如 `follow_reminder_date`。避免在页面内重复写数据归一化逻辑。

## 测试规范
测试框架为 Vitest，运行环境为 Node。新增通用逻辑时优先补 `utils` 单测；页面复杂逻辑应抽成 helper 后再测。测试文件统一命名为 `*.test.js`。运行单个测试文件示例：

```bash
npm test -- tests/utils/family.test.js
```

涉及 picker、关系写入、数据归一化、地区联动等改动时，必须补回归测试。

## 提交与合并请求规范
提交信息沿用现有风格：`feat(scope): ...`、`fix(scope): ...`、`style(scope): ...`、`docs: ...`、`chore(scope): ...`。`scope` 尽量具体，例如 `contact-edit`、`contact-detail`、`project`。完成功能后，就提交代码，并进行推送

Pull Request 建议包含：
- 变更摘要，说明用户可见行为
- 影响范围（页面、工具模块、云函数）
- 测试结果，例如 `npm test`
- UI 改动对应的微信开发者工具截图或录屏

## 安全与配置提示
不要提交密钥、私有配置或仅本机使用的文件。`project.private.config.json` 这类本地配置默认不应入库，除非明确需要。小程序运行时代码应优先通过 `utils/` 下的本地封装访问第三方能力，避免直接依赖运行时无法稳定解析的包入口。
