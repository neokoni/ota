<template>
  <span class="status-label status-surface">
    <m3e-icon :name="meta.icon"></m3e-icon>
    {{ t(meta.label) }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { STATUS_META, type VersionStatus } from '@/config/status';
import { useAppI18n } from '@/i18n';

const props = defineProps<{ status: VersionStatus }>();
const { t } = useAppI18n();
const meta = computed(() => STATUS_META[props.status]);
</script>

<style scoped>
.status-label {
  display: inline-flex;
  align-items: center;
  flex: none;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.75rem;
  line-height: 1.5;
  white-space: nowrap;
  --m3e-icon-size: 14px;
}
</style>
