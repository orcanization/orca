<script lang="ts">
    import type {Plugin} from "$lib/plugin/plugin-manager"

    type Props = {
        plugin: Plugin
    }

    let {plugin}: Props = $props()

    export async function loadLazyComponent() {

        const x = await fetch(`/api/plugins/${plugin.name}`)
        console.log(await x.text())

        const module = await import(/* @vite-ignore */`/api/plugins/${plugin.name}`)
        return module.default.component
    }
</script>

{#await loadLazyComponent()}
    <p>Loading plugin...</p>
{:then ComponentModule}
    <ComponentModule/>
{:catch error}
    <p>Error loading plugin: {error.message}</p>
{/await}