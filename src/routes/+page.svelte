<script lang="ts">
    import PluginRenderer from "$lib/plugin/PluginRenderer.svelte"

    let {data} = $props()
</script>

<h1>Welcome to SvelteKit</h1>
<p>Visit <a href="https://svelte.dev/docs/kit">svelte.dev/docs/kit</a> to read the documentation</p>

<h1>Installed plugins</h1>
{#each data.plugins as plugin}
    <PluginRenderer {plugin} />
{/each}