# Password with strength meter

Group: Application UI · Category: inputs

[Live preview](https://ui.mantine.dev/component/password-strength/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/PasswordStrength)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@mantine/hooks`, `@tabler/icons-react`.
- Original source directory: `lib/PasswordStrength/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Password with strength meter",
  "category": "inputs",
  "canvas": {
    "center": true,
    "maxWidth": 320
  }
}
```

## PasswordStrength.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/PasswordStrength/PasswordStrength.tsx) · SHA-256: `9a9d193950bfb846c41922b0ce8e9a7df4e6d63b3c20a628ea3aa50b3529e507`

```tsx
import { IconCheck, IconX } from '@tabler/icons-react';
import { Box, Center, Group, PasswordInput, Progress, Text } from '@mantine/core';
import { useInputState } from '@mantine/hooks';

function PasswordRequirement({ meets, label }: { meets: boolean; label: string }) {
  return (
    <Text component="div" c={meets ? 'teal' : 'red'} mt={5} size="sm">
      <Center inline>
        {meets ? <IconCheck size={14} stroke={1.5} /> : <IconX size={14} stroke={1.5} />}
        <Box ml={7}>{label}</Box>
      </Center>
    </Text>
  );
}

const requirements = [
  { re: /[0-9]/, label: 'Includes number' },
  { re: /[a-z]/, label: 'Includes lowercase letter' },
  { re: /[A-Z]/, label: 'Includes uppercase letter' },
  { re: /[$&+,:;=?@#|'<>.^*()%!-]/, label: 'Includes special symbol' },
];

function getStrength(password: string) {
  let multiplier = password.length > 5 ? 0 : 1;

  requirements.forEach((requirement) => {
    if (!requirement.re.test(password)) {
      multiplier += 1;
    }
  });

  return Math.max(100 - (100 / (requirements.length + 1)) * multiplier, 0);
}

export function PasswordStrength() {
  const [value, setValue] = useInputState('');
  const strength = getStrength(value);
  const checks = requirements.map((requirement, index) => (
    <PasswordRequirement key={index} label={requirement.label} meets={requirement.re.test(value)} />
  ));
  const bars = Array(4)
    .fill(0)
    .map((_, index) => (
      <Progress
        styles={{ section: { transitionDuration: '0ms' } }}
        value={
          value.length > 0 && index === 0 ? 100 : strength >= ((index + 1) / 4) * 100 ? 100 : 0
        }
        color={strength > 80 ? 'teal' : strength > 50 ? 'yellow' : 'red'}
        key={index}
        size={4}
        aria-label={`Password strength segment ${index + 1}`}
      />
    ));

  return (
    <div>
      <PasswordInput
        value={value}
        onChange={setValue}
        placeholder="Your password"
        label="Password"
        required
      />

      <Group gap={5} grow mt="xs" mb="md">
        {bars}
      </Group>

      <PasswordRequirement label="Has at least 6 characters" meets={value.length > 5} />
      {checks}
    </div>
  );
}
```

