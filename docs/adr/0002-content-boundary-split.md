# Content Boundary: Static Code Config vs Cloud CMS

We decided to keep foundational club metadata—the four core Domains (Web-Development, AI/ML, IOT, App Development) and Site Settings/About—as static TypeScript configurations in git, while delegating high-churn dynamic entities (Projects, Events, and Team Members) to Sanity CMS. This provides type-safe code guarantees and eliminates unnecessary CMS roundtrips for immutable brand pillars while still enabling non-code updates for ongoing club activities.
