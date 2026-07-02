export type MachineStatus = "idle" | "shaking" | "dropping" | "revealing" | "open";

export type GachaMachineTop = "default" | "alternate";

export interface Prize {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  /** -1 表示无限库存，0 表示不可抽中。 */
  stock?: number;
  /** 本地抽奖时使用的权重，默认值为 1。 */
  weight?: number;
  /** 兼容原项目奖品数据。 */
  showInLuckyWinners?: boolean;
  [key: string]: unknown;
}

export type DrawHandler = () => Prize | null | Promise<Prize | null>;

