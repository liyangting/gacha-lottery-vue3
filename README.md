# Vue 3 扭蛋抽奖组件

一个可直接运行、也可整目录复制到其他 Vue 3 项目的扭蛋组件。动画由 GSAP 和 Matter.js 驱动，不依赖路由、状态管理或 UI 组件库。

## 本地运行

```bash
npm install
npm run dev
```

## 使用完整抽奖组件

```vue
<script setup lang="ts">
import { GachaLottery, type Prize } from "./components/GachaLottery";

const prizes: Prize[] = [
  { id: "1", name: "一等奖", stock: 1, weight: 5 },
  { id: "2", name: "幸运奖", stock: -1, weight: 95 },
];
</script>

<template>
  <GachaLottery :prizes="prizes" @result="prize => console.log(prize)" />
</template>
```

## 接入后端抽奖接口

将异步函数传给 `draw`。组件负责播放动画，奖品结果由后端决定：

```vue
<script setup lang="ts">
import { GachaLottery, type Prize } from "./components/GachaLottery";

const drawFromApi = async (): Promise<Prize> => {
  const response = await fetch("/api/lottery/draw", { method: "POST" });
  if (!response.ok) throw new Error("抽奖接口请求失败");
  return response.json();
};
</script>

<template>
  <GachaLottery :draw="drawFromApi" @complete="saveRecord" />
</template>
```

## 跨项目复制

复制整个 `src/components/GachaLottery` 目录，然后安装：

```bash
npm install gsap matter-js
npm install -D @types/matter-js
```

模块入口同时导出了 `GachaLottery`、底层 `GachaMachine`、`mockPrizes` 和 TypeScript 类型。
