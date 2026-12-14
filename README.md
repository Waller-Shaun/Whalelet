# Whalelet

Whalelet 是一个**在本地运行的 AI 陪伴角色框架**。你在聊天窗口和桌面上遇到的是同一个角色。它在后台自主活动时，也保有同一份记忆和经历，能把新发现带回下一次对话。

Whalelet 意为 *little whale*，名字来自项目的第一个角色「小鲸」。

**这个公开仓库只提供离线演示和[设计说明](ARCHITECTURE.md)，不包含完整系统。**

## 两次对话之间发生了什么？

演示里的[小鲸](examples/xiaojing.json)是一只好奇、爱聊天的小鲸鱼。

> **你**　我喜欢在海边听浪。
>
> **小鲸**　我也喜欢。浪一来一回，像大海在呼吸。

聊天停下来后，一次空闲「心跳」让小鲸有机会选件事做。她想起你说过喜欢听浪，就在模拟手机上翻了翻海边的笔记。她读到一条有趣的发现，先记了下来，没打扰你。

> **你**　周末想出去走走，去哪儿好呢？
>
> **小鲸**　去海边听浪怎么样？我在手机上看到一条笔记，说退潮后，沙滩上的小水洼里能看见白云。你猜，会不会有一朵像我？

小鲸分得清，喜欢听浪是**你说的**，水洼里的白云是**她在笔记里看到的**。每次回复都有一条模拟发送回执，确认的是发送接口已接受这条回复，不能据此判断你是否已读。

这张角色卡、对话、手机笔记和回执都是为演示虚构的。脚本预先写好了回复和活动选择，不调用模型、不连接手机，也不会发送真实消息。

## 运行演示

用 [Node.js 22.13 或更高版本](package.json) 在仓库根目录运行，无需联网或安装额外依赖。

```sh
node demo.mjs              # 运行演示
node --test demo.test.mjs  # 运行测试
```

终端会按顺序显示对话和笔记。你可以用事件编号对照两条记忆的来源，以及每条回执对应的来信。

## 五个设计要点

- **换个窗口也能接着聊。** 身份、记忆和手头的事都跟着角色走。
- **记住信息从哪来。** 消息和观察按同一种格式记录，标明哪些是你说的，哪些是角色自己看到的。
- **有新消息就先回应。** 空闲时，系统通过「心跳」给角色一次选择的机会。它可以探索，也可以休息。
- **把新发现留给下次聊天。** 角色可以自主浏览资料，记下感兴趣的细节，等聊到相关话题时再提起。
- **收到确认才记为已发。** 结果不明时，系统保留记录等待核对，避免重复发送。

想跟着故事读代码，可以从[演示入口](demo.mjs)看起，再看[角色怎样处理消息](companion.mjs)和[如何核对发送结果](delivery.mjs)。

## In English

Whalelet is a local AI companion framework. One character remembers experiences across chats, desktop interactions and background activities. In this scripted offline demo, Xiaojing (小鲸), a curious little whale, remembers that you like listening to the waves. She reads a note on a simulated phone and brings it up when you ask about weekend plans. The demo tracks where each memory came from and shows simulated delivery receipts. All demo data is synthetic.

**Author** Waller-Shaun（喝水也发胖）

[MIT 许可](LICENSE) · [第三方声明](THIRD-PARTY-NOTICES.md)
