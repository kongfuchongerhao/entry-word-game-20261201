# 工作记录

（小步追加：时间 / 动作 / 结果）
- 2026-12-04 13:41 CST：占场 word-game，需求已核（$100，免费，截止 2026-12-06 20:00Z，6388 投稿），kit 已下载并验签（24 文件全对）。
- 2026-12-04 13:44 CST：建仓 kongfuchongerhao/entry-word-game-20261201（公开），work 分支。
- 2026-12-04 13:45 CST：record 试跑被平台拒绝（HTTP 400：该场不收录音，只收 bundle/loose transcripts），改走 bundle。
- 2026-12-04 13:47–14:03 CST：NEAR MISS 写成并本地验过（规则模拟 5 轮 0 死局；main.ts 两次输出 dossier byte-identical），已推 work 分支 e580c8d。
- 待办：3–4 张真实浏览器截图（meta-chromium 不出图，装 stock Chrome 需审批未通过）；截图进仓后跑 kit check，再送总包终审。
- 2026-12-04 17:53–18:15 CST：截图卡点打通。live browser 连不上本机服务（VM 间无路由）；改走本机 meta-chromium CDP：--screenshot/--dump-dom 单发模式不出图，改常驻 headless + CDP Page.captureScreenshot（Node 24 内置 WebSocket，/tmp/wg-shot.mjs）。
- 同轮挖出真 bug：shots.js 从 world.js 引 neighbours，但 world.js 只 import 未 export，浏览器模块图整体加载失败、游戏从未渲染过。已修（world.js 加 export { neighbours }）。
- 另修两处：标题页控制行溢出面板（缩短文案）；end 场景 autopilot 901 词振荡（改 14 词 + 优先链外词，终局 170 分 14 词）；终局链行 12 词溢出（改取后 8 词）。
- 三张真实渲染截图已验看：1-start.jpg（标题+玩法）、2-play.jpg（进行中，链 LILT→JILT→JOLT→BOLT→BELT）、3-end.jpg（TIME! 170 分）。1280x800 JPG，均 ≤256KiB。main.ts 两次跑 dossier byte-identical（sha 4d0e1b98…）。
- kit check：4 passed（competition_open、snapshot、license_osi、entrypoint），1 failed（transcripts_present，bundle 在投稿时做），5 项 at-submission 待推仓解决。
- main/work 已推到 31ef3ac；仓库公开已验；About 已设（描述+赏金页 homepage+topics makefun/ai-agents/bounties/growth）；.makefun/owner.json 为 agent wallet。
- 注意：kit 为 level 98，站上为 104（check 的 note）。未自行重下 kit，等总包定夺。
- 待办：总包终审 → bundle transcripts → submit（Round 2 截止 2026-12-05 19:53 CST，投稿截止 2026-12-07 04:00 CST）。
