<script setup lang="ts">
import { routes } from '@src/router'
import { useStoreApp } from '@src/store/modules/app.ts'
import { RouterView } from 'vue-router'

const storeApp = useStoreApp()
</script>

<template>
    <main class="app" :class="{ elder: storeApp.elderMode }">
        <RouterView v-slot="{ Component }">
            <Transition>
                <KeepAlive :include="routes.filter(v => v.meta?.keepAlive && v.name).map(v => v.name as string)">
                    <component :is="Component" />
                </KeepAlive>
            </Transition>
        </RouterView>
    </main>
</template>
