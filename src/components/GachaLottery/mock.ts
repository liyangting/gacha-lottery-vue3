import type { Prize } from "./types";

/** 可直接替换为接口返回的数据。 */
export const mockPrizes: Prize[] = [
  { id: "lucky", name: "幸运奖", description: "好运正在靠近", stock: -1, weight: 45 },
  { id: "gift", name: "神秘小礼物", description: "一份随机惊喜", stock: 20, weight: 35 },
  { id: "special", name: "特别奖", description: "今天的幸运主角", stock: 5, weight: 15 },
  { id: "grand", name: "超级大奖", description: "稀有大奖掉落", stock: 1, weight: 5 },
];

