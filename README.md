# Newcastle University PhD Student Profiles

An opt-in directory showcasing the profiles of PhD students at Newcastle University. Each participant is represented by a single YAML file in [`profiles/`](./profiles/).

> **Disclaimer:** This website is not affiliated with or endorsed by Newcastle University. It is maintained by PhD students and researchers for the benefit of the wider academic community.

Repository: <https://github.com/TendTo/NewcastleProfiles>

## Features

- **Opt-in YAML profiles**: Only `name` is mandatory. All other fields are optional, and custom YAML fields are preserved and displayed automatically.
- **Filter & sort by any YAML field**: Search across all fields, filter by research group or any custom field condition (`contains`, `is exactly`, `is provided`, `is not provided`), and sort ascending/descending on any YAML field.
- **Dedicated researcher pages**: Clicking any researcher opens `/people/<slug>/` with their full biography, research topic, research and personal interests, publications, structured location and contact details, CV, and external links.

## Adding or Updating Your Profile

1. Copy [`profiles/_template.yaml`](./profiles/_template.yaml) to `profiles/<your-name>.yaml`.
2. Fill in `name` (required) and any optional fields you want to share (`research_groups`, structured `location` with `building`/`floor`/`room`/`desk`, `email`, `website`, `portfolio`, `bio`, `topic`, `publications`, `cv`, `profile_picture`, `research_interests`, `personal_interests`, plus any extra academic links or metadata).
3. Submit a pull request to <https://github.com/TendTo/NewcastleProfiles>.

## Development

```bash
pnpm install
pnpm dev
pnpm build
```
