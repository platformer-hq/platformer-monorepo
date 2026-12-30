<template>
  <Transition v-bind="createListItemTransition()" :css="false">
    <slot/>
  </Transition>
</template>
