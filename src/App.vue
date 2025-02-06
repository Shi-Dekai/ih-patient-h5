<script setup lang="ts">
import { routes } from '@src/router'
import { RouterView } from 'vue-router'
</script>

<template>
    <main class="app">
        <RouterView v-slot="{ Component }">
            <Transition>
                <KeepAlive :include="routes.filter(v => v.meta?.keepAlive && v.name).map(v => v.name as string)">
                    <component :is="Component" />
                </KeepAlive>
            </Transition>
        </RouterView>
    </main>
</template>
