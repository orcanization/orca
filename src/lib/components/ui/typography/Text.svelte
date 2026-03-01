<script lang="ts">
    import {twMerge} from "tailwind-merge"

    let {
        class: className,
        children,
    }= $props();
</script>

<p class={twMerge(className)} >
    {@render children()}
</p>