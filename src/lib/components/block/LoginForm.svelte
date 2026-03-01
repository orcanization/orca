<script lang="ts">
    import {cn, type WithElementRef} from "$lib/utils.js"
    import type {HTMLFormAttributes} from "svelte/elements"
    import {Field, FieldDescription, FieldGroup} from "$lib/components/block/field"
    import {authManager} from "$lib/auth/auth-manager"
    import Text from "$lib/components/ui/typography/Text.svelte"
    import {Alert, Description, Title} from "$lib/components/ui/alert"

    let {
        ref = $bindable(null),
        class: className,
        ...restProps
    }: WithElementRef<HTMLFormAttributes> = $props()

    const id = $props.id()
</script>

{#if authManager.authProviders.length > 1}
    <form class={cn("flex flex-col gap-6", className)} bind:this={ref} {...restProps}>
        <FieldGroup>
            <div class="flex flex-col items-center gap-1 text-center">
                <h1 class="text-2xl font-bold">Login to your account</h1>
                <p class="text-muted-foreground text-sm text-balance">
                    Enter your email below to login to your account
                </p>
            </div>

            {#each authManager.authProviders as authProvider}
                {@const LoginButton = authProvider.loginButtonComponent}
                <LoginButton/>
            {/each}

            <Field>
                <FieldDescription class="text-center">
                    Don't have an account?
                    <a href="##" class="underline underline-offset-4">Sign up</a>
                </FieldDescription>
            </Field>
        </FieldGroup>
    </form>
{:else if authManager.authProviders.length === 1}
    {@const LoginScreen = authManager.authProviders[0].loginScreenComponent}
    <LoginScreen/>
{:else}
    <Alert variant="destructive">
<!--        <AlertCircleIcon />-->
        <Title>No auth provider found!</Title>
        <Description>
            <p>Administrators haven't set up any authentication providers. Please contact an admin.</p>
        </Description>
    </Alert>
{/if}