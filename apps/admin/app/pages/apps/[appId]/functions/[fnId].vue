<script setup lang="ts">
import * as v from 'valibot';

definePageMeta({
  name: PageNames.AppFunction,
  validate(route) {
    const IdSchema = v.pipe(v.string(), v.transform(Number), v.check(val => !Number.isNaN(val)));
    return v.is(
      v.looseObject({ appId: IdSchema, fnId: IdSchema }),
      route.params,
    );
  },
});

const route = useRoute();
const params = computed(() => {
  const IdSchema = v.pipe(v.string(), v.transform(Number));
  return v.parse(
    v.looseObject({ appId: IdSchema, fnId: IdSchema }),
    route.params,
  );
});
</script>

<template>
  <AppFunctionPage v-bind="params"/>
</template>
