# 本地演示与开发说明

1. 在仓库根目录运行 `npm test`，不需要账号。
2. 查看 `test/plugin.test.js`：`apply(ctx)` 注册两个工具与一个 skill。`SIM-101` 命中 `SIM01`，未知样例没有出处，也不会把原始输入反射到结果里。
3. 看 `daily` 与 `monthly` 的固定日期样例：两种模板的记录项不同，CSV 各行带 `SIM02`，不包含实操阈值。
4. 对照 `skill/SKILL.md`：没有可信依据或出现真实设备请求时，应明确停在转交建议。真实对话仍需在宿主中另做回归，不能拿离线工具测试代替。

工程分工：`index.js` 保留工具执行与宿主注册；`cordis.patch.yml` 是 DSH/Cordis 的注册清单；`skill/` 定义对话格式和可引用的模拟材料。若要集成到宿主，按所用 DSH 版本的本地插件安装流程导入本目录，确认出现 `training_triage`、`training_qc_sheet` 和 `ct-training-copilot`。
