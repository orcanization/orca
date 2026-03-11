<script lang="ts">
    import {type Component, onMount} from "svelte"

    let {data} = $props()

    let Badge: Component | null = $state(null)
    onMount(async () => {
        const {Badge: BadgeComponent} = await import("http://localhost:5173/cdn/npm/kampsy-ui@2.6.1")
        Badge = BadgeComponent
    })

    // const Badge = data.component
</script>

<h1>Welcome to SvelteKit</h1>
<p>Visit <a href="https://svelte.dev/docs/kit">svelte.dev/docs/kit</a> to read the documentation</p>

{#if Badge}
    <Badge size="small" aria-label="small">small</Badge>
{:else}
    <p>Loading...</p>
{/if}

<h1>Installed plugins</h1>
{#each data.plugins as plugin}
    <!--    <PluginRenderer {plugin} />-->
{/each}