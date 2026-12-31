# 控件多风格预设实施计划

## 目标

在 `main` 分支为所有控件增加可复用的六套风格预设，并接入 Material Studio 的每个控件卡片。

## 步骤

1. [x] 先写契约测试，锁定六套预设、全控件覆盖、只读副本和页面接入要求。
2. [x] 实现 `core/style-presets.js`，提供公共预设注册表、校验和实例应用 API。
3. [x] 在 Material Studio 中为每个控件面板接入风格预设选择器，并与重置、主题切换、参数编辑保持一致。
4. [x] 增加轻量视觉样式，保证选择器在明亮工作台上清晰且不挤压控件预览。
5. [x] 运行契约测试、现有完整测试、脚本语法检查和 `git diff --check`。
6. [ ] 做最终代码审查，提交到 `main`；本轮不主动推送，除非用户明确要求。

## 验证命令

```powershell
node tests/style_presets_test.cjs
node tests/material_studio_registry_test.cjs
node tests/material_studio_command_center_test.cjs
node --check core/style-presets.js
node --check docs/material-studio.js
git diff --check
```
