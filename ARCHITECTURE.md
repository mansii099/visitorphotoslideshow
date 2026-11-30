# Architecture

## Stack choice
- **React + Vite:** quick client-side development, simple deployment, component-based UI.
- **Supabase Postgres:** shared metadata across visitor devices and display screens.
- **Supabase Storage:** photo binary storage, separate from metadata.
- **Supabase Realtime + polling:** new photos appear without a manual refresh; polling is a fallback.
- **IndexedDB:** offline/single-browser fallback for a no-credentials demo.
- **Vitest:** fast unit tests for validation rules.

## High-level flow

```mermaid
flowchart TD
  V[Visitor phone / laptop] --> F[React upload form]
  F --> C{Validate name, consent, type, size, count}
  C -->|Invalid| E[Show validation error]
  C -->|Valid| U[Upload image to Supabase Storage]
  U --> M[Insert photo metadata in Postgres]
  M --> R[Realtime event]
  R --> S[TV / computer slideshow]
  S --> Q[Fetch approved photo records]
  Q --> P[Render rotating photo]
  V2[Returning visitor] --> ID[Browser UUID in local storage]
  ID --> Q2[Load previous approved photos]
  Q2 --> S
```

## Data model

`photos`
| Column | Type | Purpose |
|---|---|---|
| `id` | UUID primary key | Unique photo identifier |
| `visitor_id` | UUID | Stable browser-level visitor identity |
| `visitor_name` | text | Display label entered by visitor |
| `file_name` | text | Original filename for management |
| `storage_path` | text | Object path in Storage |
| `approved` | boolean | Whether slideshow may show the photo |
| `created_at` | timestamptz | Ordering and audit timestamp |

Each uploaded file is a separate row. `visitor_id` is indexed to support retrieval of a returning visitor's earlier photos.

## Upload and concurrency
The client validates the complete selection before upload. Each photo gets a UUID and unique storage path, so simultaneous visitors do not share filenames or overwrite one another. The upload is followed by a metadata insert. A partial failure is surfaced to the visitor; production should clean up orphaned objects and implement retry/backoff.

## Privacy and safety
Consent is mandatory at the form. Photos are treated as public because they are intended for a public display. Only approved records are queried by the slideshow. This starter immediately marks uploads approved to satisfy immediate display; a supervised venue should use a pending queue and authenticated moderation. The demo manager and SQL delete policy are not production security.

## Deployment topology
One Vercel-hosted React app serves visitor and display views. Supabase provides shared database, object storage and Realtime. Open the same deployment on a TV browser and select Photo wall.
