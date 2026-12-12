# JLPT 词汇数据来源与许可

## 当前词库

Japanese Study 包含 7,811 条 OpenJLPT N5–N1 词汇，并保留原有精选卡片；同一书写和读音的条目会合并，应用中共有 7,812 张卡片。原有卡片的 ID、真人录音、例句和搭配继续使用；与开放词表重叠的卡片采用 OpenJLPT 等级。等级数量为 N5 674、N4 630、N3 1,659、N2 1,778、N1 3,071（N1 含一条原有精选卡片）。

OpenJLPT 的词汇等级来自 Jonathan Waller 社区词表。JLPT 未发布现行 N5–N1 的官方完整词表，因此等级仅供学习参考，不代表官方考纲或完整真题词库。

## 上游来源

- **OpenJLPT**：词头、假名读音、等级、词性代码、替代写法和例句。使用的数据快照固定在 [`wjdartmouth/JLPT` commit `0d1d3410`](https://github.com/wjdartmouth/JLPT/tree/0d1d3410bec90bd4098a7c72de820543cb4f707c)；上游项目和完整归属说明见 [OpenJLPT](https://github.com/evanclan/OpenJLPT) 及其 [NOTICE](https://github.com/evanclan/OpenJLPT/blob/main/NOTICE.md)。
- **JMdict 中文释义**：通过词典 ID 从 Tomoshi Dictionary `v2026-11-16` 快照匹配中文释义，使用其第一义项以避免把同音异义词的释义混在一张卡片里。快照：[Tomoshi dictionary data](https://github.com/tomoshi-app/tomoshi-dict-data/releases/tag/v2026-11-16)。
- OpenJLPT 中有 11 条没有词典 ID 的词，由项目按其上游英文释义补译中文；不会把英文伪装成中文释义。
- **例句**：OpenJLPT 数据中有 7,245 条日语例句和英文译文，例句来自 Tatoeba。保留了每条例句的 Tatoeba 句子 ID；单词库、记忆卡片和个人生词本会显示可点击的 Tatoeba 来源链接。

## 许可与署名

OpenJLPT 词汇数据以 **Creative Commons Attribution-ShareAlike 4.0 International（CC BY-SA 4.0）** 发布；JMdict 由 Electronic Dictionary Research and Development Group（EDRDG）维护，也按 CC BY-SA 4.0 许可使用。等级来源 Jonathan Waller JLPT Resources 采用 CC BY。Tatoeba 例句采用 CC BY 2.0 FR，并按句子 ID 链接原句及贡献者。中文释义衍生自 Tomoshi 数据，相关数据表按 CC BY-SA 4.0 发布。

本项目对数据做了筛选、释义匹配、字段映射和去重。重新分发修改后的 OpenJLPT/JMdict 词汇数据时，须保留上游署名、提供许可链接并继续遵守 CC BY-SA 4.0；Tatoeba 例句保留逐句来源链接。许可文本：[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/legalcode)、[CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/)。EDRDG 许可说明见[此处](https://www.edrdg.org/edrdg/licence.html)。

## 数据质量说明

词汇等级是社区估算。JMdict 和 Tomoshi 中文释义尚未逐条由 Japanese Study 人工审校；对重叠的假名、异体写法或多义词，学习者应结合例句理解。Tatoeba 英文译文在卡片中标注为“英译”。本次没有从教材 MP3 自动转写或上传音频；当前词库是开放词表扩充，不应描述为用户所列教材的完整词汇。
