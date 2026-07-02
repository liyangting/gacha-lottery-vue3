<script setup lang="ts">
import { ref } from "vue";
import { GachaLottery, mockPrizes, type Prize } from "./components/GachaLottery";

const latestPrize = ref<Prize | null>(null);
const message = ref("点击扭蛋机按钮，看看今天会抽到什么");

const handleStart = () => {
  latestPrize.value = null;
  message.value = "扭蛋正在挑选幸运礼物…";
};

const handleResult = (prize: Prize) => {
  latestPrize.value = prize;
  message.value = `抽中了「${prize.name}」`;
};

const handleError = (error: unknown) => {
  message.value = error instanceof Error ? error.message : "抽奖失败，请稍后再试";
};
</script>

<template>
  <main class="demo-page">
    <section class="demo-copy">
      <span class="eyebrow">Vue 3 component</span>
      <h1>扭蛋抽奖组件</h1>
      <p>{{ message }}</p>
      <small v-if="latestPrize">{{ latestPrize.description }}</small>
    </section>

    <GachaLottery
      :prizes="mockPrizes"
      @start="handleStart"
      @result="handleResult"
      @error="handleError"
    />
  </main>
</template>

