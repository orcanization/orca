<script>
    import SelectRegisterAuthProvider from "./SelectRegisterAuthProvider.svelte";
    import {loadSvelteComponent} from "$lib/plugin-engine/plugin-file-loader.ts";

    let {data} = $props()
</script>

<div class="grid min-h-svh lg:grid-cols-2">
    <div class="flex flex-col gap-4 p-6 md:p-10">
        <div class="flex justify-center gap-2 md:justify-start">
            <a href="##" class="flex items-center gap-2 font-medium">
                <div class="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md"></div>
                Acme Inc.
            </a>
        </div>
        <div class="flex flex-1 items-center justify-center">
            <div class="w-full max-w-xs">
                <p>HI</p>
                {#if data.authProvider}
                    {#await loadSvelteComponent(data.authProvider.name, data.authProvider.registerScreenComponent)}
                        <p>Loading...</p>
                    {:then RegisterScreenComponent}
                        <p>lets go !!</p>
                        <RegisterScreenComponent/>
                    {:catch error}
                        <p>Failed to load auth provider: {error}</p>
                    {/await}
                {:else}
                    <SelectRegisterAuthProvider/>
                {/if}
            </div>
        </div>
    </div>
    <div class="bg-muted relative hidden lg:block">
        <img
                src="/login.jpg"
                alt="placeholder"
                class="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
        <p class="absolute m-4 right-0 bottom-0">@mymind</p>
    </div>
</div>