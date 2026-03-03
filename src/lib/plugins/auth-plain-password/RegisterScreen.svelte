<script>
    import {Input} from "$lib/components/ui/input/index";
    import {Description, Field, Group, Label} from "$lib/components/block/field/index";
    import {Button} from "$lib/components/ui/button/index";
    import {enhance} from "$app/forms";
</script>

<form use:enhance action="/api/form">
    <Group>
        <Field>
            <Label for="name">Full Name</Label>
            <Input id="name" type="text" placeholder="John Doe" required/>
        </Field>
        <Field>
            <Label for="email">Email</Label>
            <Input id="email" type="email" placeholder="m@example.com" required/>
            <Description>
                We'll use this to contact you. We will not share your email with anyone
                else.
            </Description>
        </Field>
        <Field>
            <Label for="password">Password</Label>
            <Input id="password" type="password" required/>
            <Description>Must be at least 8 characters long.</Description>
        </Field>
        <Field>
            <Label for="confirm-password">Confirm Password</Label>
            <Input id="confirm-password" type="password" required/>
            <Description>Please confirm your password.</Description>
        </Field>
        <Group>
            <Field>
                <Button type="submit">Create Account</Button>
                <Description class="px-6 text-center">
                    Already have an account? <a href="#/">Sign in</a>
                </Description>
            </Field>
        </Group>
    </Group>
</form>