# Whalelet

Whalelet 是一个**在本地运行的 AI 陪伴角色框架**。你在聊天窗口和桌面上遇到的是同一个角色。它在后台自主活动时，也保有同一份记忆和经历，能把新发现带回下一次对话。

Whalelet 意为 *little whale*，名字来自项目的第一个角色「小鲸」。

**这个公开仓库只提供离线演示和[设计说明](ARCHITECTURE.md)，不包含完整系统。**

想了解完整系统，可以从这三个问题读起。

- [心跳](HEARTBEAT.md) · 没在聊天的时候，她在做什么？
- [记忆](MEMORY.md) · 她怎么分清你说过的话和自己看到的事？
- [桌宠](PET.md) · 她怎么挑窗沿坐，「吃掉」的文件去了哪里？

## 两次对话之间发生了什么？

演示里的[小鲸](examples/xiaojing.json)是一只好奇、爱聊天的小鲸鱼。你先在聊天窗口遇到她。

> **你**　我喜欢在海边听浪。
>
> **小鲸**　我也喜欢。浪一来一回，像大海在呼吸。
>
> **你**　你最近看到什么好玩的了吗？
>
> **小鲸**　还没有呢，最近没去逛过。你有想让我看的吗？

聊天停下来后，一次空闲「心跳」让小鲸有机会选件事做。她想起你说过喜欢听浪，就在模拟手机上翻了翻海边的笔记。她读到一条有趣的发现，先记了下来，没打扰你。

后来，你换到桌面上问她。

> **你**　周末想出去走走，去哪儿好呢？
>
> **小鲸**　去海边听浪怎么样？我在手机上看到一条笔记，说退潮后，沙滩上的小水洼里能看见白云。你猜，会不会有一朵像我？

小鲸分得清，喜欢听浪是**你说的**，水洼里的白云是**她在笔记里看到的**。每次回复都有一条模拟发送回执，确认的是发送接口已接受这条回复，不能据此判断你是否已读。

这张角色卡、对话、手机笔记和回执都是为演示虚构的。脚本预先写好了回复和活动选择，不调用模型、不连接手机，也不会发送真实消息。「聊天窗口」和「桌面」在这里只是两个入口标签，不会真的打开窗口。

## 完整系统能做什么？

下面的「她」是作者在自己电脑和手机上使用的角色。公开仓库只演示部分思路，运行演示不会出现桌宠。

- **聊天。** 在手机和桌面上都能找她聊，她记得同一段经历。获得允许后，也能在群里说话。
- **[桌宠](PET.md)。** 把她放到窗口上沿，她会坐在那里。点她可以打开聊天。
- **看和听。** 看图片，也看短视频里截取的画面。语音会先转成文字，她再理解。你共享屏幕时，还能陪你一起看。
- **表达。** 除了发文字、图片和语音，她还会自己画一张蜡笔小画，当表情发给你。
- **记忆。** 记住你说过的事，翻找以前的对话，回想一起看过的东西。
- **自己找事做。** 空闲时可以刷手机、读笔记、写点东西、画画，也可以休息，或者主动来找你。
- **创作。** 写随想和故事，画画，每周可以做一页手账。
- **由你决定边界。** 主动联系、公开互动、群聊发言都有各自的开关，在工作台（本机的管理页面）里可以查看和调整。

**还在试用**，下面这些已经写进程序，日常使用的效果还没逐项确认。

- **桌上的动静。** 她用不同的动作告诉你，她在聊天、写作，还是刚画完画。闲下来，她会慢慢散步，自己找个窗沿坐。让她陪你专注 25 或 50 分钟，她就停下来，身旁显示倒计时。
- **「吃掉」文件。** 把一个本地文件拖到她身上，停满一秒，看到回收提示再松手，程序才会尝试把文件放进回收站。拖走就取消。
- **日子和约定。** 她可以记下每年的纪念日和约好见面的日子。临近时，聊天或心跳里有机会想起来，不能保证准点提醒。
- **桌面看图。** 开启看图后，可以把图片发到桌面聊天窗口，和她聊图里的细节。
- **听声音。** 除了把说话声转成文字，程序还会在本机试着辨认音乐和笑声。声音很短或很轻时，可能漏听。

## 运行演示

用 [Node.js 22.13 或更高版本](package.json) 在仓库根目录运行，无需联网或安装额外依赖。

```sh
node demo.mjs              # 运行演示
node --test demo.test.mjs  # 运行测试
```

终端会按顺序显示对话和笔记，最后列出心跳前后的两份材料，也就是每次回复前准备交给模型的内容。你可以用事件编号对照两条记忆的来源，以及每条回执对应的来信。

## 设计要点

下面几条，演示里能看到简化版。

- **换个窗口也能接着聊。** 身份、记忆和手头的事都跟着角色走。
- **只告诉她事实。** 每次回复前，她拿到的是发生过什么、能做什么、不能做什么。没逛过，材料里就写「没有记录」，所以演示里的小鲸会说「还没有呢」。说什么、怎么说，由角色决定。
- **记住信息从哪来。** 消息和观察按同一种格式记录，标明哪些是你说的，哪些是角色自己看到的。
- **有新消息就先回应。** 空闲时，系统通过「心跳」给角色一次选择的机会。它可以探索，也可以休息。
- **把新发现留给下次聊天。** 角色可以自主浏览资料，记下感兴趣的细节，等聊到相关话题时再提起。
- **收到确认才记为已发。** 结果不明时先保留记录，不当作已发，也尽量避免重复发送。

还有两处设计只在完整系统里有，设计说明里写了具体做法。

- **[把发送结果分成三种](ARCHITECTURE.md#发送结果分三种)。** 已成功、明确失败和不明确，各有各的处理办法。
- **[做手账时各管一半](ARCHITECTURE.md#每周手账和年终回顾)。** 角色负责挑内容、写小句，程序负责核对和排版，贴上去的东西必须真的有过。

想跟着故事读代码，可以从[演示入口](demo.mjs)看起，再看[角色怎样整理材料、处理消息](companion.mjs)和[如何核对发送结果](delivery.mjs)。

## In English

Whalelet is a local AI companion framework. One character remembers experiences across chats, desktop interactions and background activities. In this scripted offline demo, Xiaojing (小鲸), a curious little whale, remembers that you like listening to the waves. Asked in the chat window what she has seen lately, she says nothing yet, because nothing is on record. She then reads a note on a simulated phone and brings it up when you ask about weekend plans on the desktop. The demo tracks where each memory came from, prints the facts, abilities and boundaries a model would receive, and shows simulated delivery receipts. Replies are scripted and no model is called. All demo data is synthetic.

The full system runs on the author's own computer and phone and is not included here. Its character can chat on both, speak in group chats when allowed, look at images and frames from short videos, work from speech transcripts, and send stickers, images and voice. It can also recall past conversations and spend quiet time browsing, writing, drawing, resting or reaching out, with separate switches for proactive contact, public interactions and group chat.

She can also sit on a window edge, draw her own crayon stickers and make a weekly scrapbook. Features still in trial include activity cues, walks, choosing a perch, focus timers, sending a dropped file to the Recycle Bin, recalling dates and plans, discussing pictures in desktop chat and picking up music or laughter. The [desktop pet guide](PET.md) explains the design in Chinese. The public demo runs in a terminal and leaves your files alone.

**Author** Waller-Shaun（喝水也发胖）

[MIT 许可](LICENSE) · [第三方声明](THIRD-PARTY-NOTICES.md)
