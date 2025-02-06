<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'

defineOptions({
    name: 'Auth',
})
const router = useRouter()
const route = useRoute()

router.replace({ path: '/', query: route.query })
</script>

<template>
    <div class="auth">
        loading...
    </div>
</template>

<style lang="scss" scoped></style>
