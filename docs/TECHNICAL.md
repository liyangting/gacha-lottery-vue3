# Vue 3 扭蛋抽奖组件技术文档

## 1. 项目定位

本项目是一个独立、可复用的 Vue 3 Web 扭蛋抽奖组件。它不依赖路由、Pinia、Element Plus 或桌面端运行环境，可以：

- 在当前 Vue 3 项目中直接导入使用；
- 将整个 `src/components/GachaLottery` 目录复制到其他 Vue 3 项目；
- 使用前端 mock 数据完成演示；
- 通过异步函数接入后端抽奖接口；
- 单独使用底层扭蛋机动画，自行控制业务流程。

## 2. 技术栈

| 技术 | 作用 | 官方地址 |
| --- | --- | --- |
| Vue 3 | 组件、响应式状态与生命周期管理 | [vuejs.org](https://vuejs.org/) |
| TypeScript | 组件 API、奖品数据和状态类型定义 | [typescriptlang.org](https://www.typescriptlang.org/) |
| GSAP | 掉落、回弹、旋转、开球、纸条展开和退场动画 | [gsap.com](https://gsap.com/) |
| Matter.js | 玻璃罩内扭蛋的重力、碰撞、摩擦和弹性模拟 | [brm.io/matter-js](https://brm.io/matter-js/) |
| Canvas 2D | 绘制玻璃罩内由物理引擎驱动的扭蛋 | [MDN Canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) |
| requestAnimationFrame | 让 Canvas 绘制与浏览器刷新周期同步 | [MDN requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) |
| Vue Transition | 管理扭蛋进入和离开 DOM 的动画钩子 | [Vue Transition](https://vuejs.org/guide/built-ins/transition.html) |
| CSS Transform/Transition | 遮罩、按钮反馈和轻量视觉过渡 | [MDN CSS Transitions](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions) |

技术分工可以概括为：**GachaLottery 管理抽奖流程，Matter.js 计算物理，Canvas 负责绘制，GSAP 负责剧情动画，Vue 管理状态，CSS 负责轻量过渡。**

## 3. 目录结构

```text
src/components/GachaLottery/
├── GachaLottery.vue          # 完整抽奖组件与流程控制
├── index.ts                  # 模块统一导出入口
├── mock.ts                   # 默认 mock 奖品数据
├── types.ts                  # 公共 TypeScript 类型
├── assets/                   # 扭蛋机和扭蛋图片素材
└── components/
    ├── GachaMachine.vue      # 底层扭蛋机及 Matter.js 物理场景
    ├── GachaBall.vue         # 开奖、开球和奖品展示动画
    ├── InnerBall.vue         # 出奖口掉球和回弹动画
    └── OverlayMask.vue       # 开奖阶段的全屏遮罩
```

模块内部不引用该目录之外的业务文件，因此复制整个目录即可迁移。

## 4. 组件分层

### 4.1 GachaLottery

面向普通业务使用者的完整组件，负责：

- 判断当前是否允许抽奖；
- 过滤库存为 `0` 的奖品；
- 执行本地权重随机或调用后端抽奖函数；
- 管理完整动画状态机；
- 发出开始、中奖、完成和错误事件；
- 在用户确认后复位组件。

### 4.2 GachaMachine

底层受控动画组件。它不决定抽中哪个奖品，只根据外部传入的 `status` 和 `prize` 播放动画。适合需要完全自行编排流程的项目。

## 5. 抽奖状态机

```text
idle
  │ 点击抽奖
  ▼
shaking（1200ms）
  │
  ▼
dropping（900ms）
  │ 获取本地或后端抽奖结果
  ▼
revealing（1000ms）
  │
  ▼
open
  │ 用户点击 Confirm
  ▼
idle
```

状态定义：

```ts
type MachineStatus = "idle" | "shaking" | "dropping" | "revealing" | "open";
```

组件运行期间会用 `isRunning` 阻止重复点击。出现异常时会回到 `idle` 并触发 `error` 事件。

## 6. 奖品数据结构

```ts
interface Prize {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  stock?: number;
  weight?: number;
  showInLuckyWinners?: boolean;
  [key: string]: unknown;
}
```

字段约定：

- `id`：奖品唯一标识；
- `name`：开奖纸条显示的奖品名称；
- `description`：可由外层页面展示的说明；
- `stock: 0`：不参与本地抽奖；
- `stock: -1` 或未填写：视为可参与抽奖；
- `weight`：本地抽奖权重，缺省为 `1`，负数按 `0` 处理；
- 额外业务字段可以直接附加，组件会原样通过事件返回。

组件不会自行扣减库存。库存更新应在 `complete` 事件中由使用方处理，或完全交给后端事务处理。

## 7. 本地权重抽奖

未传入 `draw` 时，组件使用本地算法：

1. 排除 `stock === 0` 的奖品；
2. 对所有奖品权重求和；
3. 使用 `Math.random()` 生成 `[0, 总权重)` 范围内的随机值；
4. 依次减去每个奖品权重，首次小于等于 `0` 的奖品即为结果。

某个奖品的理论中奖概率为：

```text
该奖品权重 / 所有有效奖品权重之和
```

本地随机适合演示和非强安全场景。涉及真实权益、防刷、库存一致性或审计时，应由后端产生结果。

## 8. GachaLottery API

### 8.1 Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `prizes` | `Prize[]` | `mockPrizes` | 本地抽奖使用的奖品列表 |
| `draw` | `() => Prize \| null \| Promise<Prize \| null>` | 无 | 自定义或后端抽奖函数；传入后优先使用 |
| `disabled` | `boolean` | `false` | 是否禁用抽奖 |
| `machineTop` | `"default" \| "alternate"` | `"default"` | 扭蛋机顶部素材样式 |
| `resetDelay` | `number` | `0` | 用户确认后延迟复位的毫秒数 |

### 8.2 Events

| 事件 | 参数 | 触发时机 |
| --- | --- | --- |
| `start` | 无 | 抽奖流程正式开始 |
| `result` | `Prize` | 已获得结果，即将播放揭晓动画 |
| `complete` | `Prize` | 用户确认奖品、流程准备复位 |
| `error` | `unknown` | 抽奖函数报错或没有返回奖品 |

### 8.3 暴露方法与状态

通过组件 `ref` 可以访问：

- `start()`：由外部主动开始抽奖；
- `status`：当前动画状态；
- `activePrize`：当前中奖奖品。

## 9. 基础使用

```vue
<script setup lang="ts">
import { GachaLottery, type Prize } from "./components/GachaLottery";

const prizes: Prize[] = [
  { id: "grand", name: "一等奖", stock: 1, weight: 5 },
  { id: "lucky", name: "幸运奖", stock: -1, weight: 95 },
];

const handleComplete = (prize: Prize) => {
  console.log("抽奖完成", prize);
};
</script>

<template>
  <GachaLottery :prizes="prizes" @complete="handleComplete" />
</template>
```

## 10. 后端接入

推荐让后端负责概率、库存扣减、防重复抽奖和记录落库，前端只负责动画展示：

```vue
<script setup lang="ts">
import { GachaLottery, type Prize } from "./components/GachaLottery";

const drawFromApi = async (): Promise<Prize> => {
  const response = await fetch("/api/lottery/draw", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("抽奖请求失败");
  }

  return response.json();
};
</script>

<template>
  <GachaLottery
    :draw="drawFromApi"
    @result="prize => console.log('中奖结果', prize)"
    @error="error => console.error(error)"
  />
</template>
```

当前实现会在摇晃和掉球动画结束后调用 `draw`。因此接口响应时间会影响揭晓前的等待时间，建议接口保持较低延迟，并在服务端保证幂等性。

后端响应至少需要包含：

```json
{
  "id": "gift-001",
  "name": "神秘礼物",
  "description": "请联系工作人员领取"
}
```

## 11. 动画实现

### Matter.js 与 Canvas

`GachaMachine.vue` 创建 Matter.js `Engine`、`Runner`、圆形碰撞边界和多个扭蛋刚体。Canvas 渲染循环根据刚体的位置与角度绘制图片。

抽奖摇晃时，组件周期性向扭蛋施加随机力；点击机身时则施加一次性向上作用力，形成轻微互动反馈。

### GSAP

GSAP Timeline 用于编排：

- 出奖口扭蛋的加速下落和多段回弹；
- 扭蛋从出奖口移动到屏幕中央并放大；
- 上下半球分离；
- 奖品纸条展开；
- 用户确认后的收起、上弹和下坠退场。

### Vue Transition

Vue `<Transition :css="false">` 提供进入和离开钩子，实际动画交给 GSAP，动画完成后调用 `done()`，确保 DOM 生命周期与动画时机一致。

### CSS

CSS 主要负责遮罩渐显、按钮按压反馈、阴影和 `transform` 性能优化。复杂、可编排动画仍由 GSAP 负责。

## 12. 跨项目迁移

复制目录：

```text
src/components/GachaLottery
```

安装依赖：

```bash
npm install gsap matter-js
npm install -D @types/matter-js
```

然后从模块入口导入：

```ts
import {
  GachaLottery,
  GachaMachine,
  mockPrizes,
  type Prize,
  type MachineStatus,
} from "./components/GachaLottery";
```

目标项目需要支持 Vue 单文件组件、TypeScript 和静态图片资源导入。Vite + Vue 3 项目默认满足这些条件。

## 13. 开发与构建

```bash
npm install
npm run dev
npm run build
npm run preview
```

`npm run build` 会先执行 `vue-tsc --noEmit` 类型检查，再执行 Vite 生产构建。

## 14. 设计边界与注意事项

- 组件不负责登录、用户资格、次数限制和防刷；
- 组件不负责持久化中奖记录；
- 组件不自动扣减本地库存；
- 本地 `Math.random()` 不适合作为高价值奖品的可信随机来源；
- `GachaBall.vue` 使用 `Teleport to="body"` 展示开奖层，宿主页面需允许向 `body` 挂载内容；
- 组件使用浏览器 Canvas、DOM 和 `window` API，默认面向客户端 Web 环境；
- 如果用于 SSR，应仅在客户端挂载组件；
- 业务方应在后端抽奖接口中处理原子库存扣减、幂等和审计记录。

## 15. 后续扩展方向

- 将动画时长提取为可配置参数；
- 增加奖品展示插槽和确认按钮插槽；
- 支持自定义主题色和扭蛋图片；
- 将后端请求提前，与摇晃动画并行，降低等待感；
- 增加取消、超时和接口重试策略；
- 增加单元测试和端到端交互测试；
- 如需发布 npm 包，可补充库模式构建、类型声明产物和版本管理。
