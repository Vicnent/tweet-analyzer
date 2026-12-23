# Fréquence

[English](README.md) · [Français](README.fr.md) · **简体中文**

**你在凌晨 5 点 17 分发过推吗？** 一天有 1,440 分钟。从第一条推文到现在，还有多少个时刻是空白的？

Fréquence 把你的 Twitter / X 存档绘成一张发推时间图。点选某一分钟，就能重读历年来在这个时刻发过的推文。也可以翻到发推最多的那一周，看看当时发生了什么。

[**体验演示版**](https://vicnent.github.io/tweet-analyzer/?lang=zh&demo=1) · [打开分析工具](https://vicnent.github.io/tweet-analyzer/?lang=zh) · [下载离线 HTML 文件](https://vicnent.github.io/tweet-analyzer/download.html?lang=zh)

[![模拟数据。每行代表一小时，每列代表一分钟。全天 1,440 分钟中，有 1,157 个时刻出现过推文。](assets/minutes.svg)](https://vicnent.github.io/tweet-analyzer/?lang=zh&demo=1)

*演示使用 20,251 条虚构推文，覆盖一天中 1,157 个不同的时刻。凌晨 5 点 17 分这一格是空的。*

## 分析自己的存档

1. 在线打开分析工具，或[下载 Frequence.html](https://vicnent.github.io/tweet-analyzer/download.html?lang=zh)，再用较新的桌面浏览器打开。如果下载没有自动开始，请点击页面上的下载按钮。也可以[下载项目 ZIP 文件](https://github.com/Vicnent/tweet-analyzer/archive/refs/heads/main.zip)，解压后打开 `docs/index.html`。
2. 选择 X 导出的 ZIP 文件。如果已经解压，可以选择 `data` 文件夹，也可以同时选中 `tweets.js` 和所有 `tweets-part*.js` 分卷。
3. 默认时区为巴黎。你可以切换至北京时间、UTC 或设备所在时区。打开**时分分布**，点击方格查看数量，再点**查看推文**即可阅读原文。

## 可以查到什么？

| 问题 | 页面 |
| --- | --- |
| 哪个月、哪一周发推最多？ | 概览 |
| 用了多久才覆盖一天中一半的时刻？ | 时分分布 |
| 连续 60 分钟内最多发过多少条？两次发推之间最长隔了多久？ | 纪录 |
| 获赞最多的前 1% 推文占全部点赞的多少？ | 互动 |
| 这些年来，回复在推文中的占比有何变化？ | 历年变化 |
| 我曾经就某个话题写过什么？ | 浏览 |

筛选条件适用于全部页面。相同的推文 ID 只计一次。点赞和转发排名只统计你自己撰写的推文及回复，数据以导出存档时的记录为准。

## 隐私与导出

浏览器在本机读取推文，跳过私信文件。Fréquence 不使用跟踪工具或第三方脚本。在线版会向托管平台请求网页，下载后的 HTML 文件可以完全离线运行。点击推文的外部链接会打开 X。

JSON 摘要中不含推文正文、用户名或推文 ID，但时间和活动规律仍可能涉及个人隐私。推文 CSV 包含正文和 ID。请把个人存档及导出文件保存在项目仓库之外。

[开发与测试](DEVELOPMENT.md) · 本项目独立开发，与 X 无隶属关系。
