# Whalelet

Whalelet 的公开内容是**离线脚本演示 + 设计说明**。演示里的制图师 Mallow Quill 会记住你收集纸地图的偏好，在空闲时读一张虚构岛屿卡片，再把这条观察带回聊天。

## 运行演示

用符合 [运行要求](package.json) 的 Node.js 执行以下命令。演示只用标准库，可以离线运行。

```sh
node demo.mjs
node --test demo.test.mjs
```

终端会显示消息和观察的来源、角色记下的内容，以及回复的模拟回执。角色、对话、卡片和回执都是虚构数据，回复与活动选择由脚本决定。

## 阅读代码

[架构说明](ARCHITECTURE.md)介绍完整系统的角色队列与交付账本，以及私有服务入口从 4,067 行缩到 540 行的经验。公开脚本的运行路径见[演示入口](demo.mjs)、[角色回合](companion.mjs)和[交付账本](delivery.mjs)。

[MIT 许可](LICENSE) · [第三方声明](THIRD-PARTY-NOTICES.md)
