# nmcard

基于 React 和 Vite 的角色卡编辑与导出工具。

## 本地开发

```powershell
npm install
npm run dev
```

## 构建

```powershell
npm run build
```

生产文件输出到 `dist` 目录。Cloudflare Pages 的构建命令为 `npm run build`，构建输出目录为 `dist`。

## 关系系统

势力卡与 NPC 卡共用「关系」列表。每条关系包含对象名称、对象类型（势力 / 玩家 / NPC）、-6 至 +6 的整数数值和自定义关系标签。卡面及 PNG / HTML 导出显示相同的关系刻度与标签。

新列表分别存储在 `facRelations` 和 `npcRelations`，条目为 `{ targetName, targetType, score, tag }`。旧卡片没有新列表时，自动读取旧关系字段；旧等级 0–8 对应新数值 `[-6, -4, -3, -1, 0, 1, 3, 4, 6]`，旧立场与私交文字合并保留在标签中。编辑后以新列表为准，清空列表不会重新出现旧关系。

预览部署使用独立分支，正式分支为 `main`。请勿将测试功能合并到 `main`，直到预览验收通过。
