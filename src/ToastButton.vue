<script setup lang="ts">
import { Button } from "./components/Button";
import { useToast } from "./components/Toast/useToast";

const { addToast } = useToast();

function fire() {
  addToast({ message: "PATTERN BLUE CONFIRMED -- ALL UNITS STANDBY", variant: "critical" });
}
</script>

<template>
  <Button variant="secondary" @click="fire">FIRE TOAST</Button>
</template>
