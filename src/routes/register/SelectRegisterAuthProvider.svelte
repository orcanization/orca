<script>
    import {authManager} from "$lib/auth/auth-manager";
    import {Field, FieldDescription, FieldGroup} from "$lib/components/block/field/index";
    import {Alert, Description, Title} from "$lib/components/ui/alert/index";
    import {Button} from "$lib/components/ui/button/index";
</script>

<p>{authManager}</p>
<p>{authManager.authProviders.length}</p>

<!--{#if authManager.authProviders.length > 0}-->
<!--    <form class="flex flex-col gap-6">-->
<!--        <FieldGroup>-->
<!--            <div class="flex flex-col items-center gap-1 text-center">-->
<!--                <h1 class="text-2xl font-bold">Register</h1>-->
<!--                <p class="text-muted-foreground text-sm text-balance">-->
<!--                    Select a way to create your account-->
<!--                </p>-->
<!--            </div>-->

<!--            {#each authManager.authProviders as authProvider}-->
<!--                <Button href="/register?authProvider={authProvider.name}">{authProvider.name}</Button>-->
<!--            {/each}-->

<!--            <Field>-->
<!--                <FieldDescription class="text-center">-->
<!--                    Already have an account?-->
<!--                    <a href="/login" class="underline underline-offset-4">Log in</a>-->
<!--                </FieldDescription>-->
<!--            </Field>-->
<!--        </FieldGroup>-->
<!--    </form>-->
<!--{:else}-->
<!--    <Alert variant="destructive">-->
<!--        &lt;!&ndash;        <AlertCircleIcon />&ndash;&gt;-->
<!--        <Title>No auth provider found!</Title>-->
<!--        <Description>-->
<!--            <p>{authManager.authProviders.length} Administrators haven't set up any authentication providers. Please contact an admin.</p>-->
<!--        </Description>-->
<!--    </Alert>-->
<!--{/if}-->