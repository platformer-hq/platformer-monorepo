<script setup lang="ts">
/**
 * A list item with a switch, toggled by a press anywhere on the item.
 */
const props = defineProps<{
  title: string;
  disabled?: boolean;
}>();

const checked = defineModel<boolean>('checked', { required: true });

const toggle = () => {
  if (!props.disabled) {
    checked.value = !checked.value;
    hapticSelectionChanged();
  }
};
</script>

<template>
  <ListItem>
    <ListItemButton
      role="switch"
      :aria-checked="checked"
      :active="!disabled"
      :disabled
      @click="toggle"
    >
      <template #bodyLeftLabel>
        <ListItemBodyLeftLabel>
          {{ title }}
        </ListItemBodyLeftLabel>
      </template>
      <template #bodyRight>
        <ListItemBodyRight>
          <VSwitch :checked :disabled inert/>
        </ListItemBodyRight>
      </template>
    </ListItemButton>
  </ListItem>
</template>
